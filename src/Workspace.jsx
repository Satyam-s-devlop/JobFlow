import React,{useState,useEffect,useRef} from 'react'
import {Brand,api} from './shared'
import {stages,filter} from '../rules'

export default function Workspace({user,logout}){
  const [rows,setRows]=useState([])
  const [q,search]=useState('')
  const [stage,select]=useState('All')
  const [error,fail]=useState('')
  const [edit,open]=useState(null)
  const [busy,wait]=useState(true)
  const ref=useRef()
  useEffect(()=>{api('jobs').then(setRows).catch(e=>fail(e.message)).finally(()=>wait(false))},[])
  useEffect(()=>{if(edit) ref.current.showModal()},[edit])
  const visible=filter(rows,q,stage)
  async function save(event,remove=false){
    event.preventDefault()
    if(remove&&!confirm('Delete this application?')) return
    wait(true)
    try{
      const id=edit._id
      const row=await api(id?'jobs/'+id:'jobs',remove?'DELETE':id?'PUT':'POST',
        remove?undefined:Object.fromEntries(new FormData(event.target)))
      const rest=rows.filter(j=>j._id!==id)
      setRows(remove?rest:[row,...rest].sort((a,b)=>b.date.localeCompare(a.date)))
      if(!remove){search('');select('All')}
      fail('');open(null)
    }catch(e){fail(e.message)}finally{wait(false)}
  }
  return <><header><Brand/><div className="actions">{user.name}<button className="light" onClick={logout}>Sign out</button></div></header>
  <main><div className="row"><h1>Applications</h1><button disabled={busy} onClick={()=>open({})}>＋ Add application</button></div>
  <div className="stats">{['All',...stages].map(s=><button key={s} aria-pressed={s===stage} onClick={()=>select(s)}>{s}<b>{filter(rows,'',s).length}</b></button>)}</div>
  <section className="panel"><div className="row"><h2>{stage==='All'?'All applications':stage}</h2>
  <input type="search" placeholder="Search company or role" aria-label="Search company or role" value={q} onChange={e=>search(e.target.value)}/></div>
  {!edit&&error&&<p role="alert">{error}</p>}
  {visible.map(j=><article key={j._id}><strong>{j.company}</strong><span>{j.role}</span><time>{j.date}</time><span className={'pill '+j.status}>{j.status}</span>
  <button className="quiet" onClick={()=>open(j)}>View / edit</button></article>)}
  {!visible.length&&<center>{busy?'Loading…':rows.length?'No matches. Try another stage or search.':'Add your first application to start tracking.'}</center>}</section>
  {edit&&<dialog ref={ref} onCancel={e=>{if(busy)e.preventDefault();else open(null)}}>
  <form onSubmit={save}><div className="row"><h2>{edit._id?'Edit application':'New application'}</h2><button disabled={busy} className="light" type="button" onClick={()=>open(null)}>Close</button></div>
  <label>Company<input required name="company" maxLength="100" defaultValue={edit.company}/></label>
  <label>Job role<input required name="role" maxLength="120" defaultValue={edit.role}/></label>
  <label>Application date<input type="date" name="date" required defaultValue={edit.date||new Date().toLocaleDateString('sv-SE')}/></label>
  <label>Stage<select name="status" defaultValue={edit.status}>{stages.map(s=><option key={s}>{s}</option>)}</select></label>
  <label>Notes<textarea name="notes" maxLength="2000" defaultValue={edit.notes}/></label>
  {error&&<p role="alert">{error}</p>}<button disabled={busy}>Save application</button>
  {edit._id&&<button type="button" disabled={busy} className="danger quiet" onClick={e=>save(e,true)}>Delete application</button>}
  </form></dialog>}</main></>
}
