// Optional AI. Works with any service that offers the "chat completions" format.
// The page asks for abilities through window.claude.use(name), as it does when it runs inside Claude.
{
const get=()=>{try{return JSON.parse(localStorage.getItem('raulisil-ai'))}catch{return null}};
const fail=code=>Object.assign(new Error(code),{code});
async function sample(input,o={}){
 const c=get();if(!c)throw fail('not_granted');let r;
 try{r=await fetch(c.url.replace(/\/+$/,'')+'/chat/completions',{method:'POST',signal:o.signal,headers:{'content-type':'application/json',...(c.key?{authorization:'Bearer '+c.key}:{})},
  body:JSON.stringify({model:c.model,messages:typeof input==='string'?[{role:'user',content:input}]:input})})}
 catch(e){throw fail(o.signal?.aborted?'cancelled':'unreachable')}
 if(r.status===401||r.status===403)throw fail('not_granted');if(r.status===429)throw fail('rate_limited');if(!r.ok)throw fail('error');
 const text=(await r.json()).choices?.[0]?.message?.content||'';o.onText?.({text,delta:text});return{text}}
sample.json=async(input,o)=>{const {text}=await sample(input,o),a=text.search(/[[{]/),b=Math.max(text.lastIndexOf(']'),text.lastIndexOf('}'));try{return JSON.parse(text.slice(a,b+1))}catch{throw fail('invalid_json')}};
sample.limits=async()=>({});
if(!window.claude)window.claude={use:async name=>name==='sample'&&get()?sample:null};
const $=i=>document.getElementById(i),c=get(),msg=t=>$('aiMsg').textContent=t;
if(c){$('aiUrl').value=c.url;$('aiModel').value=c.model;$('aiKey').value=c.key;msg('Connected to '+c.model+'.')}
$('aiSave').onclick=async()=>{
 const v={url:$('aiUrl').value.trim(),model:$('aiModel').value.trim(),key:$('aiKey').value.trim()};
 if(!/^https:\/\//.test(v.url)&&!/^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(v.url))return msg('Use an address that starts with https, or one on this computer.');
 if(!v.model)return msg('Add the model name.');const old=localStorage.getItem('raulisil-ai');
 localStorage.setItem('raulisil-ai',JSON.stringify(v));msg('Checking…');
 try{await sample('Reply with the word yes.');location.reload()}
 catch(e){old?localStorage.setItem('raulisil-ai',old):localStorage.removeItem('raulisil-ai');msg(e.code==='not_granted'?'It refused the key.':e.code==='unreachable'?'Could not reach it. Check the address, and that it allows web pages to connect.':'It did not answer properly. Check the model name.')}};
$('aiOff').onclick=()=>{localStorage.removeItem('raulisil-ai');location.reload()};
}
