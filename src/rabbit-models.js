import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// The original court illustrations serve as the costume and palette reference.
// Bake each miniature into one indexed mesh. Copies share the geometry.
const pi=Math.PI,turn=2*pi;
const ball=new T.SphereGeometry(1,12,9),bead=new T.SphereGeometry(1,8,6);
const smooth=new T.SphereGeometry(1,40,32),detail=new T.SphereGeometry(1,24,16);
function sculptHead(segments){
  const head=new T.SphereGeometry(1,segments,segments*.75);
  const p=head.attributes.position;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),plump=Math.exp(-((y+.32)**2)*6);
    p.setXYZ(i,p.getX(i)*(1+.109*plump),y,p.getZ(i)*(1+.04*plump));
  }
  head.computeVertexNormals();return head;
}
const head=sculptHead(20),portraitHead=sculptHead(48);
const block=new RoundedBoxGeometry(1,1,1,1,.14);
const gold=0xffb631,honey=0xd67812,ivory=0xfff1d8,black=0x221322;
const sides=[-1,1];
export function rabbitModel(side,type,portrait=false){
  const white=side==='w',fur=white?0xffeed7:0x514560,foot=white?0xffe1c2:0x807186;
  const cheek=white?0xff9990:0xe07988,inner=white?0xff988d:0xd96781;
  const cloth=white?0xce1838:0x1564cf,gem=white?0xfe2140:0x32dcff;
  const pos=[],norm=[],rgb=[],index=[];
  const form=(x=0,y=0,z=0,rx=0,ry=0,rz=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);
  const v=new T.Vector3();
  function add(frame,geo,color,x,y,z,w=1,h=1,d=1,rz=0,rx=0,ry=0){
    const mat=frame.clone().multiply(form(x,y,z,rx,ry,rz)).scale(new T.Vector3(w,h,d));
    const normal=new T.Matrix3().getNormalMatrix(mat),c=new T.Color(color);
    const {position,normal:n}=geo.attributes,start=pos.length/3;
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(mat);pos.push(v.x,v.y,v.z);
      const shade=.74+.26*T.MathUtils.smoothstep(v.y,0,.39);
      v.fromBufferAttribute(n,i).applyNormalMatrix(normal);norm.push(v.x,v.y,v.z);
      const light=shade*(.83+.17*v.y);
      rgb.push(light*c.r,light*c.g,light*c.b);
    }
    if(geo.index){for(const i of geo.index.array)index.push(start+i)}
    else for(let i=0;i<position.count;i++)index.push(start+i);
  }
  function oval(f,c,x,y,z,w,h,d,...r){add(f,Math.max(w,h,d)>.135?(portrait?smooth:ball):(portrait?detail:bead),c,x,y,z,w,h,d,...r)}
  function band(f,c,y,bottom,top,height){
    const geo=new T.CylinderGeometry(top,bottom,height,32);
    add(f,geo,c,0,y,0);geo.dispose();
  }
  function ring(f,c,y,r,t){
    const geo=new T.TorusGeometry(r,t,8,32);
    add(f,geo,c,0,y,0,1,1,1,0,pi/2);geo.dispose();
  }
  const root=form();
  function bunny(f,lops){
    add(f,portrait?portraitHead:head,fur,0,0,0,.29,.249,.242);
    for(const s of sides){
      const ear=f.clone().multiply(lops?form(s*.295,-.058,-.046,.18,0,s*.55):form(s*.149,.284,-.035,0,0,-s*.36));
      oval(ear,fur,0,0,0,.096,.212,.079);
      oval(ear,inner,0,0,.041,.067,.169,.045);
      oval(f,cheek,s*.189,-.057,.19,.054,.031,.014,0,0,s*.69);
      oval(f,white?0xba7042:0x302339,s*.122,.115,.195,.031,.007,.008,s*.075,-.3,s*.43);
      const eye=f.clone().multiply(form(s*.117,.017,.215,0,s*.32));
      oval(eye,0x4c261e,0,0,0,.053,.063,.031);
      oval(eye,black,0,.007,.012,.047,.055,.026);
      oval(eye,0xffffff,-.013,.026,.037,.014,.015,.008);
      oval(eye,0xffdfa1,.019,-.017,.035,.007,.007,.005);
    }
    oval(f,0x692234,0,-.098,.233,.054,.052,.018);
    oval(f,0xff6b81,0,-.118,.245,.034,.021,.009);
    for(const s of sides)oval(f,white?0xfffaf0:0xecd6cb,s*.034,-.058,.247,.045,.036,.032);
    oval(f,0xff7581,0,-.028,.275,.032,.021,.017);
    oval(f,0xffd6cb,-.009,-.021,.29,.009,.005,.005);
  }
  function crown(f){
    const hat=f.clone().multiply(form(0,.182,0,.135));
    ring(hat,honey,0,.206,.018);band(hat,gold,.026,.208,.222,.04);
    if(type==='k'){
      oval(hat,cloth,0,.125,0,.276,.126,.276);
      for(let i=0;i<8;i++){
        const a=i*pi/4,rib=hat.clone().multiply(form(0,0,0,0,a));
        oval(rib,gold,0,.126,.155,.028,.146,.137);
      }
      oval(hat,gold,0,.25,0,.069,.034,.069);
      add(hat,block,gold,0,.327,0,.061,.161,.058);
      add(hat,block,gold,0,.346,0,.162,.056,.059);
    }else if(type==='q'){
      // Continuous flared tiara with six hand-rounded peaks.
      const geo=new T.CylinderGeometry(.302,.212,1,72,3);
      const p=geo.attributes.position;
      for(let i=0;i<p.count;i++){
        const a=Math.atan2(p.getX(i),p.getZ(i));
        p.setY(i,(p.getY(i)+.5)*(.09+.157*Math.pow((1+Math.cos(6*a))/2,1.5)));
      }
      geo.computeVertexNormals();add(hat,geo,gold,0,.032,0);geo.dispose();
      for(let i=0;i<6;i++)oval(hat,gold,.30*Math.sin(i*pi/3),.276,.30*Math.cos(i*pi/3),.041,.041,.041);
      oval(hat,cloth,0,.09,0,.224,.089,.224);
      for(const s of sides)oval(hat,gem,.022*s,.146,.264,.035,.053,.021,-s*.61,-.35);
    }else{
      const geo=new T.LatheGeometry([[0,0],[.19,.01],[.209,.113],[.18,.195],[.10,.286],[.02,.342],[0,.35]].map(v=>new T.Vector2(...v)),32);
      add(hat,geo,white?ivory:0x3c3653,0,0,0);geo.dispose();
      band(hat,cloth,.06,.213,.213,.055);ring(hat,gold,.089,.208,.012);
      oval(hat,0x5f3127,.032,.197,.17,.022,.134,.024,-.52,-.53);
      oval(hat,gold,0,.357,0,.054,.054,.054);
    }
  }
  if(type==='r'){
    const stone=white?0xffcf96:0x534864;
    band(root,stone,.23,.327,.271,.39);ring(root,honey,.041,.324,.034);
    ring(root,gold,.07,.319,.016);band(root,cloth,.335,.314,.314,.075);
    for(const y of [.296,.374])ring(root,gold,y,.31,.014);
    band(root,stone,.412,.346,.356,.076);
    for(let i=0;i<10;i++){
      const a=turn*i/10+.31;
      add(root,block,stone,.309*Math.sin(a),.481,.309*Math.cos(a),.122,.105,.098,0,0,a);
    }
    oval(root,gold,0,.331,.318,.049,.049,.02);
    for(const [c,z,r] of [[gold,.308,.096],[0x54272a,.32,.071]]){
      oval(root,c,0,.17,z,r,r,.022);add(root,block,c,0,.118,z,2*r,.119,.04);
    }
    const f=form(0,.628,.015,-.49,0,-.09).scale(new T.Vector3(.85,.85,.85));
    bunny(f,false);
    for(const s of sides)oval(root,fur,s*.138,.518,.296,.075,.073,.084);
  }else if(type==='n'){
    const horse=white?0xc57442:0x665373,mane=white?0x7e3725:0x2c203c;
    oval(root,horse,.04,.248,.017,.303,.177,.21);
    for(const s of sides)for(const t of sides){
      oval(root,horse,.035+s*.184,.138,t*.109,.079,.143,.072);
      oval(root,mane,.035+s*.184,.052,t*.109,.083,.06,.08);
    }
    oval(root,cloth,.078,.352,.024,.213,.112,.228);
    oval(root,mane,.336,.229,-.083,.085,.164,.087,.39);
    const rider=form(.119,.634,-.048,-.45,-.16,-.12).scale(new T.Vector3(.79,.79,.79));
    bunny(rider,false);
    oval(root,fur,.112,.442,-.026,.14,.143,.159);
    oval(root,foot,.112,.301,.237,.091,.079,.084);
    oval(root,cloth,.096,.479,.045,.174,.052,.148);
    const pony=form(-.202,.475,.179,-.27,-.68);
    oval(pony,horse,0,-.111,-.06,.151,.203,.123,0,.29);
    oval(pony,horse,0,.024,.015,.164,.175,.17);
    oval(pony,white?0xffd293:0xb192ad,0,-.065,.166,.145,.095,.126);
    for(const s of sides){
      oval(pony,horse,s*.094,.177,-.006,.049,.105,.05,-s*.21);
      oval(pony,black,s*.112,.038,.128,.027,.035,.026);
      oval(pony,black,s*.054,-.046,.275,.015,.012,.01);
      oval(root,fur,-.016,.475,s*.118+.07,.071,.073,.063);
    }
    oval(pony,mane,0,.16,.085,.09,.062,.119,-.6);
    for(let i=0;i<4;i++)oval(pony,mane,0,.134-i*.077,-.085-i*.041,.094,.083,.086);
    oval(pony,cloth,0,-.163,-.012,.165,.036,.132);
    for(const s of sides){
      oval(pony,honey,s*.142,-.015,.079,.022,.131,.017,0,-.27);
      oval(pony,gold,s*.153,-.067,.106,.025,.03,.03);
      oval(pony,ivory,s*.115,.05,.151,.009,.009,.009);
    }
  }else{
    const pawn=type==='p';
    oval(root,fur,0,.223,0,.214,.229,.19);
    oval(root,foot,0,.203,.103,.17,.161,.122);
    oval(root,ivory,0,.16,-.206,.109,.109,.109);
    if(!pawn){
      const cape=form(0,0,-.041).scale(new T.Vector3(1,1,.84));
      band(cape,cloth,.206,.362,.182,.303);
      ring(cape,type==='k'?ivory:gold,.067,.351,.022);
      ring(cape,ivory,.325,.205,.035);
    }
    for(const s of sides){
      oval(root,foot,s*.119,.077,.187,.106,.08,.133,-s*.19);
      oval(root,fur,s*.18,.245,.124,.069,.114,.084,-s*.39);
      if(!pawn){
        oval(root,type==='k'?ivory:gold,s*.15,.223,.205,.041,.103,.038,s*.76,.04);
        oval(root,ivory,s*.102,.316,.195,.098,.035,.054,s*.11);
        oval(root,cloth,s*.232,.19,.132,.078,.152,.065,s*.67);
      }
      for(let j=-1;j<=1;j++)oval(root,foot,s*.119+j*.048,.067,.285,.038,.043,.039);
      if(pawn)oval(root,cloth,s*.077,.307,.226,.086,.068,.047,-s*.27);
    }
    oval(root,gold,0,.307,.24,.059,.063,.044);
    if(!pawn)oval(root,gem,0,.31,.276,.039,.04,.02);
    const face=form(0,pawn?.528:.544,.018,-.54);
    bunny(face,!pawn);if(!pawn)crown(face);
  }
  const geo=new T.BufferGeometry();
  for(const [name,values] of [['position',pos],['normal',norm],['color',rgb]])geo.setAttribute(name,new T.Float32BufferAttribute(values,3));
  geo.setIndex(index);geo.computeBoundingBox();
  const center=geo.boundingBox.getCenter(new T.Vector3());
  const scale={p:.76,r:.97,n:.98,k:1.03,b:.95,q:1}[type];
  geo.translate(-center.x,-geo.boundingBox.min.y,type==='n'?0:-center.z);
  geo.scale(scale,scale,scale);
  const toy=new T.Group();toy.name=side+type;toy.userData.piece=toy.name;
  toy.add(new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,specular:0x58433a,shininess:30})));
  toy.children[0].castShadow=true;toy.children[0].receiveShadow=true;
  return toy;
}
