import {randomUUID} from 'node:crypto'
import {job} from './rules.js'
export async function register(api,db,auth){
  const jobs=db.collection('jobs')
  await jobs.createIndex({owner:1,date:-1})
  api.use('/jobs',auth)
  const key=req=>({_id:req.params.id,owner:req.user.id})
  api.get('/jobs',async(req,res)=>res.json(await jobs.find({owner:req.user.id}).sort({date:-1}).toArray()))
  api.post('/jobs',async(req,res)=>{
    const row={...job(req.body),owner:req.user.id,_id:randomUUID()}
    await jobs.insertOne(row)
    res.status(201).json(row)
  })
  api.put('/jobs/:id',async(req,res)=>{
    const row=await jobs.findOneAndUpdate(key(req),{$set:job(req.body)},{returnDocument:'after'})
    if(!row) return res.status(404).json({error:'Application missing'})
    res.json(row)
  })
  api.delete('/jobs/:id',async(req,res)=>{
    const result=await jobs.deleteOne(key(req))
    res.json({deleted:result.deletedCount})
  })
}
