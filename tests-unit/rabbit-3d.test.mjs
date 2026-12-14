import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Vector3} from 'three';
import {rabbitModel} from '../src/rabbit-models.js';
test('all twelve sculpted rabbit pieces have finite volumetric geometry and fit a board square',()=>{
  for(const side of ['w','b'])for(const type of ['p','r','n','b','q','k']){
    const model=rabbitModel(side,type),bounds=new Box3().setFromObject(model),size=bounds.getSize(new Vector3());
    assert.ok(size.x>.4&&size.x<1);assert.ok(size.y>1.2&&size.y<1.8);assert.ok(size.z>.4&&size.z<1);
    model.traverse(mesh=>{if(!mesh.isMesh)return;assert.ok(mesh.geometry.attributes.position.count>30);for(const x of mesh.geometry.attributes.position.array)assert.ok(Number.isFinite(x));mesh.geometry.dispose();mesh.material.dispose()});
  }
});
