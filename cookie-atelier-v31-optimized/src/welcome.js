import {openBook} from './shop-orders.js?v=portrait1';

const steps = [
  ['Welcome, sweetie!', 'Let’s bake cookie houses for the witches in town. Each one has a dream home in mind!'],
  ['Who’s first?', 'Pick a witch in the order book. Read her wish, then accept the order to enter the workshop.'],
  ['The finishing touch', 'Build the house, drag cookies onto the roof and pipe the icing. Deliver it to earn coins!']
];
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

const workshop = new URL('./candy-witch-orders-v3.html', document.baseURI);
const source = document.referrer && new URL(document.referrer);
const returning = source && source.origin === workshop.origin && source.pathname === workshop.pathname;
const historyVisit = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
if(!returning && !historyVisit && !new URLSearchParams(location.search).has('delivery') && !document.querySelector('dialog[open]')){
  render();
  dialog.showModal();
}
