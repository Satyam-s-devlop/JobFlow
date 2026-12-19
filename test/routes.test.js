import test from 'node:test'
import assert from 'node:assert/strict'
import {register} from '../routes.js'

// Small test double for the MongoDB operations used by these handlers.
function collection(){
  const rows=[]
  const match=q=>row=>Object.entries(q).every(([k,v])=>row[k]===v)
  return {
    createIndex(){},
    insertOne:r=>rows.push(r),
    findOne:q=>rows.find(match(q)),
    find(q){return {sort(){return this},toArray:()=>rows.filter(match(q))}},
    findOneAndUpdate(q,u){
      const row=this.findOne(q)
      return row&&Object.assign(row,u.$set)
    },
    updateOne(q,u){
      const row=this.findOne(q)
      if(row) Object.assign(row,u.$set)
      else rows.push({...q,...u.$setOnInsert,...u.$set})
    },
    deleteOne(q){
      const i=rows.findIndex(match(q))
      if(i>=0)rows.splice(i,1)
      return {deletedCount:Number(i>=0)}
    }
  }
}
async function setup(){
  const routes={},api={use(){}}
  for(const method of ['get','post','put','delete'])
    api[method]=(path,...handlers)=>routes[method+' '+path]=handlers
  await register(api,{collection},()=>{})
  return async (route,user,body,id)=>{
    const req={user,body,params:{id}}
    const res={code:200,status(n){this.code=n;return this},json(data){this.data=data}}
    const queue=[...routes[route]]
    const next=()=>queue.shift()(req,res,next)
    await next()
    return res
  }
}
const a={id:'a'},b={id:'b'}
test('CRUD, including ownership checks',async()=>{
  const call=await setup()
  const job={company:'X',role:'Developer',date:'2026-01-02',status:'Applied'}
  const id=(await call('post /jobs',a,job)).data._id
  assert.equal((await call('get /jobs',b)).data.length,0)
  assert.equal((await call('put /jobs/:id',b,job,id)).code,404)
  assert.equal((await call('delete /jobs/:id',b,null,id)).data.deleted,0)
  await call('put /jobs/:id',a,{...job,status:'Interview'},id)
  assert.equal((await call('get /jobs',a)).data[0].status,'Interview')
  assert.equal((await call('delete /jobs/:id',a,null,id)).data.deleted,1)
  assert.equal((await call('get /jobs',a)).data.length,0)
})
