import * as T from 'three';

export function createNightTown(){
  const town=new T.Group();
  town.name='Moonlit medieval town';

  const sky=new T.Mesh(new T.SphereGeometry(79,24,12),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{
      horizon:{value:new T.Color('#514963')},
      zenith:{value:new T.Color('#16182e')},
      moonDirection:{value:new T.Vector3(.12,.19,-1).normalize()}
    },
    vertexShader:'varying vec3 direction; void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:[
      'varying vec3 direction;',
      'uniform vec3 horizon,zenith,moonDirection;',
      'void main(){',
      ' vec3 ray=normalize(direction);',
      ' vec3 col=mix(horizon,zenith,smoothstep(-.05,.63,ray.y));',
      ' float moon=distance(ray,moonDirection);',
      ' col+=vec3(.25,.17,.09)*exp(-moon*moon*200.);',
      ' float disk=1.-smoothstep(.027,.029,moon);',
      ' float light=1.-.13*smoothstep(.002,.022,distance(ray,moonDirection+vec3(.008,.003,0.)));',
      ' gl_FragColor=vec4(mix(col,vec3(1.,.86,.61)*light,disk),1.);',
      ' #include <colorspace_fragment>',
      '}'
    ].join('\n')
  }));
  sky.renderOrder=-10;
  town.add(sky);

  let seed=21509;
  const random=()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
  const positions=[],starColors=[];
  for(let i=0;i<1500;i++){
    const azimuth=random()*Math.PI*2,y=.055+random()*.93;
    const r=Math.sqrt(1-y*y)*72;
    positions.push(Math.cos(azimuth)*r,y*72,Math.sin(azimuth)*r);
    const brightness=.23+random()*.69;
    starColors.push(brightness*.82,brightness*.85,brightness);
  }
  const stars=new T.BufferGeometry();
  stars.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  stars.setAttribute('color',new T.Float32BufferAttribute(starColors,3));
  town.add(new T.Points(stars,new T.PointsMaterial({vertexColors:true,size:1.35,sizeAttenuation:false,toneMapped:false})));

  const box=new T.BoxGeometry(),roof=new T.BufferGeometry();
  const lowLeft=[-.5,0,.5],lowRight=[.5,0,.5],front=[0,1,.5];
  const backLeft=[-.5,0,-.5],backRight=[.5,0,-.5],back=[0,1,-.5];
  roof.setAttribute('position',new T.Float32BufferAttribute([
    ...lowLeft,...lowRight,...front,...backRight,...backLeft,...back,
    ...lowLeft,...front,...back,...lowLeft,...back,...backLeft,
    ...front,...lowRight,...backRight,...front,...backRight,...back
  ],3));
  const roofColors=[];
  for(const [shade,count] of [[.70,3],[.56,3],[1,6],[.68,6]]){
    for(let i=0;i<count;i++)roofColors.push(shade,shade,shade);
  }
  roof.setAttribute('color',new T.Float32BufferAttribute(roofColors,3));

  const boxes=[],roofs=[];
  const rotation=new T.Quaternion(),roll=new T.Quaternion(),origin=new T.Vector3(),scale=new T.Vector3();
  const vertical=new T.Vector3(0,1,0),sideways=new T.Vector3(0,0,1);
  function piece(batch,color,x,y,z,w,h,d,yaw=0,tilt=0){
    rotation.setFromAxisAngle(vertical,yaw);
    if(tilt)rotation.multiply(roll.setFromAxisAngle(sideways,tilt));
    batch.push({matrix:new T.Matrix4().compose(origin.set(x,y,z),rotation,scale.set(w,h,d)),color});
  }
  const walls=[0x6b5666,0x8a686b,0x665a77,0x8d7074,0x584b63];
  const tiles=[0x623c50,0x4d4665,0x623a43,0x4c4358];
  function house(x,z,yaw,w,h,d,ridge){
    const sin=Math.sin(yaw),cos=Math.cos(yaw);
    const local=(batch,color,offset,y,depth,width,height,length,tilt=0)=>
      piece(batch,color,x+offset*cos+depth*sin,y,z-offset*sin+depth*cos,width,height,length,yaw,tilt);
    const ground=-.26,wall=walls[Math.floor(random()*walls.length)];
    const tile=tiles[Math.floor(random()*tiles.length)],timber=0x3e2f43;
    local(boxes,wall,0,ground+h/2,0,w,h,d);
    local(roofs,tile,0,ground+h,0,w+.25,ridge,d+.23);
    local(boxes,tile,w*.27,ground+h+ridge*.55,-d*.12,.26,ridge*.86,.31);
    const facade=d/2+.025;
    local(boxes,timber,0,ground+h-.1,facade,w,.083,.065);
    local(boxes,timber,0,ground+h*.43,facade,w,.075,.065);
    for(const sign of [-1,1]){
      local(boxes,timber,sign*w*.45,ground+h*.53,facade,.077,h*.94,.059);
      local(boxes,timber,sign*w*.35,ground+h*.76,facade,.066,h*.42,.06,sign*.48);
      const frameX=sign*w*.25,windowY=ground+h*.65;
      local(boxes,timber,frameX,windowY,facade+.046,.34,.44,.075);
      local(boxes,sign===1?0xffc16d:0xffdc92,frameX,windowY,facade+.089,.246,.326,.035);
      local(boxes,timber,frameX,windowY,facade+.111,.027,.34,.027);
      local(boxes,timber,frameX,windowY+.024,facade+.111,.25,.025,.027);
      local(boxes,0xffedac,frameX+.047,windowY-.086,facade+.135,.034,.086,.018);
    }
    local(boxes,0x382b3c,0,ground+.41,facade,.49,.82,.097);
  }
  for(const [index,x] of [-14,-10.8,-7.3,-3.75,-.25,3.25,7,10.4,14].entries()){
    house(x,-8.6+(index%3)*.53,.05*(index%3-1),2.18+random()*.57,1.42+random()*.61,1.6+random()*.58,.68+random()*.35);
    house(x+1.3,-14.5+(index%2)*.7,-.12,2.4+random()*.38,1.62+random()*.55,1.8,.81);
  }
  for(const [index,z] of [-5.4,-2.1,1.3,4.7,8.3].entries()){
    house(8.3+(index%2)*.77,z,-Math.PI/2,2.3+random()*.47,1.54+random()*.45,1.9,.78);
    house(13.1+(index%2)*.75,z+1.45,-Math.PI/2,2.4,1.75+random()*.54,1.95,.92);
  }

  const ground=new T.Mesh(new T.PlaneGeometry(140,140),new T.MeshBasicMaterial({color:0x363042,toneMapped:false}));
  ground.rotation.x=-Math.PI/2;
  ground.position.y=-.28;
  town.add(ground);
  const stones=[0x554752,0x524655,0x63505a,0x493e4d];
  for(let row=0;row<13;row++)for(let col=0;col<27;col++){
    piece(boxes,stones[Math.floor(random()*stones.length)],-10+col*.75+(row%2)*.34,-.265,-3.22-row*.44,.67,.055,.37,random()*.13);
  }
  for(let row=0;row<15;row++)for(let col=0;col<8;col++){
    piece(boxes,stones[Math.floor(random()*stones.length)],4.08+col*.48,-.266,-2.65+row*.55,.42,.053,.49,random()*.15);
  }
  for(const [x,z] of [[-5.15,-5.3],[-1.06,-5.65],[2.65,-6.4],[6.1,-2.25],[6.2,1.36]]){
    piece(boxes,0x3d2c41,x,.49,z,.092,1.46,.093);
    piece(boxes,0x634154,x,1.22,z,.29,.11,.29);
    piece(boxes,0xffc476,x,1.42,z,.225,.32,.225);
    piece(boxes,0xffecac,x,1.4,z,.14,.20,.24);
    piece(boxes,0x654050,x,1.64,z,.31,.125,.31);
  }

  function addBatch(geometry,items,vertexColors=false){
    const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({
      vertexColors,toneMapped:false,side:vertexColors?T.DoubleSide:T.FrontSide
    }),items.length);
    const color=new T.Color();
    items.forEach((item,index)=>{
      mesh.setMatrixAt(index,item.matrix);
      mesh.setColorAt(index,color.setHex(item.color));
    });
    town.add(mesh);
  }
  addBatch(box,boxes);
  addBatch(roof,roofs,true);
  return town;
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
