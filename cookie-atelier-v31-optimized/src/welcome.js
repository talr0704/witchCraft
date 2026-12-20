import {openBook} from './shop-orders.js?v=portrait1';
import {receipts} from './order-progress.js?v=2';

const steps = [
  ['Welcome, sweetie!', 'Let’s bake cookie houses for the witches in town. Each one has a dream home in mind!'],
  ['Who’s first?', 'Pick a witch in the order book. Read her wish, then accept the order to enter the workshop.'],
  ['The finishing touch', 'Build the house, drag cookies onto the roof and pipe the icing. Deliver it to earn coins!']
];
const key = 'atelier-welcome-v1';
const dialog = document.querySelector('#welcome');
const advance = dialog.querySelector('.advance');
const back = dialog.querySelector('.back');
let page = 0;

function render(){
  const [title, copy] = steps[page];
  dialog.style.setProperty('--pose', page * 50 + '%');
  dialog.querySelector('strong').textContent = '✦  Mom  ·  '+(page+1)+' of '+steps.length;
  dialog.querySelector('h2').textContent = title;
  dialog.querySelector('p').textContent = copy;
  advance.classList.toggle("last", page === steps.length-1);
  advance.textContent = page === steps.length-1 ? 'Open book' : 'Next';
  if(dialog.open) dialog.querySelector("h2").focus();
}

function finish(){
  try { localStorage.setItem(key,'1'); } catch { /* Storage disabled */ }
  dialog.close();
}

advance.onclick = () => {
  if(page < steps.length-1){
    page++;
    render();
  } else {
    finish();
    openBook();
  }
};
dialog.querySelector('.skip').onclick = finish;
dialog.oncancel = finish;
dialog.onkeydown = event => event.stopPropagation();

let seen = false;
try { seen = !!localStorage.getItem(key); } catch { /* Storage disabled */ }
const params = new URLSearchParams(location.search);
const replay = params.get('tutorial') === '1';
if(!params.has('delivery') && (replay || (!seen && !receipts().size)) && !document.querySelector('dialog[open]')){
  render();
  dialog.showModal();
}
