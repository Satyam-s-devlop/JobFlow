export function check(ok,message){
  if(!ok) throw Object.assign(Error(message),{status:400,exposeMessage:message})
}
export function str(value,max){
  check(typeof value==='string' && value.trim() && value.trim().length<=max,'Required text missing or too long')
  return value.trim()
}
export const stages=['Applied','Screening','Interview','Offer','Rejected']
export function job({company,role,date,status,notes=''}){
  check(stages.includes(status),'Invalid stage')
  check(typeof date==='string' && /^\d{4}-\d\d-\d\d$/.test(date) && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10)===date,'Invalid date')
  check(typeof notes==='string' && notes.length<=2000,'Notes too long')
  return {company:str(company,100),role:str(role,120),date,status,notes:notes.trim()}
}
export function filter(rows,query,stage){
  return rows.filter(j=>(stage==='All'||stage===j.status) && (j.company+' '+j.role).toLowerCase().includes(query.trim().toLowerCase()))
}
