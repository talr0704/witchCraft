import * as T from 'three';
import {createBakerGestures} from './baker-gestures.js';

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
const gestureKeys={KeyE:'Wave',KeyQ:'Bow',KeyF:'Cheer'};

function isWalkable(x,z){
  return x>=-3.47&&x<=3.45&&z>=-2.48&&z<=2.95&&
    !obstacles.some(([left,right,back,front])=>
      x>left-radius&&x<right+radius&&z>back-radius&&z<front+radius);
}

export function createBakerPlayer({camera,controls,interactions,interactionMarker,canvas,pickInteraction}){
  const playButton=document.querySelector('#play-violet');
  const playerControls=document.querySelector('#violet-controls');
  const interactButton=document.querySelector('#violet-interact');
  const drawerPicker=document.querySelector('#violet-drawer');
  const shopBook=document.querySelector('#shop-orders');
  const keys=new Set(),touchDirections=new Map();
  const forward=new T.Vector3(),right=new T.Vector3(),velocity=new T.Vector3(),shift=new T.Vector3();
  let actor,mixer,actions,current,nearby,pending,playing=false;
  let mousePosition,mouseSelection,nextMousePick=0,lastMousePick=0,mouseDirty=false;
  const pickedFrom=new T.Vector3(),pickedRotation=new T.Quaternion();

  function inRange(target,position){
    return (!target.available||target.available(position))&&
      Math.hypot(target.x-position.x,target.z-position.z)<=target.range;
  }

  function getSelection(refresh=false){
    if(!mousePosition)return nearbySelection();
    const now=performance.now();
    const viewChanged=!pickedFrom.equals(camera.position)||!pickedRotation.equals(camera.quaternion);
    if(refresh||(now>=nextMousePick&&(mouseDirty||viewChanged||now-lastMousePick>=750))){
      mouseSelection=pickInteraction(...mousePosition);
      pickedFrom.copy(camera.position);
      pickedRotation.copy(camera.quaternion);
      mouseDirty=false;
      lastMousePick=now;
      nextMousePick=now+75;
    }
    if(mouseSelection&&inRange(mouseSelection.target,actor.position))return mouseSelection;
    return nearbySelection();
  }

  function nearbySelection(){
    const target=nearestInteraction(actor.position);
    return target?{target,slot:Number(drawerPicker.value)}:undefined;
  }

  canvas.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch')return;
    mousePosition=[event.clientX,event.clientY];
    mouseDirty=true;
  });
  canvas.addEventListener('pointerleave',()=>{mousePosition=mouseSelection=undefined;nextMousePick=0;mouseDirty=true;});

  function updateInteraction(selection){
    const target=selection?.target;
    interactionMarker.visible=Boolean(target);
    if(selection?.point)interactionMarker.position.copy(selection.point);
    else if(target)target.mark(interactionMarker.position,selection.slot);
    if(target?.drawerPicker&&selection.point)drawerPicker.value=String(selection.slot);
    if(nearby===target)return;
    nearby=target;
    interactButton.hidden=!target;
    drawerPicker.hidden=!target?.drawerPicker;
    if(target)interactButton.textContent=target.label;
  }

  function nearestInteraction(position){
    let best,bestScore=Infinity;
    for(const target of interactions){
      if(target.available&&!target.available(position))continue;
      const dx=target.x-position.x,dz=target.z-position.z;
      const distance=Math.hypot(dx,dz);
      if(distance>target.range)continue;
      const facing=Math.sin(actor.rotation.y)*dx+Math.cos(actor.rotation.y)*dz;
      const score=distance-(distance?facing/distance*.12:0);
      if(score<bestScore){best=target;bestScore=score;}
    }
    return best;
  }

  function interact(selection=getSelection(true)){
    if(!playing||pending||shopBook.open||!selection||!inRange(selection.target,actor.position))return;
    const {target,slot}=selection;
    clearInput();
    actor.rotation.y=Math.atan2(target.x-actor.position.x,target.z-actor.position.z);
    animate(target.animation??'Reach',true);
    pending={target,action:current,drawer:slot,performed:false};
  }

  function clearInput(){
    keys.clear();
    touchDirections.clear();
  }

  function animate(name,restart=false){
    const next=actions[name];
    if(current===next&&!restart)return;
    next.reset().setEffectiveWeight(1).play();
    if(current&&current!==next)next.crossFadeFrom(current,.17,false);
    current=next;
  }

  function setView(enabled){
    playing=enabled;
    pending=null;
    updateInteraction(undefined);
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

  function gesture(name){
    if(playing&&!pending&&!shopBook.open)animate(name);
  }

  interactButton.onclick=()=>interact();
  playButton.onclick=()=>setView(!playing);
  document.querySelector('#reset').onclick=()=>setView(false);
  for(const button of playerControls.querySelectorAll('[data-gesture]')){
    button.onclick=()=>gesture(button.dataset.gesture);
  }
  addEventListener('keydown',event=>{
    if(!playing||document.querySelector('dialog[open]')||event.target.matches?.('input,select,textarea'))return;
    if(event.code==='KeyR'&&nearby?.drawerPicker&&!event.repeat){
      mousePosition=mouseSelection=undefined;
      drawerPicker.selectedIndex=(drawerPicker.selectedIndex+1)%drawerPicker.options.length;
      return;
    }
    if(event.code==='Space'){
      event.preventDefault();
      if(!event.repeat)interact();
      return;
    }
    if(gestureKeys[event.code]&&!event.repeat)gesture(gestureKeys[event.code]);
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
    activatePointer(selection){
      if(!playing)return false;
      if(selection)interact(selection);
      return true;
    },
    attach(root,clips){
      actor=root;
      mixer=new T.AnimationMixer(root);
      const idle=T.AnimationClip.findByName(clips,'Idle');
      if(!idle)throw new Error('Missing Violet animation: Idle');
      const availableClips=[...clips,...createBakerGestures(actor,idle)];
      actions=Object.fromEntries(['Idle','Walk','Wave','Bow','Cheer','Reach'].map(name=>{
        const clip=T.AnimationClip.findByName(availableClips,name);
        if(!clip)throw new Error('Missing Violet animation: '+name);
        return [name,mixer.clipAction(clip)];
      }));
      for(const name of [...Object.values(gestureKeys),'Reach']){
        actions[name].setLoop(T.LoopOnce,1);
        actions[name].clampWhenFinished=true;
      }
      mixer.addEventListener('finished',event=>{
        if(event.action===current){
          if(pending?.action===event.action)pending=null;
          animate('Idle');
        }
      });
      animate('Idle');
      playButton.disabled=false;
    },
    update(dt){
      if(!mixer)return;
      if(playing){
        if(shopBook.open||pending)clearInput();
        updateInteraction(!shopBook.open&&!pending?getSelection():undefined);
        let x=0,z=0;
        for(const key of new Set([...keys,...touchDirections.values()])){
          if(!directions[key])continue;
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
          velocity.copy(forward).multiplyScalar(z).addScaledVector(right,x).normalize().multiplyScalar(2.55*dt);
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
        if(shift.lengthSq()>0){
          animate('Walk');
          actions.Walk.setEffectiveTimeScale(1.48);
        }
        else if(current===actions.Walk)animate('Idle');
      }
      mixer.update(dt);
      if(pending&&!pending.performed&&pending.action.time>=.28){
        pending.performed=true;
        pending.target.activate(pending.drawer);
      }
    }
  };
}
