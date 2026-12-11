import * as T from 'three';

export function createNightTown(scene,controls){
  const town=new T.TextureLoader().load(new URL('../town.png',import.meta.url).href,
    texture=>{scene.background=texture});
  town.colorSpace=T.SRGBColorSpace;
  town.wrapS=T.MirroredRepeatWrapping;
  const start=controls.target.clone();
  const initialYaw=controls.getAzimuthalAngle();
  return function updateTown(aspect){
    // Crop the panorama without stretching it, even on ultrawide screens.
    const width=Math.min(1,aspect/3);
    const height=Math.min(1,3/aspect);
    const yaw=controls.getAzimuthalAngle();
    const lateral=(controls.target.x-start.x)*Math.cos(yaw)
      -(controls.target.z-start.z)*Math.sin(yaw);
    town.repeat.set(width,height);
    // One full turn spans two mirrored copies so the angle wrap is seamless.
    town.offset.set((1-width)/2+(initialYaw-yaw)/Math.PI+lateral*.023,(1-height)/2);
  };
}

// Keep the stained-glass colors while allowing the town to show through them.
export function townWindowMaterial(material){
  const color={
    MAT_Glass_Frosted:0xcab9e7,
    MAT_Glass_SugarPinkAmber:0xe99eaf,
    MAT_Glass_SugarPurple:0xb87be1
  }[material?.name];
  if(color===undefined)return material;
  const pane=new T.MeshBasicMaterial({
    color,transparent:true,opacity:material.name==='MAT_Glass_Frosted'?.18:.30,
    side:T.FrontSide,depthWrite:false,toneMapped:false
  });
  pane.name=material.name;
  return pane;
}
