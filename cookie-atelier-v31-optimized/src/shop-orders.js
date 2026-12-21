import {coinText,firstOrder,receipts,review,saveKey} from './order-progress.js?v=styles';
import {shopCatalog,shopRequirements} from './shop-catalog.js';

const book=document.querySelector('#shop-orders');
const portrait=document.querySelector('#shop-order-portrait');
const feedback=document.querySelector('#shop-order-feedback');
const build=document.querySelector('#build-shop-order');
const previous=document.querySelector('#previous-order');
const next=document.querySelector('#next-order');
const requirements=document.querySelector('#shop-requirements');
const returnUrl=new URL(location.href);
const returned=returnUrl.searchParams.get('delivery');
let index=Math.max(0,shopCatalog.findIndex(order=>order.id===returned));
let celebrationPending=false;

function refreshBook(){
  const delivered=receipts();
  if(!book.open)return;

  const order=shopCatalog[index];
  const complete=delivered.has(order.id);
  document.querySelector('#shop-customer').textContent=order.witch;
  document.querySelector('#shop-house').textContent=order.house;
  document.querySelector('#shop-order-note').textContent='״'+order.note+'״';
  document.querySelector('#shop-description').textContent=order.description;
  document.querySelector('#shop-page-number').textContent=(index+1)+' / '+shopCatalog.length;
  const image=new URL('../order-art/'+order.portrait+'.webp',import.meta.url).href;
  if(portrait.src!==image)portrait.src=image;
  portrait.alt=order.witch;
  requirements.replaceChildren(...shopRequirements(order).map(text=>{
    const item=document.createElement('li');
    item.textContent=text;
    return item;
  }));
  previous.disabled=index===0;
  next.disabled=index===shopCatalog.length-1;
  feedback.hidden=!complete;
  if(complete){
    const receipt=delivered.get(order.id);
    feedback.textContent=(receipt.partial?'נמסר חלקית':'נמסר בהצלחה')+' · '+coinText(receipt.coins??order.reward);
  }
  build.hidden=complete;
  build.href='./candy-witch-orders-v3.html?workshop=12&from=shop&order='+order.id;
  if(matchMedia('(pointer:coarse) and (max-width:790px) and (orientation:portrait)').matches){
    document.querySelector('#prize').textContent=coinText(order.reward);
    build.textContent='קבלת הזמנה';
    build.setAttribute('aria-label','קבלת הזמנה');
    book.querySelector('.book-spread').scrollTop=0;
    requirements.querySelectorAll('li').forEach((li,i)=>li.dataset.kind=i===0?'house':i>order.cookies.length?'icing':'cookie');
  }else build.textContent='קבלי הזמנה · '+order.reward+' מטבעות';
}

export function openBook(){
  if(!book.open)book.showModal();
  refreshBook();
}

function turnPage(step){
  const target=index+step;
  if(target<0||target>=shopCatalog.length)return;
  index=target;
  refreshBook();
  book.scrollTop=0;
  book.querySelector('.book-copy').scrollTop=0;
}

previous.onclick=()=>turnPage(-1);
next.onclick=()=>turnPage(1);
matchMedia('(pointer:coarse) and (max-width:790px) and (orientation:portrait)').addEventListener('change',()=>{
  build.removeAttribute('aria-label');
  refreshBook();
});
addEventListener('pageshow',refreshBook);
addEventListener('storage',event=>{
  if(event.key===saveKey||event.key===null)refreshBook();
});

refreshBook();
const message=document.querySelector('#delivery-message');
book.addEventListener('close',()=>message.hidden=true);
if(returned){
  const receipt=receipts().get(returned);
  const order=shopCatalog.find(o=>o.id===returned)||(returned===firstOrder.model?firstOrder:null);
  if(order&&receipt){
    const image=message.querySelector('.customer');
    const portraits=['botanical','carnival','doll','fire','frost','glamour','grandma','spider','swamp','toy'];
    const cell=portraits.indexOf(order.portrait);
    image.hidden=cell<0;
    if(cell>=0)image.style.backgroundPosition=(cell%5)*25+'% '+Math.floor(cell/5)*100+'%';
    message.addEventListener("animationend",()=>message.hidden=true,{once:true});
    addEventListener('shop-ready',()=>{
      returnUrl.searchParams.delete('delivery');
      history.replaceState(history.state,'',returnUrl);
      message.querySelector('strong').textContent=order.witch;
      message.querySelector('p').textContent=review(order,receipt);
      message.querySelector('b').textContent='קיבלת '+coinText(receipt.coins??order.reward);
      message.hidden=false;
      celebrationPending=!receipt.partial&&!receipt.wish;
    },{once:true});
  }
}

export function consumeDeliveryCelebration(){
  if(!celebrationPending||book.open)return false;
  celebrationPending=false;
  return true;
}
