import * as T from 'three';
import profiles from './court-outlines.json' with {type:'json'};

// Sculpt a rounded front and back from the silhouette of each illustrated toy.
// Each relief is a volume in board coordinates. The thin edges meet at the
// outline. The thickest parts are the head, torso, battlements or horse.
const proportions={
  // height, width, depth, centre of face measured from the feet
  p:[.696,.557,.415,.48], r:[.848,.68,.525,.63], n:[.875,.761,.533,.64],
  b:[.878,.712,.50,.41], q:[.891,.80,.53,.46], k:[.918,.775,.55,.43]
};
function roundedOutline(rows){
  const n=rows.length,stride=n+3,field=new Float32Array(stride*stride);
  for(let j=0;j<n;j++){
    const cuts=rows[j];
    for(let k=0;k<cuts.length;k+=2){
      const start=(j+1)*stride+1;
      field.fill(n,start+cuts.charCodeAt(k)-65,start+cuts.charCodeAt(k+1)-65);
    }
  }
  // Two chamfer sweeps approximate the distance to the nearest outside pixel.
  for(const step of [1,-1]){
    for(let y=1;y<=n;y++)for(let x=1;x<=n;x++){
      const p=step===1?y*stride+x:(n+1-y)*stride+(n+1-x);
      field[p]=Math.min(field[p],field[p-step]+1,field[p-step*stride]+1,
        field[p-step*(stride+1)]+Math.SQRT2,field[p-step*(stride-1)]+Math.SQRT2);
    }
  }
  const depth=(i,j)=>field[(j+1)*stride+i+1]||0;
  return (i,j)=>Math.min(depth(i,j),depth(i-1,j),depth(i,j-1),depth(i-1,j-1));
}

export function rabbitModel(side,type,texture=null){
  const code=side+type,{rows}=profiles[code],n=rows.length,span=n+1;
  const [height,width,thickness,face]=proportions[type];
  const radius=roundedOutline(rows),vertices=[],colors=[],uv=[],faces=[];
  const offset=span*span,cos=.474,sin=Math.sqrt(1-cos*cos);
  const ellipse=(x,y)=>Math.sqrt(Math.max(0,1-x*x-y*y));
  for(const front of [true,false]){
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=1-j/n,t=v*height,x=(u-.5)*width;
      const edge=Math.min(1,radius(i,j)/(n*.22));
      const dome=Math.sqrt(edge*(2-edge));
      const head=ellipse((u-(type==='n'?.67:.50))/.36,(v-face)/.27);
      const body=ellipse((u-.5)/.48,(v-.205)/.29);
      const horse=type==='n'?ellipse((u-.275)/.27,(v-.486)/.25):0;
      // Taper at the foot so a jumping piece stays on its own square at rest.
      const depth=Math.min(.13+t*1.52,thickness*(.67+.33*Math.max(head,body,horse)));
      const d=depth*(.63+(front?.37:-.63)*dome);
      vertices.push(x,t*cos+d*sin,.393-t*sin+d*cos);
      uv.push(u,v);
      const shade=front?.935+.065*dome:.60;
      colors.push(shade,shade,shade);
    }
  }
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=j*span+i,b=a+1,c=a+span,d=c+1;
    // Invisible gutters do not participate in ray picking.
    if(!radius(i,j)&&!radius(i+1,j)&&!radius(i,j+1)&&!radius(i+1,j+1))continue;
    faces.push(a,c,b,b,c,d,a+offset,b+offset,c+offset,b+offset,d+offset,c+offset);
  }
  const geometry=new T.BufferGeometry();
  for(const [name,values,size] of [['position',vertices,3],['color',colors,3],['uv',uv,2]]){
    geometry.setAttribute(name,new T.Float32BufferAttribute(values,size));
  }
  geometry.setIndex(faces);geometry.computeVertexNormals();
  geometry.computeBoundingBox();geometry.translate(0,-geometry.boundingBox.min.y,0);
  const material=new T.MeshBasicMaterial({map:texture,vertexColors:true,alphaTest:.45,alphaToCoverage:true});
  const model=new T.Group();model.name=code;model.userData.piece=code;
  model.add(new T.Mesh(geometry,material));return model;
}
