import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Local coordinates, before the shop's horizontal footprint scale.
const rise=.24;
const peak=4.8+4*rise;
const pitch=.25+rise;
const bays=[-2.72,-.95,1.05,2.72];
export function rafters(bases,part){
  // Tilt the original carved timber about its eave and narrow its depth.
  const side=part===67?-1:1;
  const fit=new T.Matrix4().set(1,0,0,0, -side*rise,1,0,4*rise, 0,0,.54,0, 0,0,0,1);
  return bays.flatMap(z=>bases.map(base=>{
    const beam=fit.clone().multiply(base);
    beam.elements[14]=z;
    return beam;
  }));
}

export function ceiling(shell,span,town){
  const wood=new T.MeshStandardMaterial({color:0xa8532d,roughness:.74});
  const dark=new T.MeshStandardMaterial({color:0x703320,roughness:.8});
  const gilt=new T.MeshStandardMaterial({color:0xe39a42,metalness:.46,roughness:.39});
  const plaster=new T.MeshStandardMaterial({color:0xffe5b5,roughness:1,side:T.DoubleSide});
  const groups=new Map();
  function add(material,geometry,x,y,z,angle=0){
    geometry.rotateZ(angle).translate(x,y,z);
    if(!groups.has(material))groups.set(material,[]);
    groups.get(material).push(geometry);
  }
  function beam(mat,w,h,d,x,y,z,angle=0){
    add(mat,new RoundedBoxGeometry(w,h,d,2,.035),x,y,z,angle);
  }
  for(const side of [-1,1]){
    const slope=-side*Math.atan(pitch);
    add(plaster,new T.BoxGeometry(4.25*Math.hypot(1,pitch)+.06,.14,6.8),side*2.125,peak-2.125*pitch,.08,slope);
    for(const x of [1.48,2.91]){
      beam(wood,.12,.14,6.36,side*x,peak-x*pitch-.1,.08,slope);
    }
    // Caps over the masonry and framing on either side of the round light.
    beam(wood,4.14,.16,.22,side*2.03,3.54,3.05);
    beam(wood,2.55,.16,.21,side*2.805,3.54,-2.86);
    for(const z of [-2.87,3.04]){
      const x=z>0?1.37:2.52;
      const h=peak-pitch*x-3.5;
      beam(wood,.155,h,.16,side*x,3.5+h/2,z);
      beam(dark,.21,.115,.19,side*x,3.67,z);
    }
  }
  for(const z of [-2.93,3.12]){
    const face=new T.Shape();
    face.moveTo(-4.14,3.46);face.lineTo(4.14,3.46);
    face.lineTo(4.14,peak-4.14*pitch);face.lineTo(0,peak);
    face.lineTo(-4.14,peak-4.14*pitch);face.closePath();
    add(plaster,new T.ShapeGeometry(face),0,0,z);
  }
  beam(wood,.36,.36,6.42,0,peak-.27,.08);
  beam(dark,.19,.045,6.36,0,peak-.455,.08);
  for(const z of bays){
    beam(dark,.51,.44,.49,0,peak-.28,z);
    beam(wood,.39,.10,.39,0,peak-.53,z);
    for(const end of [-1,1])beam(gilt,.52,.45,.035,0,peak-.28,z+end*.19);
    add(gilt,new T.SphereGeometry(.066,12,8),0,peak-.575,z);
  }
  // Connect the original entrance arch and hanging light to the raised ridge.
  beam(wood,.21,.92,.24,0,4.87,-2.72);
  beam(dark,.34,.14,.34,0,4.55,-2.72);
  beam(dark,.045,1.45,.04,.1,4.57,-2.25);

  // Compensate for the wider room so the round window stays circular.
  const y=4.36;
  const glass=new T.CircleGeometry(.66,64);
  const uv=glass.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,.50+(uv.getX(i)-.5)*.265,.27+uv.getY(i)*.72);
  add(new T.MeshBasicMaterial({map:town,side:T.DoubleSide,toneMapped:false}),glass.scale(1/span,1,1),0,y,3.105);
  function ring(mat,r,t,x,dy,z){
    add(mat,new T.TorusGeometry(r,t,8,64).scale(1/span,1,1),x/span,y+dy,z);
  }
  ring(dark,.686,.092,0,0,3.06);
  ring(wood,.65,.072,0,0,3);
  ring(gilt,.582,.014,0,0,2.976);
  ring(wood,.28,.03,0,0,3.02);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2;
    const x=Math.cos(a),dy=Math.sin(a);
    ring(wood,.179,.022,.409*x,.409*dy,3.025);
    add(gilt,new T.SphereGeometry(.038,12,8),.597*x/span,y+.597*dy,2.95);
  }
  for(const [mat,items] of groups){
    const merged=mergeGeometries(items.map(g=>g.index?g.toNonIndexed():g));
    shell.add(new T.Mesh(merged,mat));
  }
}
