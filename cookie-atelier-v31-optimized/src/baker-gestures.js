import * as T from 'three';

// Angles are offsets from the imported Idle pose, in actor-space axes.
const gestures={
  Bow:{
    times:[0,.36,.57,1.05],
    bones:{
      Spine:['x',[0,.32,.32,0]],
      Chest:['x',[0,.21,.21,0]],
      Head:['x',[0,.24,.19,0]]
    }
  },
  Reach:{
    times:[0,.28,.48,.78],
    bones:{
      Spine:['x',[0,.11,.11,0]],
      'UpperArm.R':['x',[0,-.72,-.72,0]],
      'Forearm.R':['x',[0,-.18,-.18,0]],
      Head:['x',[0,.14,.09,0]]
    }
  },
  Cheer:{
    times:[0,.24,.47,.70,1.05],
    bones:{
      'UpperArm.L':['z',[0,1.08,.83,1.08,0]],
      'UpperArm.R':['z',[0,-1.08,-.83,-1.08,0]],
      Chest:['x',[0,-.12,-.04,-.12,0]],
      Head:['x',[0,-.16,.04,-.16,0]]
    }
  }
};
const axes={x:new T.Vector3(1,0,0),z:new T.Vector3(0,0,1)};

export function createBakerGestures(actor,idle){
  actor.updateMatrixWorld(true);
  return Object.entries(gestures).map(([name,{times,bones}])=>{
    const end=times.at(-1);
    const rotations=new Map(Object.entries(bones).map(([bone,offset])=>
      [T.PropertyBinding.sanitizeNodeName(bone),offset]));
    const tracks=idle.tracks.map(track=>{
      const pose=Array.from(track.createInterpolant().evaluate(0));
      const boneName=track.name.replace(/\.quaternion$/,'');
      if(!rotations.has(boneName))return new track.constructor(track.name,[0,end],[...pose,...pose]);

      const bone=actor.getObjectByName(boneName);
      const [axis,angles]=rotations.get(boneName);
      const parent=new T.Quaternion();
      bone.parent.getWorldQuaternion(parent).invert();
      const localAxis=axes[axis].clone().applyQuaternion(parent);
      const base=new T.Quaternion().fromArray(pose);
      const rotation=new T.Quaternion();
      const values=angles.flatMap(angle=>rotation.setFromAxisAngle(localAxis,angle).multiply(base).toArray());
      return new T.QuaternionKeyframeTrack(track.name,times,values);
    });
    return new T.AnimationClip(name,end,tracks);
  });
}
