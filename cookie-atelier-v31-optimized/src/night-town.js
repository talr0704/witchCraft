import * as T from 'three';

const time={value:0};
export function advanceMist(dt){time.value+=dt}
export function createDoorMist(scene){
  const doorway=new T.Mesh(new T.PlaneGeometry(1.19,2.34),mist);
  doorway.position.set(-3,1.21,-2.92);
  doorway.visible=false;
  scene.add(doorway);
  return doorway;
}

// Use room coordinates so the mist is continuous across adjacent panes.
export const mist=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{time},
  vertexShader:`
    varying vec2 sky;
    void main(){
      vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
        p=instanceMatrix*p;
      #endif
      p=modelMatrix*p;
      vec3 ray=normalize(p.xyz-cameraPosition);
      sky=vec2(p.x+p.z,p.y)+.18*vec2(ray.x+ray.z,ray.y);
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
  fragmentShader:`
    varying vec2 sky;
    uniform float time;
    float hash(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    float lights(vec2 p){
      vec2 id=floor(p);
      float seed=hash(id);
      vec2 d=fract(p)-.25-.5*vec2(seed,hash(id+8.));
      float r=length(d);
      float pulse=.5+.5*sin(time*(1.4+seed)+seed*91.);
      float star=exp(-65.*min(abs(d.x),abs(d.y))-14.*r);
      return smoothstep(.34,.88,seed)*(.12+pulse*pulse)*
        (3.*exp(-950.*r*r)+.65*exp(-60.*r*r)+star);
    }
    void main(){
      vec2 p=sky*vec2(1.25,2.1);
      float t=time*.055;
      float n=noise(p+vec2(t,0.));
      n=.55*n+.3*noise(p*2.2+n-t)+.15*noise(p*4.8+t);
      vec3 c=mix(vec3(.018,.011,.085),vec3(.24,.13,.55),smoothstep(.18,.76,n));
      c+=vec3(.26,.34,.44)*smoothstep(.4,.86,n+.13*cos(sky.y*1.6-1.));
      c+=vec3(1.,.64,.22)*lights(sky*3.1-vec2(.04,.11)*time);
      c+=vec3(.44,.64,1.)*.48*lights(sky*5.7+vec2(.03,-.08)*time);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
});

export function windowMaterial(material,id){
  if(id==='group36-prototype83'||id==='group36-prototype124')return mist;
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
