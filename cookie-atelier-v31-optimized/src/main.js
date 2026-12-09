import {createBakerPlayer} from './baker-player.js?v=space-interaction-1';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'}),loader=new GLTFLoader(),world=new T.Group(),interactive=new T.Group();
scene.background=new T.Color('#927568');renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(1);renderer.shadowMap.enabled=false;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;document.body.append(renderer.domElement);scene.add(world,interactive,new T.HemisphereLight(0xffe8d4,0x87617b,.85));
const sun=new T.DirectionalLight(0xffd5a0,2.1);sun.position.set(-5,10,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);const fill=new T.DirectionalLight(0xc8b5ff,.85);fill.position.set(5,5,-4);scene.add(fill);const pmrem=new T.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;pmrem.dispose();
const camera=new T.PerspectiveCamera(39,innerWidth/innerHeight,.1,100),controls=new OrbitControls(camera,renderer.domElement);camera.position.set(-10,8,13);controls.target.set(0,1.8,0);controls.enableDamping=true;
let manifest,lowIndex,quality='low',queue=[],loaded=0,failed=0,active=0,assetTriangles=0,lastAction='none',frames=0,last=performance.now(),worldRevision=0;const batches=[];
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
const entranceCenter=new T.Vector3(-3,1.48,-2.66);
// Group 104 contains both the table and the book. Its front starts at Blender -Y.
const bookTableCenter=new T.Vector3(-.35,-.69,0);
const bookTableDestination=new T.Vector3(.17,-2.17,0);
const bookTableAngle=Math.atan2(-entranceCenter.z-bookTableDestination.y,entranceCenter.x-bookTableDestination.x)+Math.PI/2;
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
    if(asset.group===104){
      asset.placement_matrices=asset.placement_matrices.map(placement=>
        bookTableTransform.clone().multiply(new T.Matrix4().set(...placement)).transpose().toArray());
    }
    if(asset.group===106){
      for(const placement of asset.placement_matrices){
        placement[3]-=5.15;
        placement[7]-=3.30;
      }
    }
  }
}
const position=a=>new T.Vector3().setFromMatrixPosition(matrix(a.placement_matrices[0]));
const disposeMaterial=m=>{for(const value of Object.values(m)){if(value&&value.isTexture)value.dispose()}m.dispose?.()};
function disposeWorld(){world.traverse(x=>{if(!x.isMesh)return;x.geometry?.dispose();(Array.isArray(x.material)?x.material:[x.material]).forEach(disposeMaterial)});world.clear();batches.length=0}
function registerCounterDrawer(batch,index,base){const key=`${batch.asset.id}:${index}`;for(let slot=0;slot<counterDrawerKeys.length;slot++)if(counterDrawerKeys[slot].has(key)){counterDrawers[slot].items.push({batch,index,base});return}}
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
      inst.boundingSphere=null;
    }
  }
}
async function loadOne(a){const revision=worldRevision;const selected=quality==='low'&&lowIndex.low[a.id];const url='../'+(selected||a.candidate_glb);try{const gltf=await loader.loadAsync(url);let mesh;gltf.scene.traverse(x=>{if(!mesh&&x.isMesh)mesh=x});if(!mesh)throw Error('missing mesh');if(revision!==worldRevision){mesh.geometry.dispose();(Array.isArray(mesh.material)?mesh.material:[mesh.material]).forEach(disposeMaterial);return}const inst=new T.InstancedMesh(mesh.geometry,mesh.material,a.placement_matrices.length),batch={inst,at:position(a),instances:a.instances,asset:a};inst.userData.batch=batch;a.placement_matrices.forEach((p,i)=>{const base=matrix(p);inst.setMatrixAt(i,base);registerCounterDrawer(batch,i,base);registerFixturePart(batch,i,base)});inst.instanceMatrix.needsUpdate=true;inst.frustumCulled=true;inst.castShadow=false;inst.receiveShadow=false;world.add(inst);assetTriangles+=(mesh.geometry.index?mesh.geometry.index.count/3:mesh.geometry.attributes.position.count/3)*a.placement_matrices.length;batches.push(batch);loaded++}catch(err){if(revision===worldRevision){failed++;console.warn('Skipped',a.id,err)}}finally{if(revision===worldRevision){active--;pump()}}}
function pump(){while(active<3&&queue.length){active++;loadOne(queue.shift())}}
function resetWorld(){worldRevision++;disposeWorld();for(const motion of fixtureMotion)motion.items.length=0;for(const drawer of counterDrawers){drawer.items.length=0;drawer.open=false;drawer.offset=0}loaded=failed=active=assetTriangles=0;queue=manifest.assets.map(a=>({...a,at:position(a)})).sort((a,b)=>a.at.distanceToSquared(camera.position)-b.at.distanceToSquared(camera.position));pump()}
[manifest,lowIndex]=await Promise.all([fetch('../optimized-assets/candidate-asset-manifest.json',{cache:'no-store'}).then(r=>r.json()),fetch('../optimized-assets/runtime-low-index.json',{cache:'no-store'}).then(r=>r.json())]);advanceSupportColumns();arrangeShop();resetWorld();
// The cabinet is intentionally loaded once from the approved Medium asset, not
// duplicated through the captured environment candidates. Its three exported
// drawer roots keep their independent local pivots and click interaction.
function styleTallCabinet(cabinet){const done=new Set(),windowWood='#b65b32';cabinet.traverse(o=>{if(!o.isMesh)return;for(const mat of Array.isArray(o.material)?o.material:[o.material]){if(done.has(mat))continue;done.add(mat);/* The cabinet wood deliberately uses the approved window-frame caramel. COLOR_0/AO are disabled only here because they contain the obsolete dark cabinet palette; normalMap retains the carved relief. */if(/^Material_3\./.test(mat.name)){mat.map=null;mat.aoMap=null;mat.vertexColors=false;mat.color.set('#fffefa');mat.emissive.set('#ffffff');mat.emissiveIntensity=.10;mat.roughness=.46;mat.needsUpdate=true;continue}if(/^Material_[024]\./.test(mat.name)){mat.map=null;mat.aoMap=null;mat.vertexColors=false;mat.color.set(windowWood);mat.roughness=.70;mat.needsUpdate=true}}})}
function addCabinetShelfProps(cabinet){
  const props=new T.Group();
  props.name='cabinet_shelf_pastries';
  const matte=new T.MeshStandardMaterial({roughness:.65});
  const glaze=new T.MeshStandardMaterial({roughness:.28});
  const batches=new Map();
  const disc=new T.CylinderGeometry(1,1,1,8);
  const frosting=new T.SphereGeometry(1,8,5);
  const label=new T.BoxGeometry(1,1,1);
  const bottle=new T.LatheGeometry([
    [0,0],[.072,0],[.09,.041],[.087,.114],[.035,.167],[.033,.221],[0,.221]
  ].map(([radius,height])=>new T.Vector2(radius,height)),8);
  const tilt=new T.Matrix4();
  const place=(geometry,material,color,x,y,z,sx,sy,sz,angle=0)=>{
    if(!batches.has(geometry))batches.set(geometry,{material,items:[]});
    const matrix=new T.Matrix4().makeRotationX(angle).multiply(tilt.makeScale(sx,sy,sz)).setPosition(x,y,z);
    batches.get(geometry).items.push({color,matrix});
  };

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
  const ivory=0xffeac4,gold=0xe7b05e,cocoa=0x975035;
  const colors=[0xa83c70,0xc15e38,0x318e87,0x734da0];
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

  const tint=new T.Color();
  for(const [geometry,{material,items}] of batches){
    const mesh=new T.InstancedMesh(geometry,material,items.length);
    items.forEach(({matrix,color},index)=>{
      mesh.setMatrixAt(index,matrix);
      mesh.setColorAt(index,tint.setHex(color));
    });
    props.add(mesh);
  }
  cabinet.add(props);
}
try{const cabinet=(await loader.loadAsync('../blender/phase4/medium/cabinet-game-ready-medium-light.glb?v=vertex-colors-1')).scene;/* The optimized GLB deliberately retains the approved V15 right-wall transforms: cabinet x=3.48,z=.05; side window x=3.78,z=-1.55; board x=3.55,z=2.00. Do not apply a second parent transform. */styleTallCabinet(cabinet);addCabinetShelfProps(cabinet);cabinet.traverse(o=>{if(/^drawer_0[123]_ROOT$/i.test(o.name)){o.userData.closedX=o.position.x;o.userData.open=false;drawers.push(o)}});interactive.add(cabinet)}catch(error){console.error('Cabinet failed to load',error)}
document.querySelector('#quality').value='low';document.querySelector('#quality').onchange=e=>{quality=e.target.value;resetWorld()};const moveClock=new T.Clock();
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
    available:()=>batches.some(batch=>batch.asset.group===104),activate:openOrderBook},
  {id:'entrance',label:'הדלת הראשית',x:entranceCenter.x,z:entranceCenter.z,range:1.11,activate:toggleEntrance,
    mark:point=>point.set(-2.42,1.10,-2.61).applyMatrix4(doorSwing),
    available:()=>batches.some(batch=>batch.asset.group===105)},
  {id:'fixture-0',label:'כיפת הבית לדוגמה',x:-2.60,z:1.65,range:1.13,
    mark:point=>point.set(-2.60,1.55+.69*fixtureMotion[0].amount,1.65),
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
    id:drawer.name,label:'מגירת המדפים '+(index+1),x:3.13,z:drawer.position.z,range:.75,
    mark:point=>point.set(3.07+drawer.position.x-drawer.userData.closedX,.38,drawer.position.z),
    activate:()=>toggleShelfDrawer(drawer)
  }))
];
const targetsById=new Map(interactions.map(target=>[target.id,target]));
const bakerPlayer=createBakerPlayer({camera,controls,interactions,interactionMarker,canvas:renderer.domElement,pickInteraction});
function setRenderProfile(profile){const visual=profile==='visual';renderer.setPixelRatio(visual?Math.min(devicePixelRatio,1.35):.65);renderer.shadowMap.enabled=visual;for(const b of batches){b.inst.castShadow=visual&&b.instances<4;b.inst.receiveShadow=visual&&b.instances<4}}
document.querySelector('#renderProfile').onchange=e=>setRenderProfile(e.target.value);setRenderProfile('performance');
function openOrderBook(){
  document.querySelector('#open-shop-orders').click();
}
function toggleShelfDrawer(drawer){
  drawer.userData.open=!drawer.userData.open;
  lastAction=`cabinet drawer ${drawer.userData.open?'open':'closed'}`;
}
function toggleCounterDrawer(slot){
  const drawer=counterDrawers[slot];
  if(!drawer?.items.length)return;
  drawer.open=!drawer.open;
  lastAction=`counter drawer ${slot+1} ${drawer.open?'open':'closed'}`;
}
function toggleFixture(fixture){
  fixture.open=!fixture.open;
  lastAction=`${fixture.name} ${fixture.open?'open':'closed'}`;
}
function toggleEntrance(){
  doorOpen=!doorOpen;
  lastAction=`door ${doorOpen?'open':'closed'}`;
}
// Group 105 contains both the doorway and the leaf.  Only prototypes 40–91
// descend from the original leaf pivot; 0–39 are the fixed frame/transom.
// Keep each leaf fragment's closed matrix untouched and rotate it about the
// Recreate make_door()'s nested root → pivot → leaf transform.  The root has
// non-uniform scale, so a global-world rotation separates the panel visually.
const doorLeafParts=new Set(Array.from({length:52},(_,i)=>`group105-prototype${40+i}`));
let doorOpen=false,doorAngle=0;const doorRotation=new T.Matrix4(),doorRoot=new T.Matrix4().compose(new T.Vector3(-3,.06,-2.84),new T.Quaternion(),new T.Vector3(1.23,1.19,1.12)),doorRootInverse=doorRoot.clone().invert(),doorPivot=new T.Matrix4().makeTranslation(-.45,.025,0),doorPivotInverse=doorPivot.clone().invert(),doorSwing=new T.Matrix4();
function updateDoor(){doorAngle=T.MathUtils.lerp(doorAngle,doorOpen?-Math.PI/2:0,.12);doorRotation.makeRotationY(doorAngle);doorSwing.copy(doorRoot).multiply(doorPivot).multiply(doorRotation).multiply(doorPivotInverse).multiply(doorRootInverse);for(const batch of batches){if(!doorLeafParts.has(batch.asset.id))continue;if(!batch.doorBase){batch.doorBase=[];for(let i=0;i<batch.instances;i++){const m=new T.Matrix4();batch.inst.getMatrixAt(i,m);batch.doorBase.push(m)}}for(let i=0;i<batch.instances;i++){batch.inst.setMatrixAt(i,doorSwing.clone().multiply(batch.doorBase[i]))}batch.inst.instanceMatrix.needsUpdate=true;batch.inst.boundingSphere=null}}
setInterval(updateDoor,16);
const doorClickTarget=new T.Mesh(new T.BoxGeometry(1.72,2.82,.18),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
doorClickTarget.position.copy(entranceCenter);
interactive.add(doorClickTarget);

const interactionRay=new T.Raycaster(),interactionPointer=new T.Vector2();
function pickInteraction(clientX,clientY,{overview=false}={}){
  const area=renderer.domElement.getBoundingClientRect();
  interactionPointer.set((clientX-area.left)/area.width*2-1,1-(clientY-area.top)/area.height*2);
  camera.updateMatrixWorld();
  interactionRay.setFromCamera(interactionPointer,camera);

  const worldHit=interactionRay.intersectObjects(world.children,false)[0];
  const cabinetHit=interactionRay.intersectObjects(interactive.children,true)
    .find(hit=>hit.object!==doorClickTarget);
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
  if(!id&&overview&&interactionRay.intersectObject(doorClickTarget,false)[0]?.distance<=frontHit.distance+.2){
    id='entrance';
  }
  const target=targetsById.get(id);
  if(target)return {target,slot,point:frontHit.point.addScaledVector(interactionRay.ray.direction,-.045)};
}

renderer.domElement.addEventListener('pointerdown',event=>pointerStart=[event.clientX,event.clientY]);
renderer.domElement.addEventListener('pointerup',event=>{
  if(!pointerStart||Math.hypot(event.clientX-pointerStart[0],event.clientY-pointerStart[1])>5)return;
  pointerStart=null;
  const selection=pickInteraction(event.clientX,event.clientY);
  if(bakerPlayer.activatePointer(selection))return;
  const overviewSelection=selection??pickInteraction(event.clientX,event.clientY,{overview:true});
  if(overviewSelection)overviewSelection.target.activate(overviewSelection.slot);
});
async function loadBaker(){
  try{
    const {scene:baker,animations}=await loader.loadAsync('../optimized-assets/characters/violet-player.glb');
    baker.name='Violet Charmbrew';
    baker.updateMatrixWorld(true);
    const bounds=new T.Box3().setFromObject(baker,true);
    const height=bounds.max.y-bounds.min.y;
    if(!Number.isFinite(height)||height<=0)throw new Error('Invalid baker bounds');
    const scale=2.10/height;
    const center=bounds.getCenter(new T.Vector3());
    const actor=new T.Group();
    actor.name='Violet player';
    actor.position.set(.06,.06,-2.02);
    baker.scale.setScalar(scale);
    baker.position.set(-center.x*scale,-bounds.min.y*scale,-center.z*scale);
    actor.add(baker);
    bakerPlayer.attach(actor,animations);
    scene.add(actor);
  }catch(error){
    console.warn('Baker failed to load',error);
  }
}
loadBaker();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
renderer.setAnimationLoop(()=>{const dt=Math.min(.05,moveClock.getDelta());bakerPlayer.update(dt);updateFixtures(dt);controls.update();for(const b of batches)b.inst.visible=b.at.distanceToSquared(camera.position)<900;for(const drawer of drawers)drawer.position.x=T.MathUtils.lerp(drawer.position.x,drawer.userData.closedX-(drawer.userData.open?.35:0),.12);for(const drawer of counterDrawers){drawer.offset=T.MathUtils.lerp(drawer.offset,drawer.open?.35:0,.12);for(const item of drawer.items){const m=item.base.clone();m.elements[14]+=drawer.offset;item.batch.inst.setMatrixAt(item.index,m);item.batch.inst.instanceMatrix.needsUpdate=true;item.batch.inst.boundingSphere=null}}renderer.render(scene,camera);frames++;if(performance.now()-last>500){const fps=frames*1000/(performance.now()-last);frames=0;last=performance.now();document.querySelector('#stats').textContent=`${quality} streaming\nFPS ${fps.toFixed(1)} · ${(1000/fps).toFixed(1)} ms\nloaded ${loaded}/${manifest.assets.length} · skipped ${failed}\ndraw calls ${renderer.info.render.calls}\ntriangles ${renderer.info.render.triangles}\nasset triangles ${Math.round(assetTriangles)}\ntextures ${renderer.info.memory.textures}\ndrawers ${drawers.length} + counter ${counterDrawers.map(d=>d.items.length).join('/')} · ${lastAction}`}});
