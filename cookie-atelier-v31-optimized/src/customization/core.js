import * as T from 'three';
/* WitchCraft – The Cookie Atelier. Reusable procedural models. Front +Z, up +Y.
   Window/door/lantern attachment plane Z=0, base Y=0. Chimney/prop base Y=0.
   WitchCraftAssets.create(id) returns a THREE.Group with editable meshes. */
const TAU=Math.PI*2;
const matCache=new Map(), mats={};
function mat(color,rough=.43,metal=0,emissive=0x000000,ei=0){
 const key=[color,rough,metal,emissive,ei].join(':');
 if(!matCache.has(key))matCache.set(key,new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,emissive,emissiveIntensity:ei}));
 return matCache.get(key);
}
const M={ginger:mat(0xc16a2c,.66),toast:mat(0x9e4a1c,.66),biscuit:mat(0xe8a24a,.63),vanilla:mat(0xffddb1,.55),cream:mat(0xffebd4,.48),cocoa:mat(0x4a241d,.5),dark:mat(0x3b2023,.43),milk:mat(0x824231,.38),caramel:mat(0xd98429,.42),gold:mat(0xffb51f,.27,.24),pink:mat(0xf45c8d,.39),rose:mat(0xe43869,.37),palePink:mat(0xffb0bd,.58),purple:mat(0x79438f,.38),plum:mat(0x5f2c67,.43),violet:mat(0xa65add,.36),mint:mat(0x9bd9ac,.5),leaf:mat(0x6c9c2c,.47),darkLeaf:mat(0x476c25,.49),red:mat(0xe74549,.31),white:mat(0xfff4e4,.33),lavender:mat(0xcc9adf,.6),orange:mat(0xf58a25,.44),amber:mat(0xffb21b,.26,0,0xff8f00,.21),honey:mat(0xffc84b,.26,0,0xffa51b,.32),pinkGlass:mat(0xff8dc2,.29,0,0xff3c99,.25),purpleGlass:mat(0xa251e5,.26,0,0x7826dd,.28),blueGlass:mat(0x90d8ff,.24,0,0x38bdf8,.17),greenGlass:mat(0xb2e840,.25,0,0x6bec12,.3),black:mat(0x2f2025,.45),eye:mat(0xb0d945,.23)};
function mesh(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;}
function grp(g,x=0,y=0,z=0){const a=new T.Group();a.position.set(x,y,z);g.add(a);return a}
const sphereG=new T.SphereGeometry(1,18,12), icoG=new T.IcosahedronGeometry(1,1);
function ell(g,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){let o=mesh(g,sphereG,m,x,y,z,rx,ry,rz);o.scale.set(sx,sy,sz);return o}
function ico(g,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){let o=mesh(g,icoG,m,x,y,z,rx,ry,rz);o.scale.set(sx,sy,sz);return o}
function cy(g,m,x,y,z,rt,rb,h,seg=32,rx=0,ry=0,rz=0){return mesh(g,new T.CylinderGeometry(rt,rb,h,seg,1),m,x,y,z,rx,ry,rz)}
function tor(g,m,x,y,z,r,t,rx=0,ry=0,rz=0,arc=TAU){return mesh(g,new T.TorusGeometry(r,t,8,32,arc),m,x,y,z,rx,ry,rz)}
function poly(points){const s=new T.Shape();points.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();return s}
function rr(w,h,r=.1){const s=new T.Shape(),x=-w/2,y=-h/2; r=Math.min(r,w/2,h/2);s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);s.closePath();s.userData={curveSegments:5};return s}
function disk(r,n=48){return poly(Array.from({length:n},(_,i)=>[Math.cos(i*TAU/n)*r,Math.sin(i*TAU/n)*r]))}
function arch(w,h,point=false){let s=new T.Shape(),x=w/2,y=-h/2,t=h/2; s.moveTo(-x,y);s.lineTo(x,y);s.lineTo(x,t-w*.56);if(point){s.quadraticCurveTo(x,t-w*.24,0,t);s.quadraticCurveTo(-x,t-w*.24,-x,t-w*.56)}else{s.quadraticCurveTo(x,t,0,t);s.quadraticCurveTo(-x,t,-x,t-w*.56)}s.lineTo(-x,y);s.closePath();return s}
function heart(w,h){const s=new T.Shape();s.moveTo(0,-h*.49);s.bezierCurveTo(-w*.22,-h*.31,-w*.54,h*.0,-w*.49,h*.24);s.bezierCurveTo(-w*.46,h*.55,-w*.12,h*.57,0,h*.28);s.bezierCurveTo(w*.12,h*.57,w*.46,h*.55,w*.49,h*.24);s.bezierCurveTo(w*.54,h*.0,w*.22,-h*.31,0,-h*.49);s.closePath();return s}
function star(r,n=5,inner=.46){return poly(Array.from({length:n*2},(_,i)=>{let a=Math.PI/2+i*Math.PI/n,rad=i%2?r*inner:r;return [Math.cos(a)*rad,Math.sin(a)*rad]}))}
function moon(r){const s=new T.Shape();s.moveTo(r*.42,r*.91);s.bezierCurveTo(-r*.85,r*1.20,-r*1.2,-r*.38,-r*.31,-r*.89);s.bezierCurveTo(r*.25,-r*1.18,r*.84,-r*.63,r*.8,-r*.30);s.bezierCurveTo(-r*.0,-r*.75,-r*.33,r*.3,r*.42,r*.91);s.closePath();return s}
function soften(geo){const p=geo.attributes.position,n=geo.attributes.normal,buckets=new Map(),keys=[];for(let i=0;i<p.count;i++){let k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*100000)).join(',');keys.push(k);let a=buckets.get(k);if(!a)buckets.set(k,a=[]);let v=new T.Vector3(n.getX(i),n.getY(i),n.getZ(i));if(!a.some(w=>w.dot(v)>.9999))a.push(v);}for(let i=0;i<p.count;i++){let v=new T.Vector3(n.getX(i),n.getY(i),n.getZ(i)),sum=new T.Vector3();for(let w of buckets.get(keys[i]))if(v.dot(w)>.30)sum.add(w);sum.normalize();n.setXYZ(i,sum.x,sum.y,sum.z);}n.needsUpdate=true;return geo}
function ext(g,m,shape,x,y,z,d=.15,b=.055,rz=0){const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:Math.max(5,shape.userData?.curveSegments||15),steps:1});return mesh(g,soften(geo),m,x,y,z,0,0,rz)}
function box(g,m,x,y,z,w,h,d,b=.05,rz=0){b=Math.min(b,w*.44,h*.44,d*.44);return ext(g,m,rr(w-2*b,h-2*b,Math.min(b*1.4,(w-2*b)/2,(h-2*b)/2)),x,y,z-d/2+b,d-2*b,b,rz)}
function pipe(g,m,points,r=.055,closed=false,segments=24){const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed,'centripetal');return mesh(g,new T.TubeGeometry(c,segments,r,8,closed),m)}
function rod(g,m,a,b,r=.055){let v=new T.Vector3(...b).sub(new T.Vector3(...a)),mid=new T.Vector3(...a).addScaledVector(v,.5);let o=cy(g,m,mid.x,mid.y,mid.z,r,r,v.length(),12);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());ell(g,m,...a,r,r,r);ell(g,m,...b,r,r,r);return o}
function lathe(g,m,pts,x=0,y=0,z=0,segments=40){return mesh(g,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),segments),m,x,y,z)}
function base(g,m=M.biscuit,w=1.75,z=.25){box(g,m,0,.10,z,w,.20,.48,.08)}
function leaf(g,x,y,z,s=.24,rz=0,m=M.leaf){let a=ell(g,m,x,y,z,s*.52,s,.075,0,0,rz);return a}
function bow(g,x,y,z,s=.26){
 for(let side of [-1,1]){const p=new T.Shape();p.moveTo(0,0);p.bezierCurveTo(side*s*.32,s*.28,side*s*.76,s*.52,side*s*.92,s*.40);p.bezierCurveTo(side*s*1.10,s*.26,side*s*1.06,-s*.38,side*s*.83,-s*.43);p.bezierCurveTo(side*s*.58,-s*.38,side*s*.18,-s*.12,0,0);p.closePath();ext(g,M.pink,p,x,y,z,.12,.065);
 let t=new T.Shape();t.moveTo(side*s*.12,-s*.03);t.quadraticCurveTo(side*s*.56,-s*.28,side*s*.67,-s*.78);t.quadraticCurveTo(side*s*.35,-s*.67,side*s*.15,-s*.85);t.quadraticCurveTo(side*s*.07,-s*.42,0,-s*.14);t.closePath();ext(g,M.rose,t,x,y,z-.035,.075,.032);}
 box(g,M.rose,x,y,z+.12,s*.54,s*.48,.20,.06);
}
function sill(g,w=1.72){box(g,M.toast,0,.1,.24,w,.19,.41,.06);box(g,M.biscuit,0,.185,.26,w-.09,.11,.44,.04)}
function innerLayer(g,shape,x,y,m,z=.20,b=.045){ext(g,m,shape,x,y,z,.08,b)}
function glassCross(g,x,y,z,w,h,m=M.milk){box(g,m,x,y,z,.105,h,.12,.035);box(g,m,x,y,z,w,.105,.12,.035)}
function knob(g,x,y,z=.39,m=M.gold){ell(g,m,x,y,z,.13,.13,.13)}
function hinge(g,x,y,z=.36){box(g,M.milk,x,y,z,.37,.105,.16,.035);ell(g,M.cocoa,x-.10,y,z+.045,.07,.068,.07)}
function circularGlass(g,x,y,z,r,m=M.honey){ext(g,M.caramel,disk(r+.045),x,y,z,.11,.035);ext(g,m,disk(r-.035),x,y,z+.105,.04,.024);glassCross(g,x,y,z+.19,r*1.7,r*1.7,M.gold)}
function starAt(g,x,y,z,s,m=M.gold,rz=0){return ext(g,m,star(s),x,y,z,.065,.024,rz)}
function goldMoon(g,x,y,z,s){return ext(g,M.gold,moon(s),x,y,z,.055,.028)}
function windowClassic(g){
 ext(g,M.toast,rr(1.34,1.58,.17),0,1,.03,.20,.09);
 ext(g,M.biscuit,rr(1.23,1.48,.12),0,1,.20,.11,.06);
 ext(g,M.toast,rr(1.0,1.22,.08),0,1,.30,.045,.03);
 ext(g,M.honey,rr(.88,1.12,.07),0,1,.34,.04,.035);glassCross(g,0,1,.44,.96,1.18,M.milk);sill(g,1.65);
 for(let s of [-1,1]){let p=grp(g,s*.78,1,.21);p.rotation.y=s*-.20;box(p,M.biscuit,s*.11,0,0,.43,1.31,.20,.075);
 box(p,M.caramel,s*.11,0,.12,.31,1.13,.055,.04);
 for(let i=-2;i<=2;i++)box(p,M.biscuit,s*.11,i*.19,.153,.32,.035,.047,.012);
 for(let xx of [-.07,.07])box(p,M.biscuit,s*.11+xx,0,.155,.027,1.02,.045,.006);for(let yy of [-.42,.42])box(p,M.cocoa,-s*.055,yy,.17,.15,.10,.09,.025);}
 for(let i=0;i<3;i++)ell(g,M.cream,(i-1)*.29,1.81+(i==1?.08:0),.25,.22,.16,.15);
}
function windowHeart(g){
 ext(g,M.rose,heart(1.7,1.64),0,1.04,.025,.23,.09);
 ext(g,M.pink,heart(1.56,1.51),0,1.05,.20,.11,.07);
 ext(g,M.rose,heart(1.28,1.22),0,1.08,.31,.035,.035);
 ext(g,M.pinkGlass,heart(1.13,1.07),0,1.09,.36,.04,.046);glassCross(g,0,1.08,.445,.98,.96,M.rose);
 bow(g,0,.36,.43,.46);
 for(let s of [-1,1])for(let i=0;i<3;i++)ell(g,M.cream,s*(.55+i*.075),1.68-i*.13,.40,.062,.047,.04,0,0,-s*.5);
}
function windowGothic(g){
 ext(g,M.cocoa,arch(1.45,1.85,true),0,1.04,.02,.24,.08);
 ext(g,M.ginger,arch(1.28,1.70,true),0,1.04,.20,.13,.06);
 ext(g,M.dark,arch(1.05,1.47,true),0,1.01,.30,.045,.045);
 ext(g,M.purpleGlass,arch(.91,1.34,true),0,1.02,.36,.04,.025);
 rod(g,M.cocoa,[0,.40,.46],[0,1.66,.46],.048);rod(g,M.cocoa,[-.43,1.0,.46],[.43,1.0,.46],.044);
 for(let s of [-1,1])pipe(g,M.cocoa,[[s*.42,1.06,.46],[s*.28,1.24,.46],[0,1.48,.46]],.038);
 box(g,M.ginger,0,.115,.27,1.60,.22,.44,.065);starAt(g,0,1.85,.37,.085);
}
function windowPretzel(g){
 ext(g,M.toast,disk(.77),0,.92,.025,.19,.055);ext(g,M.honey,disk(.63),0,.92,.22,.09,.045);
 for(let k=0;k<2;k++){let pts=[];for(let i=0;i<144;i++){let a=i*TAU/144,t=a*9+k*Math.PI,r=.71+.066*Math.cos(t);pts.push([Math.cos(a)*r,.92+Math.sin(a)*r,.26+.066*Math.sin(t)])}pipe(g,k===0?M.caramel:M.biscuit,pts,.13,true,144);}
 for(let i=0;i<10;i++){let a=i*TAU/10+.14;ell(g,M.vanilla,Math.cos(a)*.78,.92+Math.sin(a)*.78,.397,.052,.039,.032);}
 glassCross(g,0,.92,.405,1.20,1.20,M.ginger);
}
function windowFlower(g){
 for(let i=0;i<5;i++){let a=Math.PI/2+i*TAU/5,x=Math.cos(a)*.48,y=1.01+Math.sin(a)*.48;
 ell(g,M.ginger,x,y,.18,.43,.42,.18);ell(g,M.biscuit,x,y,.28,.38,.37,.16);ell(g,M.pinkGlass,x,y,.39,.30,.29,.095);}
 ell(g,M.caramel,0,1.01,.43,.27,.27,.13);ell(g,M.gold,0,1.01,.535,.22,.22,.077);leaf(g,-.55,.25,.28,.29,-.94);leaf(g,.55,.25,.28,.29,.94);leaf(g,-.41,.19,.38,.24,-.5,M.darkLeaf);leaf(g,.41,.19,.38,.24,.5,M.darkLeaf);
}
function diamond(w,h){return poly([[0,h/2],[w/2,0],[0,-h/2],[-w/2,0]])}
function windowIce(g){
 ext(g,M.vanilla,diamond(1.48,1.89),0,1,.03,.24,.08);ext(g,M.cream,diamond(1.30,1.69),0,1,.225,.11,.045);
 ext(g,M.blueGlass,diamond(1.05,1.43),0,1,.32,.09,.026);
 glassCross(g,0,1,.45,.99,1.34,M.white);
 for(let s of [-1,1]){ico(g,M.blueGlass,s*.75,1.32,.13,.15,.24,.10);ico(g,M.cream,s*.76,.61,.14,.105,.18,.085);}
}
function doorBase(g,frame,face,w=1.48,h=2,point=false,trim=null){
 ext(g,frame,arch(w,h,point),0,h/2+.05,.025,.25,.08);
 if(trim)ext(g,trim,arch(w-.12,h-.15,point),0,h/2+.05,.22,.09,.05);
 ext(g,face,arch(w-.30,h-.32,point),0,h/2-.01,.29,.10,.04);
 box(g,frame,0,.095,.25,w+.19,.19,.55,.065);
}
function plankLines(g,m,ys,xe=.43,z=.425){for(let i=-1;i<=1;i++)box(g,m,i*xe,ys[0]+ys[1]/2,z,.037,ys[1],.035,.01)}
function countryDoor(g){doorBase(g,M.toast,M.ginger,1.55,2.02,false,M.biscuit);plankLines(g,M.caramel,[.26,1.43],.38);circularGlass(g,0,1.52,.435,.29);hinge(g,-.43,.55,.44);hinge(g,-.43,1.08,.44);knob(g,.44,.86,.50);for(let i=0;i<=5;i++){let a=i*Math.PI/5;ell(g,M.cream,Math.cos(a)*.62,1.55+Math.sin(a)*.49,.30,.15,.13,.10,0,0,a-Math.PI/2)}}
function chocolateDoor(g){doorBase(g,M.cocoa,M.milk,1.45,2,false,M.milk);for(let row=0;row<3;row++)for(let s of [-1,1])box(g,M.milk,s*.285,.44+row*.50,.48,.52,.44,.14,.055);for(let s of [-1,1])for(let i=0;i<4;i++)box(g,M.cocoa,s*.67,.35+i*.40,.325,.17,.28,.15,.035);rod(g,M.gold,[.43,.87,.61],[.43,1.18,.61],.065);knob(g,.43,1.18,.62);knob(g,.43,.87,.62)}
function strawberryDoor(g){doorBase(g,M.pink,M.pink,1.45,2.02,false,M.cream);plankLines(g,M.rose,[.26,1.28],.40);ext(g,M.rose,heart(.68,.65),0,1.47,.43,.085,.055);ext(g,M.pinkGlass,heart(.55,.52),0,1.48,.52,.045,.026);ext(g,M.gold,heart(.33,.29),.41,.87,.49,.085,.036)}
function stripeTube(g,points,r,parts=14,colors=[M.cream,M.red]){const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const len=c.getLength();for(let i=0;i<parts;i++){const sub=[];for(let j=0;j<=5;j++)sub.push(c.getPointAt((i+j/5)/parts));const curve=new T.CatmullRomCurve3(sub);mesh(g,new T.TubeGeometry(curve,7,r,16,false),colors[i%colors.length]);}const a=c.getPointAt(0),b=c.getPointAt(1);ell(g,colors[0],a.x,a.y,a.z,r,r,r);ell(g,colors[(parts-1)%colors.length],b.x,b.y,b.z,r,r,r)}
function peppermintDoor(g){doorBase(g,M.caramel,M.biscuit,1.45,2.0);plankLines(g,M.caramel,[.28,1.4],.39);
 stripeTube(g,[[-.71,.18,.30],[-.71,1.25,.30],[-.57,1.77,.30],[0,2.03,.30],[.57,1.77,.30],[.71,1.25,.30],[.71,.18,.30]],.145,14);
 ext(g,M.white,disk(.19),.43,.87,.45,.115,.035);for(let i=0;i<6;i++){let a=i*TAU/6;let p=poly([[0,0],[.15,0],[.13,.065],[.07,.095]].map(([x,y])=>[Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y]));ext(g,M.red,p,.43,.87,.60,.014,.006);}}
function gothicDoor(g){doorBase(g,M.cocoa,M.plum,1.5,2.08,true,M.milk);plankLines(g,M.dark,[.29,1.07],.40);ext(g,M.dark,arch(.93,.72,true),0,1.62,.43,.055,.03);ext(g,M.purpleGlass,arch(.79,.61,true),0,1.61,.50,.035,.025);rod(g,M.dark,[0,1.35,.58],[0,1.9,.58],.035);for(let s of [-1,1])rod(g,M.dark,[s*.34,1.4,.58],[0,1.69,.58],.028);hinge(g,-.43,.55,.44);hinge(g,-.43,1.05,.44);goldMoon(g,.42,.85,.52,.17)}
function mushroomDoor(g){doorBase(g,M.ginger,M.biscuit,1.49,1.76,false,M.cream);plankLines(g,M.caramel,[.25,1.08],.40);knob(g,.39,.82,.52);
 let cap=grp(g,0,1.67,.21);ext(cap,M.vanilla,poly([[-.91,0],[-.70,.24],[.7,.24],[.91,0],[.65,-.06],[-.65,-.06]]),0,0,0,.19,.08);
 const dome=new T.Shape();dome.moveTo(-.94,0);dome.bezierCurveTo(-1.02,.27,-.63,.65,0,.69);dome.bezierCurveTo(.63,.65,1.02,.27,.94,0);dome.quadraticCurveTo(.63,-.06,0,.05);dome.quadraticCurveTo(-.63,-.06,-.94,0);dome.closePath();ext(cap,M.red,dome,0,.08,.04,.25,.10);
 for(let p of [[-.54,.34,.13],[.15,.60,.16],[.59,.29,.10]])ell(cap,M.cream,p[0],p[1],.38,p[2],p[2]*.78,.047);
 for(let s of [-1,1]){leaf(g,s*.70,.42,.32,.25,s*-.45);leaf(g,s*.81,.23,.40,.27,s*.85,M.darkLeaf)}}
function bracket(g,c=M.milk){box(g,c,-.58,.94,.12,.25,1.35,.29,.09);ell(g,M.caramel,-.58,1.45,.29,.055,.055,.043);ell(g,M.caramel,-.58,.42,.29,.055,.055,.043);
 pipe(g,c,[[-.58,1.29,.22],[-.39,1.61,.37],[.05,1.70,.63],[.53,1.59,.68],[.54,1.84,.68],[.37,1.88,.68]],.105);tor(g,M.gold,.38,1.54,.68,.105,.035)}
function lanternCone(g,glass=M.honey,frame=M.milk,top=M.caramel,frost=false){let x=.36,z=.68;lathe(g,frame,[[0,.29],[.18,.28],[.28,.38],[.33,.42],[.33,.48],[0,.48]],x,0,z,6);cy(g,glass,x,.83,z,.48,.30,.68,6,0,Math.PI/6);
 for(let i=0;i<6;i++){let a=i*TAU/6+Math.PI/6;rod(g,frame,[x+Math.sin(a)*.31,.47,z+Math.cos(a)*.31],[x+Math.sin(a)*.47,1.18,z+Math.cos(a)*.47],.032);}
 cy(g,frame,x,.47,z,.35,.35,.105,6);cy(g,frame,x,1.20,z,.52,.52,.11,6);cy(g,top,x,1.34,z,.18,.50,.24,6);ell(g,M.gold,x,1.50,z,.16,.055,.16);if(frost)ico(g,M.blueGlass,x,.15,z,.13,.22,.13);}
function honeyLantern(g){bracket(g);lanternCone(g,M.honey,M.caramel,M.milk)}
function pumpkinLantern(g){bracket(g,M.darkLeaf);let x=.35,z=.68;for(let i=0;i<9;i++){let a=i*TAU/9;ell(g,M.orange,x+Math.cos(a)*.27,.88,z+Math.sin(a)*.25,.26,.49,.26,0,-a,0);}
 ell(g,M.caramel,x,1.31,z,.13,.13,.12);pipe(g,M.darkLeaf,[[x,1.34,z],[x+.17,1.42,z],[x+.25,1.57,z],[x+.16,1.65,z],[x+.08,1.58,z]],.063);goldMoon(g,x-.14,.94,z+.48,.23);starAt(g,x+.24,.99,z+.48,.17,M.honey);starAt(g,x+.13,.68,z+.48,.076,M.honey)}
function crystalLantern(g){bracket(g,M.cocoa);let x=.34,z=.68;ico(g,M.purpleGlass,x,.90,z,.49,.48,.49,0,.3);cy(g,M.gold,x,1.40,z,.17,.22,.075,24);cy(g,M.gold,x,.44,z,.38,.29,.095,28);ell(g,M.milk,x,.34,z,.18,.10,.14);rod(g,M.gold,[-.49,.68,.29],[-.31,.41,.31],.025);starAt(g,-.30,.30,.32,.18)}
function flowerLantern(g){bracket(g,M.ginger);let x=.37,z=.68;ell(g,M.honey,x,.68,z,.35,.34,.35);
 for(let i=0;i<6;i++){let a=i*TAU/6;ell(g,M.pink,x+Math.cos(a)*.29,.83,z+Math.sin(a)*.29,.20,.40,.16,.27*Math.sin(a),-a,.27*Math.cos(a));ell(g,M.leaf,x+Math.cos(a)*.22,1.23,z+Math.sin(a)*.22,.16,.24,.16,.45*Math.sin(a),0,.45*Math.cos(a));}
 ell(g,M.darkLeaf,x,1.39,z,.17,.11,.17);}
function frostLantern(g){bracket(g,M.vanilla);lanternCone(g,M.blueGlass,M.cream,M.white,true)}
function candleLantern(g){let c=M.milk;box(g,c,-.65,.87,.12,.25,1.28,.30,.08);pipe(g,c,[[-.65,.52,.27],[-.43,.31,.29],[-.06,.37,.3],[.10,.65,.29]],.095);box(g,c,.02,.68,.24,1.36,.19,.62,.085);
 for(let i=0;i<3;i++){let x=-.37+i*.39,h=[.52,.78,.44][i];cy(g,M.cream,x,.78+h/2,.36,.159,.171,h,24);ell(g,M.white,x,.78+h,.36,.162,.044,.163);ell(g,M.white,x+.10,.86+h*.5,.48,.047,h*.28,.04);
 lathe(g,M.honey,[[0,0],[.07,.03],[.105,.12],[.08,.24],[.02,.35],[0,.40]],x,.80+h,.36,24);}
}
function hollowRing(g,m,x,y,z,ro,ri,h,segments=48){return lathe(g,m,[[ri,0],[ro-.035,0],[ro,.035],[ro,h-.035],[ro-.035,h],[ri,h],[ri,0]],x,y,z,segments)}
function chimneyBrick(g){box(g,M.biscuit,0,.12,0,1.35,.24,1.12,.085);for(let r=0;r<4;r++){let y=.35+r*.29;
 box(g,M.milk,0,y,0,1.05,.29,.88,.025);
 for(let side of [-1,1])for(let i=0;i<2;i++){let w=.49;box(g,(r+i)%2?M.ginger:M.caramel,(i-.5)*.54,y,side*.43,w,.255,.13,.04);}
 for(let s of [-1,1])for(let i=0;i<2;i++){let a=box(g,(r+i)%2?M.caramel:M.ginger,s*.51,y,(i-.5)*.43,.40,.255,.14,.04);a.rotation.y=Math.PI/2;}}
 for(let s of [-1,1]){box(g,M.cream,0,1.43,s*.40,1.34,.22,.26,.07);box(g,M.cream,s*.53,1.43,0,.25,.22,.70,.07)}
 // dark recessed interior stays visible from above
 box(g,M.cocoa,0,1.30,0,.84,.035,.60,.008);
}
function chimneyWafer(g){let r=.47;cy(g,M.biscuit,0,.11,0,.64,.68,.21);hollowRing(g,M.biscuit,0,.20,0,r,.30,1.23);
 for(let sign of [-1,1])for(let k=0;k<8;k++){let pts=[];for(let j=0;j<=25;j++){let t=j/25,a=k*TAU/8+sign*t*2.4;pts.push([Math.sin(a)*.475,.24+t*1.05,Math.cos(a)*.475])}pipe(g,M.caramel,pts,.018,false,24);}
 hollowRing(g,M.milk,0,1.31,0,.53,.31,.23);tor(g,M.biscuit,0,.22,0,.52,.08,Math.PI/2);for(let i=0;i<5;i++){let a=i*TAU/5;ell(g,M.milk,Math.sin(a)*.43,1.31,Math.cos(a)*.43,.12,.105,.12);}
}
function chimneyCandy(g){cy(g,M.biscuit,0,.10,0,.60,.64,.20);cy(g,M.cream,0,.22,0,.56,.61,.13);const n=70,steps=64,r=.43,ri=.28,h=1.28;const pos=[],ind=[],cols=[],uv=[];
 // A cylindrical shell, colored by helical hard-candy bands, with an open top.
 for(let j=0;j<=steps;j++){let t=j/steps;let off=.14*Math.pow(t,3);for(let i=0;i<=n;i++){let a=i/n*TAU;pos.push(Math.cos(a)*r+off,.27+t*h,Math.sin(a)*r);uv.push(i/n,t);const stripe=Math.sin(a*2.1-t*TAU*1.7);let c=new T.Color(stripe>.02?0xe94351:0xffefd7);cols.push(c.r,c.g,c.b);if(j<steps&&i<n){let k=j*(n+1)+i;ind.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}}
 let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(ind);geom.computeVertexNormals();const W=256,H=256,data=new Uint8Array(W*H*4);for(let yy=0;yy<H;yy++)for(let xx=0;xx<W;xx++){let str=Math.sin(TAU*(xx/W*2-yy/H*1.6))>.0,at=(yy*W+xx)*4;data.set(str?[233,49,64,255]:[255,237,213,255],at);}const tex=new T.DataTexture(data,W,H,T.RGBAFormat);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.wrapS=T.RepeatWrapping;tex.needsUpdate=true;let material=new T.MeshStandardMaterial({map:tex,roughness:.28,side:T.DoubleSide});mesh(g,geom,material);
 hollowRing(g,M.red,.14,1.49,0,.49,.28,.11);tor(g,M.cream,.14,1.59,0,.39,.055,Math.PI/2);cy(g,M.dark,.07,.31,0,.25,.25,.035);hollowRing(g,M.cream,0,.23,0,.50,.38,.13);
}
function marshTube(g,m,y,r){lathe(g,m,[[.27,0],[r-.065,0],[r,.07],[r,.28],[r-.065,.37],[.28,.37],[.25,.29],[.25,.07],[.27,0]],0,y,0)}
function chimneyMarsh(g){marshTube(g,M.cream,.02,.61);marshTube(g,M.palePink,.37,.56);marshTube(g,M.lavender,.72,.50);cy(g,M.caramel,0,.78,0,.245,.245,.045)}
function bentCone(g,m){let rings=34,sides=36,points=[new T.Vector3(0,.26,0),new T.Vector3(-.03,.80,0),new T.Vector3(.14,1.30,0),new T.Vector3(.47,1.54,0),new T.Vector3(.61,1.37,0)],c=new T.CatmullRomCurve3(points),pos=[],idx=[];
 for(let i=0;i<=rings;i++){let t=i/rings,v=c.getPoint(t),tg=c.getTangent(t),right=new T.Vector3(tg.y,-tg.x,0).normalize(),radius=.58*Math.pow(1-t,1.22)+.04;for(let j=0;j<=sides;j++){let a=j/sides*TAU;pos.push(v.x+right.x*Math.cos(a)*radius,v.y+right.y*Math.cos(a)*radius,v.z+Math.sin(a)*radius);if(i<rings&&j<sides){let k=i*(sides+1)+j;idx.push(k,k+sides+1,k+1,k+1,k+sides+1,k+sides+2)}}}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();mesh(g,geo,m);ell(g,m,.61,1.37,0,.055,.07,.055)}
function chimneyHat(g){cy(g,M.biscuit,0,.08,0,.68,.71,.15);ell(g,M.plum,0,.19,0,.94,.12,.76);bentCone(g,M.plum);hollowRing(g,M.rose,0,.27,0,.60,.45,.19);box(g,M.gold,0,.39,.62,.39,.30,.11,.045);box(g,M.rose,0,.39,.69,.25,.17,.055,.026);box(g,M.gold,.025,.39,.74,.25,.042,.05,.01)}
function cauldron(g){cy(g,M.biscuit,0,.09,0,.73,.78,.18);lathe(g,M.cocoa,[[0,0],[.27,0],[.45,.09],[.62,.20],[.66,.41],[.61,.62],[.50,.75],[.48,.82],[.46,.71],[.42,.62],[.27,.31],[0,.30]],0,.18,0);tor(g,M.milk,0,1.00,0,.50,.095,Math.PI/2);cy(g,M.greenGlass,0,.92,0,.47,.47,.04);for(let s of [-1,1])tor(g,M.milk,s*.60,.64,0,.19,.06,0,Math.PI/2);for(let a of [[-.17,1.05,.09,.11],[.25,1.05,.10,.08],[.04,1.28,-.03,.14],[.37,1.44,.04,.10]])ell(g,M.greenGlass,a[0],a[1],a[2],a[3],a[3],a[3])}
function cat(g){let c=M.black;
 ell(g,c,0,.48,.0,.42,.56,.35);ell(g,c,0,1.14,.09,.57,.46,.42);
 for(let s of [-1,1]){let ear=new T.Shape();ear.moveTo(-.21,-.17);ear.quadraticCurveTo(-.07,.27,.10,.31);ear.quadraticCurveTo(.24,.19,.23,-.14);ear.closePath();ext(g,c,ear,s*.35,1.49,.03,.19,.067,s*.28);let inset=new T.Shape();inset.moveTo(-.12,-.10);inset.quadraticCurveTo(-.02,.16,.08,.21);inset.quadraticCurveTo(.16,.13,.14,-.10);inset.closePath();ext(g,M.pink,inset,s*.35,1.50,.26,.04,.024,s*.28);
 ell(g,c,s*.31,.23,.14,.20,.22,.24);ell(g,c,s*.15,.13,.39,.15,.13,.20);
 ell(g,M.eye,s*.23,1.17,.445,.15,.177,.081);ell(g,M.black,s*.23,1.17,.505,.068,.13,.048);ell(g,M.white,s*.23+.035,1.23,.546,.038,.042,.018);}
 ell(g,M.pink,0,1.035,.50,.068,.045,.045);pipe(g,M.dark,[[-.09,1,.49],[-.055,.96,.53],[0,.98,.53],[.055,.96,.53],[.09,1,.49]],.019);
 tor(g,M.rose,0,.79,.025,.335,.055,Math.PI/2);goldMoon(g,0,.67,.37,.15);
 pipe(g,c,[[.31,.22,-.11],[.65,.27,-.13],[.77,.57,-.13],[.71,.87,-.10],[.54,.91,.01],[.50,.78,.07]],.115);ell(g,c,.50,.78,.07,.116,.116,.116);
}
function owl(g){let x=0;cy(g,M.ginger,0,.13,0,.16,.17,1.25,20,0,0,Math.PI/2);ell(g,M.biscuit,.45,.17,.10,.17,.10,.14);ell(g,M.ginger,0,.64,0,.50,.55,.36);ell(g,M.ginger,0,1.26,.02,.53,.44,.37);ell(g,M.vanilla,0,.56,.30,.32,.36,.13);
 for(let s of [-1,1]){ext(g,M.ginger,poly([[-.15,-.13],[.08,.23],[.22,-.13]]),s*.32,1.56,0,.18,.035,s*.2);ell(g,M.toast,s*.43,.63,.04,.18,.39,.20,0,0,s*.23);
 for(let i=0;i<3;i++)ell(g,M.ginger,s*.46,.46+i*.15,.19,.11,.14,.07,0,0,s*.3);
 ell(g,M.cream,s*.225,1.25,.33,.24,.25,.115);ell(g,M.caramel,s*.225,1.25,.42,.14,.15,.078);ell(g,M.dark,s*.225,1.25,.473,.078,.10,.047);ell(g,M.white,s*.225+.025,1.30,.514,.038,.04,.018);ell(g,M.caramel,s*.15,.26,.26,.13,.09,.13);}
 ell(g,M.caramel,0,1.05,.45,.083,.105,.09);
 for(let i=0;i<3;i++)ext(g,M.biscuit,poly([[-.055,0],[0,-.055],[.055,0]]),-.13+i*.13,.55,.413,.012,.012);
}
function broom(g){let b=grp(g,0,.0,0);b.rotation.z=-.33;rod(b,M.ginger,[0,.52,0],[0,2.04,0],.088);rod(b,M.biscuit,[.03,.78,.055],[.03,1.98,.055],.024);lathe(b,M.biscuit,[[0,.04],[.33,.04],[.45,.13],[.41,.37],[.24,.65],[.15,.81],[0,.81]],0,0,0);for(let i=0;i<13;i++){let a=i*TAU/13;pipe(b,M.caramel,[[Math.cos(a)*.33,.12,Math.sin(a)*.33],[Math.cos(a)*.40,.24,Math.sin(a)*.40],[Math.cos(a)*.30,.48,Math.sin(a)*.30],[Math.cos(a)*.12,.77,Math.sin(a)*.12]],.045);}tor(b,M.rose,0,.78,0,.16,.065,Math.PI/2);bow(b,0,.79,.20,.33);starAt(b,.28,.57,.23,.13)}
function book(g){
 const left=grp(g,-.46,.23,.02),right=grp(g,.46,.23,.02);left.rotation.z=-.08;right.rotation.z=.08;
 for(let s of [-1,1]){let p=s===-1?left:right;p.rotation.x=Math.PI/2+.62;box(p,M.milk,0,0,0,.96,1.36,.17,.075);box(p,M.caramel,0,0,-.11,.87,1.27,.13,.04);box(p,M.vanilla,0,0,-.18,.84,1.22,.15,.065);box(p,M.cream,0,0,-.265,.82,1.18,.065,.045);box(p,M.vanilla,0,0,-.31,.68,1,.035,.025);
 // design on the upper page; rotate ornament to face away from cover.
 const art=grp(p,0,0,-.33);art.rotation.y=Math.PI;if(s===-1)starAt(art,0,0,0,.22);else goldMoon(art,0,0,0,.22);
 }
 pipe(g,M.cocoa,[[0,.17,-.54],[0,.20,0],[0,.44,.57]],.07);let ribbon=grp(g,.11,.10,.63);ext(ribbon,M.purple,poly([[-.08,.22],[.08,.22],[.1,-.18],[0,-.11],[-.09,-.18]]),0,0,0,.065,.025,-.13)
}
function plant(g){lathe(g,M.ginger,[[0,0],[.31,0],[.37,.04],[.46,.46],[.49,.48],[.49,.57],[.43,.58],[.41,.47],[.31,.10],[0,.07]],0,.0,0);cy(g,M.cocoa,0,.51,0,.40,.40,.085);tor(g,M.caramel,0,.55,0,.46,.05,Math.PI/2);pipe(g,M.darkLeaf,[[0,.54,0],[-.10,.83,0],[.07,1.12,.02],[.19,1.31,.03]],.105);for(let s of [-1,1]){leaf(g,s*.34,.80,.03,.31,s*-.8);leaf(g,s*.27,.95,-.09,.19,s*.85,M.darkLeaf)}
 let head=grp(g,.19,1.43,.02);head.rotation.z=-.20;ell(head,M.rose,0,.13,-.06,.52,.37,.40);ell(head,M.dark,0,-.008,.25,.44,.20,.20);
 ell(head,M.orange,0,-.19,.12,.48,.16,.35);ell(head,M.pink,0,-.10,.24,.43,.11,.30);ell(head,M.pink,0,.21,.27,.47,.085,.16);
 for(let i=0;i<4;i++){let xx=-.31+i*.205;cy(head,M.cream,xx,.085,.40,.068,.012,.15,4,0,0,0);cy(head,M.cream,xx,-.045,.42,.012,.064,.13,4);}
 for(let i=0;i<3;i++)ell(head,M.palePink,-.34+i*.12,.31,.14,.038,.04,.034);
}
function dragon(g){let c=M.violet;ell(g,c,.23,.40,.02,.60,.40,.42);ell(g,c,-.39,.36,.17,.39,.33,.38);ell(g,M.lavender,-.50,.26,.40,.29,.18,.18);
 for(let s of [-1,1]){let a=grp(g,-.30+s*.19,.56,.11);cy(a,M.gold,0,.12,0,.014,.10,.24,16,0,0,s*.26);ell(g,c,-.32+s*.24,.46,.03,.16,.12,.12);}
 let wing=grp(g,.20,.58,-.04);wing.rotation.y=-.25;ext(wing,M.plum,poly([[0,0],[-.12,.39],[.06,.69],[.46,.61],[.59,.40],[.35,.36],[.36,.14],[.13,.21]]),0,0,0,.11,.05);ext(wing,M.vanilla,poly([[.03,.08],[-.025,.38],[.07,.60],[.43,.53],[.50,.43],[.29,.32],[.31,.23],[.12,.28]]),0,0,.115,.04,.025);rod(wing,M.violet,[.04,.10,.18],[.10,.56,.18],.038);rod(wing,M.violet,[.04,.10,.18],[.42,.48,.18],.026);
 ell(g,c,.40,.21,.31,.25,.17,.23);ell(g,c,-.12,.11,.39,.22,.11,.16);pipe(g,c,[[.58,.39,-.12],[.81,.25,.02],[.70,.12,.37],[.35,.10,.54],[.08,.11,.56],[-.08,.15,.50]],.13);ell(g,c,-.08,.15,.50,.13,.13,.13);
 for(let s of [-1,1]){let x=-.54+s*.14;pipe(g,M.dark,[[x-.075,.398,.468],[x,.372,.504],[x+.075,.40,.47]],.021);}
 for(let i=0;i<3;i++)ell(g,M.plum,.23+i*.16,.72-i*.045,.11,.055,.035,.042);
}
const cats=[
 {name:"Windows",items:[
 ['classic-window','Gingerbread window',windowClassic,'A golden biscuit frame with opening-style wafer shutters and four honey panes.',['Gingerbread','Wafer','Honey candy']],
 ['heart-window','Heart window',windowHeart,'A soft strawberry chocolate heart with a bow and pink sugar glass.',['Strawberry chocolate','Pink sugar glass']],
 ['gothic-window','Gothic window',windowGothic,'Pointed cocoa arch, rich chocolate tracery and purple glass.',['Cocoa biscuit','Violet sugar glass']],
 ['pretzel-window','Pretzel window',windowPretzel,'A pillowy twisted pretzel frame with amber panes.',['Pretzel','Amber candy']],
 ['flower-window','Flower window',windowFlower,'Five pink candy petals with a honey center and green marzipan leaves.',['Marzipan','Candy glass']],
 ['ice-window','Ice crystal window',windowIce,'A diamond-shaped white chocolate frame with pale blue crystal panes.',['White chocolate','Blue sugar glass']]]},
 {name:"Doors",items:[
 ['country-door','Country biscuit door',countryDoor,'Rounded biscuit planks, a caramel knob and a little honey porthole.',['Gingerbread','Caramel','Honey candy']],
 ['chocolate-door','Chocolate bar door',chocolateDoor,'A segmented chocolate-bar entrance with a golden candy pull.',['Milk chocolate','Dark chocolate']],
 ['strawberry-door','Strawberry heart door',strawberryDoor,'Pink chocolate, vanilla trim and a heart-shaped candy window.',['Strawberry chocolate','White chocolate']],
 ['peppermint-door','Peppermint door',peppermintDoor,'A red-and-cream candy arch with a peppermint swirl handle.',['Peppermint candy','Vanilla biscuit']],
 ['gothic-door','Dark Gothic door',gothicDoor,'A pointed cocoa doorway with violet glass and a crescent handle.',['Dark cocoa','Purple sugar glass']],
 ['mushroom-door','Forest mushroom door',mushroomDoor,'A cozy round door sheltered by a red confectionery mushroom cap.',['Biscuit','Marzipan','Red candy']]]},
 {name:"Lanterns",items:[
 ['honey-lantern','Honey lantern',honeyLantern,'Golden faceted honey glass suspended from a chocolate bracket.',['Honey candy','Caramel','Chocolate']],
 ['pumpkin-lantern','Pumpkin lantern',pumpkinLantern,'A small orange marzipan pumpkin with glowing star and moon details.',['Marzipan','Golden sugar']],
 ['crystal-lantern','Purple crystal lantern',crystalLantern,'A faceted violet candy orb with chocolate and golden star accents.',['Violet sugar glass','Chocolate']],
 ['flower-lantern','Flower lantern',flowerLantern,'A tiny pink candy blossom cradling a golden glowing candy center.',['Strawberry candy','Marzipan']],
 ['frost-lantern','Frost lantern',frostLantern,'Ice-blue facets, vanilla supports and a dangling crystal.',['Blue sugar glass','White chocolate']],
 ['candle-lantern','Melting candle lantern',candleLantern,'Three soft white-chocolate candles on a cocoa wall bracket.',['White chocolate','Golden sugar']]]},
 {name:"Chimneys",items:[
 ['biscuit-chimney','Classic biscuit chimney',chimneyBrick,'Toasted gingerbread bricks and a biscuit cap.',['Gingerbread','Cream chocolate']],
 ['wafer-chimney','Wafer roll chimney',chimneyWafer,'A hollow wafer roll with chocolate rim and embossed pattern.',['Wafer','Milk chocolate']],
 ['peppermint-chimney','Candy cane chimney',chimneyCandy,'Hollow red-and-white candy pipe on a biscuit base.',['Peppermint candy','Biscuit']],
 ['marshmallow-chimney','Marshmallow chimney',chimneyMarsh,'Soft pastel marshmallow rings with an open chimney top.',['Marshmallow']],
 ['hat-chimney','Witch hat chimney',chimneyHat,'Crooked purple chocolate hat with a raspberry band and golden buckle.',['Purple chocolate','Raspberry candy']],
 ['cauldron-chimney','Cauldron chimney',cauldron,'A stout chocolate cauldron, green candy potion and sculpted sugar bubbles.',['Dark chocolate','Green candy']]]},
 {name:"Magical accessories",items:[
 ['black-cat','Black cat',cat,'A tiny chocolate familiar with green candy eyes, a crescent collar and curled tail.',['Dark chocolate','Marzipan']],
 ['wise-owl','Wise owl',owl,'A round gingerbread owl with sweet amber eyes on a biscuit perch.',['Gingerbread','Chocolate','Amber candy']],
 ['magic-broom','Magic broom',broom,'A pretzel handle and caramel bristles tied with a raspberry bow.',['Pretzel','Caramel','Raspberry candy']],
 ['spell-book','Spell book',book,'Open wafer pages with golden magical symbols and a chocolate cover.',['Wafer','Chocolate','Golden sugar']],
 ['magic-plant','Carnivorous plant',plant,'A playful marzipan flytrap with white chocolate teeth.',['Marzipan','Chocolate','Candy']],
 ['baby-dragon','Baby dragon',dragon,'A sleeping purple marzipan dragon with a curled tail and wafer wing.',['Marzipan','Wafer','Gold candy']]]}
];
const all=cats.flatMap(cat=>cat.items.map(([id,name,build,desc,tags])=>({id,name,build,desc,tags,category:cat.name})));
export const catalogue={list:all.map(({id,name,category,tags})=>({id,name,category,tags})),materials:M,create(id){const a=all.find(a=>a.id===id);if(!a)throw new Error('Unknown asset: '+id);let g=new T.Group(),geometry=new T.Group();g.name=id;g.add(geometry);a.build(geometry);const bounds=new T.Box3().setFromObject(geometry);geometry.position.y-=bounds.min.y;if(a.category==='Windows'||a.category==='Doors'||a.category==='Lanterns')geometry.position.z-=bounds.min.z;g.userData={id,category:a.category,origin:a.category==='Chimneys'||a.category==='Magical accessories'?'base':'wall-back'};return g;}};
