import { hAngle, hPoint } from "./h-grade.js";

function shelter(id, u, v, y, angle) {
  const [x,z]=hPoint(u,v);
  return {id,x,z,y,angle,c:Math.cos(angle),s:Math.sin(angle)};
}
const stops=[
  shelter(2676,51.595,58.884,-5.263,hAngle-.023),
  shelter(1090,125.527,92.801,-4.924,hAngle+Math.PI-.024),
];
export function platformPoint(u,v,east=false) {
  const {x,z,c,s}=stops[Number(east)];
  return [x+c*u+s*v,z-s*u+c*v];
}
const places=[-2.438,-.268,1.928].flatMap((u)=>[u-.394,u+.394]);

// The open front of each seat faces the curb. Never pull a passenger
// through the back of the shelter or the central stanchion to sit.
export function southBench(x,z,y) {
  for(const {x:x0,z:z0,y:base,s,c,id,angle} of stops){
    if(Math.abs(x-x0)>4.5||Math.abs(z-z0)>4.5||Math.abs(y-base)>.16)continue;
    const front=(x-x0)*s+(z-z0)*c;
    if(front<.417||front>1.057)return;
    const along=(x-x0)*c-(z-z0)*s;
    if(Math.abs(along-.629)<.316)return;
    const i=places.findIndex(u=>Math.abs(along-u)<.385);
    if (i<0)return;
    const [sx,sz]=platformPoint(places[i],-.119,id===1090);
    return {id:"GRT/"+id+"/"+i,x:sx,z:sz,y:base+.448,angle,approach:[x,z,y]};
  }
}
