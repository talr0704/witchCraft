import {span,depth,cabinetShift,tableShift,displayX,displayZ} from './layout.js?v=3';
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
  [-.71,1.05,1.66+tableShift,2.76+tableShift], // book table
  [displayX-.46,displayX+.5,displayZ-.75,displayZ+.46], // Best Seller display and sign
  [3.07+cabinetShift,3.78+cabinetShift,-.91,1.05] // tall cabinet
];
const radius=.18;

function isWalkable(x,z){
  return x>=-3.47*span&&x<=3.45*span&&z>=-2.48*depth&&z<=2.95*depth&&
    !obstacles.some(([left,right,back,front])=>
      x>left-radius&&x<right+radius&&z>back-radius&&z<front+radius);
}

export function createBakerPlayer({camera,controls,interactions,interactionMarker,canvas,pickInteraction,consumeDeliveryCelebration}){
  const playerControls=document.querySelector('#violet-controls');
  const interactButton=document.querySelector('#violet-interact');
  const actionLabel=document.querySelector('#violet-action-label');
  const drawerPicker=document.querySelector('#violet-drawer');
  const shopBook=document.querySelector('#shop-orders');
  const keys=new Set();
  const forward=new T.Vector3(),right=new T.Vector3(),velocity=new T.Vector3(),shift=new T.Vector3();
  let actor,mixer,actions,current,nearby,pending;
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
      nextMousePick=now+140;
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
    playerControls.dataset.target=target?.id??'';
    interactButton.hidden=!target;
    drawerPicker.hidden=!target?.drawerPicker;
    if(target)actionLabel.textContent=target.label;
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

  function interact(selection){
    if(!actor||pending||shopBook.open)return;
    selection??=getSelection(true);
    if(!selection||!inRange(selection.target,actor.position))return;
    const {target,slot}=selection;
    clearInput();
    actor.rotation.y=Math.atan2(target.x-actor.position.x,target.z-actor.position.z);
    animate(target.animation??'Reach',true);
    pending={target,action:current,drawer:slot,performed:false};
  }

  const stick=document.querySelector('#walk-stick');
  let finger=null,axisX=0,axisZ=0;
  function releaseStick(){
    finger=null;
    axisX=axisZ=0;
    stick.firstElementChild.style.transform='';
  }
  function steer(event){
    if(event.pointerId!==finger)return;
    const rect=stick.getBoundingClientRect();
    const dx=event.clientX-rect.left-rect.width/2;
    const dy=event.clientY-rect.top-rect.height/2;
    const length=Math.hypot(dx,dy),radius=rect.width*.27;
    const k=radius/Math.max(radius,length);
    stick.firstElementChild.style.transform='translate('+dx*k+'px,'+dy*k+'px)';
    axisX=length>6?dx*k/radius:0;
    axisZ=length>6?-dy*k/radius:0;
  }
  stick.onpointerdown=event=>{
    if(finger!==null||pending||shopBook.open)return;
    finger=event.pointerId;
    stick.setPointerCapture(finger);
    steer(event);
  };
  stick.onpointermove=steer;
  stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=event=>{
    if(event.pointerId===finger)releaseStick();
  };
  addEventListener('resize',releaseStick);
  function clearInput(){
    releaseStick();
    keys.clear();
  }

  function animate(name,restart=false){
    const next=actions[name];
    if(current===next&&!restart)return;
    next.reset().setEffectiveWeight(1).play();
    if(current&&current!==next)next.crossFadeFrom(current,.17,false);
    current=next;
  }

  interactButton.onclick=()=>interact();
  addEventListener('keydown',event=>{
    if(!actor||shopBook.open||event.target.matches?.('input,select,textarea'))return;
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
    if(!directions[event.code])return;
    event.preventDefault();
    keys.add(event.code);
  });
  addEventListener('keyup',event=>keys.delete(event.code));
  addEventListener('blur',clearInput);
  document.addEventListener('visibilitychange',clearInput);

  return {
    activatePointer(selection){
      if(selection)interact(selection);
    },
    attach(root,clips){
      actor=root;
      mixer=new T.AnimationMixer(root);
      const idle=T.AnimationClip.findByName(clips,'Idle');
      if(!idle)throw new Error('Missing Violet animation: Idle');
      const availableClips=[...clips,...createBakerGestures(actor,idle)];
      actions=Object.fromEntries(['Idle','Walk','Bow','Cheer','Reach'].map(name=>{
        const clip=T.AnimationClip.findByName(availableClips,name);
        if(!clip)throw new Error('Missing Violet animation: '+name);
        return [name,mixer.clipAction(clip)];
      }));
      for(const name of ['Bow','Cheer','Reach']){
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
      playerControls.hidden=false;
    },
    update(dt){
      if(!mixer)return;
      if(consumeDeliveryCelebration()){
        clearInput();
        animate('Cheer',true);
      }
      if(shopBook.open||pending)clearInput();
      updateInteraction(!shopBook.open&&!pending?getSelection():undefined);
      let x=axisX,z=axisZ;
      for(const key of keys){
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
        velocity.copy(forward).multiplyScalar(z).addScaledVector(right,x).normalize().multiplyScalar(2.55*dt*Math.min(1,Math.hypot(x,z)));
        const position=actor.position;
        if(isWalkable(position.x+velocity.x,position.z))shift.x=velocity.x;
        if(isWalkable(position.x+shift.x,position.z+velocity.z))shift.z=velocity.z;
        if(shift.lengthSq()>0){
          position.add(shift);
          controls.object.position.add(shift);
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
      mixer.update(dt);
      if(pending&&!pending.performed&&pending.action.time>=.28){
        pending.performed=true;
        pending.target.activate(pending.drawer);
      }
    }
  };
}
