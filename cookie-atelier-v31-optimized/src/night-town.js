import * as T from 'three';

const map=new T.Texture();
export const townReady=new T.ImageLoader().loadAsync(new URL('../town.png?v=enchanted',import.meta.url).href).then(image=>{
  map.image=image;
  map.needsUpdate=true;
});
map.colorSpace=T.SRGBColorSpace;

// The doorway is the only independent backdrop. Windows use the actual
// arched glass from shop.glb, with the colored tracery layered in front.
export function createNightTown(scene){
  const geometry=new T.PlaneGeometry(1.19,2.34);
  const uv=geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,.51+(uv.getX(i)-.5)*.20);
  const doorway=new T.Mesh(geometry,new T.MeshBasicMaterial({map,toneMapped:false}));
  doorway.position.set(-3,1.21,-2.92);
  doorway.visible=false;
  scene.add(doorway);
  return doorway;
}

// Project the panorama onto each pane using its own world-space axes.
// A bounded view-dependent offset adds parallax without exposing an edge.
const landscape=new T.ShaderMaterial({
  uniforms:{town:{value:map}},
  vertexShader:`
    attribute float townCenter, paneHeight, paneSpan;
    varying vec2 panoramaUV;
    void main(){
      mat4 frame=modelMatrix*instanceMatrix;
      vec3 right=normalize(frame[0].xyz);
      vec3 eye=cameraPosition-frame[3].xyz;
      float height=length(frame[1].xyz)*paneSpan;
      float x=position.x*length(frame[0].xyz);
      float u=townCenter+x/(3.0*height)-.035*clamp(dot(eye,right)/4.0,-1.0,1.0);
      float v=paneHeight;
      panoramaUV=vec2(u,v);
      gl_Position=projectionMatrix*viewMatrix*frame*vec4(position,1.0);
    }
  `,
  fragmentShader:`
    uniform sampler2D town;
    varying vec2 panoramaUV;
    void main(){
      gl_FragColor=texture2D(town,panoramaUV);
      #include <colorspace_fragment>
    }
  `
});

export function townWindowMaterial(material,id,geometry,placements){
  if(id==='group36-prototype83'||id==='group36-prototype124'){
    geometry.computeBoundingBox();
    const {min,max}=geometry.boundingBox;
    const centers=placements.map(m=>{
      if(id==='group36-prototype124')return .625;
      if(m.elements[12]>0)return .83;
      return m.elements[14]>0?.205:.415;
    });
    geometry.setAttribute('townCenter',new T.InstancedBufferAttribute(new Float32Array(centers),1));
    const position=geometry.attributes.position;
    const heights=new Float32Array(position.count);
    for(let i=0;i<position.count;i++)heights[i]=(position.getY(i)-min.y)/(max.y-min.y);
    geometry.setAttribute('paneHeight',new T.BufferAttribute(heights,1));
    geometry.setAttribute('paneSpan',new T.InstancedBufferAttribute(new Float32Array(centers.length).fill(max.y-min.y),1));
    return landscape;
  }
  const color={
    MAT_Glass_Frosted:0xcab9e7,
    MAT_Glass_SugarPinkAmber:0xe99eaf,
    MAT_Glass_SugarPurple:0xb87be1
  }[material?.name];
  if(color===undefined)return material;
  const pane=new T.MeshBasicMaterial({
    color,transparent:true,opacity:material.name==='MAT_Glass_Frosted'?.10:.13,
    side:T.FrontSide,depthWrite:false,toneMapped:false
  });
  pane.name=material.name;
  return pane;
}
