const storageKey='shipguard.workspace.1'
let projects=[],saved=true
try{const list=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(list))projects=list}catch{saved=false}
function persist(){
 try{localStorage.setItem(storageKey,JSON.stringify(projects));saved=true}
 catch{saved=false;popup('Storage unavailable','<p>Changes are in this tab only. Export important reports before closing.</p>')}
}
function safe(s){return String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')}
function when(t){return new Date(t).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit'})}
function total(r,state){return r.items.filter(x=>x.state===state).length}
function chart(r){
 return '<div class=strip aria-hidden=true>'+r.items.map(x=>'<span class="'+(x.state==='Review'?'amber':x.state==='Observed'?'green':'gray')+'"></span>').join('')+'</div>'
}
function remember(domain,items,label){
 let p=projects.find(x=>x.domain===domain)||{domain,done:[],reports:[]}
 projects=[p,...projects.filter(x=>x!==p)]
 p.reports.unshift({items,label,time:Date.now()})
 p.reports=p.reports.slice(0,25);persist();return p
}
function dashboard(){
 const recent=projects.filter(p=>p.reports.length)
 const stats=[['Projects',projects.length],['Saved reports',projects.reduce((n,p)=>n+p.reports.length,0)],['Latest items to review',recent.reduce((n,p)=>n+total(p.reports[0],'Review'),0)]]
 main.innerHTML=`<section class="wrap page wide"><div class=row><div><small>Workspace</small><h2>Projects</h2></div><button class=primary onclick="addProject()">＋ Add project</button></div>
 <div class=metrics>${stats.map(([title,n])=>'<div><span>'+title+'</span><strong>'+n+'</strong></div>').join('')}</div>
 <p>${saved?'This browser stores up to 25 reports per project. Clearing site data removes this history.':'Storage unavailable. Changes are temporary.'}</p>
 ${projects.length?'<input id=find placeholder="Search by domain" aria-label="Search by domain"><section id=results></section>':'<div class="card empty"><span class=icon>'+icon(4,26)+'</span><h3>Start with your first website</h3><p>Add a domain to track launch tasks or run a homepage check to save your first report.</p><br><button class=outline onclick="go(0)">Open scanner →</button></div>'}</section>`
 if(!projects.length)return
 const list=()=>$('#results').innerHTML=projects.map((p,i)=>{
 if(!p.domain.includes($('#find').value.toLowerCase().trim()))return ''
 const r=p.reports[0]
 return `<button class="line" onclick="project(${i})"><span><b>${safe(p.domain)}</b><em>${r?when(r.time):'No scans yet'}</em></span><span>${r?total(r,'Review')+' to review'+chart(r):'Awaiting review'}</span><span>${p.done.length}/15 tasks<em>${p.reports.length} reports</em></span>→</button>`
 }).join('')||'<p>No matching projects.</p>'
 $('#find').oninput=list;list()
}
function addProject(){
 popup('Add project','<p>Enter your website domain to start tracking its launch checklist. Adding it makes no network request.</p><input placeholder="yourwebsite.com" aria-label="Project domain"><p class=warn></p><button class=primary>Save project</button>')
 const field=$('dialog input');field.focus()
 $('dialog .primary').onclick=()=>{
 let domain
 try{let v=field.value.trim(),url=new URL(v.includes('://')?v:'https://'+v);domain=url.hostname
 if(!/^https?:$/.test(url.protocol)||url.port||url.username||url.password||!/^([a-z0-9-]+\.)+[a-z]{2,63}$/.test(domain))throw Error()}
 catch{$('dialog .warn').textContent='Enter a website domain, such as myapp.com.';return}
 let i=projects.findIndex(x=>x.domain===domain)
 modal.close()
 if(i<0){projects.unshift({domain,done:[],reports:[]});persist();i=0}
 project(i)
 }
 field.onkeydown=e=>{if(e.key==='Enter')$('dialog .primary').click()}
}
function project(i){
 nav(3);const p=projects[i],r=p.reports[0]
 main.innerHTML=`<section class="wrap page"><button class=muted onclick="go(3)">← All projects</button>
 <div class=row><h2>${safe(p.domain)}</h2><button class=primary id=rescan>Scan website →</button></div>
 <button class="line task" id=tasks><span><b>Launch checklist</b><em>${p.done.length} of 15 completed</em></span><progress max=15 value=${p.done.length}></progress>→</button>
 <h3>Report history</h3><p>Newest first · Saved in this browser</p>
 ${p.reports.map((x,j)=>`<button class=line onclick="openReport(${i},${j})"><span>${when(x.time)}<em>${safe(x.label)}</em></span><span>${total(x,'Review')} to review${chart(x)}</span><span>${total(x,'Unknown')} unknown</span>→</button>`).join('')||'<p>Scan the homepage to create your first report.</p>'}
 <div class=row><button class=outline id=local>Save pasted headers</button><button class=muted id=forget>Remove project</button></div></section>`
 $('#rescan').onclick=()=>{go(0);$('form input').value=p.domain;$('form').requestSubmit()}
 $('#tasks').onclick=()=>{nav(2);checklist(p)}
 $('#local').onclick=()=>paste(p)
 $('#forget').onclick=()=>{if(confirm('Remove this project, its checklist and all its saved reports from this browser?')){projects.splice(i,1);persist();go(3)}}
}
function openReport(i,j=0){
 const p=projects[i],r=p.reports[j]
 report(p.domain,r.items,safe(r.label),p,j)
}
function compare(r,before){
 if(!before)return ''
 const changes=[]
 for(const x of r.items){
 const old=before.items.find(y=>y.title===x.title)
 if(old&&old.state!==x.state)changes.push(x.title+' · '+old.state+' → '+x.state)
 }
 return '<details open><summary><b>Compared with '+when(before.time)+'</b></summary><p>'+safe(changes.join('\n')||'No status changes on shared checks.').replaceAll('\n','<br>')+'</p></details>'
}
function reportTools(name,items,label,p,j){
 const r=p?p.reports[j]:{items,label,time:Date.now()}
 const previous=p?.reports.slice(j+1).find(x=>x.label.split(' · ')[0]===r.label.split(' · ')[0])
 const tools=document.createElement('div')
 tools.innerHTML=`<p>${when(r.time)} · ${p?(saved?'Saved in this browser':'Temporary report'):'Unsaved preview'}</p>
 <div class=row>${p?'<button class=outline id=return>← Project history</button>':''}<button class=outline id=export>Download report</button><button class=outline id=print>Print / PDF</button></div>
 ${chart(r)}${compare(r,previous)}`
 $('main h2').after(tools)
 if(p)$('#return').onclick=()=>project(projects.indexOf(p))
 $('#print').onclick=()=>window.print()
 $('#export').onclick=()=>{
 const lines=['ShipGuard | '+name,r.label,when(r.time),'One response only. No security certification.','',...items.flatMap(x=>[x.title+' — '+x.state,x.note,x.fix,'']),'CODE REVIEW · 30 TOPICS',...audits.map(([title,risk,p],i)=>(i+1)+'. '+title+'\n'+risk+'\n'+p+'\n')]
 const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}))
 const link=document.createElement('a');link.href=url;link.download='ShipGuard-'+name.replace(/[^a-z0-9.-]/ig,'-')+'-'+r.time+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
 }
}
