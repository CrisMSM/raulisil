// Optional AI. Works with any service that offers the "chat completions" format.
// The page asks for abilities through window.claude.use(name), as it does when it runs inside Claude.
{
const get=()=>{try{return JSON.parse(localStorage.getItem('raulisil-ai'))}catch{return null}};
const fail=code=>Object.assign(new Error(code),{code});
// Anthropic asks web pages to say that they are calling it from a browser.
const head=c=>({...(c.key?{authorization:'Bearer '+c.key}:{}),...(/^https:\/\/api\.anthropic\.com\//.test(c.url)?{'x-api-key':c.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}:{})});
const base=c=>c.url.replace(/\/+$/,'');
async function call(c,path,o={}){
 let r;try{r=await fetch(base(c)+path,{...o,headers:{...o.headers,...head(c)}})}catch(e){throw fail(o.signal?.aborted?'cancelled':'unreachable')}
 if(r.ok)return r.json();const why=await r.text().catch(()=>'');
 throw fail(r.status===401||r.status===403||r.status===400&&/api.?key/i.test(why)?'not_granted':r.status===402||/insufficient_quota|credit balance|billing/i.test(why)?'no_credit':r.status===429?'rate_limited':'error')}
async function sample(input,o={}){
 const c=o.with||get();if(!c)throw fail('not_granted');
 const d=await call(c,'/chat/completions',{method:'POST',signal:o.signal,headers:{'content-type':'application/json'},body:JSON.stringify({model:c.model,messages:typeof input==='string'?[{role:'user',content:input}]:input})});
 const text=d.choices?.[0]?.message?.content||'';o.onText?.({text,delta:text});return{text}}
sample.json=async(input,o)=>{const {text}=await sample(input,o),a=text.search(/[[{]/),b=Math.max(text.lastIndexOf(']'),text.lastIndexOf('}'));try{return JSON.parse(text.slice(a,b+1))}catch{throw fail('invalid_json')}};
sample.limits=async()=>({});
if(!window.claude)window.claude={own:true,use:async name=>name==='sample'&&get()?sample:null};
const $=i=>document.getElementById(i),msg=t=>$('aiMsg').textContent=t;
// "best" picks a quick, low cost model from the service's own list, newest first. People can change it.
const SKIP=/audio|realtime|search|image|tts|transcribe|embed|moderation|codex|vision|ocr|guard|whisper|live|preview|exp|instruct|dall|sora|veo|imagen|robotics|computer/i;
const WHO={
 openai:{name:'ChatGPT (OpenAI)',url:'https://api.openai.com/v1',keys:'https://platform.openai.com/api-keys',best:/^gpt-[\d.]+-mini$/},
 anthropic:{name:'Claude (Anthropic)',url:'https://api.anthropic.com/v1',keys:'https://platform.claude.com/settings/keys',best:/haiku/},
 google:{name:'Gemini (Google)',url:'https://generativelanguage.googleapis.com/v1beta/openai',keys:'https://aistudio.google.com/apikey',best:/gemini-[\d.]+-flash$/},
 mistral:{name:'Mistral',url:'https://api.mistral.ai/v1',keys:'https://console.mistral.ai/api-keys',best:/^mistral-small-latest$/},
 groq:{name:'Groq',url:'https://api.groq.com/openai/v1',keys:'https://console.groq.com/keys',best:/gpt-oss|llama/},
 openrouter:{name:'OpenRouter',url:'https://openrouter.ai/api/v1',keys:'https://openrouter.ai/settings/keys',best:/^openrouter\/auto$/},
 other:{name:'Another one, or on my own computer'}};
const who=()=>WHO[$('aiWho').value],now=()=>({url:who().url||$('aiUrl').value.trim(),key:$('aiKey').value.trim(),model:$('aiModel').value.trim()});
$('aiWho').replaceChildren(...Object.entries(WHO).map(([k,v])=>new Option(v.name,k)));
function draw(){const w=who();$('aiOther').hidden=!!w.url;$('aiPick').hidden=!!w.url&&!$('aiModel').value;
 $('aiGet').replaceChildren(...(w.url?['Get a key from ',Object.assign(document.createElement('a'),{href:w.keys,target:'_blank',rel:'noopener',textContent:w.name}),', then paste it here.']:['Any service that uses the common "chat completions" format works. Leave the key empty if it does not need one.']))}
const c=get();
if(c){$('aiWho').value=Object.keys(WHO).find(k=>WHO[k].url===c.url)||'other';$('aiUrl').value=c.url;$('aiModel').value=c.model;$('aiKey').value=c.key;msg('Connected to '+c.model+'.')}
draw();$('aiWho').onchange=()=>{$('aiModel').value=$('aiKey').value='';$('aiList').replaceChildren();msg('');draw()};
const WHY={not_granted:'It refused the key. Check that you copied all of it.',no_credit:'The key works, but the account has no credit. Add some with the AI company.',rate_limited:'The key works, but it is over its limit just now. Try again in a minute.',unreachable:'Could not reach it. Check the address and your internet, and that it allows web pages to connect.'};
$('aiSave').onclick=async()=>{
 const v=now(),b=$('aiSave');
 if(!/^https:\/\//.test(v.url)&&!/^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(v.url))return msg('Use an address that starts with https, or one on this computer.');
 if(who().url&&!v.key)return msg('Paste your key first.');
 b.disabled=true;msg('Checking…');
 try{
  let all=[];try{all=((await call(v,'/models')).data||[]).filter(m=>m?.id&&!SKIP.test(m.id)).sort((x,y)=>(y.created||Date.parse(y.created_at)||0)-(x.created||Date.parse(x.created_at)||0)).map(m=>m.id)}catch(e){if(e.code==='not_granted'||e.code==='unreachable'&&who().url)throw e}
  $('aiList').replaceChildren(...all.map(x=>new Option(x,x)));
  if(!v.model)v.model=all.filter(x=>who().best?.test(x)).sort((x,y)=>who().url&&/gemini|gpt/.test(x)?y.localeCompare(x,'en',{numeric:true}):0)[0]||'';
  if(!v.model){$('aiPick').hidden=false;$('aiModel').focus();return msg('Choose a model, then press Connect again.')}
  $('aiModel').value=v.model;$('aiPick').hidden=false;
  await sample('Reply with the word yes.',{with:v});
  localStorage.setItem('raulisil-ai',JSON.stringify(v));location.reload()}
 catch(e){msg(WHY[e.code]||'It did not answer properly. Choose another model and try again.');$('aiPick').hidden=false}
 finally{b.disabled=false}};
$('aiOff').onclick=()=>{localStorage.removeItem('raulisil-ai');location.reload()};
}
