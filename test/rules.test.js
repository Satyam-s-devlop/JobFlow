import test from 'node:test'
import assert from 'node:assert/strict'
import {job,filter} from '../rules.js'
const row={company:'  ABC ',role:'Engineer',date:'2024-02-29',status:'Applied'}
test('trim and discard owner override',()=>assert.deepEqual(job({...row,owner:1}),{...row,company:'ABC',notes:''}))
test('reject invalid fields',()=>{
  for(const bad of [{date:'2025-02-29'},{status:'offered'},{role:' '},{company:{}},{notes:'x'.repeat(2001)}])
    assert.throws(()=>job({...row,...bad}))
})
test('combine stage with case-insensitive search',()=>{
  assert.equal(filter([row],'abc','Applied').length,1)
  assert.equal(filter([row],'Engineer','Offer').length,0)
})
