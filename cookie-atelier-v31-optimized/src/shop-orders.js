import {firstOrder,readDelivered,saveKey} from './order-progress.js';
import {shopCatalog,shopRequirements} from './shop-catalog.js';

const book=document.querySelector('#shop-orders');
const balance=document.querySelector('#shop-coins');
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
  const delivered=readDelivered();
  const coins=shopCatalog.reduce((total,order)=>total+(delivered.has(order.id)?order.reward:0),
    delivered.has(firstOrder.model)?firstOrder.reward:0);
  balance.textContent=coins+' מטבעות';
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
  build.hidden=complete;
  build.href='./candy-witch-orders-v3.html?workshop=3&from=shop&order='+order.id;
  build.textContent='קבלי הזמנה · '+order.reward+' מטבעות';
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
addEventListener('pageshow',refreshBook);
addEventListener('storage',event=>{
  if(event.key===saveKey||event.key===null)refreshBook();
});

refreshBook();
if(returned){
  returnUrl.searchParams.delete('delivery');
  history.replaceState(history.state,'',returnUrl);
  if(readDelivered().has(returned)){
    celebrationPending=true;
    openBook();
  }
}

export function consumeDeliveryCelebration(){
  if(!celebrationPending||book.open)return false;
  celebrationPending=false;
  return true;
}
