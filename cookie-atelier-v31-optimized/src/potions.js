import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function decorate(scene,z){
  const root=new T.Group();
  root.name='Potion counter';
  root.position.set(0,1.365,z);
  const solid=[],lit=[],gold=0xffbf54,paper=0xffdfac,wood=0x9c4929;
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,10,7);
  function put(shape,color,x,y,z,w=1,h=1,d=1,turn=0,tilt=0,glow=false){
    const g=shape.index?shape.toNonIndexed():shape.clone();
    g.scale(w,h,d).rotateZ(tilt).rotateY(turn).translate(x,y,z);
    const tint=new T.Color(color),rgb=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<rgb.length;i+=3)tint.toArray(rgb,i);
    g.setAttribute('color',new T.BufferAttribute(rgb,3));
    g.deleteAttribute('uv');
    (glow?lit:solid).push(g);
  }
  const box=(...a)=>put(cube,...a);
  const oval=(...a)=>put(sphere,...a);
  function vessel(color,x,y,z,profile,n=16){
    put(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),color,x,y,z);
  }
  function band(color,x,y,z,r,h){
    vessel(color,x,y,z,[[r*.91,-h],[r,-h*.6],[r,h*.6],[r*.91,h]],16);
  }
  function gem(x,y,z,r,color){
    put(new T.OctahedronGeometry(r),color,x,y,z,1,1.3,.55);
  }
  // Leather bound volumes with page blocks, gilt spine bands and corner caps.
  const covers=[0x342551,0x136460,0x852039];
  covers.forEach((color,i)=>{
    const a=[-.14,.18,-.08][i],y=.059+i*.118;
    function detail(c,x,v,z,w,h,d){
      box(c,-1.16+x*Math.cos(a)+z*Math.sin(a),y+v,-.06+z*Math.cos(a)-x*Math.sin(a),w,h,d,a);
    }
    detail(paper,0,0,0,.55,.082,.37);
    for(const s of [-1,1]){
      detail(color,0,s*.05,0,.59,.018,.41);
      detail(gold,s*.206,0,.205,.022,.112,.014);
      for(const f of [-1,1])detail(gold,s*.268,.052,f*.18,.058,.019,.052);
    }
    detail(color,0,0,.19,.59,.11,.029);
    detail(gold,0,0,.206,.135,.013,.012);
  });
  for(const a of [-.64,.64])box(gold,-1.16,.36,-.06,.25,.01,.018,a);
  put(new T.OctahedronGeometry(.07),0xbe57ff,-1.16,.38,-.06,1,.52,1);
  for(const [x,h,d] of [[-1.62,.37,-.09],[-1.55,.23,.13]]){
    band(gold,x,.019,d,.106,.018);
    vessel(0xffdfa0,x,0,d,[[.078,.015],[.078,h],[.059,h+.009],[0,h-.008]],12);
    for(let i=0;i<3;i++)oval(paper,x+.073*Math.sin(i-1),h-.022,d+.073*Math.cos(i-1),.014,.03+i*.013,.015);
    oval(0xffbd39,x,h+.068,d,.027,.072,.027,0,-.12,true);
  }
  put(new T.CylinderGeometry(.053,.053,.5,12),paper,-1.03,.055,.26,1,1,1,0,1.48);
  box(0xb52651,-1.03,.055,.26,.042,.112,.112);
  // Hammered copper kettle with a raised rim, handles and three feet.
  const copper=0x803f42;
  for(const x of [-.21,.21,0])oval(0x592738,x,.062,x?.15:-.22,.069,.065,.069);
  vessel(copper,0,0,0,[[0,.048],[.21,.048],[.31,.117],[.385,.25],[.387,.34],[.33,.485],[.36,.516],[.31,.517],[.3,.443]],28);
  band(gold,0,.51,0,.37,.02);
  band(0xe68a48,0,.137,0,.33,.014);
  band(0xe68a48,0,.408,0,.368,.014);
  for(const s of [-1,1]){
    put(new T.TorusGeometry(.103,.022,6,16),gold,s*.401,.39,0);
    oval(gold,s*.36,.34,.085,.052,.052,.045);
  }
  gem(0,.322,.39,.086,gold);
  gem(0,.322,.41,.059,0xc142f7);
  for(const s of [-1,1])gem(s*.117,.32,.372,.021,gold);
  oval(0xea64ff,0,.486,0,.324,.024,.324,0,0,true);
  put(new T.CylinderGeometry(.021,.015,.49,9),wood,.239,.665,-.085,1,1,1,0,-.51);
  oval(wood,.361,.88,-.085,.052,.084,.027,0,-.51);
  // Colored apothecary bottles with stoppers and star sugar.
  const star=new T.CircleGeometry(.042,10);
  const points=star.attributes.position;
  for(let i=2;i<=10;i+=2)points.setXY(i,.46*points.getX(i),.46*points.getY(i));
  for(const [x,d,h,r,c] of [[.82,-.14,.5,.126,0x128875],[1.11,-.19,.62,.115,0x6d36ac],[.66,.095,.327,.104,0xce2355],[1.54,-.09,.398,.167,0x376478]]){
    const jar=x>1.4,neck=jar?r*.88:.045;
    vessel(c,x,0,d,[[0,0],[r*.76,0],[r,.046],[r,h*.54],[r*.87,h*.66],[neck,h*.77],[neck,h*.91],[0,h*.91]],12);
    band(gold,x,h*.87,d,neck+.014,.018);
    put(new T.CylinderGeometry(neck,neck*.89,h*.12,12),wood,x,h*.96,d);
    if(!jar){
      box(paper,x,h*.34,d+r,.117,.096,.008);
      gem(x,h*.34,d+r+.006,.026,gold);
    }else for(let i=0;i<7;i++){
      const a=(i%3-1)*.68;
      put(star,i%2?paper:gold,x+r*Math.sin(a),.068+.076*Math.floor(i/3),d+r*Math.cos(a),1,1,1,a);
    }
  }
  // One transparent surface carries soft contact shadows and the recipe.
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=256;
  const ctx=canvas.getContext('2d');
  ctx.translate(512,128);ctx.scale(280,280);
  for(const [x,d,w,h] of [[0,0,.55,.45],[-1.16,-.06,.59,.37],[-1.57,0,.26,.36],[-1,.26,.4,.122],[.86,0,.55,.43],[1.52,-.08,.31,.32]]){
    ctx.save();ctx.translate(x,d);ctx.scale(w,h);
    const grad=ctx.createRadialGradient(0,0,.3,0,0,1);
    grad.addColorStop(0,'#290919ac');grad.addColorStop(1,'#29091900');
    ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  ctx.translate(1.19,.224);ctx.rotate(-.14);
  ctx.fillStyle='#ffe1a6';ctx.fillRect(-.26,-.157,.52,.314);
  ctx.fillStyle='#6b3225';
  ctx.scale(.001,.001);ctx.font='italic bold 51px serif';ctx.fillText('Luna ✧',-184,-81);
  ctx.lineWidth=4;ctx.strokeStyle='#96512b';
  for(let j=0;j<5;j++){
    ctx.beginPath();
    for(let i=0;i<325-j*19;i+=3)ctx.lineTo(i-183,j*34-43+6*Math.sin(i*.38+j)+4*Math.sin(i*.16));
    ctx.stroke();
  }
  const decal=new T.Mesh(new T.PlaneGeometry(1024/280,256/280),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,toneMapped:false}));
  decal.material.map.colorSpace=T.SRGBColorSpace;
  decal.rotation.x=-Math.PI/2;decal.position.y=.004;root.add(decal);
  // Quill in an ink pot.
  vessel(0x342043,1.61,0,.23,[[.075,0],[.075,.074],[.05,.1],[.05,.135],[0,.135]],10);
  band(gold,1.61,.13,.23,.057,.011);
  oval(0xc55ace,1.47,.355,.23,.063,.22,.015,0,.56);
  box(gold,1.47,.34,.249,.009,.524,.009,0,.56);
  const body=new T.Mesh(mergeGeometries(solid),new T.MeshStandardMaterial({vertexColors:true,roughness:.51,metalness:.19}));
  body.receiveShadow=true;
  root.add(body,new T.Mesh(mergeGeometries(lit),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})));
  const bubbles=new T.InstancedMesh(sphere,new T.MeshBasicMaterial({color:0xffc2ff,toneMapped:false}),10);
  const m=new T.Matrix4();

  root.add(bubbles);
  // Soft additive wisps share one small gradient and one draw call.
  const haze=document.createElement('canvas');
  haze.width=haze.height=64;
  const brush=haze.getContext('2d'),fade=brush.createRadialGradient(32,32,0,32,32,32);
  fade.addColorStop(0,'#ff97eeaa');
  fade.addColorStop(.6,'#e45aed42');
  fade.addColorStop(1,'#cb42f200');
  brush.fillStyle=fade;
  brush.fillRect(0,0,64,64);
  const steam=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(haze),transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,opacity:.36,toneMapped:false
  }),8);
  const pos=new T.Vector3(),scale=new T.Vector3();
  steam.boundingSphere=new T.Sphere(new T.Vector3(0,.8,0),1);
  bubbles.boundingSphere=steam.boundingSphere;
  root.add(steam);
  scene.add(root);
  return (t,camera)=>{
    root.visible=camera.position.distanceToSquared(root.position)<49;
    if(!root.visible)return;
    for(let i=0;i<10;i++){
      const f=(t*.56+i*.37)%1,r=(i%2?.037:.018)*Math.sin(f*Math.PI);
      m.makeScale(r,r,r).setPosition(.213*Math.sin(i*4+t*.4),.49+f*f*(i%2?.13:.55),.14*Math.cos(i*7));
      bubbles.setMatrixAt(i,m);
    }
    bubbles.instanceMatrix.needsUpdate=true;
    for(let i=0;i<8;i++){
      const f=(t*.36+i/8)%1;
      pos.set(.14*Math.sin(i*5+t*2),.52+f*.52,.09*Math.cos(i*3+t));
      scale.set(.37,.59,1).multiplyScalar(Math.sin(Math.PI*f));
      steam.setMatrixAt(i,m.compose(pos,camera.quaternion,scale));
    }
    steam.instanceMatrix.needsUpdate=true;
  };
}
