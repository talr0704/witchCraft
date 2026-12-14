// Stretch only the plain areas of the supplied sprite sheet. All ornament
// coordinates are in source pixels, relative to each sprite's top left.
const sheet=new Image();

const canvas=document.createElement('canvas');
const ctx=canvas.getContext('2d');
function paint(el,w,h){
  if(!w||!h)return;
  const style=getComputedStyle(el);
  const [x,y,sw,sh]=['--x','--y','--w','--h'].map(k=>Number(style.getPropertyValue(k)));
  if(!sw||!sh)return;
  const pixelRatio=Math.min(2,devicePixelRatio);
  canvas.width=Math.round(w*pixelRatio);
  canvas.height=Math.round(h*pixelRatio);
  ctx.scale(canvas.width/w,canvas.height/h);
  ctx.imageSmoothingQuality='high';
  const scale=Math.min(w/sw,h/sh,1);
  if(el.dataset.icon&&sw===330&&h>scale*sh){
    ctx.translate(0,Math.round((h-scale*sh)/2));
    h=scale*sh;
  }
  function patch(a,b,c,d,X,Y,W,H){
    if(W>0&&H>0)ctx.drawImage(sheet,x+a,y+b,c,d,X,Y,W,H);
  }
  // Fixed-size ends and optional central motif separated by flexible sections.
  function bands(length,size,s,cuts){
    const fixed=cuts.reduce((n,v,i)=>n+(i%2?-v:v),length);
    const stretch=(size-fixed*s)/(length-fixed);
    const result=[];
    let src=0,dest=0;
    for(const [i,end] of [...cuts,length].entries()){
      const next=end===length?size:Math.round(dest+(end-src)*(i%2?stretch:s));
      result.push([src,end-src,dest,next-dest]);
      src=end;dest=next;
    }
    return result;
  }
  if(el.id==='order-checks'){
    // Keep the paper and rules aligned with the five lines of live text.
    // Reuse the empty fourth row under the individual round illustrations.
    const top=parseFloat(style.paddingTop),bottom=h-parseFloat(style.paddingBottom);
    const row=(bottom-top)/5;
    patch(0,0,sw,25,0,0,w,top);
    for(let i=0;i<5;i++)patch(0,175,sw,i===4?46:50,0,top+i*row,w,row+.4);
    patch(0,272,sw,16,0,bottom,w,h-bottom);
    for(const [i,a,b,c,d] of [[0,216,30,39,39],[1,212,83,46,33],[2,216,128,43,41],[1,27,78,30,42],[2,27,131,29,40],[4,214,229,42,40]]){
      const s=Math.min(w/sw,row/(d+2));
      patch(a,b,c,d,(a+c/2)*w/sw-c*s/2,top+(i+.5)*row-d*s/2,c*s,d*s);
    }
  }else{
    let horizontal=[22,sw-22],vertical=[15,sh-15];
    if(el.id==='tray'){
      horizontal=[62,94,240,272];vertical=[75,427];
    }else if(el.tagName==='HEADER'){
      horizontal=[200,222,512,540];vertical=[79,178];
    }else if(el.id==='order-title'){
      horizontal=[119,132,322,340];vertical=[88,165];
    }else if(el.dataset.tab){
      horizontal=[31,47,128,144];vertical=[59,sh-24];
    }else if(el.dataset.icon&&sw===330){
      horizontal=[25,261];vertical=[7,sh-7];
    }
    for(const [a,c,X,W] of bands(sw,w,scale,horizontal))
      for(const [b,d,Y,H] of bands(sh,h,scale,vertical))
        patch(a,b,c,d,X,Y,W,H);
  }
  el.style.backgroundImage='url('+canvas.toDataURL()+')';
  el.style.backgroundSize='100% 100%';
  el.style.backgroundPosition='center';
}
sheet.onload=()=>{
  const observer=new ResizeObserver(entries=>{
    for(const {target,borderBoxSize} of entries){
      const size=borderBoxSize?.[0]??{inlineSize:target.offsetWidth,blockSize:target.offsetHeight};
      paint(target,size.inlineSize,size.blockSize);
    }
  });
  const selector='header,#order-title,#tray,#order-checks,#order-balance,#return-shop,button';
  document.querySelectorAll(selector).forEach(el=>observer.observe(el));
  for(const id of ['parts','order-list']){
    new MutationObserver(changes=>{
      for(const change of changes){
        for(const node of change.removedNodes){
          if(node.nodeType!==1)continue;
          observer.unobserve(node);
          node.querySelectorAll('button').forEach(el=>observer.unobserve(el));
        }
        for(const node of change.addedNodes){
          if(node.nodeType!==1)continue;
          if(node.matches('button'))observer.observe(node);
          node.querySelectorAll('button').forEach(el=>observer.observe(el));
        }
      }
    }).observe(document.getElementById(id),{childList:true});
  }
};
sheet.src=new URL('../workshop-ui.png',import.meta.url).href;
