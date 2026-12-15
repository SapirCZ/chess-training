import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {rabbitModel} from '../src/rabbit-models.js';

test('both teams have six distinct, grounded shapes with a smaller pawn and compact silhouettes',()=>{
  for(const side of ['w','b']){
    const outlines=new Set();
    for(const type of ['p','r','n','b','q','k']){
      const model=rabbitModel(side,type),bounds=new Box3().setFromObject(model);
      const size=bounds.getSize(new Vector3());
      assert.ok(Math.abs(bounds.min.y)<.01,'feet touch the board');
      assert.ok(bounds.min.x>-.5&&bounds.max.x<.5&&bounds.min.z>-.5&&bounds.max.z<.5);
      assert.ok(size.x>.45&&size.z>.45&&size.y<1.2);
      assert.ok(type==='p'?size.y>.66&&size.y<.78:size.y>.90&&size.y<1.18);
      outlines.add(size.toArray().map(n=>n.toFixed(2)).join('/'));
      model.traverse(mesh=>{
        if(!mesh.isMesh)return;
        const {color,position,normal}=mesh.geometry.attributes;
        assert.equal(position.count,color.count);
        assert.equal(position.count,normal.count);
        assert.equal(mesh.material.map,null,'the sculpture is independent of image textures');
        assert.ok(mesh.geometry.index.count>6000);
        const n=new Vector3(),directions=new Set();
        for(let i=0;i<normal.count;i++){
          n.fromBufferAttribute(normal,i);
          for(const axis of ['x','y','z'])if(Math.abs(n[axis])>.96)directions.add(axis+Math.sign(n[axis]));
        }
        assert.equal(directions.size,6,'surfaces face all six directions');
        const closeup=rabbitModel(side,type,true).children[0];
        assert.ok(closeup.geometry.attributes.position.count>position.count);
        assert.ok(closeup.geometry.boundingBox.max.distanceTo(bounds.max)<.02);
        closeup.geometry.dispose();closeup.material.dispose();
        for(const v of position.array)assert.ok(Number.isFinite(v));
        mesh.geometry.dispose();mesh.material.dispose();
      });
    }
    assert.equal(outlines.size,6);
  }
});
