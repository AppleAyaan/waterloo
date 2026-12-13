import { stairCorners } from "./pac-corners-floor.js";
import { cornerFinishes,cornerRooms } from "./pac-corners.js";
import { stairs,balustrade } from "./pac-stairs.js";
import { eastInterior } from "./pac-interior.js";
import { poolWalls } from "./pac-pool-floor.js";
import { westInterior } from "./pac-west.js";
import { fitnessRoom } from "./fitness-room.js";
import {
  MeshStandardMaterial,
  NoColorSpace,
  RepeatWrapping,
  Vector2,
} from "three";
import { Build, canvas, textures as t } from "./build";
import { floorWalls } from "./plan.js";
import { pacFrame } from "./pac.js";
import {
  playing,
  firePairs,
  northSteps,
  ramp,
  entryBounds,
  stair,
  cabinets,
  laneU,
} from "./pac-entry.js";
import { concourse, partyWall } from "./pac-concourse";
import { turnstiles } from "./pac-turnstiles.js";
import { arenaWalls } from "./pac-court-floor.js";
import { heldPair } from "./pac-doors";
import { pane } from "./door-joinery";
import { maple } from "./door-panels";

const steel = 0xb0ada8,
  chalk = 0xecebe3,
  black = 0x252527,
  graphite = 0x373535;
const side = Math.PI / 2;
const [right, outer, inner, left] = entryBounds;
// Real module sizes keep the ceramic courses in line through the returns.
// A bevel in the normal map gives each tile a lip without separate meshes.
function tile(black) {
  const sample = (normal) => {
    const map = canvas(256, 256, (g, w, h) => {
      g.fillStyle = normal ? "#8080ff" : black ? "#aa9c8b" : "#96897a";
      g.fillRect(0, 0, w, h);
      const rise = black ? h / 4 : h;
      for (let i = 0; i < h; i += rise) {
        g.fillStyle = normal
          ? "#8080ff"
          : black
            ? ["#2a292b", "#2d2b2a", "#2a2829", "#272728"][i / rise]
            : "#e6e0d4";
        g.fillRect(0.94, i + 0.95, w - 1.88, rise - 1.9);
        if (normal) {
          g.fillStyle = "#5990f4";
          g.fillRect(1, i + 1, 1.1, rise - 2);
          g.fillStyle = "#ac86f3";
          g.fillRect(w - 2.1, i + 1, 1.1, rise - 2);
          g.fillStyle = "#80b0f1";
          g.fillRect(1, i + 1, w - 2, 1.1);
          g.fillStyle = "#8051f6";
          g.fillRect(1, i + rise - 2.1, w - 2, 1.1);
        }
      }
    });
    if (normal) map.colorSpace = NoColorSpace;
    map.wrapS = map.wrapT = RepeatWrapping;
    return map;
  };
  const material = new MeshStandardMaterial({
    map: sample(false),
    normalMap: sample(true),
    normalScale: new Vector2(0.53, 0.53),
    roughness: black ? 0.27 : 0.43,
  });
  material.userData.scale = 0.608;
  return material;
}

function approach(b,white) {
  for(const [f,v,w] of [[northSteps,right,outer],[stair,inner,left]]) {
    const top=f.at(f.run,0)[0];
    const toe=f.at(0,0)[0];
    b.floor([[37.91,v],[top,v],[top,w],[37.91,w]],playing,white);
    stairs(b,f,0xe9e7e2,0x8b8374);
    b.box(top-.401,playing+.002,(v+w)/2,.53,.004,w-v-.025,0xb2aa9b,0,0,0,t.painted);
    for(const line of [v+.063,w-.063]){
      const dz=(v+w)/2-line;
      balustrade(b,f,dz);
      b.walls.add([toe+.151,line],[top-.274,line],.032,false);
    }
  }
  balustrade(b,stair,0);
  b.walls.add([52.01,-27.865],[50.264,-27.865],.033,false);
  b.floor([[37.91,outer],[44.902,outer],[44.902,inner],[37.91,inner]],playing,white);
  const four=[[44.902,outer],[44.902,inner],[52.732,inner],[52.732,outer]];
  b.face(four.map(([u,v])=>[u,u<45?playing:.052,v]),t.slateTile,four);
  for(const [v,f,s] of [[outer,northSteps,-1],[inner,stair,1]]){
    const inset=v+s*.017;
    const foot=f.at(0,0)[0];
    const top=f.at(f.run,0)[0];
    const at=(u)=>ramp.surface(52.732-u);
    const fill=(a,c,y)=>{
      const shape=[[a,at(a)-.009,v],[c,at(c)-.009,v],[c,y,inset],[a,y,inset]];
      b.face(shape,white,shape.map(([x,y])=>[x,y]));
    };
    fill(44.902,top,playing);
    for(let i=0;i<4;i++){
      const a=top+i*f.run/4;
      fill(a,a+f.run/4,playing-i*.16);
    }
    fill(foot,52.732,.052);
    balustrade(b,ramp,-s*(ramp.width/2-.039));
    b.walls.add([44.722,v],[52.826,v],.036,false);
  }
}
function blade(b, u, y, v, w, h, angle, label) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  b.box(u, y, v, w, h, 0.043, black, angle);
  b.box(u, y - h / 2 + 0.009, v, w, 0.021, 0.046, 0xffd751, angle);
  b.panel(
    u + 0.024 * s,
    y + 0.005,
    v + 0.024 * c,
    w - 0.015,
    h - 0.044,
    angle,
    (g, w, h) => {
      g.fillStyle = "#ffe29c";
      g.font = "600 " + Math.round(h * 0.47) + "px Arial";
      g.textBaseline = "middle";
      g.textAlign = "center";
      g.fillText(label, w / 2, h / 2, w * 0.917);
    },
  );
}

function canopy(b) {
 const m=maple();
 // Baffle run and stepped front track the two actual stair widths.
 b.box(43.735,3.659,-29.519,11.72,.272,6.916,0x624330);
 for(let i=0;i<57;i++){
   const v=right+.055+.12*i;
   const end=v<outer?49.829:51.776;
   b.box((end+37.921)/2,3.453,v,end-37.921,.142,.087,0xdba165,0,0,0,m);
   if(end>50)b.box((49.619+end)/2,3.654,v,end-49.619,.255,.113,0x72553b);
 }
 for(const u of [39.55,42.19,44.824,47.464,50.104]){
   const v1=u<50?right:outer;
   for(let i=0;i<2;i++){
     const z=v1+(left-v1)*(.25+.5*i);
     b.box(u,3.372,z,.081,.058,(left-v1)*.45,0xe5e5e0);
     b.box(u,3.341,z,.054,.014,(left-v1)*.45-.071,0xfffaf1,0,0,0,t.lit);
   }
 }
 b.box(50.73,3.642,-28.348,2.321,.196,4.494,chalk);
 b.box(51.793,3.628,-28.349,.215,.449,4.522,chalk);
 b.box(49.862,3.626,-31.977,.219,.48,1.989,chalk);
 blade(b,51.907,3.273,-28.551,3.227,.345,side,"PAC");
 blade(b,51.665,3.272,-28.551,3.227,.345,-side,"←  SLC");
 blade(b,44.862,3.151,-26.167,3.921,.329,Math.PI,"Athletics & Recreation Service Desk");
}

function reception(b,blackTile) {
 // 2101. Low end between the pier and the first of the casework bays.
 b.box(42.981,3.455,-24.659,9.103,.281,2.929,chalk);
 b.box(43.02,1.093,-25.738,9.003,.804,.705,chalk);
 b.box(43.02,1.518,-25.617,9.052,.054,.996,0xf9f6ed,0,0,0,t.painted);
 b.box(44.894,1.632,-25.981,4.962,.221,.318,chalk);
 b.box(44.894,1.747,-25.996,4.98,.033,.336,0xfaf7f2,0,0,0,t.painted);
 b.box(43.048,.747,-26.092,8.914,.107,.022,0xc1bbb2,0,0,0,t.zinc);
 b.walls.rect(42.989,-25.701,9.04,.831,false);
 b.wall([47.503,-23.51],[38.524,-23.51],playing,2.762,blackTile);
 b.wall([38.537,-23.512],[38.537,-25.701],playing,2.762,blackTile);
 b.box(47.582,2.091,-24.696,.158,2.793,2.799,black);
 b.walls.add([47.582,-23.224],[47.582,-26.095]);
 b.pole(42.136,2.042,-26.505,.685,2.7,0xcac6bb);
 b.walls.add([42.136,-26.505],[42.136,-26.505],.342);
 b.walls.add([38.459,-26.094],[38.459,-23.224]);
 b.box(38.406,2.105,-24.698,.238,2.861,3.016,black);
 b.box(43.7,2.268,-23.555,1.285,.729,.074,black);
 b.panel(43.7,2.266,-23.603,1.234,.672,Math.PI,(g,w,h)=>{
   g.fillStyle="#141a24"; g.fillRect(0,0,w,h);
   g.fillStyle="#ffdd58";g.fillRect(0,0,8,h);
   g.font="bold 24px Arial";g.fillText("PAC     /    FACILITY ACCESS",26,39);
   g.font="20px Arial";g.fillStyle="#e7e8e8";
   for(const [i,text] of ["Fitness Centre","Main Gym","Pool"].entries()){
    const y=92+i*60;
    g.fillText(text,28,y);
    g.fillStyle="#52db8a";g.fillText("Open",w-86,y);
    g.fillStyle="#e7e8e8";g.fillRect(24,y+13,w-49,1);
   }
 });
 b.wall([37.928,right],[49.846,right],playing,2.883,blackTile);
 b.box(43.886,1.633,-33.04,11.926,3.273,.206,chalk);
 b.walls.add([37.889,right],[49.846,right]);
 b.walls.add([37.859,left],[47.55,left]);
 for(const [v,to] of [[cabinets[0],right],[cabinets[2],cabinets[3]],[cabinets[4],cabinets[5]],[cabinets.at(-1),-26.529]]){
   b.walls.add([laneU,v],[laneU,to],.018,false);
   pane(b,laneU,playing+.51,(v+to)/2,Math.abs(to-v),.927,t.insideGlass,0xffffff,side);
   b.box(laneU,playing+.983,(v+to)/2,.037,.038,Math.abs(to-v),steel,0,0,0,t.zinc);
 }
}
function rear(b,blackTile){
 const [one,two]=firePairs;
 for(const [a,c] of [[right,one-1.032],[one+1.032,two-1.032],[two+1.032,left]]){
   if(c<=a)continue;
   b.box(37.91,2.068,(a+c)/2,.182,2.768,c-a,black);
   b.wall([38.009,c],[38.009,a],playing,2.765,blackTile);
   b.walls.add([37.91,a],[37.91,c]);
 }
 heldPair(b,one);
 heldPair(b,two);
 const mid=(one+two)/2;
 b.box(38.039,2.839,mid,.108,.279,.412,0x212a27);
 b.sign(38.097,2.839,mid,.357,.21,side,"EXIT","#19764f");
 b.box(38.04,2.487,mid,.072,.188,.227,0x813533);
 b.box(38.037,1.904,mid,.043,.154,.054,0xbfb8a6);
}
export function installPAC(world) {
  const b = new Build(Infinity);
  b.walls = floorWalls(world.walls.between(-0.475, 2.982), pacFrame);
  const porcelain = tile(false),
    charcoal = tile(true);
  approach(b, porcelain);
  reception(b, charcoal);
  const ceramic = tile(true);
  ceramic.color.setRGB(11.13, 11.08, 10.064);
  ceramic.roughness = 0.446;
  concourse(b, charcoal, ceramic);
  partyWall(b);

  canopy(b);
  rear(b, charcoal);
  poolWalls(world.walls);
  eastInterior(b,world.walls,porcelain,charcoal);

  arenaWalls(world.walls);
  const lanes = turnstiles(b, b.walls);
  // Keep complete collision data from the first frame. The finishes at
  // each corner are in separate batches, so a view of SLC need not draw
  // the cellar, equipment hall or far-side stairs.
  const areas=[];
  function place(group,name,u,v,r){
    group.name=name;
    group.position.set(-97,0,-206);
    group.rotation.y=pacFrame.angle;
    group.visible=false;
    world.group.add(group);
    const [x,z]=pacFrame.point(u,v);
    areas.push({group,x,z,r});
  }
  const group=b.finish();
  group.add(lanes.group);
  place(group,"PAC East",37,-26,54);
  const fitness=new Build(Infinity);
  fitnessRoom(fitness,world.walls);
  place(fitness.finish(),"PAC · Fitness Centre",37,.37,53);
  const west=new Build(Infinity);
  westInterior(west,world.walls);
  place(west.finish(),"PAC · Squash courts",-25,.4,49);
  const finishes=cornerFinishes();
  for(const site of stairCorners){
    const c=new Build(Infinity);
    cornerRooms(c,world.walls,site,finishes);
    const [u,v]=site.landing[0];
    place(c.finish(),"PAC · "+site.label+" stairs",u,v,49);
  }
  function update(p){
    for(const {group,x,z,r} of areas){
      group.visible=p.y<9 && (x-p.x)**2+(z-p.z)**2<(r+(group.visible?3.5:0))**2;
    }
  }
  return { ...lanes, update, areas };
}
