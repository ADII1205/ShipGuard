const $=q=>document.querySelector(q),main=$('main'),modal=$('dialog')
const paths=['M2 9V4a2 2 0 012-2h5M15 2h5a2 2 0 012 2v5M22 15v5a2 2 0 01-2 2h-5M9 22H4a2 2 0 01-2-2v-5M3 12h18','M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16','M9 5H5v17h14V5h-4M9 3h6v4H9zM8 14l3 3 5-6','M4 12h16m-6-6 6 6-6 6','M21 12a9 9 0 11-18 0 9 9 0 0118 0M3 12h18M12 3q-8 9 0 18 8-9 0-18','M8 5l11 7-11 7z','M6 18L18 6H7m11 0v11','M12 10v7m0-11v1M22 12a10 10 0 11-20 0 10 10 0 0120 0']
function icon(n,w=18){return '<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[n]+'"/></svg>'}
const tabs=['Scanner','Audit prompts','Checklist','Projects']
$('nav').innerHTML=tabs.map((x,i)=>'<button onclick="go('+i+')">'+x+'</button>').join('')
function nav(n){document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('active',i===n));scrollTo(0,0)}
function go(n){nav(n);[home,library,checklist,dashboard][n]()}
function waves(){
const el=$('canvas');if(!el)return
const w=el.clientWidth,h=el.clientHeight,c=el.getContext('2d');el.width=w*2;el.height=h*2;c.scale(2,2)
for(let x=10;x<w;x+=27)for(let y=10;y<h;y+=27){c.fillStyle='#84cabc21';c.fillRect(x,y,1.2,1.2)}
for(let side=0;side<2;side++){
c.save();if(side){c.translate(w,0);c.scale(-1,1)}
let g=c.createLinearGradient(0,0,w*.48,0);g.addColorStop(0,'#42eec694');g.addColorStop(.48,'#26d6c34a');g.addColorStop(1,'#27cabb00')
c.strokeStyle=g;c.lineWidth=.8
for(let j=0;j<65;j++){c.beginPath()
for(let x=-2;x<w*.49;x+=3){let t=x/w,k=j/65,y=h*(.55+k*.41+.11*Math.sin(t*13-k*4+side*.7)-.25*Math.exp(-Math.pow((t-.07-k*.12)/.09,2))*(1-k)+t*.44)
c.lineTo(x,y)}c.stroke()}c.restore()}}
window.onresize=waves
function home(){main.innerHTML=`<section class=hero><canvas></canvas><span class=mono><span class=dot></span>Website security scanner</span><h1>Is your website <i>secure?</i></h1><p>Get recommended changes from 11 homepage checks and a guided review of 30 security topics.</p>
<form>${icon(4,22)}<input aria-label="Website URL" placeholder="https://yourwebsite.com" required maxlength=2000 autocomplete=off spellcheck=false><button class=primary>Scan website ${icon(3)}</button></form><div role=alert id=error></div>
<div class=actions><button onclick="demo()">${icon(5,16)}View sample report</button><button onclick="paste()">${icon(2,16)}Paste headers</button></div></section>
<section class=wrap><div class=row><h2>What you can check</h2><button class=muted onclick="go(3)">Projects →</button></div><div class=cards>${['Website headers','Code security','Launch readiness'].map((x,i)=>`<button class=card onclick="${i?'go('+i+')':'info()'}"><div class=row><span class=icon>${icon(i,22)}</span><span class=muted>${icon(6)}</span></div><h3>${x}</h3><p>${['Get 11 homepage checks and specific recommendations.','Use 30 AI prompts to review authentication, payments, API access and more.','Track 15 security checks before you put your app into production.'][i]}</p></button>`).join('')}</div></section>`
waves();$('form').onsubmit=e=>{e.preventDefault();let v=$('input').value.trim(),u
try{u=new URL(v.includes('://')?v:'https://'+v);if(!/^https?:$/.test(u.protocol)||u.username||u.password||!u.hostname.includes('.')||u.port||/^[\d.]+$/.test(u.hostname)||/\.(local|internal|localhost)$/.test(u.hostname))throw Error()}catch{$('#error').textContent='Enter a website domain without credentials or a custom port.';return}
popup('Confirm website','<p id=target style="overflow-wrap:anywhere"></p><p>ShipGuard will request the HTTPS homepage once, without your cookies, paths or query parameters. Redirects are not followed. The domain and report are saved in this browser.</p><label><input type=checkbox>I own this website or have permission to review it.</label><br><button class=primary disabled>Start check</button>');$('#target').textContent="https://"+u.hostname;let btn=$('dialog .primary');$('dialog input').onchange=e=>btn.disabled=!e.target.checked;btn.onclick=()=>{modal.close();scan(u)}}
}
function popup(title,body){modal.innerHTML='<div class=row><h2>'+title+'</h2><button class=outline onclick="modal.close()" aria-label=Close>×</button></div>'+body;modal.showModal()}
function info(){popup('How it works','<p>1. Enter your domain. Our server requests your HTTPS homepage and reviews 11 settings, including security headers and cookie attributes. It does not log in or test private routes.</p><p>2. If headers are hidden, open your own site in Chrome. In Developer Tools → Network, reload and select the page document. Copy its response headers into Paste headers. Omit cookies and secrets.</p><p>3. Use Audit prompts with your codebase and track your launch checks in this browser. Results are configuration clues, never a security certification.</p><button class=primary onclick="modal.close();demo()">See sample report</button>')}
$('#help').innerHTML=icon(7)+'How it works';$('#help').onclick=info
async function scan(u){
 const button=$('form button');button.disabled=true;button.textContent='Checking…';$('#error').textContent=''
 try{
 const r=await fetch('/api/review',{method:'POST',headers:{'X-ShipGuard':'authorized','X-Site':'https://'+u.hostname},signal:AbortSignal.timeout(15000)})
 const data=await r.json()
 if(!button.isConnected)return
 if(!r.ok||!data.items){
 $('#error').textContent=data.error||'Check unavailable. Try pasting response headers.'
 if(data.destination){$('form input').value=data.destination;$('#error').textContent+=' Confirm the new domain before retrying.'}
 return
 }
 if(u.protocol==='http:')data.items.unshift({topic:30,title:'Submitted link',state:'Review',note:'Your link uses HTTP. Only the HTTPS homepage was requested.',fix:'Update shared links to HTTPS and check your HTTP redirect settings.'})
 remember(u.hostname,data.items,'Homepage · HTTP '+data.status);openReport(0)
 }catch{if(button.isConnected)$('#error').textContent='The server did not return a report. Retry or choose Paste headers.'}
 finally{button.disabled=false;button.innerHTML='Scan website '+icon(3)}
}
async function demo(){const {inspect}=await import("./policy.js");report('studio.example',inspect(new Headers({'strict-transport-security':'max-age=31536000','x-content-type-options':'nosniff','referrer-policy':'unsafe-url','set-cookie':'sample=demo; Secure; SameSite=Lax'}),true),'Sample report · Fictional data')}
function paste(projectRef){
 popup('Paste response headers','<p>Copy the page response headers from Developer Tools → Network. Remove secrets and cookie values first. This review runs locally.</p><textarea rows=7 maxlength=50000 placeholder="Content-Security-Policy: …" aria-label="Response headers"></textarea><p class=warn></p><button class=primary>Review headers</button>')
 $('dialog .primary').onclick=async()=>{
 const {inspect}=await import('./policy.js'); const headers=new Headers()
 for(const line of $('textarea').value.split('\n')){
 const i=line.indexOf(':');if(i<1)continue
 const k=line.slice(0,i).trim().toLowerCase()
 if(!['content-security-policy','strict-transport-security','x-content-type-options','permissions-policy','referrer-policy','x-frame-options','access-control-allow-origin','set-cookie'].includes(k))continue
 try{headers.append(k,k==='set-cookie'?'redacted=x;'+line.slice(i+1).split(';').slice(1).join(';'):line.slice(i+1).trim())}catch{}
 }
 if(![...headers].length){$('dialog .warn').textContent='No supported headers found. Paste one header per line.';return}
 modal.close();modal.innerHTML='';if(projectRef){remember(projectRef.domain,inspect(headers,false),'Pasted headers');openReport(0)}else report('Pasted headers',inspect(headers,false),'Local review')
 }}
function report(name,items,label,projectRef,j=0){
 nav(0)
 const review=items.filter(x=>x.state==='Review'),observed=items.filter(x=>x.state==='Observed')
 const partial=new Set(items.filter(x=>x.state!=='Unknown').map(x=>x.topic))
 const summary=items.map(x=>x.title+' ['+x.state+'] '+x.note+(x.state==='Review'?' '+x.fix:'')).join('\n')
 const prompt='Review my own app. These are preliminary homepage observations only. Confirm each recommendation against the actual code and deployment before making changes. Preserve intended functionality and add regression tests.\n'+summary+'\n\n'+master
 const detail=x=>`<details ${x.state==='Review'?'open':''}><summary><b>${safe(x.title)}</b><span class="pill ${safe(x.state)}">${safe(x.state)}</span></summary><p>${safe(x.note)}</p>${safe(x.fix)}</details>`
 main.innerHTML=`<section class="wrap page"><small>${label}</small><h2 style="overflow-wrap:anywhere"></h2>
 <div class=row><button class=outline onclick="go(0)">← New scan</button><button class=outline onclick="paste()">Paste headers</button></div>
 <div class=card><h2>${review.length} to review · ${observed.length} observed · ${items.length-review.length-observed.length} unknown</h2>
 <p>These are configuration checks on one response. They provide partial evidence for ${partial.size} of 30 topics. No topic is fully verified.</p>
 <div class=row><button id=copy class=primary>Copy personalized audit prompt</button><button class=outline onclick="document.querySelector('#topics').scrollIntoView()">See all 30 topics ↓</button></div></div>
 <h3>Recommended changes</h3>${review.map(detail).join('')||'<p>No changes identified from the available settings. Check the unknown items below.</p>'}
 <h3>Other observations</h3>${items.filter(x=>x.state!=='Review').map(detail).join('')}
 <h3 id=topics>All 30 security topics</h3><p>Expand a topic for its risk, recommended change and code-review prompt. Code review requires access to the project and its settings.</p>
 ${audits.map(([title,risk,p],i)=>{
 const related=items.filter(x=>x.topic===i+1&&x.state!=='Unknown')
 return `<details><summary><small>${i+1}</small><b>${title}</b><span class="pill ${related.length?'':'Unknown'}">${related.length?'Partial':'Code review'}</span></summary><p>${risk}</p>${related.map(x=>'<p>'+safe(x.title)+' — '+safe(x.note)+'</p>').join('')}<strong>Recommended action</strong><p>${p}</p><button class=outline onclick="copy(audits[${i}][2])">Copy prompt</button></details>`}).join('')}</section>`
 $('h2').textContent=name;reportTools(name,items,label,projectRef,j);if(projectRef){const pasteButton=[...main.querySelectorAll('button')].find(b=>b.textContent==='Paste headers');if(pasteButton)pasteButton.onclick=()=>paste(projectRef)};$('#copy').onclick=()=>copy(prompt)
}
async function copy(t){try{await navigator.clipboard.writeText(t);$('#toast').textContent='Prompt copied';$('#toast').hidden=false;setTimeout(()=>$('#toast').hidden=true,2100)}catch{popup('Copy prompt','<textarea rows=10 readonly></textarea>');$('textarea').value=t;$('textarea').select()}}
function library(){main.innerHTML=`<section class="page wrap"><small>Code review</small><div class=row><h2>30 security audit prompts</h2><button class=primary onclick="copy(master)">Copy full audit prompt</button></div><p>Use these with your AI coding assistant in an authorized project. Review proposed changes before applying them.</p><input style="width:100%" placeholder="Search topics or risks" aria-label="Search topics"><div id=list></div></section>`
let filter=()=>$('#list').innerHTML=audits.map(([name,risk,p],i)=>[name,risk,p].join(' ').toLowerCase().includes($('input').value.toLowerCase())?`<details><summary><small>${String(i+1).padStart(2,'0')}</small><b>${name}</b></summary><p>${risk}</p>${p}<p><button class=outline onclick="copy(audits[${i}][2])">Copy prompt</button></p></details>`:'').join('')||'<p>No matching topics.</p>';$('input').oninput=filter;filter()}
let defaultDone=new Set;try{defaultDone=new Set(JSON.parse(localStorage.shipguard||'[]'))}catch{}
function checklist(p){let done=p?new Set(p.done):defaultDone;main.innerHTML=`<section class="wrap page"><small>Pre-deployment</small><h2>Launch checklist</h2><p>Choose a project to track its launch tasks. Check each item after verifying it yourself.</p><select aria-label="Checklist project"><option value="-1">Personal checklist</option>${projects.map((v,i)=>`<option value=${i} ${v===p?'selected':''}>${safe(v.domain)}</option>`).join('')}</select><div class=row><b id=count></b><button class=outline id=reset>Reset list</button></div><progress max=15></progress>${tasks.map((t,i)=>`<label><input type=checkbox ${done.has(i)?'checked':''}>${t}</label>`).join('')}</section>`
$('select').onchange=e=>checklist(projects[e.target.value]);function update(){ $('#count').textContent=done.size+' of 15 completed';$('progress').value=done.size;if(p){p.done=[...done];persist();return}try{localStorage.shipguard=JSON.stringify([...done])}catch{$('#count').textContent+=' · Session only'}}
document.querySelectorAll('label input').forEach((el,i)=>el.onchange=()=>{done.has(i)?done.delete(i):done.add(i);update()});$('#reset').onclick=()=>{if(confirm('Clear all checklist progress?')){done.clear();update();checklist(p)}};update()}
go(0)
