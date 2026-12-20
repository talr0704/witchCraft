import {guidedEntry,startGuide,updateGuide} from './welcome.js?v=walk1';
import {ceiling,rafters} from './ceiling.js?v=plaster-1';
import {span,depth,cabinetShift,tableShift,displayX,displayZ,windowCenters} from './layout.js?v=3';
import {createDoorMist,windowMaterial,mist,advanceMist} from './night-town.js?v=mist';
import {openBook,consumeDeliveryCelebration} from './shop-orders.js?v=feedback2';
import {createBakerPlayer} from './baker-player.js?v=portrait1';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'}),loader=new GLTFLoader(),world=new T.Group(),interactive=new T.Group();
scene.background=new T.Color('#343047');renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;document.body.append(renderer.domElement);scene.add(world,interactive,new T.HemisphereLight(0xffdcc7,0x926589,.53));
const sun=new T.DirectionalLight(0xffca89,1.85);sun.position.set(-5,10,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);const fill=new T.DirectionalLight(0xc8b5ff,.48);fill.position.set(5,5,-4);scene.add(fill);const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;pmrem.dispose();scene.environmentIntensity=.32;
const camera=new T.PerspectiveCamera(46,innerWidth/innerHeight,.035,30);
// Orbit a separate camera so wall limits never change the preferred distance.
const orbit=camera.clone(),controls=new OrbitControls(orbit,renderer.domElement);
const portraitPhone=matchMedia('(pointer:coarse) and (orientation:portrait) and (max-width:790px)').matches;
const spawn=guidedEntry?new T.Vector3(-.53,.06,.35):portraitPhone?new T.Vector3(.17,.06,4.15):new T.Vector3(.06,.06,-2.02);
controls.target.copy(spawn).y+=1.54;
const initialView=guidedEntry?new T.Vector3(0,1.42,-3.6):portraitPhone?new T.Vector3(0,.94,-3.7):innerWidth<innerHeight?new T.Vector3(.18,.94,3.5):new T.Vector3(-1.52,0,2.94);
orbit.position.copy(controls.target).add(initialView.setLength(3.9));
controls.enableDamping=true;
controls.enablePan=false;
controls.enableZoom=true;
controls.minDistance=3.6;
controls.maxDistance=4.55;
controls.zoomSpeed=.65;
controls.minPolarAngle=T.MathUtils.degToRad(68);
controls.maxPolarAngle=T.MathUtils.degToRad(110);
controls.rotateSpeed=.55;
controls.dampingFactor=.12;
const offset=new T.Vector3(),look=new T.Vector3();
let violet,followScale=1;
function updateCamera(dt=0){
  controls.update();
  const eye=controls.target;
  offset.subVectors(orbit.position,eye);
  const limit=(v,d,min,max)=>d>0?(max-v)/d:d<0?(min-v)/d:Infinity;
  const clearance=Math.min(1,limit(eye.x,offset.x,-3.58*span,3.58*span),limit(eye.z,offset.z,-2.58*depth,3.04*depth));
  // Respect walls immediately, then ease back out as space opens up.
  followScale=Math.min(clearance,T.MathUtils.damp(followScale,clearance,6,dt));
  camera.position.copy(eye).addScaledVector(offset,followScale);
  look.copy(camera.position).sub(offset);
  look.y-=offset.length()*.095;
  camera.lookAt(look);
  if(violet)violet.visible=offset.length()*followScale>.48;
}
updateCamera();
const quality=new URLSearchParams(location.search).get('quality');
const light=quality==='light'||(quality!=='detail'&&(
  matchMedia("(pointer:coarse)").matches||navigator.connection?.saveData||navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4));
let sharp=false,fastFrames=0,slowFrames=0;
function adaptResolution(dt){
  if(light||document.hidden)return;
  if(!sharp){
    fastFrames=dt<.021?fastFrames+1:0;
    if(fastFrames<120||innerWidth*innerHeight>=2100000)return;
  }else{
    slowFrames=dt>.031?slowFrames+1:0;
    if(slowFrames<12)return;
  }
  sharp=!sharp;
  fastFrames=slowFrames=0;
  resizeView();
}
function resizeView(){
  camera.aspect=innerWidth/innerHeight;
  camera.fov=46+Math.min(20,Math.max(0,1-camera.aspect)*38);
  camera.updateProjectionMatrix();
  renderer.setDrawingBufferSize(innerWidth,innerHeight,Math.min(sharp?1.2:1,Math.sqrt(2100000/(innerWidth*innerHeight))));
  renderer.domElement.style.width=innerWidth+'px';
  renderer.domElement.style.height=innerHeight+'px';
}
addEventListener('resize',resizeView);
resizeView();

const shell=new T.Group();
shell.scale.set(span,1,depth);
scene.add(shell);
const doorway=createDoorMist(shell);
const batches=[];
const loadLight=()=>loader.loadAsync('./shop.glb?v=1');
const model=light?loadLight():loader.loadAsync('./shop-detail.glb?v=1').catch(loadLight);

const drawers=[],counterDrawers=[{open:false,offset:0,items:[]},{open:false,offset:0,items:[]},{open:false,offset:0,items:[]}];let pointerStart;
// Exact descendants of the three original make_counter() drawer roots, mapped
// from family-103's captured hierarchy to optimized prototype + instance IDs.
const counterDrawerKeys=[
new Set(['group103-prototype65:0','group103-prototype66:0','group103-prototype67:0','group103-prototype68:0','group103-prototype69:0','group103-prototype70:0','group103-prototype71:0','group103-prototype72:0','group103-prototype73:0','group103-prototype74:0','group103-prototype75:0','group103-prototype76:0','group103-prototype77:0','group103-prototype77:1']),
new Set(['group103-prototype78:0','group103-prototype79:0','group103-prototype80:0','group103-prototype81:0','group103-prototype82:0','group103-prototype83:0','group103-prototype84:0','group103-prototype85:0','group103-prototype86:0','group103-prototype87:0','group103-prototype75:1','group103-prototype76:1','group103-prototype77:2','group103-prototype77:3']),
new Set(['group103-prototype88:0','group103-prototype89:0','group103-prototype90:0','group103-prototype91:0','group103-prototype92:0','group103-prototype93:0','group103-prototype94:0','group103-prototype73:1','group103-prototype95:0','group103-prototype96:0','group103-prototype75:2','group103-prototype76:2','group103-prototype77:4','group103-prototype77:5'])];
// The adaptive exporter wrote Blender world matrices as row-major arrays.
// Convert the Blender basis (Z-up) back to the glTF/Three basis (Y-up):
// M_three = C⁻¹ × M_blender × C, with C = rotateX(+90°).
// Confirmed against source node 0: Blender (-3.7825, 3, .2) →
// source glTF (-3.7825, .2, -3).
const threeToBlender=new T.Matrix4().makeRotationX(Math.PI/2),blenderToThree=threeToBlender.clone().invert();
const matrix=a=>blenderToThree.clone().multiply(new T.Matrix4().set(...a)).multiply(threeToBlender);
// Seven captured prototypes form each finalColumn().  Move their placement
// matrices together, not the arches: rear columns move toward +Z, right-wall
// columns toward -X.  This opens a deliberate, readable reveal at each joint.
const supportColumnParts=new Set(['group36-prototype46','group36-prototype47','group36-prototype48','group36-prototype49','group36-prototype50','group36-prototype51','group36-prototype52']);
function advanceSupportColumns(){for(const asset of manifest.assets){if(!supportColumnParts.has(asset.id))continue;for(const p of asset.placement_matrices){const x=p[3],z=-p[7];if(Math.abs(z+2.72)<.08)p[7]-=.14;else if(Math.abs(x-3.72)<.08)p[3]-=.14}}}
const counterForwardShift=.97;
const entranceCenter=new T.Vector3(-3*span,1.48,-2.66*depth);
// Group 104 contains both the table and the book. Its front starts at Blender -Y.
const bookTableCenter=new T.Vector3(-.35,-.69,0);
const bookTableDestination=new T.Vector3(.17,-2.17-tableShift,0);
const bookTableAngle=Math.PI;
// Scale only the covers, pages and binding around the lower contact with the sloped stand.
const bookPivot=new T.Vector3(-.35,-.31,1.417);
const shrinkBook=new T.Matrix4().makeTranslation(bookPivot)
  .multiply(new T.Matrix4().makeScale(.9,.9,.9))
  .multiply(new T.Matrix4().makeTranslation(bookPivot.clone().negate()));
const displayTransform=new T.Matrix4().makeTranslation(displayX,-displayZ,0)
  .multiply(new T.Matrix4().makeRotationZ(Math.PI/2))
  .multiply(new T.Matrix4().makeTranslation(-2.55,-1.65,0));
const bookTableTransform=new T.Matrix4().makeTranslation(bookTableDestination.x,bookTableDestination.y,0)
  .multiply(new T.Matrix4().makeRotationZ(bookTableAngle))
  .multiply(new T.Matrix4().makeTranslation(-bookTableCenter.x,-bookTableCenter.y,0));
function arrangeShop(){
  // Capture groups 64–102 are the two entrance railings and the three steps.
  manifest.assets=manifest.assets.filter(({group})=>group<64||group>102);
  // Group 103 is the low counter. Group 106 is the Best Seller display,
  // including its pedestal, glass dome and sign.
  for(const asset of manifest.assets){
    if(asset.group===103){
      for(const placement of asset.placement_matrices)placement[7]-=counterForwardShift;
    }
    if(asset.group===104||asset.group===106){
      const part=Number(asset.id.split('prototype')[1]);
      const transform=asset.group===106?displayTransform:bookTableTransform.clone();
      if(asset.group===104&&part>=26&&part<=103)transform.multiply(shrinkBook);
      asset.placement_matrices=asset.placement_matrices.map(placement=>
        transform.clone().multiply(new T.Matrix4().set(...placement)).transpose().toArray());
    }
  }
}
function registerCounterDrawer(batch,index,base){const key=`${batch.asset.id}:${index}`;for(let slot=0;slot<counterDrawerKeys.length;slot++)if(counterDrawerKeys[slot].has(key)){const drawer=counterDrawers[slot];
drawer.items.push({batch,index,base});
if(drawer.offset){
  const initial=base.clone();
  initial.elements[14]+=drawer.offset;
  batch.inst.setMatrixAt(index,initial);
}return}}
// Prototype ranges are the original captured assemblies. Some cabinet door
// ornaments share a prototype, so assign each instance to its own leaf.
const fixtureMotion=[
  {name:'Best Seller dome',items:[],amount:0,open:false,transform:(m,t)=>m.makeTranslation(0,.69*t,0)},
  ...[-1.59,.51].map((x,i)=>{
    const hinge=new T.Matrix4().makeTranslation(x,0,-1.68+counterForwardShift);
    const inverse=hinge.clone().invert();
    const swing=new T.Matrix4();
    return {name:i===0?'left cabinet door':'right cabinet door',items:[],amount:0,open:false,
      transform:(m,t)=>m.copy(hinge).multiply(swing.makeRotationY((i===0?-1:1)*1.48*t)).multiply(inverse)};
  })
];
function registerFixturePart(batch,index,base){
  const {group,id}=batch.asset;
  const prototype=Number(id.split('prototype')[1]);
  let motion;
  if(group===106&&prototype>=30&&prototype<=33)motion=fixtureMotion[0];
  if(group===103&&prototype>=39&&prototype<=64){
    // The left arch halves have their offsets baked into the mesh, so their
    // placement origin is zero just like the right arch halves (63 and 64).
    const leftArch=prototype===51||prototype===52;
    motion=fixtureMotion[leftArch||base.elements[12]<-.54?1:2];
  }
  if(!motion)return;
  (batch.fixtureParts??=[])[index]=motion;
  motion.items.push({inst:batch.inst,index,base});
  const transform=motion.transform(new T.Matrix4(),motion.amount);
  batch.inst.setMatrixAt(index,transform.multiply(base));
}
const fixtureTransform=new T.Matrix4(),fixtureMatrix=new T.Matrix4();
function updateFixtures(dt){
  for(const motion of fixtureMotion){
    const target=Number(motion.open);
    if(motion.amount===target)continue;
    motion.amount=T.MathUtils.damp(motion.amount,target,9,dt);
    if(Math.abs(motion.amount-target)<.001)motion.amount=target;
    motion.transform(fixtureTransform,motion.amount);
    for(const {inst,index,base} of motion.items){
      inst.setMatrixAt(index,fixtureMatrix.multiplyMatrices(fixtureTransform,base));
      inst.instanceMatrix.needsUpdate=true;
      inst.boundingBox=null;inst.boundingSphere=null;
    }
  }
}
// The side masonry shares prototypes with the entrance. Select individual
// side bricks, then turn the arch, trim and glazing inward as one wall.
// Center the board in the visible opening after the corner post moved inward.
const boardCenter=(-2.58-.95)/2;
const boardFit=new T.Matrix4().makeTranslation(cabinetShift,1.5,boardCenter*depth)
  .multiply(new T.Matrix4().makeScale(1,1.18,1.18))
  .multiply(new T.Matrix4().makeTranslation(0,-1.42,-2));
const windowCenter=(1.05+2.95)/2;
// Keep glass and trim at their original distance from the wall.
const windowFit=new T.Matrix4().makeTranslation(0,1.8,windowCenter)
  .multiply(new T.Matrix4().makeScale(1,.8,.8))
  .multiply(new T.Matrix4().makeTranslation(0,-1.85,1.55));
const opposite=new T.Matrix4().makeRotationY(Math.PI);
function wallCopies(asset,bases){
  if(asset.group!==36)return [];
  const part=Number(asset.id.split('prototype')[1]);

  if(part>=82&&part<=123){
    return windowCenters.flatMap(center=>bases.map(base=>{
      const copy=opposite.clone().multiply(base);
      copy.elements[14]+=center-1.55;
      return copy;
    }));
  }
  if(part>=69&&part<=81)return bases.map(m=>opposite.clone().multiply(m));
  if(part>45)return [];
  return bases.filter(m=>m.elements[12]>3.95).map(m=>opposite.clone().multiply(m));
}

const footprint=new T.Matrix4().makeScale(span,1,depth);
// Keep the entrance end fixed and run the planks under the rear bricks.
const floorFit=footprint.clone().multiply(new T.Matrix4().makeTranslation(0,0,.075))
  .multiply(new T.Matrix4().makeScale(1,1,1.025));
// Keep the parchment continuous across its curved edges. The exported
// beveled face folds across the lettering on both shop quality levels.
function parchmentGeometry(){
  const outline=new T.Shape();
  outline.moveTo(-.39,-.087);
  outline.quadraticCurveTo(0,.041,.39,-.087);
  outline.lineTo(.39,.087);
  outline.quadraticCurveTo(0,.215,-.39,.087);
  outline.closePath();
  const paper=new T.ExtrudeGeometry(outline,{
    depth:.039,curveSegments:36,bevelSegments:3,bevelSize:.003,bevelThickness:.003
  }).translate(0,0,-.009);
  const uv=paper.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+.4)/.8,(uv.getY(i)+.1)/.27);
  return paper;
}
const shop=(await model).scene;
if(portraitPhone)document.querySelector('#oven').style.setProperty('--loaded','53%');
const manifest={assets:shop.children.map(mesh=>mesh.userData.shopAsset)};
advanceSupportColumns();
arrangeShop();
for(const mesh of shop.children){
  const asset=mesh.userData.shopAsset;
  // One post at the intersection of the two inset support lines.
  // Drop the side-wall duplicate and its trim, keeping the arch spans intact.
  const column=supportColumnParts.has(asset.id);
  const trim=asset.id==='group36-prototype53'||asset.id==='group36-prototype57';
  const bases=[];
  for(const placement of asset.placement_matrices){
    const base=matrix(placement);
    const {12:x,14:z}=base.elements;
    if((column||trim)&&x>3.3&&z<-2.3){
      if(z<-2.7)continue;
      base.elements[12]-=.37;
    }
    bases.push(base);
  }
  const part=Number(asset.id.split("prototype")[1]);
  const placements=asset.group===36&&(part===67||part===68)
    ?rafters(bases,part):bases.concat(wallCopies(asset,bases));
  // Shift the original window only after making the opposite wall copies.
  if(asset.group===36&&part>=82&&part<=123){
    for(const base of bases)base.premultiply(windowFit);
  }
  const geometry=asset.id==="group107-prototype10"?parchmentGeometry():mesh.geometry;
  const inst=new T.InstancedMesh(geometry,windowMaterial(mesh.material,asset.id),placements.length);
  const batch={inst,asset,instances:asset.instances};
  inst.userData.batch=batch;
  placements.forEach((base,index)=>{
    // Bake the footprint into the floor, architecture and entrance matrices
    // so picking and animated door parts remain in world coordinates.
    if(supportColumnParts.has(asset.id)){
      // Move each column to its enlarged bay without stretching its profile.
      base.elements[12]*=span;
      base.elements[14]*=depth;
    }else if(asset.group<=63||asset.group===105||asset.group===109){
      base.premultiply(asset.group>=5&&asset.group<=34?floorFit:footprint);
    }
    if(asset.group===107){
      base.premultiply(boardFit);
    }
    inst.setMatrixAt(index,base);
    registerCounterDrawer(batch,index,base);
    registerFixturePart(batch,index,base);
  });
  inst.matrixAutoUpdate=false;
  world.add(inst);
  batches.push(batch);
}
shop.clear();
function closeBakery(){
  const brick=batches.find(b=>b.asset.id==='group36-prototype4').inst;
  // Reuse a single low-detail brick for staggered courses across the solid wall.
  const blocks=new T.InstancedMesh(brick.geometry,brick.material,125);
  const transform=new T.Matrix4();
  let count=0;
  for(let row=0;row<10;row++){
    for(let column=0;column<12+row%2;column++){
      const left=Math.max(-4.08,-4.08+(column-.5*(row%2))*.68);
      const right=Math.min(4.08,-4.08+(column+1-.5*(row%2))*.68);
      transform.makeScale((right-left-.018)/.654,1,1);
      transform.setPosition((left+right)/2,.2+.35*row,3.23);
      blocks.setMatrixAt(count++,transform);
    }
  }
  shell.add(blocks);
  // Recessed mortar closes seams between the rounded bricks and the floor.
  const mortar=new T.MeshStandardMaterial({color:0xb59a89,roughness:1});
  function fill(x,y,z,w,h,d){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mortar);
    mesh.position.set(x,y,z);
    shell.add(mesh);
  }
  fill(0,1.79,3.36,8.3,3.66,.3);
  // Behind the glazing and the doorway, never in front of their scenery.
  fill(0,1.77,-3.21,8.3,3.6,.12);
  fill(4.19,1.78,.05,.08,3.64,6.4);
  const underlay=new T.Mesh(new T.BoxGeometry(8.17,.04,6.18),
    new T.MeshStandardMaterial({color:0x85412a}));
  underlay.position.set(0,-.035,.07);
  shell.add(underlay);
  // The panes and their scenery sit just inside the brick face. Close the
  // original opening behind them, including the strip exposed by the shift.
  const patch=new T.InstancedMesh(brick.geometry,brick.material,58);
  for(let row=0;row<7;row++){
    const split=row%2?1.44:1.66;
    for(const [i,a,b] of [[0,.96,split],[1,split,2.14]]){
      transform.makeRotationY(Math.PI/2).scale(new T.Vector3((b-a-.015)/.654,1,1));
      transform.setPosition(-4,.9+.35*row,(a+b)/2);
      patch.setMatrixAt(2*row+i,transform);
      transform.setPosition(4,.9+.35*row,-(a+b)/2);
      patch.setMatrixAt(14+2*row+i,transform);
    }
  }
  // Staggered side courses stop at different distances from the corners.
  let next=28;
  function endBrick(x,row,start,end){
    transform.makeRotationY(Math.PI/2).scale(new T.Vector3((end-start-.014)/.654,1,1));
    transform.setPosition(x,.2+.35*row,(start+end)/2);
    patch.setMatrixAt(next++,transform);
  }
  for(let row=0;row<10;row++){
    if(row%2){
      endBrick(4,row,2.555,3.17);
      endBrick(-4,row,-3.10,-2.555);
    }
    endBrick(-4,row,row%2?2.86:2.99,3.17);
    endBrick(4,row,-3.10,row%2?-2.86:-2.99);
  }
  shell.add(patch);

  const upper=new T.InstancedMesh(brick.geometry,brick.material,30);
  let index=0;
  // Recessed infill behind the curved window shoulders. The glass is at
  // z=-2.75 and the open-door panorama at -2.92, closer than these bricks.
  for(let row=0;row<5;row++){
    for(let col=0;col<6;col++){
      transform.makeTranslation((col-2.5)*.68+(row%2)*.2,1.95+.35*row,-3.12);
      upper.setMatrixAt(index++,transform);
    }
  }
  shell.add(upper);
  ceiling(shell,span,mist);
  fill(-4.09,1.78,.05,.16,3.64,6.4);
  fill(4.09,1.78,.05,.16,3.64,6.4);

}
closeBakery();

// The cabinet is intentionally loaded once from the approved Medium asset, not
// duplicated through the captured environment candidates. Its three exported
// drawer roots keep their independent local pivots and click interaction.
function styleTallCabinet(cabinet){const done=new Set(),windowWood='#b65b32';cabinet.traverse(o=>{if(!o.isMesh)return;for(const mat of Array.isArray(o.material)?o.material:[o.material]){if(done.has(mat))continue;done.add(mat);/* The cabinet wood deliberately uses the approved window-frame caramel. COLOR_0/AO are disabled only here because they contain the obsolete dark cabinet palette; normalMap retains the carved relief. */if(/^Material_3\./.test(mat.name)){mat.map=null;mat.aoMap=null;mat.vertexColors=false;mat.color.set('#fffefa');mat.emissive.set('#ffffff');mat.emissiveIntensity=.10;mat.roughness=.46;mat.needsUpdate=true;continue}if(/^Material_[024]\./.test(mat.name)){mat.map=null;mat.aoMap=null;mat.vertexColors=false;mat.color.set(windowWood);mat.roughness=.70;mat.needsUpdate=true}}})}
// Share geometry and materials, but keep wall decor independent of cabinet loading.
function createShelfDecor(){
  const matte=new T.MeshStandardMaterial({roughness:.65});
  const glaze=new T.MeshStandardMaterial({roughness:.28});
  const batches=new Map();
  const disc=new T.CylinderGeometry(1,1,1,light?8:16);
  const frosting=new T.SphereGeometry(1,light?8:14,light?5:9);
  const label=new T.BoxGeometry(1,1,1);
  const bottle=new T.LatheGeometry([
    [0,0],[.072,0],[.09,.041],[.087,.114],[.035,.167],[.033,.221],[0,.221]
  ].map(([radius,height])=>new T.Vector2(radius,height)),light?8:16);
  const tilt=new T.Matrix4();
  const place=(geometry,material,color,x,y,z,sx,sy,sz,angle=0)=>{
    if(!batches.has(geometry))batches.set(geometry,{material,items:[]});
    const matrix=new T.Matrix4().makeRotationX(angle).multiply(tilt.makeScale(sx,sy,sz)).setPosition(x,y,z);
    batches.get(geometry).items.push({color,matrix});
  };

  const ivory=0xffeac4,gold=0xe7b05e,cocoa=0x975035;
  const colors=[0xa83c70,0xc15e38,0x318e87,0x734da0];

  function flush(parent,name){
    const props=new T.Group();
    props.name=name;
    const tint=new T.Color();
    for(const [geometry,{material,items}] of batches){
      const mesh=new T.InstancedMesh(geometry,material,items.length);
      items.forEach(({matrix,color},index)=>{
        mesh.setMatrixAt(index,matrix);
        mesh.setColorAt(index,tint.setHex(color));
      });
      props.add(mesh);
    }
    parent.add(props);
    batches.clear();
    return props;
  }

  // Rear brick wall, facing -Z.
  const board=(color,x,y,z,w,h,d)=>place(label,matte,color,x,y,z,w,h,d);
  const spines=[0x643658,0x257575,0x914436,0x493f76,0xbb6353,0x42604e];
  function books(start,y,count,seed){
    let edge=start;
    for(let i=0;i<count;i++){
      const n=i+seed,w=.089+.014*(n%4),h=.28+.032*((n*3)%5);
      const x=edge+w/2;
      board(spines[n%6],x,y+h/2,2.925,w,h,.22);
      board(ivory,x,y+h-.009,2.945,w-.016,.009,.164);
      for(const dy of [.049,h-.052])board(gold,x,y+dy,2.812,w-.005,.012,.009);
      if(n%2===0)board(ivory,x,y+h*.55,2.811,w*.56,.05,.01);
      edge+=w+.009;
    }
  }
  function stack(x,y,seed){
    for(let i=0;i<3;i++){
      const w=.41-i*.035,base=y+i*.087,cover=spines[(i+seed)%6];
      board(ivory,x,base+.043,2.93,w-.022,.063,.21);
      for(const dy of [.006,.08])board(cover,x,base+dy,2.93,w,.012,.23);
      board(cover,x-w/2+.008,base+.043,2.93,.016,.08,.23);
    }
  }
  function elixir(x,y,n){
    const h=[1.2,1.56,1.36][n%3],w=n%2?1.06:1.28;
    place(bottle,glaze,colors[n%4],x,y,2.92,w,h,w);
    place(disc,matte,gold,x,y+.193*h,2.92,.038*w,.019,.038*w);
    place(disc,matte,cocoa,x,y+.226*h,2.92,.03*w,.04,.03*w);
    board(ivory,x,y+.09*h,2.92-.084*w,.078,.069,.014);
  }
  for(const y of [1.94,2.53]){
    board(0xb65b32,0,y-.045,2.925,4.8,.09,.36);
    board(0x73382c,0,y-.077,2.741,4.82,.028,.023);
    board(gold,0,y-.022,2.741,4.8,.009,.014);
    for(const x of [-2.16,-.72,.72,2.16]){
      board(cocoa,x,y-.17,3.03,.098,.16,.11);
      board(0xb65b32,x,y-.12,2.95,.134,.064,.25);
    }
  }
  books(-2.28,1.94,6,1);
  elixir(-1.34,1.94,2); elixir(-1.04,1.94,3);
  stack(-.61,1.94,2); books(-.29,1.94,5,4);
  elixir(.55,1.94,0); books(.79,1.94,7,3); stack(2,1.94,0);
  stack(-2.04,2.53,4); books(-1.72,2.53,5,3);
  elixir(-.83,2.53,1); books(-.57,2.53,6,2);
  elixir(.39,2.53,2); elixir(.69,2.53,0); stack(1.12,2.53,1);
  books(1.46,2.53,6,5);

  const shelves=flush(scene,'rear_wall_books_and_potions');
  shelves.scale.x=.83;
  shelves.position.set(0,-.16,3.08*(depth-1));

  return function addCabinetShelfProps(cabinet){
    cabinet.updateMatrixWorld(true);
    const shelfMesh=cabinet.getObjectByName('main_structure_MESH');
    const ray=new T.Raycaster();
    const x=3.46;
    // Search each level from just above its board, using the actual cabinet mesh.
    const shelfHeight=(level,z)=>{
      ray.set(new T.Vector3(x,[.69,1.11,1.53][level],z),new T.Vector3(0,-1,0));
      return ray.intersectObject(shelfMesh,true).find(hit=>hit.distance<.18)?.point.y;
    };
    const bays=[-.49,.05,.59];
    const display=[
      ['potion','gift','potion'],
      ['cake','potion','gift'],
      ['potion','tiered cake','cake']
    ];
    display.forEach((items,level)=>items.forEach((type,bay)=>{
      const z=bays[bay],y=shelfHeight(level,z);
      if(y===undefined)return;
      const color=colors[(level*2+bay)%colors.length];
      const box=(tint,dx,height,dz,sx,sy,sz,angle=0)=>
        place(label,matte,tint,x+dx,y+height,z+dz,sx,sy,sz,angle);
      const round=(tint,dx,height,dz,radius,depth)=>
        place(disc,matte,tint,x+dx,y+height,z+dz,radius,depth,radius);

      if(type==='potion'){
        const tall=bay===1||level===2;
        const width=tall?.82:1.12, height=tall?1.11:.88;
        place(bottle,glaze,color,x,y,z,width,height,width);
        round(gold,0,.192*height,0,.037*width,.018);
        round(cocoa,0,.227*height,0,.029*width,.029);
        box(ivory,-.084*width,.092*height,0,.012,.058,.079);
        box(color,-.091*width,.096*height,0,.007,.026,.026,Math.PI/4);
      }else if(type==='gift'){
        box(color,0,.051,0,.18,.102,.188);
        box(color,0,.109,0,.192,.023,.20);
        box(gold,0,.122,0,.192,.007,.03);
        box(gold,-.094,.052,0,.009,.105,.03);
        for(const side of [-1,1]){
          place(frosting,glaze,ivory,x,y+.138,z+side*.026,.025,.016,.027,side*.34);
        }
        box(ivory,-.096,.066,.048,.008,.039,.039,Math.PI/4);
      }else{
        round(ivory,0,.008,0,.126,.016);
        round(cocoa,0,.052,0,.104,.072);
        round(ivory,0,.071,0,.106,.015);
        round(color,0,.102,0,.106,.035);
        const tiered=type==='tiered cake';
        if(tiered){
          round(ivory,0,.141,0,.069,.047);
          round(color,0,.169,0,.071,.016);
        }
        const top=tiered?.177:.12;
        place(frosting,glaze,ivory,x,y+top+.006,z,.044,.019,.044);
        place(frosting,glaze,0xae3150,x,y+top+.022,z,.018,.019,.018);
        for(const offset of [-.065,0,.065]){
          box(gold,-.095,.102,offset,.018,.014,.014,Math.PI/4);
        }
      }
    }));

    flush(cabinet,'cabinet_shelf_pastries');
  };
}
const addCabinetShelfProps=createShelfDecor();
{const cabinet=(await loader.loadAsync('../blender/phase4/medium/cabinet-game-ready-medium-light.glb?v=vertex-colors-1')).scene;/* The optimized GLB deliberately retains the approved V15 right-wall transforms: cabinet x=3.48,z=.05; side window x=3.78,z=-1.55; board x=3.55,z=2.00. Do not apply a second parent transform. */styleTallCabinet(cabinet);addCabinetShelfProps(cabinet);cabinet.traverse(o=>{if(/^drawer_0[123]_ROOT$/i.test(o.name)){o.userData.closedX=o.position.x;o.userData.open=false;drawers.push(o)}});cabinet.position.x+=cabinetShift;interactive.add(cabinet)}
const moveClock=new T.Clock();
if(portraitPhone)document.querySelector('#oven').style.setProperty('--loaded','74%');
// A single depth-tested sprite follows the current target, including moving parts.
const markerCanvas=document.createElement('canvas');
markerCanvas.width=markerCanvas.height=64;
const markerContext=markerCanvas.getContext('2d');
const glow=markerContext.createRadialGradient(32,32,0,32,32,32);
glow.addColorStop(0,'rgba(255,250,222,.96)');
glow.addColorStop(.25,'rgba(255,245,206,.93)');
glow.addColorStop(.43,'rgba(255,214,145,.43)');
glow.addColorStop(1,'rgba(255,200,132,0)');
markerContext.fillStyle=glow;
markerContext.fillRect(0,0,64,64);
const markerTexture=new T.CanvasTexture(markerCanvas);
markerTexture.colorSpace=T.SRGBColorSpace;
const interactionMarker=new T.Sprite(new T.SpriteMaterial({
  map:markerTexture,transparent:true,depthWrite:false,toneMapped:false
}));
interactionMarker.name='Violet interaction marker';
interactionMarker.scale.setScalar(.19);
interactionMarker.visible=false;
scene.add(interactionMarker);
const markerTransform=new T.Matrix4();
const interactions=[
  {id:'book',label:'פתיחת ספר ההזמנות',x:bookTableDestination.x,z:-bookTableDestination.y,range:1.22,animation:'Bow',
    mark:point=>point.set(bookTableDestination.x,1.54,-bookTableDestination.y),
    available:()=>batches.some(batch=>batch.asset.group===104),activate:openBook},
  {id:'entrance',label:'הדלת הראשית',x:entranceCenter.x,z:entranceCenter.z,range:1.11,activate:toggleEntrance,
    mark:point=>point.set(-2.42*span,1.10,-2.61*depth).applyMatrix4(doorSwing),
    available:()=>batches.some(batch=>batch.asset.group===105)},
  {id:'fixture-0',label:'כיפת הבית לדוגמה',x:displayX,z:displayZ,range:1.13,
    mark:point=>point.set(displayX,1.55+.69*fixtureMotion[0].amount,displayZ),
    available:()=>fixtureMotion[0].items.length>0,activate:()=>toggleFixture(fixtureMotion[0])},
  {id:'counter-drawer',label:'פתיחה או סגירה של מגירה',x:1.15,z:-.59,range:.91,drawerPicker:true,
    mark:(point,slot)=>point.set(1.15,.46+.29*slot,-1.49+counterForwardShift+counterDrawers[slot].offset),
    available:position=>position.z>=-.55&&counterDrawers.some(drawer=>drawer.items.length),activate:toggleCounterDrawer},
  ...[-1.07,-.01].map((x,index)=>({
    id:'fixture-'+(index+1),label:['דלת הארונית השמאלית','דלת הארונית הימנית'][index],x,z:-.67,range:.82,
    mark:point=>point.set(index===0?-.67:-.41,.71,-1.50+counterForwardShift)
      .applyMatrix4(fixtureMotion[index+1].transform(markerTransform,fixtureMotion[index+1].amount)),
    available:position=>position.z>=-.55&&fixtureMotion[index+1].items.length>0,
    activate:()=>toggleFixture(fixtureMotion[index+1])
  })),
  ...drawers.map((drawer,index)=>({
    id:drawer.name,label:'מגירת המדפים '+(index+1),x:3.13+cabinetShift,z:drawer.position.z,range:.75,
    mark:point=>point.set(3.07+cabinetShift+drawer.position.x-drawer.userData.closedX,.38,drawer.position.z),
    activate:()=>toggleShelfDrawer(drawer)
  }))
];
const targetsById=new Map(interactions.map(target=>[target.id,target]));
document.querySelector('#mobile-book').onclick=()=>openBook();
const bakerPlayer=createBakerPlayer({camera,controls,interactions,interactionMarker,canvas:renderer.domElement,pickInteraction,consumeDeliveryCelebration});
function toggleShelfDrawer(drawer){
  drawer.userData.open=!drawer.userData.open;
}
function toggleCounterDrawer(slot){
  const drawer=counterDrawers[slot];
  if(!drawer?.items.length)return;
  drawer.open=!drawer.open;
}
function toggleFixture(fixture){
  fixture.open=!fixture.open;
}
function toggleEntrance(){
  doorOpen=!doorOpen;
}
// Group 105 contains both the doorway and the leaf.  Only prototypes 40–91
// descend from the original leaf pivot; 0–39 are the fixed frame/transom.
// Keep each leaf fragment's closed matrix untouched and rotate it about the
// Recreate make_door()'s nested root → pivot → leaf transform.  The root has
// non-uniform scale, so a global-world rotation separates the panel visually.
const doorLeafParts=new Set(Array.from({length:52},(_,i)=>`group105-prototype${40+i}`));
let doorOpen=false,doorAngle=0;const doorRotation=new T.Matrix4(),doorRoot=new T.Matrix4().compose(new T.Vector3(-3*span,.06,-2.84*depth),new T.Quaternion(),new T.Vector3(1.23*span,1.19,1.12*span)),doorRootInverse=doorRoot.clone().invert(),doorPivot=new T.Matrix4().makeTranslation(-.45,.025,0),doorPivotInverse=doorPivot.clone().invert(),doorSwing=new T.Matrix4();
const doorBatches=batches.filter(batch=>doorLeafParts.has(batch.asset.id));
const doorMatrix=new T.Matrix4();
function updateDoor(dt){
  const target=doorOpen?-Math.PI/2:0;
  if(doorAngle===target)return;
  doorAngle=Math.abs(target-doorAngle)<.0001?target:T.MathUtils.lerp(doorAngle,target,1-Math.exp(-8*dt));
  doorway.visible=doorAngle!==0;
  doorRotation.makeRotationY(doorAngle);doorSwing.copy(doorRoot).multiply(doorPivot).multiply(doorRotation).multiply(doorPivotInverse).multiply(doorRootInverse);for(const batch of doorBatches){if(!batch.doorBase){batch.doorBase=[];for(let i=0;i<batch.instances;i++){const m=new T.Matrix4();batch.inst.getMatrixAt(i,m);batch.doorBase.push(m)}}for(let i=0;i<batch.instances;i++){batch.inst.setMatrixAt(i,doorMatrix.copy(doorSwing).multiply(batch.doorBase[i]))}batch.inst.instanceMatrix.needsUpdate=true;batch.inst.boundingBox=null;batch.inst.boundingSphere=null}}

const interactionRay=new T.Raycaster(),interactionPointer=new T.Vector2();
const pickCandidates=[];
function pickInteraction(clientX,clientY){
  const area=renderer.domElement.getBoundingClientRect();
  interactionPointer.set((clientX-area.left)/area.width*2-1,1-(clientY-area.top)/area.height*2);
  camera.updateMatrixWorld();
  interactionRay.setFromCamera(interactionPointer,camera);

  // Reject whole batches before Three tests individual triangles.
  pickCandidates.length=0;
  for(const mesh of world.children){
    if(!mesh.boundingBox)mesh.computeBoundingBox();
    if(interactionRay.ray.intersectsBox(mesh.boundingBox))pickCandidates.push(mesh);
  }
  const worldHit=interactionRay.intersectObjects(pickCandidates,false)[0];
  const cabinetHit=interactionRay.intersectObjects(interactive.children,true)[0];
  const frontHit=cabinetHit&&(!worldHit||cabinetHit.distance<worldHit.distance)?cabinetHit:worldHit;
  if(!frontHit)return;

  let id,slot;
  const batch=frontHit.object.userData.batch;
  if(frontHit===cabinetHit){
    let node=frontHit.object;
    while(node&&!targetsById.has(node.name))node=node.parent;
    id=node?.name;
  }else if(batch){
    const fixture=batch.fixtureParts?.[frontHit.instanceId];
    if(fixture)id='fixture-'+fixtureMotion.indexOf(fixture);
    else if(batch.asset.group===104)id='book';
    else if(batch.asset.group===105&&doorLeafParts.has(batch.asset.id))id='entrance';
    else if(batch.asset.group===103){
      slot=counterDrawers.findIndex(drawer=>drawer.items.some(item=>
        item.batch===batch&&item.index===frontHit.instanceId));
      if(slot>=0)id='counter-drawer';
    }
  }
  const target=targetsById.get(id);
  if(target)return {target,slot,point:frontHit.point.addScaledVector(interactionRay.ray.direction,-.045)};
}

renderer.domElement.addEventListener('pointerdown',event=>pointerStart=[event.clientX,event.clientY]);
renderer.domElement.addEventListener('pointerup',event=>{
  if(!pointerStart||Math.hypot(event.clientX-pointerStart[0],event.clientY-pointerStart[1])>5)return;
  pointerStart=null;
  bakerPlayer.activatePointer(pickInteraction(event.clientX,event.clientY));
});
async function loadBaker(){
    const {scene:baker,animations}=await loader.loadAsync('../optimized-assets/characters/violet-player.glb');
    baker.name='Violet Charmbrew';
    baker.updateMatrixWorld(true);
    const bounds=new T.Box3().setFromObject(baker,true);
    const height=bounds.max.y-bounds.min.y;
    if(!Number.isFinite(height)||height<=0)throw new Error('Invalid baker bounds');
    const scale=2.205/height;
    const center=bounds.getCenter(new T.Vector3());
    const actor=new T.Group();
    actor.name='Violet player';
    actor.position.copy(spawn);
    if(portraitPhone&&!guidedEntry)actor.rotation.y=Math.PI;
    baker.scale.setScalar(scale);
    baker.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
    actor.add(baker);
    bakerPlayer.attach(actor,animations);
    violet=actor;
    scene.add(actor);
}
await loadBaker();
if(portraitPhone)document.querySelector('#oven').style.setProperty('--loaded','90%');
const resolution=light?768:1536;
sun.shadow.mapSize.set(resolution,resolution);
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:26});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias=-.00025;
sun.shadow.normalBias=.018;

// The closed roof and masonry must not block the indoor key light.
scene.traverse(obj=>{
  if(!obj.isMesh||obj.material===mist||obj.material.transparent)return;
  const group=obj.userData.batch?.asset.group;
  obj.receiveShadow=true;
  obj.castShadow=obj.parent!==shell && !(group<=36);
});
const flames=[];
for(const {asset,inst} of batches){
  if(![38,47,56].includes(asset.group)||!asset.id.endsWith('prototype0'))continue;
  const matrix=new T.Matrix4();
  inst.getMatrixAt(0,matrix);
  const lamp=new T.PointLight(0xffa344,6,5,2);
  lamp.position.setFromMatrixPosition(matrix);
  scene.add(lamp);
  flames.push(lamp);
  inst.material=inst.material.clone();
  inst.material.emissive.setHex(0xffb443);
  inst.material.emissiveIntensity=2.5;
}
let elapsed=0;
const drawerMatrix=new T.Matrix4();
function updateDrawers(dt){
  const blend=1-Math.exp(-8*dt);
  for(const drawer of drawers){
    const target=drawer.userData.closedX-(drawer.userData.open?.35:0);
    drawer.position.x=T.MathUtils.lerp(drawer.position.x,target,blend);
  }
  for(const drawer of counterDrawers){
    const target=drawer.open ? .35 : 0;
    if(drawer.offset===target)continue;
    drawer.offset=Math.abs(target-drawer.offset)<.0001
      ? target : T.MathUtils.lerp(drawer.offset,target,blend);
    for(const {base,batch,index} of drawer.items){
      drawerMatrix.copy(base);
      drawerMatrix.elements[14]+=drawer.offset;
      batch.inst.setMatrixAt(index,drawerMatrix);
      batch.inst.instanceMatrix.needsUpdate=true;
      batch.inst.boundingBox=null;batch.inst.boundingSphere=null;
    }
  }
}

// Register before the first render to avoid recompiling the shop shaders.
const candleLight=new T.PointLight(0xffab46,0,.68);
scene.add(candleLight);
let animateBrew;
window.addEventListener("shop-ready",()=>{
  if(guidedEntry)startGuide();
  import("./potions.js?v=4").then(({decorate})=>{
    animateBrew=decorate(scene,-2.12+counterForwardShift,candleLight);
  }).catch(error=>console.warn("Counter decorations unavailable",error));
},{once:true});
const orderDialog=document.querySelector('#shop-orders');
let lastShadow=-1;
function renderFrame(){
  const dt=Math.min(.1,moveClock.getDelta());
  adaptResolution(dt);
  advanceMist(dt);
  elapsed+=dt;
  animateBrew?.(elapsed,camera);
  flames.forEach((lamp,i)=>{
    lamp.intensity=6+.25*Math.sin(elapsed*4+i*3)+.14*Math.sin(elapsed*9.7+i);
  });
  bakerPlayer.update(dt);
  updateFixtures(dt);
  updateDoor(dt);
  updateCamera(dt);
  updateGuide(violet.position,targetsById.get("book"),camera);
  updateDrawers(dt);
  if(light){
    if(orderDialog.open)return;
    // Limit shadow updates on phones without slowing camera movement.
    renderer.shadowMap.autoUpdate=false;
    if(elapsed-lastShadow>=.048){
      renderer.shadowMap.needsUpdate=true;
      lastShadow=elapsed;
    }
  }
  if(portraitPhone&&!guidedEntry&&violet.position.distanceToSquared(spawn)<.03)interactionMarker.visible=false;
  renderer.render(scene,camera);
}
renderFrame();
renderer.setAnimationLoop(renderFrame);
