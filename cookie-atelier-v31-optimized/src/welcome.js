import {Vector3} from 'three';

const workshop = new URL('./candy-witch-orders-v3.html', document.baseURI);
const source = document.referrer && new URL(document.referrer);
const returning = source && source.origin === workshop.origin && source.pathname === workshop.pathname;
const historyVisit = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
export const guidedEntry = !returning && !historyVisit && !new URLSearchParams(location.search).has('delivery');

const panel = document.querySelector('#welcome');
const book = document.querySelector('#shop-orders');
const guide = document.querySelector('#book-guide');
const touch = matchMedia('(pointer:coarse), (max-width:720px)');
const point = new Vector3();
let stage = -1;
let moved = false;
const start = new Vector3();

function finish(){
  panel.hidden = guide.hidden = true;
  document.body.classList.remove('guiding');
}

export function startGuide(){
  if(book.open)return;
  panel.hidden = false;
  document.body.classList.add('guiding');
  panel.querySelector('.skip').onclick = finish;
  touch.onchange = () => { stage = -1; };
}

export function updateGuide(position,target,camera){
  if(panel.hidden)return;
  if(book.open)return finish();
  if(stage === -1 && !moved)start.copy(position);
  if(position.distanceToSquared(start) > .04)moved = true;
  const near = Math.hypot(position.x-target.x,position.z-target.z)<=target.range && target.available(position);
  const next = near ? 2 : moved ? 1 : 0;
  if(next !== stage){
    stage = next;
    const move = touch.matches ? 'Drag the joystick' : 'Use WASD or the arrow keys';
    panel.style.setProperty('--pose', stage*50+'%');
    panel.querySelector('strong').textContent = '✦ Mom · '+(stage+1)+' of 3';
    panel.querySelector('h2').textContent = ['Welcome, sweetie!', 'Find the order book', 'You’re here!'][stage];
    panel.querySelector('p').textContent = [
      move+' to walk Violet to the order book on the table ahead.',
      'Follow the gold marker to the table. Walk right up to the book, sweetie!',
      (touch.matches ? 'Tap the glowing button' : 'Press Space')+' to open the book and choose your first order.'
    ][stage];
  }
  guide.hidden = near;
  if(near)return;
  target.mark(point);
  point.y += .35;
  camera.updateMatrixWorld();
  point.project(camera);
  const x = (1+point.x)*innerWidth/2;
  const y = (1-point.y)*innerHeight/2;
  const left = Math.max(60,Math.min(innerWidth-60,x));
  const bounds = panel.getBoundingClientRect();
  const top = left+55 > bounds.left ? bounds.bottom+34 : 42;
  guide.style.left = left+'px';
  guide.style.top = Math.max(top,Math.min(innerHeight-108,y))+'px';
}
