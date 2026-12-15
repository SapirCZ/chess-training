import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Procedural maple grain, sawn across the rim. No per-frame texture work.
function maple(){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
  const c=canvas.getContext('2d'),fill=c.createLinearGradient(0,0,340,512);
  fill.addColorStop(0,'#ffce80');fill.addColorStop(.36,'#dfa15a');fill.addColorStop(.67,'#ffc879');fill.addColorStop(1,'#cc8144');
  c.fillStyle=fill;c.fillRect(0,0,1024,512);
  for(let n=-15;n<555;n++){
    const y=n+2*Math.sin(n*.3);
    c.beginPath();c.moveTo(0,y);
    c.bezierCurveTo(270,y+26*Math.sin(n*.04),505,y-41*Math.sin(n*.028),1024,y+7);
    c.strokeStyle=n%3?'rgba(94,42,6,.085)':'rgba(255,249,190,.28)';c.lineWidth=.8+Math.sin(1.8*n)*.45;c.stroke();
  }
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex;
}

function patina(seed){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const c=canvas.getContext('2d'),finish=c.createLinearGradient(15,0,218,238);
  finish.addColorStop(0,'#ffffff');finish.addColorStop(.55,'#fffefb');finish.addColorStop(1,'#f5efe8');
  c.fillStyle=finish;c.fillRect(0,0,256,256);
  for(let n=0;n<110;n++){
    const y=n*2.55-10;
    c.beginPath();c.moveTo(0,y);
    c.bezierCurveTo(90,y+9*Math.cos(n*.17+seed),160,y-17*Math.sin(.1*n+seed),256,y+6);
    c.lineWidth=.65+n%3;c.strokeStyle='rgba(123,89,51,.04)';c.stroke();
  }
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t;
}

export function makeBoard(scene,floor){
  function slab(w,h,y,r,opts){
    const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,w,3,r),new T.MeshPhongMaterial({specular:0x2c1a0c,...opts}));
    mesh.position.y=y;scene.add(mesh);return mesh;
  }
  slab(9.07,.23,-.238,.085,{color:0x733318});
  slab(9.02,.044,-.145,.02,{color:0xffaf3a});
  slab(8.98,.23,-.034,.069,{color:0x294a39});
  slab(9.08,.095,.071,.042,{color:0xeaa34d});
  slab(9.13,.265,.205,.119,{map:maple(),color:0xffffff});
  slab(8.21,.045,.332,.018,{color:0xffdf8a});
  slab(8.09,.053,.334,.021,{color:0x704425});
  const geometry=new RoundedBoxGeometry(.999,.06,.999,1,.013);
  const stains=[0,1,2,3].map(patina);
  const squares=Array.from({length:64},(_,i)=>{
    const color=((i>>3)+i%8)%2?0x5b9d88:0xffeac8;
    const tile=new T.Mesh(geometry,new T.MeshLambertMaterial({color,map:stains[(i+(i>>3)*3)%4]}));
    tile.position.set(i%8-3.5,floor-.03,(i>>3)-3.5);
    tile.receiveShadow=true;tile.userData.base=color;scene.add(tile);return tile;
  });
  // Burnished coordinates on the wood, outside the 64 touch targets.
  const labels=document.createElement('canvas');labels.width=labels.height=1536;
  const c=labels.getContext('2d'),scale=labels.width/9.1;
  c.translate(labels.width/2,labels.height/2);c.scale(scale,scale);
  c.strokeStyle='rgba(132,62,18,.55)';c.lineWidth=.012;
  for(const sign of [-1,1])for(let j=0;j<2;j++){
    c.save();c.rotate(j*Math.PI/2);
    for(const y of [4.135,4.422]){
      c.beginPath();c.moveTo(-3.99,y*sign);c.lineTo(3.99,y*sign);c.stroke();
    }
    c.restore();
  }
  c.scale(1/scale,1/scale);c.font='bold 37px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#76401e';
  for(let i=0;i<8;i++)for(const sign of [-1,1]){
    if(sign>0)c.fillText('abcdefgh'[i],(i-3.5)*scale,4.265*scale);
    c.fillText(String(8-i),sign*4.276*scale,(i-3.5)*scale);
  }
  const tex=new T.CanvasTexture(labels);tex.colorSpace=T.SRGBColorSpace;
  const marks=new T.Mesh(new T.PlaneGeometry(9.1,9.1),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
  marks.rotation.x=-Math.PI/2;marks.position.y=.34;scene.add(marks);
  // Daisy carvings sit on the four corners, outside the playable grid.
  const bead=new T.SphereGeometry(1,12,8);
  const ivory=new T.MeshLambertMaterial({color:0xfffbe5}),amber=new T.MeshPhongMaterial({color:0xffa01c});
  for(const x of [-4.277,4.277])for(const z of [-4.277,4.277]){
    for(let k=0;k<7;k++){
      const a=k*2*Math.PI/7,petal=new T.Mesh(bead,ivory);
      petal.scale.set(.059,.047,.104);petal.rotation.y=a;
      petal.position.set(x+Math.sin(a)*.105,.356,z+Math.cos(a)*.105);scene.add(petal);
    }
    const center=new T.Mesh(bead,amber);center.scale.set(.08,.063,.08);center.position.set(x,.399,z);scene.add(center);
  }
  plantCorners(scene);
  return squares;
}

// Soft contact shadows stay on the floor as a rabbit jumps.
export function makeShadows(scene){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d'),brush=ctx.createRadialGradient(48,48,0,48,48,48);
  brush.addColorStop(0,'rgba(51,23,19,.69)');brush.addColorStop(.48,'rgba(48,23,11,.46)');brush.addColorStop(1,'rgba(55,21,10,0)');
  ctx.fillStyle=brush;ctx.fillRect(0,0,96,96);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  const shadow=new T.PlaneGeometry(.96,.84);shadow.rotateX(-Math.PI/2);
  const pool=[];
  return (groups,y)=>{
    let count=0;
    for(const group of groups)for(const toy of group.children){
      if(!toy.visible)continue;
      if(!pool[count]){pool[count]=new T.Mesh(shadow,material);scene.add(pool[count])}
      const plane=pool[count++],pos=toy.position;
      plane.visible=true;plane.position.set(pos.x+.018,y+.006,pos.z+.034);
      plane.scale.setScalar((toy.userData.piece[1]==='p'?.72:1)/(1+.62*(pos.y-y)));
    }
    for(let i=count;i<pool.length;i++)pool[i].visible=false;
  };
}

// Two little woodland gardens just outside the far corners. All the petals,
// mushrooms, spots and leaves share a single instanced draw.
function plantCorners(scene){
  const plants=new T.InstancedMesh(new T.SphereGeometry(1,14,9),new T.MeshPhongMaterial({shininess:20,specular:0x222211}),320);
  const node=new T.Object3D();let count=0;
  for(const sign of [-1,1]){
    function sprout(x,y,z,w,h,d,colour,tilt=0,pitch=0){
      node.position.set(sign*x,y,z);node.scale.set(w,h,d);
      node.rotation.set(pitch,0,tilt*sign);node.updateMatrix();
      plants.setMatrixAt(count,node.matrix);plants.setColorAt(count++,new T.Color(colour));
    }
    for(let i=0;i<12;i++){
      const z=-4.32+i*.19;
      sprout(4.7+.07*Math.sin(i),-.18,z,.39,.26+.07*Math.cos(i),.32,0x638333);
      for(const a of [-.91,-.18,.62]){
        const h=.285+.11*Math.cos(i*1.3+a*2);
        sprout(4.87+a*.106,h*.45,z,.105,h,.07,[0x639529,0x8cb738,0x397344][i%3],-a,.27);
      }
    }
    for(const [x,z,h,r] of [[4.93,-4.19,.94,.43],[5.13,-3.62,.49,.24]]){
      sprout(x,h*.4,z,.133,h*.57,.137,0xffedc2);
      sprout(x,h,z,r,.53*r,r,sign>0?0xef5936:0xf48831);
      sprout(x,h-.105*r,z,r*.958,.215*r,r*.958,0xffd791);
      for(let i=0;i<7;i++){
        const a=i*2*Math.PI/7;
        sprout(x+r*.65*Math.cos(a),h+.395*r,z+r*.65*Math.sin(a),.135*r,.065*r,.135*r,0xfff8c6);
      }
      sprout(x,h+.52*r,z,.18*r,.056*r,.18*r,0xfff9df);
    }
    for(const [x,y,z] of [[4.84,.59,-3.43],[5,.39,-2.93],[4.80,.36,-2.3]]){
      for(let j=0;j<7;j++){
        const t=j*2*Math.PI/7;
        sprout(x+.097*Math.sin(t),y+.086*Math.cos(t),z-.052*Math.cos(t),.056,.10,.044,0xfff5d9,-t,-.56);
      }
      sprout(x,y+.028,z+.05,.077,.073,.073,0xffb320);
    }
  }
  plants.count=count;plants.castShadow=true;scene.add(plants);
}
