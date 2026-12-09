import * as T from 'three';

const directions={
  ArrowUp:[0,1],KeyW:[0,1],
  ArrowDown:[0,-1],KeyS:[0,-1],
  ArrowLeft:[-1,0],KeyA:[-1,0],
  ArrowRight:[1,0],KeyD:[1,0]
};

// Footprints in shop coordinates, independent of visual quality and animation.
const obstacles=[
  [-1.90,1.90,-1.65,-.65], // counter
  [-.66,.99,1.44,2.89], // book table
  [-3.16,-1.89,1.15,2.13], // Best Seller display and sign
  [3.07,3.78,-.91,1.05] // tall cabinet
];
const radius=.18;

function isWalkable(x,z){
  return x>=-3.47&&x<=3.45&&z>=-2.48&&z<=2.95&&
    !obstacles.some(([left,right,back,front])=>
      x>left-radius&&x<right+radius&&z>back-radius&&z<front+radius);
}

export function createBakerPlayer({camera,controls}){
  const playButton=document.querySelector('#play-violet');
  const playerControls=document.querySelector('#violet-controls');
  const waveButton=document.querySelector('#violet-wave');
  const keys=new Set(),touchDirections=new Map();
  const forward=new T.Vector3(),right=new T.Vector3(),velocity=new T.Vector3(),shift=new T.Vector3();
  let actor,mixer,actions,current,playing=false;

  function clearInput(){
    keys.clear();
    touchDirections.clear();
  }

  function animate(name){
    const next=actions[name];
    if(current===next)return;
    next.reset().setEffectiveWeight(1).play();
    if(current)next.crossFadeFrom(current,.17,false);
    current=next;
  }

  function setView(enabled){
    playing=enabled;
    clearInput();
    playButton.setAttribute('aria-pressed',String(playing));
    playButton.textContent=playing?'מבט על החנות':'שחקי בתור ויולט';
    playerControls.hidden=!playing;
    camera.fov=39;
    camera.updateProjectionMatrix();
    controls.enablePan=!playing;
    if(playing){
      controls.target.copy(actor.position).y+=1.12;
      camera.position.copy(controls.target).add(new T.Vector3(-2.25,2.65,3.55));
    }else{
      if(actor)animate('Idle');
      controls.target.set(0,1.8,0);
      camera.position.set(-10,8,13);
    }
    controls.update();
  }

  function wave(){
    if(playing&&!document.querySelector('dialog[open]'))animate('Wave');
  }

  playButton.onclick=()=>setView(!playing);
  document.querySelector('#reset').onclick=()=>setView(false);
  waveButton.onclick=wave;
  addEventListener('keydown',event=>{
    if(!playing||document.querySelector('dialog[open]')||event.target.matches?.('input,select,textarea'))return;
    if(event.code==='KeyE'&&!event.repeat)wave();
    if(!directions[event.code])return;
    event.preventDefault();
    keys.add(event.code);
  });
  addEventListener('keyup',event=>keys.delete(event.code));
  addEventListener('blur',clearInput);
  document.addEventListener('visibilitychange',clearInput);

  for(const button of playerControls.querySelectorAll('[data-direction]')){
    button.addEventListener('pointerdown',event=>{
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      touchDirections.set(event.pointerId,button.dataset.direction);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      button.addEventListener(type,event=>touchDirections.delete(event.pointerId));
    }
  }

  return {
    attach(root,clips){
      actor=root;
      mixer=new T.AnimationMixer(root);
      actions=Object.fromEntries(['Idle','Walk','Wave'].map(name=>{
        const clip=T.AnimationClip.findByName(clips,name);
        if(!clip)throw new Error('Missing Violet animation: '+name);
        return [name,mixer.clipAction(clip)];
      }));
      actions.Wave.setLoop(T.LoopOnce,1);
      actions.Wave.clampWhenFinished=true;
      mixer.addEventListener('finished',event=>{
        if(event.action===current&&current===actions.Wave)animate('Idle');
      });
      animate('Idle');
      playButton.disabled=false;
    },
    update(dt){
      if(!mixer)return;
      if(playing){
        if(document.querySelector('dialog[open]'))clearInput();
        let x=0,z=0;
        for(const key of new Set([...keys,...touchDirections.values()])){
          x+=directions[key][0];
          z+=directions[key][1];
        }
        shift.set(0,0,0);
        if(x||z){
          camera.getWorldDirection(forward);
          forward.y=0;
          if(forward.lengthSq()<.0001)forward.set(0,0,-1);
          forward.normalize();
          right.crossVectors(forward,camera.up).normalize();
          velocity.copy(forward).multiplyScalar(z).addScaledVector(right,x).normalize().multiplyScalar(1.65*dt);
          const position=actor.position;
          if(isWalkable(position.x+velocity.x,position.z))shift.x=velocity.x;
          if(isWalkable(position.x+shift.x,position.z+velocity.z))shift.z=velocity.z;
          if(shift.lengthSq()>0){
            position.add(shift);
            camera.position.add(shift);
            controls.target.add(shift);
            const angle=Math.atan2(shift.x,shift.z);
            const turn=Math.atan2(Math.sin(angle-actor.rotation.y),Math.cos(angle-actor.rotation.y));
            actor.rotation.y+=turn*(1-Math.exp(-16*dt));
          }
        }
        if(shift.lengthSq()>0)animate('Walk');
        else if(current===actions.Walk)animate('Idle');
      }
      mixer.update(dt);
    }
  };
}
