import assert from "node:assert/strict";
import test from "node:test";
import { Raycaster,Vector3 } from "three";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { walkBothWays } from "./walk.js";
import {elora, eloraAt,eloraRegisters,eloraDoors} from "../src/elora-floor.js";
import {eloraFloor as y} from "../src/phillip-grade.js";
const {world:{walls,group},doors}=await offlineWorld({withBuildings:["Elora"]});
const model=group.children.find(o=>o.name==="Elora");
const at=elora.point;
const pass=(d)=>{
 const {building:id,u}=d;
 const p=at(u,.825);
 const join=at(u,-1.881);
 const start=at(u,2.273);
 const k=eloraRegisters[id];
 const [x,z]=at(...k);
 assert.equal(eloraAt(x,z),id);
 assert.ok(!walls.blocked({x,z,y},.239));
 const route=[start,p,join];
 if(id==="HOO") {
  const f=u<33?32.116:35.412;
  route.push(at(f,-2.297),at(f,-5.957));
 }else if(id==="HEY")route.push(at(44.714,-4.481));
 else if(id==="TAH")route.push(at(u,-5.798));
 route.push([x,z]);
 walkBothWays(walls,route,y,doors);
}
for(const d of eloraDoors)test('Shop '+d.building+' threshold '+d.u+' to service',()=>pass(d));
test("Six pairs of storefront jambs remain clear above the entry mat",()=>{
 for(const {u} of eloraDoors){
  for(const offset of [-.727,0,.727]){
    const [x,z]=at(u+offset,.451),[a,b]=at(u+offset,-.549);
    for(const h of [.379,1.158,2.058]){
      const r=new Raycaster(new Vector3(x,h+y,z),new Vector3(a-x,0,b-z),.03,.875);
      r.layers.enableAll();
      assert.equal(r.intersectObject(model,true).length,0);
    }
  }
 }
});
