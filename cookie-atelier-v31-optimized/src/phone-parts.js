import * as T from 'three';

// Render each part once from the actual model, sharing the game's WebGL context.
export function makePreviews(renderer){
  const cache=new Map(),size=168;
  const scene=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,.01,200);
  const sun=new T.DirectionalLight(0xffedd3,2.6);
  sun.position.set(3,6,4);
  scene.add(sun,new T.HemisphereLight(0xffefd1,0xffb994,1.75));
  const target=new T.WebGLRenderTarget(size,size);
  target.texture.colorSpace=T.SRGBColorSpace;
  const pixels=new Uint8Array(size*size*4);
  return (key,source)=>{
    if(cache.has(key))return cache.get(key);
    const model=source().clone(true);
    model.visible=true;
    scene.add(model);
    const bounds=new T.Box3().setFromObject(model);
    const center=bounds.getCenter(new T.Vector3()),span=bounds.getSize(new T.Vector3());
    const flat=span.y<Math.max(span.x,span.z)*.3;
    const dir=span.x>=span.z?new T.Vector3(-.53,flat?1.65:.38,1):new T.Vector3(1,flat?1.65:.38,.53);
    eye.position.copy(center).addScaledVector(dir,14);
    eye.lookAt(center);
    eye.updateMatrixWorld();
    bounds.applyMatrix4(eye.matrixWorldInverse).getSize(span);
    eye.zoom=1.97/Math.max(span.x,span.y,.01);
    eye.updateProjectionMatrix();
    const previous=renderer.getRenderTarget();
    try{
      renderer.setRenderTarget(target);
      renderer.render(scene,eye);
      renderer.readRenderTargetPixels(target,0,0,size,size,pixels);
    }finally{
      renderer.setRenderTarget(previous);
      scene.remove(model);
    }
    const thumb=document.createElement('canvas');
    thumb.width=thumb.height=size;
    thumb.style.transform='scaleY(-1)';
    thumb.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),size,size),0,0);
    cache.set(key,thumb);
    return thumb;
  };
}
