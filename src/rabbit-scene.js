import {installGallery} from './toy-gallery.js';
import * as T from 'three';
import {makeBoard,makeShadows} from './woodland-board.js';
import {rabbitModel} from './rabbit-models.js';

const FLOOR=.38,point=i=>new T.Vector3(i%8-3.5,FLOOR,(i>>3)-3.5);
const perch=i=>{const p=point(i);p.z+=i>=56?.14:i>=48?-.045:i<8?-.04:i<16?.12:.046;return p};
class RabbitScene{
  constructor(board,grid){
    this.board=board;this.grid=grid;this.models=new Map();this.isMoving=false;this.frame=0;this.resolveMove=null;
    this.scene=new T.Scene();
    this.camera=new T.PerspectiveCamera(17.6,1,.1,90);this.camera.position.set(0,19.68,20.5);this.camera.lookAt(0,.14,.32);this.camera.updateMatrixWorld();
    this.renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
    this.renderer.setPixelRatio(Math.min(Math.max(1.25,window.devicePixelRatio||1),2));
    this.canvas=this.renderer.domElement;this.canvas.className='rabbit-canvas';this.canvas.setAttribute('aria-hidden','true');board.prepend(this.canvas);
    this.scene.add(new T.HemisphereLight(0xfff9ec,0xc79488,1.52));
    const sun=new T.DirectionalLight(0xfff1de,1.67);sun.position.set(-6,10,4);
    this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFShadowMap;
    sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:24});
    sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0004;sun.shadow.normalBias=.009;
    sun.shadow.radius=3;sun.shadow.intensity=.68;this.scene.add(sun);
    const rim=new T.DirectionalLight(0xffedc2,1.26);rim.position.set(5,1,-8);this.scene.add(rim);
    const sky=new T.DirectionalLight(0xe1ebff,.64);sky.position.set(1,3,6);this.scene.add(sky);
    this.rabbits=new T.Group();this.scene.add(this.rabbits);this.movers=new T.Group();this.scene.add(this.movers);
    this.squares=makeBoard(this.scene,FLOOR);this.shade=makeShadows(this.scene);this.raycaster=new T.Raycaster();
    this.plane=new T.Plane(new T.Vector3(0,1,0),-FLOOR);
    this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(board);
    this.canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();this.fallback()});
    board.classList.add('scene-ready');board.dataset.renderer='webgl';board.dataset.moving='false';board.dataset.hopsCompleted='0';
    this.resize();this.closeGallery=installGallery(this);
  }
  render(){
    if(this.board.dataset.renderer==='flat')return;
    this.shade([this.rabbits,this.movers],FLOOR);
    this.renderer.render(this.scene,this.camera);
  }
  project(v){const p=v.clone().project(this.camera),size=this.board.clientWidth;return {x:(p.x+1)*size/2,y:(1-p.y)*this.board.clientHeight/2}}
  layout(){
    for(const el of this.grid.children){
      const i=(8-Number(el.dataset.s[1]))*8+'abcdefgh'.indexOf(el.dataset.s[0]),p=point(i);
      const vertices=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]].map(([x,z])=>this.project(new T.Vector3(p.x+x,FLOOR,p.z+z)));
      const left=Math.min(...vertices.map(v=>v.x)),top=Math.min(...vertices.map(v=>v.y)),width=Math.max(...vertices.map(v=>v.x))-left,height=Math.max(...vertices.map(v=>v.y))-top;
      Object.assign(el.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px',clipPath:'polygon('+vertices.map(v=>`${(v.x-left)/width*100}% ${(v.y-top)/height*100}%`).join(',')+')'});
    }
  }
  resize(){const {width,height}=this.board.getBoundingClientRect();if(!width||!height)return;this.renderer.setSize(width,height,false);this.camera.aspect=width/height;this.camera.fov=2*Math.atan((this.board.classList.contains('high')?.184:.19)/this.camera.aspect)*180/Math.PI;this.camera.updateProjectionMatrix();this.layout();this.render()}
  model(p){
    const code=(p===p.toUpperCase()?'w':'b')+p.toLowerCase();
    if(!this.models.has(code)){
      this.models.set(code,rabbitModel(code[0],code[1]));
      this.board.dataset.toysReady=String(this.models.size);
    }
    return this.models.get(code).clone(true);
  }
  cancel(){
    cancelAnimationFrame(this.frame);this.isMoving=false;this.board.dataset.moving='false';this.movers.clear();
    if(this.resolveMove){this.resolveMove(false);this.resolveMove=null}
  }
  sync(state,draw=true){
    this.cancel();this.rabbits.clear();this.at=new Map();
    state.b.forEach((p,i)=>{if(!p)return;const model=this.model(p);model.position.copy(perch(i));model.userData.square=i;this.rabbits.add(model);this.at.set(i,model)});
    this.board.dataset.pieceCount=String(this.at.size);this.layout();this.highlights(draw);
  }
  highlights(draw=true){
    for(let i=0;i<64;i++){
      const el=this.grid.children[i],tile=this.squares[i];if(!el)continue;
      let colour=tile.userData.base;
      if(el.classList.contains('last-move'))colour=0xf2ce75;
      if(el.classList.contains('destination'))colour=0x72e472;
      if(el.classList.contains('selected')||el.classList.contains('hint'))colour=0xffc537;
      if(el.classList.contains('correct'))colour=0x98dc5a;
      if(el.classList.contains('escape'))colour=0x69c8ff;
      if(el.classList.contains('in-check'))colour=0xe99aaf;
      tile.material.color.setHex(colour);
    }
    if(draw)this.render();
  }
  pick(clientX,clientY,selecting=false){
    const rect=this.canvas.getBoundingClientRect();this.raycaster.setFromCamera(new T.Vector2((clientX-rect.left)/rect.width*2-1,1-(clientY-rect.top)/rect.height*2),this.camera);
    // Preserve unambiguous taps in the middle of each projected tile,
    // including empty destinations directly behind a tall crown.
    const base=this.raycaster.ray.intersectPlane(this.plane,new T.Vector3());
    if(base&&Math.abs(base.x)<4&&Math.abs(base.z)<4){
      const square=Math.floor(base.z+4)*8+Math.floor(base.x+4);
      const central=Math.abs(base.x-Math.floor(base.x)-.5)<.31&&Math.abs(base.z-Math.floor(base.z)-.5)<.31;
      if(central&&(!selecting||this.at.has(square)))return square;
    }
    const hit=this.raycaster.intersectObjects(this.rabbits.children,true)[0];
    if(hit){let object=hit.object;while(object&&object.userData.square===undefined)object=object.parent;if(object)return object.userData.square}
    const p=this.raycaster.ray.intersectPlane(this.plane,new T.Vector3());if(!p)return null;
    const col=Math.floor(p.x+4),row=Math.floor(p.z+4);return col>=0&&col<8&&row>=0&&row<8?row*8+col:null;
  }
  move(state,previous,m){
    const still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.sync(state,still);
    if(still)return Promise.resolve(true);
    const paths=[{from:m.i,to:m.j}];if(m.castle)paths.push({from:m.j>m.i?m.i+3:m.i-4,to:m.j>m.i?m.i+1:m.i-1});
    const moving=paths.map(path=>{const model=this.model(previous.b[path.from]);model.position.copy(perch(path.from));this.movers.add(model);this.at.get(path.to).visible=false;return {...path,model,start:perch(path.from),end:perch(path.to)}});
    const capture=m.ep?m.j+(previous.t==='w'?8:-8):m.j;
    if(previous.b[capture]){const victim=this.model(previous.b[capture]);victim.position.copy(perch(capture));this.movers.add(victim)}
    const distance=Math.max(...moving.map(p=>p.start.distanceTo(p.end))),hops=Math.min(3,Math.max(1,Math.ceil(distance/2))),duration=360+hops*100;
    this.isMoving=true;this.board.dataset.moving='true';this.board.dataset.hopFrom=String(m.i);this.board.dataset.hopTo=String(m.j);
    this.render();
    this.board.dispatchEvent(new CustomEvent('rabbit:hopstart',{detail:{from:m.i,to:m.j,count:moving.length}}));
    return new Promise(resolve=>{
      this.resolveMove=resolve;let elapsed=0,lastFrame=null,airborne=false;
      const tick=now=>{
        // Mobile scrolling, shader startup or a resumed tab may delay the first frame.
        // Start on that frame, then retain visible airborne frames even under a stall.
        if(lastFrame!==null){const delta=Math.max(0,now-lastFrame);elapsed+=airborne?delta:Math.min(delta,duration/(hops*2))}lastFrame=now;
        const t=Math.min(1,elapsed/duration),lift=Math.sin((t*hops%1)*Math.PI)*(0.46+distance*.035);if(lift>.2)airborne=true;
        for(const p of moving){p.model.position.lerpVectors(p.start,p.end,t);p.model.position.y+=t===1?0:lift;p.model.rotation.z=Math.sin(t*Math.PI*2)*.065;p.model.scale.set(1+Math.sin(t*Math.PI)*.035,1-Math.sin(t*Math.PI)*.04,1)}
        this.board.dataset.hopHeight=String(t===1?0:lift);this.render();
        if(t<1)this.frame=requestAnimationFrame(tick);
        else{this.isMoving=false;this.board.dataset.moving='false';this.board.dataset.hopsCompleted=String(Number(this.board.dataset.hopsCompleted)+moving.length);this.movers.clear();for(const p of moving)this.at.get(p.to).visible=true;this.resolveMove=null;this.render();this.board.dispatchEvent(new CustomEvent('rabbit:hopend'));resolve(true)}
      };this.frame=requestAnimationFrame(tick);
    });
  }
  fallback(){
    // The chess move is already saved. Finish it if the GPU disappears mid-hop.
    const finish=this.resolveMove;this.resolveMove=null;this.cancel();this.board.classList.remove('scene-ready');this.board.dataset.renderer='flat';this.canvas.remove();
    for(const el of this.grid.children)el.removeAttribute('style');this.observer.disconnect();
    this.closeGallery?.();this.renderer.dispose();if(finish)finish(true);
  }
}
window.Rabbit3D={create(board,grid){try{return new RabbitScene(board,grid)}catch(error){board.querySelector('.rabbit-canvas')?.remove();board.classList.remove('scene-ready');board.dataset.renderer='flat';console.warn('3D unavailable; keeping the playable illustrated board.',error.message);return null}}};
