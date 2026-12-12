export function inspect(h,live){
 const out=[]
 function add(topic,title,state,note,fix){out.push({topic,title,state,note,fix})}
 const get=k=>h.get(k)?.trim()||''
 function check(n,title,k,test,fix){
  const val=get(k)
  let note=val?test(val):live?'Not present on this response.':'Not supplied in the pasted headers.'
  add(n,title,!val&&!live?'Unknown':note?'Review':'Observed',note||'Expected setting observed.',fix)
 }
 if(live)add(30,'HTTPS connection','Observed','The HTTPS homepage returned a successful response.','Keep HTTPS enabled. This does not check HTTP redirects or certificate expiry.')
 check(30,'Strict-Transport-Security','strict-transport-security',v=>{
 const age=v.match(/(?:^|;)\s*max-age\s*=\s*(\d+)\s*(?:;|$)/i)
 return !age||Number(age[1])===0?'HSTS is disabled or missing a valid max-age.':Number(age[1])<15552000?'HSTS is set for less than 180 days.':''},'After checking HTTPS coverage, increase max-age gradually toward 31536000. Include subdomains only when ready.')
 const directives=new Map()
 for(const part of get('content-security-policy').split(';')){
  const [key,...tokens]=part.trim().toLowerCase().split(/\s+/)
  if(!directives.has(key))directives.set(key,tokens)
 }
 check(11,'Content-Security-Policy','content-security-policy',()=>{
 let list=directives.get('script-src')||directives.get('default-src')
 if(!list?.length)return 'No script-src or default-src list was recognized.'
 if(list.some(x=>["'unsafe-inline'","'unsafe-eval'",'*','data:','https:','http:'].includes(x)))return 'The script policy includes broad sources or unsafe keywords. Check nonce and hash exceptions.'
 return ''},'Start with Content-Security-Policy-Report-Only, restrict script-src to required sources and nonces, then enforce the tested policy. Also review how the app renders user content.')
 check(11,'X-Content-Type-Options','x-content-type-options',v=>v.toLowerCase()!=='nosniff'?'Expected nosniff.':'','Set X-Content-Type-Options to nosniff and send correct MIME types.')
 const frames=directives.get('frame-ancestors'),xfo=get('x-frame-options')
 const protectedFrame=frames?frames.length&&!frames.some(x=>['*','https:','http:'].includes(x)):/^(deny|sameorigin)$/i.test(xfo)
 add(30,'Embedding policy',protectedFrame?'Observed':live||frames||xfo?'Review':'Unknown',protectedFrame?'A framing restriction is present.':'No clear framing restriction was observed.',"If embedding is unnecessary, add frame-ancestors 'none' to the CSP. Otherwise list allowed parent origins.")
 check(30,'Referrer-Policy','referrer-policy',v=>/^(strict-origin-when-cross-origin|strict-origin|no-referrer|same-origin)$/i.test(v.split(',').pop().trim())?'':'Review the final referrer directive.','Set Referrer-Policy to strict-origin-when-cross-origin or a stricter value. A missing explicit policy may still use browser defaults.')
 check(30,'Permissions-Policy','permissions-policy',v=>['camera','microphone','geolocation'].every(k=>v.toLowerCase().replaceAll(' ','').includes(k+'=()'))?'':'Some device permissions are not explicitly disabled.','Disable unused features with Permissions-Policy, for example camera=(), microphone=(), geolocation=(). Preserve features your site uses.')
 const cors=get('access-control-allow-origin')
 add(20,'Cross-origin sharing',!cors?'Unknown':cors==='*'?'Review':'Observed',!cors?'No cross-origin permission seen for this request. API behavior remains unknown.':cors==='*'?'Wildcard sharing is configured. This can be appropriate for public content.':'A specific origin setting was returned.','For private data use a trusted origin allowlist and review each API separately. A homepage cannot establish API access rules.')
 let cookies=h.getSetCookie?.()||[]
 if(!cookies.length&&get('set-cookie'))cookies=[get('set-cookie')]
 for(const key of ['Secure','HttpOnly','SameSite']){
 let missing=cookies.some(v=>!v.split(';').slice(1).some(part=>key==='SameSite'?/^samesite=(strict|lax|none)$/i.test(part.trim()):part.trim().toLowerCase()===key.toLowerCase()))
 add(key==='SameSite'?19:22,'Cookie '+key,!cookies.length?'Unknown':missing?'Review':'Observed',!cookies.length?'No cookie available for this check.':missing?'At least one cookie lacks the expected attribute. Confirm whether it is a session cookie.':'Attribute observed on supplied cookies.',key==='SameSite'?'Use Lax or Strict when compatible. None requires Secure. Verify CSRF tokens separately.':key==='Secure'?'Set Secure on session cookies so they travel only over HTTPS.':'Use HttpOnly for session cookies. Keep intentionally script-readable preferences separate.')
 }
 return out
}
