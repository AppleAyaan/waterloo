import { MeshStandardMaterial } from "three";
import { floorWalls } from "./plan.js";
import { pacFrame } from "./pac.js";
import { stairs, balustrade } from "./pac-stairs.js";
import { textures as t } from "./build";
import {
  middleWing,lowerWing,upperWing,upperEast,flightsEast,split,eastLanding,
  diagonal,eastArm,northArm,eastHigh,northHigh,toPool
} from "./pac-east-floor.js";
import { courtLevel, galleryLevel } from "./pac-court-floor.js";
import { warriorsRelief } from "./pac-relief.js";

const white=0xf1efe6, chalk=0xe0dcd2, iron=0x252425, metal=0xaaa69f;
const turn=Math.PI/2;
const rect=(a,c,l,r)=>[[a,l],[c,l],[c,r],[a,r]];

// Formed concrete, recessed headers, a thin wall base and a single
// collision contour. All measurements are in PAC plan coordinates.
export function storey(b,walls,y,ceiling,colour=white){
 const layer=floorWalls(walls.between(y-.415,ceiling-.49),pacFrame);
 function wall(a,c,d=.133,paint=colour){
   layer.add(a,c,d/2);
   b.line(a,c,(ceiling+y)/2,d,ceiling-y,paint);
   b.line(a,c,y+.061,d+.018,.122,iron);
 }
 function run(...points){
   for(let i=1;i<points.length;i++)wall(points[i-1],points[i]);
 }
 function head(a,c,high=2.19,d=.138){
   if(ceiling>y+high)b.line(a,c,(ceiling+y+high)/2,d,ceiling-y-high,colour);
 }
 function blade(u,v,angle,w,text){
   const advance=(d)=>[u+Math.sin(angle)*d,v+Math.cos(angle)*d];
   const h=y+2.421;
   b.box(u,h,v,w,.301,.05,iron,angle);
   const [x,z]=advance(.028);
   b.sign(x,h,z,w-.036,.287,angle,text,"#222123","#ffdb72");
 }
 return {wall,run,head,blade,layer};
}

function stairwell(b,walls) {
 for(const f of flightsEast) {
    stairs(b,f,0xbbb9b6,0x242324);
    for(const sign of [-1,1,0]){
      if(!sign && (f===eastArm || f===northArm))continue;
      const d=sign*(f.width/2-.055);
      balustrade(b,f,d,iron);
      const rails=floorWalls(walls.between(f.low-.276,f.high+1.03),pacFrame);
      rails.add(f.at(0,d),f.at(f.run,d),.035,false);
    }
 }
 // Exposed ends of the fan and the opaque cheeks between the short
 // and long flights. Both rails connect to the level of the next flight.
 for(const [a,c] of [
   [[29.124,-27.407],[30.14,-26.39]],
   [[26.57,-27.406],[26.11,-26.714]],
   [[29.562,-23.266],[30.141,-23.817]]
 ]){
   b.line(a,c,.023,.124,1.492,chalk);
   b.line(a,c,.404,.182,.076,iron);
   floorWalls(walls.between(eastLanding-.241,upperEast+.343),pacFrame).add(a,c,.068);
 }
 const guardA=[29.123,-27.409],guardB=[30.142,-26.394];
 b.line(guardA,guardB,1.225,.178,1.087,white);
 b.line(guardA,guardB,1.789,.202,.054,iron);
 for(const [a,c] of [[[29.126,-29.856],guardA],[guardB,[32.692,-26.39]]]){
   b.line(a,c,eastLanding+.734,.129,1.461,chalk);
   b.line(a,c,upperEast+.537,.141,1.074,white);
   b.line(a,c,upperEast+1.102,.17,.056,iron);
 }
 for(const [a,c] of [
  [[26.263,-29.85],[26.263,-26.893]],
  [[26.263,-26.893],[25.39,-26.018]],
  [[32.683,-23.578],[29.815,-23.578]],
  [[29.815,-23.578],[28.922,-22.685]]
 ]){
   b.line(a,c,.184,.347,2.082,chalk);
   b.line(a,c,1.227,.354,.069,iron);
   floorWalls(walls.between(-1.21,1.962),pacFrame).add(a,c,.171);
 }
 for(const f of [eastHigh,northHigh]){
   const d=(f===eastHigh?1:-1)*(f.width/2+.087);
   const low=f.at(0,d),high=f.at(f.run,d);
   const h=galleryLevel+.179;
   b.face([[low[0],upperEast-.424,low[1]],[high[0],h-.518,high[1]],[high[0],h,high[1]],[low[0],upperEast+.18,low[1]]],t.stone,[[0,0],[3.8,0],[3.8,.48],[0,.48]]);
 }
 warriorsRelief(b);
}

function lowerHall(b,walls) {
 const {wall,run,head,blade}=storey(b,walls,courtLevel,.394);
 run([19.95,-22.219],[19.95,-22.497],[20.69,-22.497],[20.69,-27.614],[19.95,-27.614],[19.95,-35.913]);
 run([19.95,-37.474],[22.565,-37.474],[22.565,-23.45],[23.674,-24.203]);
 run([27.061,-20.813],[26.26,-19.828],[32.69,-19.828],[32.69,-20.785],[34.401,-20.785],[34.401,-23.14],[37.81,-23.14],[37.81,-20.31],[41.74,-20.31],[41.74,-23.366],[44.047,-23.366],[44.047,-17.495],[25.853,-17.495],[25.853,-15.64]);
 blade(25.729,-16.508,-turn,1.674,"Fitness Centre");
 blade(21.691,-34.726,0,1.621,"Pool  1066");
 wall([22.565,-31.576],[22.645,-31.576]);
 b.box(35.787,-1.211,-19.472,.354,3.128,.354,chalk);
 floorWalls(walls.between(-3.32,-.572),pacFrame).rect(35.787,-19.472,.354,.354);
}
function midHall(b,walls,black) {
 const {wall,run,head,blade,layer}=storey(b,walls,upperEast,3.478);
 run([19.95,-35.919],[19.95,-29.856],[23.536,-29.856]);
 run([19.95,-37.474],[22.644,-37.474],[22.644,-32.529]);
 head([22.644,-32.529],[22.644,-30.461]);
 wall([22.644,-30.461],[22.644,-29.856]);
 run([22.644,-33.124],[37.91,-33.124]);
 b.wall([22.709,-33.054],[37.909,-33.054],upperEast,2.768,black);
 for(const [l,r] of [[28.546,30.63],[34.319,36.728]]){
   b.box((l+r)/2,1.77,-33.039,r-l,2.152,.061,iron);
   for(const s of [-1,1]){
    const x=(l+r)/2+s*((r-l)/4);
    b.box(x,1.761,-33.001,(r-l)/2-.022,2.104,.023,0x343332);
    b.box(x,1.667,-32.955,(r-l)*.423,.063,.066,metal,0,0,0,t.zinc);
   }
 }
 run([19.95,-22.574],[19.95,-24.067],[22.644,-24.067],[26.306,-20.405],[32.745,-20.405]);
 run([22.644,-24.067],[22.644,-29.855]);
 head([32.745,-20.454],[34.697,-20.454]);
 run([34.697,-20.454],[35.071,-20.454],[35.071,-23.458],[35.715,-23.458]);
 head([35.715,-23.458],[37.609,-23.458]);
 run([37.609,-23.458],[37.829,-23.458],[37.829,-20.316],[38.207,-20.316],[38.207,-17.462],[38.011,-17.462]);
 head([38.011,-17.462],[36.027,-17.462]);
 run([36.027,-17.462],[25.81,-17.462],[25.81,-15.802]);
 head([24.717,-15.803],[25.807,-15.803]);
 wall([23.962,-15.803],[24.717,-15.803]);
 blade(36.664,-23.562,Math.PI,1.831,"Fitness Centre");
 blade(33.723,-20.559,Math.PI,1.65,"2817");
 blade(36.981,-17.579,Math.PI,1.938,"Fitness Centre");
 blade(22.744,-31.495,turn,1.773,"Pool gallery");
 b.box(35.64,2.083,-25.763,.533,2.791,.392,0xbdbcb6);
 b.box(35.64,1.041,-25.763,.574,.697,.433,iron);
 layer.rect(35.64,-25.763,.533,.392);
 // A short exclusion return separates the two doors at the back of 2814.
 wall([35.071,-20.454],[35.071,-19.959]);
}
function upperHall(b,walls) {
 const {run,head,wall,layer}=storey(b,walls,galleryLevel,6.646);
 run([19.95,-20.68],[19.95,-24.067],[22.644,-24.067],[23.185,-23.8]);
 for(let j=0;j<3;j++){
   const x=23.76+1.229*j,v=-23.8+1.23*j;
   const end=x+.5745;
   head([x-.5745,v],[end,v]);
   run([end,v],[end,v+(j<2?1.23:.602)],[end+.08,v+(j<2?1.23:.602)]);
 }
 run([26.793,-20.738],[26.177,-19.63],[26.177,-17.692],[23.96,-17.692],[23.96,-16.88]);
 run([23.341,-24.628],[23.341,-29.781],[32.556,-29.781],[32.556,-20.516],[27.16,-20.516]);
 for(const [a,c] of [[[25.993,-24.767],[27.159,-23.601]],[[26.792,-20.738],[27.159,-20.484]]]){
   wall(a,c);
 }

 b.line([26.234,-24.529],[27.105,-23.648],galleryLevel+.471,.193,1.183,white);
 layer.add([26.234,-24.529],[27.105,-23.648],.088);

}
export function eastInterior(b,walls,tile,black) {
 const lid=new MeshStandardMaterial({color:0xebeae3,roughness:.804});
 const service=rect(19.95,22.565,-37.474,-31.576);
 for(const slab of [service,lowerWing]){
   b.floor(slab,courtLevel,t.slateTile);
   b.floor(slab,.394,lid,[],true);
 }
 for(const slab of [toPool,middleWing])b.floor(slab,upperEast,tile);
 for(const q of [rect(22.644,37.91,-33.124,-29.856),rect(32.692,37.91,-29.856,-20.454),rect(25.81,38.181,-20.454,-17.461),toPool]) b.floor(q,3.478,lid,[],true);
 b.floor(upperWing,galleryLevel,t.slateTile);
 b.floor(upperWing,3.486,lid,[],true);

 b.floor(split,eastLanding,tile);
 lowerHall(b,walls);
 midHall(b,walls,black);
 upperHall(b,walls);
 stairwell(b,walls);
 for(const [u,v,y,w] of [
  [21.36,-32.809,.341,3.547],[21.506,-23.682,.334,3.262],[30.775,-18.71,.343,6.776],[38.289,-19.287,.342,4.129],
  [30.801,-31.398,3.419,9.274],[34.268,-26.891,3.409,3.169],[36.519,-24.921,3.41,1.524],[30.559,-18.909,3.412,7.892],
  [21.372,-33.912,3.411,4.644],
 ]){
   const rot=u<21.75||u===34.268?turn:0;
   b.box(u,y,v,w,.068,.111,metal,rot);
   b.box(u,y-.041,v,w-.065,.017,.086,0xfffaef,rot,0,0,t.lit);
 }
}
