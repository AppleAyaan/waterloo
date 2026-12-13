import { Group, InstancedMesh, Matrix4 } from "three";
import { pacFrame } from "./pac.js";
import { strength, aerobic } from "./fitness-kit.js";

const [x,z]=pacFrame.point(36.5,1);
function fittings(file, kit) {
  return {
    file, x,z, radius: 45, minY: -3.57,
    install(scene) {
      scene.updateMatrixWorld(true);
      const room = new Group();
      room.name = file;
      room.position.set(-97,0,-206);
      room.rotation.y = pacFrame.angle;
      const transform = new Matrix4();
      for (const part of new Set(kit.map(item=>item.part))) {
        const mesh=scene.getObjectByName(part);
        const stations=kit.filter(item=>item.part===part);
        // The original geometry uses quantized local positions. Include
        // the unpacking transform exactly once on every linked copy.
        const batch = new InstancedMesh(mesh.geometry,mesh.material,stations.length);
        batch.name=part;
        batch.material.fog=false;
        batch.receiveShadow=true;
        for(const [i,station] of stations.entries()){
          transform.makeRotationY(station.angle).setPosition(station.u,station.y,station.v);
          batch.setMatrixAt(i,transform.multiply(mesh.matrixWorld));
        }
        batch.computeBoundingBox();
        room.add(batch);
      }
      return room;
    },
  };
}
export const exerciseKits=[fittings("PAC-Cardio",aerobic),fittings("PAC-Strength",strength)];
