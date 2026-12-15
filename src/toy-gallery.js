import {rabbitModel} from './rabbit-models.js';
import * as T from 'three';

// Use the same recipe with finer curves on the close-up turntable.
export function installGallery(view){
  const el=id=>document.getElementById(id);
  const dialog=el('gallery'),canvas=el('portrait3d'),types='prnbqk';
  const names=['חייל','צריח','פרש','רץ','מלכה','מלך'];
  let side='w',index=5,yaw=-.24,pitch=.26,drag=null,model,renderer,frame;
  const world=new T.Scene(),camera=new T.PerspectiveCamera(24,1,.05,20);
  for(const light of view.scene.children)if(light.isLight){
    const copy=light.clone();copy.castShadow=false;world.add(copy);
  }
  const pivot=new T.Group();world.add(pivot);
  function render(){
    frame=null;if(!dialog.open||!model)return;
    pivot.rotation.set(pitch,yaw,0,'XYZ');
    renderer.render(world,camera);
  }
  function request(){if(!frame)frame=requestAnimationFrame(render)}
  function release(){
    if(!model)return;
    model.children[0].geometry.dispose();model.children[0].material.dispose();
    pivot.clear();model=null;
  }
  dialog.onclose=release;
  function show(){
    const type=types[index];
    release();model=rabbitModel(side,type,true);
    const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3());
    model.position.copy(box.getCenter(new T.Vector3())).negate();
    pivot.add(model);yaw=-.24;pitch=.44;
    camera.position.z=Math.max(size.y,size.x,size.z)*3.25;
    el('toyTitle').textContent=names[index]+' '+(side==='w'?'לבן':'שחור')+(type==='q'?'ה':'');
    request();
  }
  el('galleryOpen').onclick=()=>{
    if(!renderer){
      renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
      renderer.setSize(720,720,false);
      canvas.addEventListener('webglcontextrestored',request);
    }
    const selected=view.grid.querySelector('.selected img');
    if(selected){index=types.indexOf(selected.alt[1]);side=selected.alt[0]}
    dialog.showModal();show();
  };
  el('galleryClose').onclick=()=>dialog.close();
  el('toyNext').onclick=()=>{index=(index+1)%6;show()};
  el('toyPrev').onclick=()=>{index=(index+5)%6;show()};
  el('side').onclick=()=>{side=side==='w'?'b':'w';show()};
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]};
  canvas.onlostpointercapture=()=>{drag=null};
  canvas.onpointermove=e=>{
    if(!drag)return;
    yaw=drag[2]+(e.clientX-drag[0])*6/canvas.clientWidth;
    pitch=T.MathUtils.clamp(drag[3]+(e.clientY-drag[1])*3/canvas.clientWidth,-.52,1.3);
    request();
  };
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();yaw+=e.key==='ArrowRight'?.32:-.32;request();
  };
  el('angle').onclick=()=>{
    const high=view.board.classList.toggle('high');
    view.camera.position.set(0,high?24.7:19.68,high?14.1:20.5);
    view.camera.lookAt(0,.14,high?.19:.32);view.camera.updateMatrixWorld();
    el('angle').querySelector('span').textContent=high?'מבט מהצד':'מבט מלמעלה';
    view.resize();
  };
  document.querySelector('.views').hidden=false;
  return ()=>{document.querySelector('.views').hidden=true;if(dialog.open)dialog.close();renderer?.dispose()};
}
