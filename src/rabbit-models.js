import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Little wooden toys. The faces and headdresses tip up toward the player,
// while the haunches and paws stay on the board. Local +Z points at the player.
export function rabbitModel(side,type){
  const white=side==='w', pawn=type==='p', group=new T.Group();
  const ink=0x2d1725, fur=white?0xfff7e9:0x383c53, velvet=white?0xcf4852:0x5288db,
    muzzle=white?0xfff9f2:0xa397a5, blush=white?0xff998d:0xd67d83,
    gold=0xffb031, honey=0xbb5c17, wine=0x982942, pink=0xff7197;
  const parts=[],sphere=new T.SphereGeometry(1,16,12);
  const face=new T.Matrix4().makeRotationX(-1.015);
  face.setPosition(0,.60,.225);
  function sculpt(geometry,color,x,y,z,sx,sy,sz,angle=0,frame=face){
    const shape=geometry.index?geometry.toNonIndexed():geometry.clone();
    shape.deleteAttribute('uv');
    const matrix=new T.Matrix4().makeRotationZ(angle).scale(new T.Vector3(sx,sy,sz));
    matrix.setPosition(x,y,z);
    if(frame)matrix.premultiply(frame);
    shape.applyMatrix4(matrix);
    const vertices=shape.attributes.position,c=new T.Color(color),colors=new Float32Array(vertices.count*3);
    // Tint the underside of every carved detail for soft ambient occlusion.
    for(let i=0;i<vertices.count;i++){
      const v=.86+.14*Math.min(1,vertices.getY(i)*1.7)+.12*shape.attributes.normal.getY(i);
      colors.set([c.r*v,c.g*v,c.b*v],i*3);
    }
    shape.setAttribute('color',new T.BufferAttribute(colors,3));
    parts.push(shape);
  }
  const bead=(color,x,y,z,rx,ry=rx,rz=rx,rot=0)=>sculpt(sphere,color,x,y,z,rx,ry,rz,rot);
  const body=(color,x,y,z,rx,ry,rz,rot=0)=>sculpt(sphere,color,x,y,z,rx,ry,rz,rot,null);
  function block(color,x,y,z,w,h,d,r,angle=0){
    const g=new RoundedBoxGeometry(w,h,d,2,r);
    sculpt(g,color,x,y,z,1,1,1,angle);g.dispose();
  }
  function cut(color,pts,z,depth,r=.012){
    const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
    const g=new T.ExtrudeGeometry(s,{depth,bevelSize:r,bevelThickness:r,bevelSegments:3,steps:1});
    sculpt(g,color,0,0,z,1,1,1);g.dispose();
  }
  body(fur,0,.26,.165,.283,.265,.237);
  body(velvet,0,.32,.30,.29,.132,.176);
  body(gold,0,.29,.479,.052,.054,.04);
  for(const sign of [-1,1]){
    body(fur,sign*.177,.09,.39,.138,.09,.116);
    body(fur,sign*.256,.29,.358,.097,.145,.102,-sign*.38);
  }
  // Wide-set ears frame the hats. Pawns wear their ears upright.
  for(const sign of [-1,1]){
    const x=sign*(pawn?.14:.258),y=pawn?.288:.195,angle=-sign*(pawn?.24:.53);
    bead(fur,x,y,-.062,.094,pawn?.202:.192,.087,angle);
    bead(blush,x,y+.012,.005,.052,pawn?.146:.13,.028,angle);
  }
  bead(fur,0,-.004,0,.325,.274,.257);
  for(const sign of [-1,1]){
    bead(fur,sign*.16,-.075,.04,.174,.151,.16);
    bead(blush,sign*.202,-.079,.195,.068,.035,.027,sign*.08);
    bead(muzzle,sign*.052,-.081,.236,.084,.066,.042);
    bead(ink,sign*.129,.003,.235,.049,.060,.032);
    bead(0xffffff,sign*.129-.012,.026,.262,.016);
    bead(0xffddbc,sign*.129+.016,-.018,.261,.007);
    bead(ink,sign*.018,-.091,.279,.023,.008,.006,sign*.43);
  }
  bead(white?0x914544:0xff9897,0,-.061,.278,.032,.022,.016);
  if(type==='r'){
    // Warm stone battlements with three distinct merlons and a recessed door.
    const stone=white?0xe47a35:0x5576bd;
    block(stone,0,.236,.038,.434,.169,.245,.032);
    for(const x of [-.18,0,.18])block(stone,x,.355,.064,.106,.132,.19,.016);
    block(white?0x703043:0x202041,0,.214,.165,.087,.123,.037,.031);
    block(gold,0,.157,.175,.472,.045,.057,.019);
  }else if(type==='b'){
    const jade=white?0x167d74:0x28ac9a;
    cut(jade,[[-.194,.175],[-.152,.324],[0,.492],[.153,.324],[.194,.175]],.005,.135,.021);
    block(gold,0,.157,.171,.429,.05,.063,.022);
    block(0xffe399,.064,.325,.165,.044,.19,.027,.012,-.69);
  }else if(type==='n'){
    // A pony hood: two small horse ears, swept mane, bridle and muzzle.
    const coat=white?0x975237:0x795073;
    for(const s of [-1,1])bead(coat,s*.151,.36,.04,.056,.103,.055,-s*.43);
    bead(coat,0,.24,.08,.239,.15,.135);
    for(const s of [-1,1]){
      bead(ink,s*.106,.269,.203,.024);
      bead(0xffefce,s*.106-.006,.276,.222,.008);
    }
    bead(0xfac794,0,.181,.208,.138,.068,.062);
    for(const s of [-1,1])bead(ink,s*.056,.185,.264,.014);
    for(let n=0;n<3;n++)bead(0x522634,-.04+n*.052,.388-n*.028,.125,.057,.096,.047,-.73);
  }else if(type==='q'){
    cut(gold,[[-.195,.151],[-.263,.37],[-.119,.272],[0,.44],[.119,.272],[.263,.37],[.195,.151]],-.024,.17,.016);
    for(const s of [-1,1])bead(pink,s*.26,.378,.105,.046);
    bead(0xe52c67,0,.435,.117,.054);
    block(honey,0,.163,.161,.429,.053,.06,.024);
    block(0xe52c67,0,.239,.178,.096,.096,.052,.018,.785);
  }else if(type==='k'){
    bead(wine,0,.242,.08,.23,.124,.128);
    block(0xa14e12,0,.392,.167,.247,.099,.056,.015);
    block(0xa14e12,0,.384,.168,.097,.232,.058,.014);
    for(const sign of [-1,1])bead(gold,sign*.169,.253,.137,.052,.127,.065,-sign*.32);
    block(gold,0,.158,.186,.45,.058,.067,.023);
    block(gold,0,.337,.208,.067,.306,.061,.013);
    block(gold,0,.402,.211,.212,.064,.062,.014);
    bead(0xffe299,0,.397,.246,.029);
  }
  // One draw call per figure. Clones share this geometry and material.
  const geometry=mergeGeometries(parts,false);
  for(const part of parts)part.dispose();
  sphere.dispose();
  if(pawn)geometry.scale(.81,.74,.72);
  else geometry.scale(.955,.90,.865);
  const figure=new T.Mesh(geometry,new T.MeshPhongMaterial({vertexColors:true,specular:0x241810,shininess:28}));
  group.add(figure);group.userData.piece=side+type;return group;
}
