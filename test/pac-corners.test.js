import { test } from "node:test";
import assert from "node:assert/strict";
import { offlineWorld } from "../scripts/offline-world.mjs";
import { courtPoint,pacFrame } from "../src/pac.js";
import { north,west,south,stairCorners,cornerDoors } from "../src/pac-corners-floor.js";
import { pacLevel,playing } from "../src/pac-entry.js";
import { eastLanding } from "../src/pac-east-floor.js";
import { courtLevel,galleryLevel,arenaGates } from "../src/pac-court-floor.js";
import { walkBothWays } from "./walk.js";

const { world:{walls}, doors }=await offlineWorld();
const at=(u,v,h)=>[...courtPoint(u,v),h];
const on=(f,d,x=0,h)=>at(...f.at(d,x),h);
const via=(f,x=0)=>[on(f,-.909,x,f.low),on(f,f.run+.697,x,f.high)];
const passage=(name)=>cornerDoors.find(d=>d.portal===name);
for(const site of stairCorners) {
 const [lower,s1,s2,g1,g2]=site.flights;
 const gate=arenaGates.find(g=>g.portal===site.label);
 const [u,v]=pacFrame.local(gate.x,gate.z);
 const dir=site===south?1:-1;
 const line=site===north?-1:1;
 const code=site===north?"3807":site===west?"3806":"3809";
 for(const [i,s] of [s1,s2].entries()) {
   const x=(i?1:-1)*dir*line*1.038;
   test(`PAC ${site.label} · stair ${i+1} to the main court through both sets of doors`,()=>{
     walkBothWays(walls,[
       on(s,s.run+1.003,0,playing),on(s,-.836,0,eastLanding),
       on(lower,lower.run+.914,x,eastLanding),on(lower,-1.654,x,courtLevel),
       at(u+.947*dir,v+.947*line),at(u-1.54*dir,v-1.54*line,courtLevel)
     ],playing,doors);
   });
 }
 for(const [i,g] of [g1,g2].entries()) {
   const d=passage(code+(i?"A":"C"));
   const [du,dv]=pacFrame.local(d.x,d.z);
   test(`PAC ${site.label} · spectator route ${d.portal}`,()=>{
     walkBothWays(walls,[
       ...via(g),at(du,dv+.566*line,galleryLevel),at(du,dv-.921*line,galleryLevel),
       at(u+.611*dir,v+.611*line,galleryLevel),at(u-1.026*dir,v-1.026*line,galleryLevel)
     ],playing,doors);
   });
 }
}
