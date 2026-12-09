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

export function readDelivered(){
  try{
    const saved=JSON.parse(localStorage.getItem(saveKey));
    if(Array.isArray(saved))return new Set(saved.filter(id=>typeof id==='string'));
  }catch{
    // A blocked or invalid save leaves the order available.
  }
  return new Set();
}

export function recordDelivery(id){
  const delivered=readDelivered();
  delivered.add(id);
  localStorage.setItem(saveKey,JSON.stringify([...delivered]));
  return delivered;
}
