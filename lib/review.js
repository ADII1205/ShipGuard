import {homepage} from './transport.js'
import {inspect} from '../public/policy.js'
const response=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
export async function review(request, transport = homepage){
 const origin=new URL(request.url).origin
 if(request.method!=='POST'||request.headers.get('Origin')!==origin||request.headers.get('X-ShipGuard')!=='authorized')return response({error:'Please confirm permission in ShipGuard.'},403)
 let u
 try{
  const value=request.headers.get('X-Site')
  if(!value||value.length>260)throw Error()
  u=new URL(value)
  if(u.protocol!=='https:'||u.href!==u.origin+'/'||u.port||u.origin===origin||!/^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(u.hostname)||/\.(localhost|home|local|lan|internal|test|invalid|onion|arpa|corp|intranet|private|localdomain)$/.test(u.hostname))throw Error()
 }catch{return response({error:'Use a public website domain with standard HTTPS.'},400)}
 let r
 try{
  r=await transport(u.origin+'/',{method:'GET',headers:{Accept:'text/html'},redirect:'manual',credentials:'omit',signal:AbortSignal.timeout(8500)})
  r.body?.cancel().catch(()=>{})
  if(r.status>=300&&r.status<400){
   let next
   try{next=new URL(r.headers.get('location')||'/',u)}catch{}
   return response({error:'The homepage redirects. Use the final domain or paste the final page’s headers.',destination:next?.protocol==='https:'&&next.origin!==u.origin?next.origin:null},422)
  }
  if(!r.ok||!/^text\/html\b/i.test(r.headers.get('content-type')||''))return response({error:'The homepage returned HTTP '+r.status+' without an available HTML page. Use Paste headers for the page you want to check.'},422)
  return response({items:inspect(r.headers,true),status:r.status})
 }catch{return response({error:'ShipGuard could not reach the HTTPS homepage. Check the domain or paste the response headers below.'},502)}
}
