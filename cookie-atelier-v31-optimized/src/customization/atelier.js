import * as T from 'three';
import {catalogue} from './core.js';
import * as lib0 from './awnings.js';
import * as lib1 from './balconies.js';
import * as lib2 from './candy-trees.js';
import * as lib3 from './climbing-plants.js';
import * as lib4 from './columns-arches.js';
import * as lib5 from './curtains-v2.js';
import * as lib6 from './enchanted-garden.js';
import * as lib7 from './facade-ornaments.js';
import * as lib8 from './fences.js';
import * as lib9 from './garlands.js';
import * as lib10 from './paths-steps.js';
import * as lib11 from './planters.js';
import * as lib12 from './roof-tiles.js';
import * as lib13 from './shutters.js';
import * as lib14 from './turrets.js';
const kits={'awnings':lib0,'balconies':lib1,'candy-trees':lib2,'climbing-plants':lib3,'columns-arches':lib4,'curtains-v2':lib5,'enchanted-garden':lib6,'facade-ornaments':lib7,'fences':lib8,'garlands':lib9,'paths-steps':lib10,'planters':lib11,'roof-tiles':lib12,'shutters':lib13,'turrets':lib14};
for(const [i,key] of ['window','door','lamp','chimney','pet'].entries()){
  const items=catalogue.list.slice(i*6,i*6+6);
  kits[key]={names:items.map(a=>a.name),build:n=>catalogue.create(items[n].id)};
}

// Anchor at back edge and sill. A paired anchor uses the same design on both sides.
const layouts={
  cottage:{
    door:[0,.17,1.65,1.52,2,.5],frontCircle:[0,2.26,1.65,.97,1,.4],
    lights:[1.1,1.2,1.64,.53,.75,.5,true],garden:[1.12,0,1.69,.9,1.2,.76],
    hedge:[-1.05,0,1.69,1.31,.78,.59],stack:[-.4,3.61,-.64,.85,1.45,.8],
    vines:[-1.1,.19,1.65,.64,1.9,.4]
  },
  cupcake:{
    door:[0,.21,1.12,1.05,1.26,.48],window:[0,1.97,1.12,.96,.94,.45],
    awning:[0,1.46,1.11,1.38,.49,.72],banner:[0,2.8,1.13,2.1,.48,.35],
    garden:[0,0,1.59,1.03,.24,1.2]
  },
  bakery:{
    display:[1.22,.54,1.27,1.34,1.06,.4,true],door:[0,.19,1.27,.94,1.46,.42],
    sill:[1.22,.16,1.32,1,.48,.56,true],sign:[0,2.01,1.49,.8,.78,.4],
    garden:[-1.75,0,1.99,1.12,1.2,1],canopy:[1.13,1.62,1.24,2.26,.5,.94,true]
  },
  castle:{
    gate:[0,.19,1.04,1.39,1.64,.46],lights:[1.02,1,1.04,.43,.7,.46,true],
    panes:[1.97,1.46,1.41,.86,1.04,.48,true],sill:[1.97,1.12,1.43,1.07,.47,.62,true],
    spire:[0,2.24,-.6,1.18,2,1.16],garden:[1.55,0,1.71,.97,1.08,.81],
    banner:[0,1.87,1.07,2.36,.52,.32],posts:[.92,.2,1.09,.46,1.67,.48,true]
  },
  winter:{
    heart:[-.37,2.06,1.68,1,.96,.42],charm:[-.5,4.25,1.69,.78,.84,.35],
    garden:[1.02,0,1.75,.88,1.65,.78],path:[.06,0,2,1,.32,1.23]
  },
  marshmallow:{
    door:[0,.2,1.56,1.32,1.68,.45],chimney:[-.69,3.52,-.56,.95,1.78,.96],
    garden:[-.99,0,1.93,.78,.94,.68],path:[0,0,1.86,1.22,.3,1.15],
    arch:[0,.18,1.77,2.1,2.32,.52]
  }
};
const wishes={
  grandma:[
    ['door','door',0,'דלת כפרית'],['frontCircle','window',3,'חלון בייגלה'],
    ['stack','chimney',1,'ארובת ופל'],['hedge','fences',1,'גדר שוקולד כהה'],['garden','planters',2,'עציץ תותים']],
  carnival:[
    ['door','door',3,'דלת מנטה מפוספסת'],['window','window',1,'חלון לב'],
    ['awning','awnings',2,'סוכך פסים'],['banner','garlands',2,'שרשרת אורות סוכרייה'],['garden','paths-steps',3,'מדרגות ופל']],
  botanical:[
    ['display','shutters',4,'תריסי עלים'],['door','door',5,'דלת פטרייה'],
    ['sill','planters',4,'עציצי מנדרגורה'],['garden','pet',4,'צמח טורף']],
  doll:[
    ['gate','door',2,'דלת תות'],['panes','curtains-v2',0,'וילונות תות'],
    ['sill','balconies',1,'מרפסות לבבות'],['spire','turrets',4,'צריח תות'],['banner','garlands',1,'שרשרת לבבות']],
  swamp:[
    ['door','door',5,'דלת פטרייה'],['frontCircle','shutters',6,'תריסי שיקויים'],
    ['vines','climbing-plants',3,'טחב ופטריות'],['garden','enchanted-garden',4,'בריכת שיקויים'],['stack','chimney',5,'ארובת קדרה']],
  frost:[
    ['heart','window',5,'חלון קרח'],['charm','facade-ornaments',2,'כוכב בחזית'],
    ['garden','candy-trees',4,'עץ קריסטלים'],['path','paths-steps',2,'שביל קריסטלים']],
  glamour:[
    ['display','curtains-v2',4,'וילונות שמי לילה'],['door','door',1,'דלת שוקולד'],
    ['canopy','roof-tiles',5,'רעפי קרמל לסוכך'],['sign','facade-ornaments',4,'שלט פרח'],['sill','planters',0,'פרחי סוכר']],
  fire:[
    ['gate','door',1,'דלת שוקולד'],['posts','columns-arches',0,'עמודי קינמון'],
    ['panes','window',2,'חלונות גותיים'],['spire','turrets',3,'צריח שוקולד כהה'],['garden','pet',5,'דרקון קטן']],
  spider:[
    ['gate','door',4,'דלת גותית'],['lights','lamp',5,'פנסי נרות'],['panes','shutters',3,'תריסים גותיים'],
    ['sill','balconies',3,'מרפסות גותיות'],['banner','garlands',4,'שרשרת ירחים וקריסטלים']],
  toy:[
    ['door','door',3,'דלת מנטה מפוספסת'],['chimney','chimney',2,'ארובת מנטה'],
    ['arch','columns-arches',4,'קשת סוכריות'],['garden','pet',1,'ינשוף קטן']],
  cloud:[
    ['door','door',2,'דלת תות'],['chimney','chimney',3,'ארובת מרשמלו'],
    ['path','paths-steps',5,'שביל פרחים'],['garden','candy-trees',1,'עץ צמר גפן מתוק']]
};
function shuffle(items){
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}
export function install(order,{parts,house}){
  const choices=new Map();
  for(const [id,key,ideal,wish] of wishes[order.portrait??'cloud']??[]){
    const [x,y,z,w,h,d,pair]=layouts[order.model][id];
    if(!parts.has(id)){
      const group=new T.Group();
      group.visible=false;
      house.add(group);
      parts.set(id,{group,label:wish,prerequisites:[...parts.keys()]});
    }
    const {group}=parts.get(id),kit=kits[key];
    const pool=kit.names.map((_,i)=>i).filter(i=>i!==ideal&&
      (key!=='columns-arches'||(i<3)===(ideal<3)));
    const options=shuffle([ideal,...shuffle(pool).slice(0,2)]);
    const models=new Map();
    function model(i){
      if(!models.has(i))models.set(i,kit.build(i));
      return models.get(i);
    }
    function show(i){
      if(choice.value===i)return;
      choice.value=i;
      group.clear();
      const item=model(i).clone(true);
      const bounds=new T.Box3().setFromObject(item),size=bounds.getSize(new T.Vector3());
      const scale=Math.min(w/size.x,h/size.y,d/size.z);
      const pivot=new T.Group();
      pivot.add(item);
      item.position.sub(new T.Vector3((bounds.min.x+bounds.max.x)/2,bounds.min.y,bounds.min.z));
      pivot.scale.setScalar(scale);
      pivot.position.set(x,y,z);
      group.add(pivot);
      if(pair){
        const twin=pivot.clone(true);
        twin.position.x=-x;
        group.add(twin);
      }
    }
    const choice={wish,ideal,options,model,show,names:kit.names};
    choices.set(id,choice);
  }
  return choices;
}
