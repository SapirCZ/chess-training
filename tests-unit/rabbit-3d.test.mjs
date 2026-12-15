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
      assert.ok(size.x>.52&&size.z>.5&&size.y<1);
      assert.ok(type==='p'?size.y>.6&&size.y<.75:size.y>.8);
      outlines.add(size.toArray().map(n=>n.toFixed(2)).join('/'));
      model.traverse(mesh=>{
        if(!mesh.isMesh)return;
        const {color,position}=mesh.geometry.attributes;
        assert.equal(position.count,color.count);
        for(const v of position.array)assert.ok(Number.isFinite(v));
        mesh.geometry.dispose();mesh.material.dispose();
      });
    }
    assert.equal(outlines.size,6);
  }
});
