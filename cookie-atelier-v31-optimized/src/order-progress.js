export const workshopGuideKey='witch-workshop-guide-v1';
export const coinText=n=>n===1?'מטבע אחד':n+' מטבעות';
export const saveKey='witch-candy-orders-v1';

export const firstOrder={
  model:'marshmallow',
  witch:'מכשפת העננים',
  house:'בית מרשמלו',
  note:'אני אופה רק בלילות קרים. אשמח לגג עם שני פרחי וניל וזילוף לבן, כמו עננים.',
  cookies:[['flower',2]],
  icing:[['vanilla',1]],
  reward:30
};

// Legacy saves contain order IDs. Keep those at full value and store the
// receipt with each new ID so a partial payment survives a reload.
export function receipts(){
  const entries=new Map();
  try{
    const saved=JSON.parse(localStorage.getItem(saveKey));
    if(Array.isArray(saved))for(const value of saved){
      if(typeof value==='string')entries.set(value,{id:value});
      else if(typeof value?.id==='string'&&Number.isSafeInteger(value.coins)&&value.coins>=0)
        entries.set(value.id,value);
    }
  }catch{}
  return entries;
}

export function readDelivered(){
  return new Set(receipts().keys());
}

export function balanceFor(orders){
  const saved=receipts();
  return orders.reduce((sum,order)=>{
    const receipt=saved.get(order.id??order.model);
    return receipt?sum+(receipt.coins??order.reward):sum;
  },0);
}

export function quote(order,requirements,choices,placed){
  const [structure,...decor]=requirements;
  if(!structure.current)return null;
  const missing=requirements.filter(r=>r.current<r.total);
  const fraction=r=>Math.min(r.current,r.total)/r.total;
  const detail=decor.length?decor.reduce((n,r)=>n+fraction(r),0)/decor.length:1;
  if(choices?.size){
    const misses=[...choices].filter(([id,c])=>!placed.has(id)||c.value!==c.ideal);
    const satisfaction=1-misses.length/choices.size;
    const score=.2*fraction(structure)+.5*satisfaction+.3*detail;
    const coins=Math.max(1,Math.floor(order.reward*score+1e-8));
    return {coins,missing,partial:!!missing.length,unfinished:structure.current<structure.total,
      satisfaction:Math.round(100*satisfaction),wish:misses[0]?.[1].wish};
  }
  const score=.7*fraction(structure)+.3*detail;
  const coins=missing.length?Math.max(1,Math.min(order.reward-1,Math.floor(order.reward*score+1e-8))):order.reward;
  return {coins,missing,partial:missing.length>0,unfinished:structure.current<structure.total};
}

export function recordDelivery(id,{coins,partial,unfinished,satisfaction,wish}){
  const saved=receipts();
  if(saved.has(id))return false;
  saved.set(id,{id,coins,partial,unfinished,satisfaction,wish});
  localStorage.setItem(saveKey,JSON.stringify([...saved.values()].map(r=>r.coins==null?r.id:r)));
  return true;
}

const thanks={
  grandma:'תודה, יקירתי! כבר שמתי את הקומקום על האש. הבקתה הזאת ממש מזכירה לי את הבית.',
  carnival:'איזה אוהל נפלא! הקרנבל יכול להתחיל. תודה על כל פרט מתוק!',
  botanical:'תודה! הסחלבים שלי כבר פורחים בחממה החדשה.',
  doll:'איזו עבודה עדינה! הבובות שלי כבר בוחרות חדרים. תודה לך!',
  swamp:'תודה! ריח הקרמל מגיע עד לקצה הביצה. בדיוק כמו שקיוויתי.',
  frost:'תודה לך! הארמון הזה הצליח להמיס אפילו את לבי.',
  glamour:'איזה בוטיק יפהפה! כבר יש תור מחוץ לדלת. תודה!',
  fire:'תודה! אפילו הדרקון שלי מתלהב מהמבצר החדש.',
  spider:'איזה דיוק! הקורים שלי ייראו נפלא בטירה הזאת. תודה!',
  toy:'תודה! הצעצועים שלי כבר רוקדים בחלון הראווה.'
};
export function review(order,receipt){
  if(receipt.wish&&!receipt.unfinished)return receipt.satisfaction>=60
    ?'כמעט בדיוק כמו שדמיינתי! רק קיוויתי לראות '+receipt.wish+'.'
    :'דמיינתי בית קצת אחר… במיוחד רציתי '+receipt.wish+'.';
  if(!receipt.partial)return thanks[order.portrait]??'תודה רבה! הבית בדיוק כמו שחלמתי.';
  return receipt.unfinished
    ?'אוי, הבית הגיע לפני שסיימת לבנות אותו. חבל, כל כך חיכיתי לראות אותו שלם.'
    :'הבית יפה, אבל חיפשתי את כל הקישוטים שביקשתי. התאכזבתי שחלק מהם חסרים.';
}
