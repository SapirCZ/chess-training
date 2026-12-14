import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Editable sculpting recipe. All rabbits are volumes, with paws on the board and no display discs.
export function rabbitModel(side,type){
  const white=side==='w',group=new T.Group(),parts=new Map();
  const colours={fur:white?0xfff5e5:0x373b50,belly:white?0xfffdf5:0x555e76,pink:white?0xf2a8b6:0xb5a5dc,cloth:white?0x9555b5:0x427dd0,dark:white?0x542a70:0x233f7b,gold:0xefbe54,eye:0x201b32,glint:0xffffff};
  const materials=Object.fromEntries(Object.entries(colours).map(([k,v])=>[k,new T.MeshStandardMaterial({color:v,roughness:k==='gold'?.38:.72,metalness:k==='gold'?.32:0})]));
  const sphere=new T.SphereGeometry(1,14,10),box=new T.BoxGeometry(1,1,1);
  const add=(geometry,colour,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{
    const g=geometry.clone();const matrix=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));
    g.applyMatrix4(matrix);const flat=g.index?g.toNonIndexed():g;if(flat!==g)g.dispose();
    if(!parts.has(colour))parts.set(colour,[]);parts.get(colour).push(flat);
  };
  const ball=(colour,x,y,z,sx,sy=sx,sz=sx,rz=0)=>add(sphere,colour,x,y,z,sx,sy,sz,0,0,rz);
  // Feet, round body, little arms, muzzle and tail.
  for(const x of [-.17,.17])ball('fur',x,.12,.11,.14,.1,.2);
  ball('fur',0,.46,0,.28,.35,.23);ball('belly',0,.45,.19,.2,.25,.065);
  ball('fur',-.28,.48,.08,.09,.19,.1,-.2);ball('fur',.28,.48,.08,.09,.19,.1,.2);
  ball('belly',0,.28,-.25,.12);
  ball('fur',0,.91,.015,.28,.26,.25);
  // Long ears, with inset pink centres.
  for(const x of [-.145,.145]){
    const tilt=x<0?-.15:.15;
    ball('fur',x,1.25,-.015,.09,.32,.075,tilt);
    ball('pink',x,1.27,.05,.045,.23,.018,tilt);
  }
  for(const x of [-.11,.11]){
    ball('eye',x,.95,.24,.043,.055,.023);ball('glint',x-.012,.97,.259,.012);
    ball('belly',x*.58,.825,.239,.087,.057,.035);
  }
  ball('pink',0,.86,.28,.035,.026,.019);
  add(box,'eye',0,.804,.275,.012,.035,.009);
  // A bow and waistcoat recall the original purple/blue rabbit pieces.
  ball('cloth',0,.51,.213,.19,.21,.035);
  for(const x of [-.075,.075])ball('cloth',x,.68,.23,.075,.044,.025,x<0?.3:-.3);
  ball('gold',0,.68,.26,.028);
  if(type!=='p'){
    const brim=new T.CylinderGeometry(.275,.27,.075,18);add(brim,'dark',0,1.095,.015);brim.dispose();
  }
  if(type==='r'){
    const tower=new T.CylinderGeometry(.23,.25,.16,16);add(tower,'cloth',0,1.17,.015);tower.dispose();
    for(const [x,z]of [[-.17,-.12],[.17,-.12],[-.17,.16],[.17,.16]])add(box,'gold',x,1.285,z,.1,.12,.1);
  }else if(type==='b'){
    const mitre=new T.ConeGeometry(.18,.34,16);add(mitre,'cloth',0,1.23,.13,1,1,.6);mitre.dispose();
    add(box,'gold',.045,1.27,.235,.025,.22,.025,0,0,-.28);
  }else if(type==='n'){
    ball('cloth',0,1.11,.08,.245,.12,.21);
    // A swept horsehair crest distinguishes the knight's riding helmet.
    for(let i=0;i<4;i++)ball('gold',0,1.23+i*.035,.13-i*.09,.055,.085,.065);
  }else if(type==='q'||type==='k'){
    const crown=new T.CylinderGeometry(.235,.2,.13,16);add(crown,'gold',0,1.165,.035);crown.dispose();
    for(let i=0;i<5;i++){const a=i/5*Math.PI*2;ball('gold',Math.cos(a)*.21,1.29,.035+Math.sin(a)*.21,.045,.075,.045)}
    if(type==='k'){add(box,'gold',0,1.43,.23,.045,.24,.045);add(box,'gold',0,1.47,.23,.17,.045,.045)}
    else ball('pink',0,1.31,.245,.035);
    const robe=new T.ConeGeometry(.32,.48,20);add(robe,'cloth',0,.35,0,1,1,1);robe.dispose();
  }
  for(const [colour,geometries]of parts){
    const merged=mergeGeometries(geometries,false),mesh=new T.Mesh(merged,materials[colour]);
    mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);for(const g of geometries)g.dispose();
  }
  sphere.dispose();box.dispose();group.userData.piece=side+type;return group;
}
