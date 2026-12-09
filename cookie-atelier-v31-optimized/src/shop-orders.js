import {firstOrder,readDelivered,saveKey} from './order-progress.js';

const book=document.querySelector('#shop-orders');
const balance=document.querySelector('#shop-coins');
const bookButton=document.querySelector('#open-shop-orders');
const status=document.querySelector('#shop-order-status');
const feedback=document.querySelector('#shop-order-feedback');
const build=document.querySelector('#build-shop-order');
const returnUrl=new URL(location.href);
const returned=returnUrl.searchParams.get('delivery')===firstOrder.model;

document.querySelector('#shop-customer').textContent=firstOrder.witch;
document.querySelector('#shop-house').textContent=firstOrder.house;
document.querySelector('#shop-order-note').textContent=firstOrder.note;
build.href='./candy-witch-orders-v3.html?from=shop&order='+firstOrder.model;
build.textContent='קבלי הזמנה והתחילי לבנות · '+firstOrder.reward+' מטבעות';

function refreshBook(){
  const delivered=readDelivered().has(firstOrder.model);
  balance.textContent=(delivered?firstOrder.reward:0)+' מטבעות';
  status.textContent=delivered?'הזמנה אחת נמסרה':'הזמנה חדשה';
  feedback.hidden=!delivered;
  build.hidden=delivered;
  return delivered;
}

bookButton.addEventListener('click',()=>{
  refreshBook();
  if(!book.open)book.showModal();
});
addEventListener('pageshow',refreshBook);
addEventListener('storage',event=>{
  if(event.key===saveKey||event.key===null)refreshBook();
});

const delivered=refreshBook();
if(returned){
  returnUrl.searchParams.delete('delivery');
  history.replaceState(history.state,'',returnUrl);
  if(delivered)book.showModal();
}
