import * as T from 'three';

// Use a single texture and crop its UVs in the actual wall openings.
export function createNightTown(scene,windowCenters){
  const map=new T.TextureLoader().load(new URL('../town.png',import.meta.url).href);
  map.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshBasicMaterial({map,toneMapped:false});
  function view(x,y,z,width,height,center,rotation=0,arched=false){
    let geometry;
    if(arched){
      const outline=new T.Shape();
      outline.moveTo(-.47,-.94);
      outline.lineTo(.47,-.94);
      outline.lineTo(.47,.16);
      outline.quadraticCurveTo(.47,.59,0,.94);
      outline.quadraticCurveTo(-.47,.59,-.47,.16);
      geometry=new T.ShapeGeometry(outline);
      const {uv,position}=geometry.attributes;
      for(let i=0;i<uv.count;i++){
        uv.setXY(i,.5+position.getX(i)/width,.5+position.getY(i)/height);
      }
    }else geometry=new T.PlaneGeometry(width,height);
    const uv=geometry.attributes.uv;
    for(let i=0;i<uv.count;i++){
      uv.setX(i,center+(uv.getX(i)-.5)*width/(3*height));
    }
    const panel=new T.Mesh(geometry,material);
    panel.position.set(x,y,z);
    panel.rotation.y=rotation;
    scene.add(panel);
    return panel;
  }
  view(0,2.05,-2.77,1.91,2.5,.55);
  view(3.79,1.85,-1.55,1,1.94,.78,-Math.PI/2);
  windowCenters.forEach((z,i)=>view(-3.79,1.85,z,1,1.94,.23+.31*i,Math.PI/2,true));
  const doorway=view(-3,1.21,-2.92,1.19,2.34,.46);
  doorway.visible=false;
  return doorway;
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
