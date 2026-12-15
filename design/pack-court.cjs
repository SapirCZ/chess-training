// Run from the repo root with the locked Playwright installation and cwebp 1.6.
// The drawings are final. Export the transparent sprite cells and read their
// outlines for the meshes. No PNG parser is required in the player.
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {PNG}=require('../node_modules/playwright-core/lib/utilsBundle.js');

const court='design/rabbit-court.png',horses='design/rabbit-knights.png';
const cells={
  wr:[court,110,2,226,352],wb:[court,784,4,274,348],
  wq:[court,1118,10,304,344],wk:[court,1480,0,296,352],wp:[court,1866,50,190,302],
  br:[court,110,362,228,356],bb:[court,784,364,276,350],
  bq:[court,1116,368,308,346],bk:[court,1478,356,298,358],bp:[court,1866,410,190,304],
  wn:[horses,176,24,652,812],bn:[horses,884,24,662,812]
};
const inputs=new Map(),profiles={};
const N=48;
for(const [id,[file,x,y,w,h]] of Object.entries(cells)){
  if(!inputs.has(file))inputs.set(file,PNG.sync.read(fs.readFileSync(file)));
  const src=inputs.get(file);
  if(x%2||y%2||x+w>src.width||y+h>src.height)throw Error('Invalid sprite window '+id);
  execFileSync('cwebp',['-quiet','-crop',x,y,w,h,'-q','94','-m','6',file,'-o','assets/court/'+id+'.webp']);
  // Clip-free cut lines, compactly encoded as pairs of start/end coordinates.
  const rows=[];
  for(let j=0;j<N;j++){
    let row='',inside=false;
    for(let i=0;i<=N;i++){
      const a=(y+Math.floor(h*(j+.5)/N))*src.width+x+Math.floor(w*(i+.5)/N);
      const solid=i<N&&src.data[a*4+3]>96;
      if(inside!==solid){row+=String.fromCharCode(i+65);inside=solid}
    }
    rows.push(row);
  }
  profiles[id]={aspect:+(w/h).toFixed(4),rows};
}
fs.writeFileSync('src/court-outlines.json',JSON.stringify(profiles,null,2)+'\n');
