import test from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { pacFrame } from "../src/pac.js";
import { groundY } from "../src/motion.js";
import { walkBothWays } from "./walk.js";
import { cardio,middle,weights,mainStair,downSteps,wheelchair,fitnessLevel } from "../src/fitness-floor.js";
import { aerobic,strength,platforms,bridges } from "../src/fitness-kit.js";
import { gymColumns } from "../src/fitness-frame.js";
import { Raycaster,Vector3 } from "three";

const {world,doors}=await offlineWorld({withBuildings:["SLC","PAC"]});
world.group.updateMatrixWorld(true);
const {walls}=world;
const at=([u,v,y])=>[...pacFrame.point(u,v),y];
function route(initial,...p){
  walkBothWays(walls,p.map(at),initial,doors);
}
test("PAC 2 reaches 2117 through 2817 and through 2111, with a continuous return",()=>{
  route(cardio,[36.599,-27.831],[36.683,-24.34],[36.68,-21.713],[36.99,-18.647],[36.972,-16.428],[36.944,-10.182],[35.983,-9.386],[34.156,-9.233,cardio],[34.063,-5.556,cardio]);
  route(cardio,[34.129,-25.39],[33.741,-21.31],[33.743,-18.835],[24.972,-18.805],[25.232,-16.624],[25.241,-14.651],[26.86,-13.105],[27.572,-11.135],[27.577,-9.777],[28.784,-9.507,cardio]);
});
test("A walker can descend from the skylights to 1068, then leave by the recessed pair",()=>{
  assert.equal(mainStair.steps,20);
  route(cardio,[34.012,-7.777,cardio],[34.004,-4.671],[34.013,-.728,(middle+cardio)/2],[34.015,3.529,middle],[32.231,3.413],[29.012,3.403],[29.043,-10.176],[28.865,-13.803],[26.696,-13.828],[24.896,-13.708,middle],[24.903,-18.204,middle]);
});
test("All four passages on the short stair connect 1068 to 1072",()=>{
  for(const f of downSteps) {
    assert.equal(f.steps,4);
    for(const v of [-.54,.54]){
      const z=f.at(0,v)[1];
      route(middle,[34.19,z,middle],[35.955,z],[37.627,z,weights],[38.114,z,weights]);
    }
  }
});
test("The long return ramp lands on the same two floors as the steps",()=>{
  route(middle,[33.44,5.284],[35.147,5.214],[36.898,5.178],[36.91,3.978,middle],[36.942,.084],[36.914,-3.924,weights],[38.964,-3.904,weights]);
  for(let j=1;j<30;j++){
    const d=j*wheelchair.run/30;
    const [x,z]=pacFrame.point(...wheelchair.at(d,0));
    const y=wheelchair.surface(d);
    assert.ok(Math.abs(groundY(x,z,y)-y)<.005);
  }
});
test("The exercise equipment sits on its own floor, clear of structure and neighboring frames",()=>{
  const errors=[];
  const fixed=[];
  for(const q of [...aerobic,...strength]){
    if(!q.width)continue;
    const {u,v,y,width,depth,angle,part}=q;
    const s=Math.sin(angle),c=Math.cos(angle);
    const label=part+" ("+u+","+v+")";
    for(const x of [-width*.45,width*.45])for(const z of [-depth*.45,depth*.45]){
      if(fitnessLevel(u+c*x+s*z,v-s*x+c*z,y)!==y) errors.push(label+" over floor edge");
    }
    const w=Math.abs(c*width)+Math.abs(s*depth),d=Math.abs(s*width)+Math.abs(c*depth);
    for(const [X,Z,h,top,W,D] of gymColumns) if(y>=h-.04 && y<top && Math.abs(X-u)<(W+w)*.5 && Math.abs(Z-v)<(D+d)*.5)errors.push(label+" into "+X+","+Z);
    for(const [X,Z,h,W,D,name] of fixed){
      if(y===h && Math.abs(X-u)<(W+w)*.5-.035 && Math.abs(Z-v)<(D+d)*.5-.035 && !/CableTower|LatPulldown|LowRow|TricepPress/.test(part))
        errors.push(label+" overlaps "+name);
    }
    fixed.push([u,v,y,w,d,label]);
  }
  assert.deepEqual([...new Set(errors)],[]);
});
function point(u,h,v) {
  const [x,z]=pacFrame.point(u,v);
  return new Vector3(x,h,z);
}
function ray(a,b){
  const start=point(...a);
  const dir=point(...b).sub(start);
  const trace=new Raycaster(start,dir.clone().normalize(),0,dir.length());
  trace.layers.enableAll();
  return trace.intersectObjects(world.group.children,true);
}
test("The five side bays, two end windows and lower dumbbell alcove see through a single skin",()=>{
  const spans=[
    ...[-14.98,-6.44,1.204,8.66,16.741].map(v=>[[47.995,2.207,v],[53.451,2.207,v]]),
    ...[40.911,46.32].map(x=>[[x,2.154,20.691],[x,2.154,21.483]]),
    [[48.889,-.902,16.784],[50.216,-.902,16.784]]
  ];
  for(const [a,c] of spans){
    const hits=ray(a,c).map(h=>h.object.userData.surface||h.object.material.name);
    assert.deepEqual(hits,["PAC cardio lights"],String(a)+" "+hits.join(","));
  }
});
test("The four roof wells over the cardio aisle stay open to daylight",()=>{
 for(const z of [-4.46,1.04,6.54,12.04]){
   const hits=ray([39.434,2.322,z+.271],[39.434,6.144,z+.271]).map(h=>h.object.userData.surface);
   assert.deepEqual(hits,["PAC cardio lights"]);
 }
});
