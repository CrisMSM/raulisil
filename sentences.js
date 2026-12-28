// Turns a few everyday English words into sentences with no AI. Shortened words such as "drnk cld pls" are written out first.
// It only knows the words listed here. Anything else is spoken as typed. Add words to the lists to teach it more.
{
const L=s=>s.trim().split(/\s+/);
const SOME=L('water tea coffee juice milk food bread soup fruit rice toast sugar ice medicine help music time money paper space quiet air'),
 ONE=L('drink snack sandwich blanket pillow phone tissue newspaper book coat towel charger wheelchair chair pen bag cup straw spoon biscuit apple banana jumper hat plaster break rest shower bath meal'),
 MINE=L('glasses shoes tablets keys slippers socks breakfast lunch dinner'),
 KIND=L('cold hot warm small big clean fresh new different soft quick'),
 FEEL=L('tired cold hot hungry thirsty happy sad sick dizzy scared worried bored lonely ready sore lost confused angry fine better worse uncomfortable'),
 BODY=L('head back arm leg stomach chest neck foot hand tooth throat knee shoulder ear eye tummy hip'),
 PLACE=L('toilet bathroom shop hospital garden park kitchen doctor bank chemist cafe library'),
 GO=L('home outside upstairs downstairs bed'),
 WHO=L('mum dad doctor nurse carer friend wife husband son daughter sister brother manager'),
 DO=L('call ring ask tell see visit find email text'),
 ACT={open:'open',close:'close',shut:'close',move:'move',fix:'fix',clean:'clean',bring:'bring',pass:'pass',get:'get',find:'find'},
 THING=L('window door curtains light lights tv television heating fan radio room table bed car bin'),
 WHEN=L('now today tonight tomorrow later soon morning afternoon monday tuesday wednesday thursday friday saturday sunday'),
 PLAIN=L('i you he she we they it me my your his her our the a an is are am was be been can could would should will do does did have has had want need like love know think go going come came back get got give take make made say said said put let look listen talk speak wait stop start again more less much many some any no not yes please thanks thank hello hi goodbye bye sorry ok maybe what where when who why how which that this here there with without and or but for from to of in on off up down out at by about after before because very too so really good bad nice right wrong left loud slow slower fast louder quieter please turn help pain hurt hurts ache late early work family people love day night week happy birthday name address bus train taxi ticket price reply cancel remind book meet meeting appointment'),
 SHORT={pls:'please',plz:'please',thx:'thanks',ty:'thank you',u:'you',r:'are',ur:'your',tmrw:'tomorrow',tmw:'tomorrow',tdy:'today',tnght:'tonight',dr:'doctor',gd:'good',mrng:'morning',cld:'cold',wc:'toilet',loo:'toilet',mom:'mum',tummy:'stomach'};
const ALL=[...new Set([...SOME,...ONE,...MINE,...KIND,...FEEL,...BODY,...PLACE,...GO,...WHO,...DO,...Object.keys(ACT),...THING,...WHEN,...PLAIN])],KNOWN=new Set(ALL);
const bones=w=>w[0]+w.slice(1).replace(/[aeiou]/g,''),tight=w=>bones(w).replace(/(.)\1+/g,'$1'),MAP={};
for(const w of ALL)for(const k of new Set([bones(w),tight(w)]))(MAP[k]??=[]).push(w);
const has=(a,x)=>a.includes(x),cap=s=>s?s[0].toUpperCase()+s.slice(1):s,end=(s,q)=>/[.!?]$/.test(s)?s:s+(q?'?':'.');
const names=s=>s.replace(/\bi\b/g,'I').replace(/\b(mum|dad|monday|tuesday|wednesday|thursday|friday|saturday|sunday|tv)\b/g,(m,x)=>x==='tv'?'TV':cap(x));
// Only words typed with no vowels are written out, because any vowel typed is deliberate.
function full(t){if(SHORT[t])return[SHORT[t]];if(KNOWN.has(t)||/[aeiou\d]/.test(t.slice(1))||/^[aeiou]$/.test(t)||!/^[a-z]{2,}$/.test(t))return[t];return MAP[t]?.slice(0,3)||[t]}
window.sentences=text=>{
 const raw=text.trim().split(/\s+/).filter(Boolean),clean=raw.map(t=>t.toLowerCase().replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,'')),opts=clean.map((t,i)=>t==='cld'&&has(['i','u','you','we'],clean[i+1])?['could']:full(t));
 const w=opts.map((o,i)=>o[0]===clean[i]?raw[i]:o[0]),lw=opts.map(o=>o[0]).join(' ').split(' ').filter(Boolean),out=[];
 const unclear=opts.map((o,i)=>o.length>1?{typed:raw[i],options:o}:null).filter(Boolean).slice(0,2);
 const say=(...s)=>out.push(...s.map(x=>cap(names(x))));
 const core=lw.filter(x=>!has(['please','thanks','a','an','the','some','to','my','me','i','want','need','is','of'],x)),when=core.filter(x=>has(WHEN,x)),rest=core.filter(x=>!has(WHEN,x));
 const at=when.length?' '+when.map(x=>x==='morning'||x==='afternoon'?(has(when,'tomorrow')||when.length>1?x:'this '+x):/day$/.test(x)&&x!=='today'?'on '+x:x).join(' '):'';
 const is=(...l)=>rest.length>0&&rest.every(x=>l.some(a=>has(a,x))),pick=a=>rest.find(x=>has(a,x));
 const not=pick(['no','not']),thing=pick([...SOME,...ONE,...MINE]),kinds=rest.filter(x=>has(KIND,x)&&x!==thing).join(' '),more=pick(['more','another']);
 const asks=has(lw,'please')||has(lw,'want')||has(lw,'need');
 if(lw.length>3&&/^(i|you|he|she|we|they|it|my|can|could|would|will|is|are|do|does|did|where|when|what|who|why|how|the|please)$/.test(lw[0])){const s=w.join(' ');say(end(s,/^(can|could|would|will|is|are|do|does|did|where|when|what|who|why|how)$/.test(lw[0])))}
 else if(is(['yes']))say('Yes, please.','Yes.','Yes, that is right.');
 else if(is(['no','not']))say(lw.includes('thanks')||lw.includes('thank')?'No, thank you.':'No.','No, thank you.','No, that is not right.');
 else if(is(['hello','hi']))say('Hello.','Hello, how are you?','Hello, it is good to see you.');
 else if(is(['goodbye','bye']))say('Goodbye.','Goodbye, see you soon.','Goodbye and thank you.');
 else if(is(['sorry']))say('I am sorry.','Sorry, can you say that again?','Sorry, I did not understand.');
 else if(is(['wait']))say('Please wait.','Please give me a moment.','I need more time.');
 else if(is(['stop']))say('Please stop.','Stop.','Can you stop that, please?');
 else if(is(['again','say']))say('Can you say that again, please?','Again, please.','I would like to do that again.');
 else if(is(['slow','slower','speak','talk']))say('Please speak more slowly.','Please slow down.','I need more time.');
 else if(is(['loud','too','quiet','here','very'])&&(has(rest,'loud')||has(rest,'quiet')))say(...(has(rest,'loud')?['It is too loud'+(has(rest,'here')?' here':'')+'.','Can we go somewhere quieter, please?','Please be quieter.']:['Please be quiet.','I need some quiet, please.','It is very quiet here.']));
 else if(is(['thank','you'])||!rest.length&&has(lw,'thanks'))say('Thank you.','Thank you very much.','Thank you for your help.');
 else if(is(['help','you','can'])&&has(rest,'help'))say('Can you help me'+at+', please?','I need help'+at+'.','Can I help you'+at+'?');
 else if(pick(['pain','hurt','hurts','ache','sore'])&&is(['pain','hurt','hurts','ache','sore','no','not','bad','very','more','less'],BODY)){const b=pick(BODY),x=pick(['no','not']);
  say(...(b?x?['I have no pain in my '+b+at+'.','My '+b+' does not hurt'+at+'.','Is there any pain in your '+b+'?']:['My '+b+' hurts'+at+'.','I have pain in my '+b+at+'.','Does your '+b+' hurt?']:x?['I am not in pain'+at+'.','I have no pain'+at+'.','Are you in pain?']:['I am in pain'+at+'.','Something hurts'+at+'.','Are you in pain?']))}
 else if(pick(['turn','on','off','put'])&&pick(THING)&&is(['turn','on','off','put'],THING)){const s=has(rest,'off')?'off':'on',t=pick(THING);say('Can you turn '+s+' the '+t+at+', please?','Please turn '+s+' the '+t+at+'.',(/s$/.test(t)?'Are':'Is')+' the '+t+' '+s+'?')}
 else if(pick(Object.keys(ACT))&&pick([...THING,...ONE,...SOME,...MINE])&&is(Object.keys(ACT),THING,ONE,SOME,MINE)){const a=ACT[pick(Object.keys(ACT))],t=pick([...THING,...ONE,...SOME,...MINE]),my=has(MINE,t)?'my ':has(THING,t)?'the ':has(SOME,t)?'some ':/^[aeiou]/.test(t)?'an ':'a ';
  say('Can you '+a+' '+my+t+at+', please?','Please '+a+' '+my+t+at+'.','I would like to '+a+' '+my+t+at+'.')}
 else if(pick(WHO)&&pick(DO)&&is(WHO,DO)){const p=pick(WHO),d=pick(DO),my=has(['mum','dad'],p)?'':p==='doctor'||p==='nurse'?'the ':'my ';
  say(...(d==='tell'||d==='ask'?['Can you '+d+' '+my+p+at+', please?','I want to '+d+' '+my+p+' something'+at+'.']:['Can you '+d+' '+my+p+at+', please?','I want to '+d+' '+my+p+at+'.','Please '+d+' '+my+p+at+'.']))}
 else if(thing&&is(SOME,ONE,MINE,KIND,['no','not','more','another','like','have','get'])&&rest.filter(x=>x===thing||has([...SOME,...ONE,...MINE],x)).length===1){
  const n=(kinds?kinds+' ':'')+thing,one=has(ONE,thing),my=has(MINE,thing),art=more?(one?'another ':'more '):my?'my ':one?(/^[aeiou]/.test(n)?'an ':'a '):'some ';
  say(...(not?['No '+(more?'more ':'')+n+', thank you.','I do not want '+(one?(/^[aeiou]/.test(n)?'an ':'a '):my?'my ':'any ')+n+'.','There is no '+n+'.']:['Could I have '+art+n+at+', please?','I would like '+art+n+at+', please.',my?'Where '+(/s$/.test(thing)&&!has(['breakfast'],thing)?'are':'is')+' my '+thing+'?':'Would you like '+(more?art:one?art:'some ')+n+at+'?']))}
 else if(pick(GO)&&is(GO,['go','going','not','no'])){const g=pick(GO),x=g==='bed'?'to bed':g;say(...(not?['I do not want to go '+x+at+'.','I am not going '+x+at+'.']:['I want to go '+x+at+', please.','Can you take me '+x+at+', please?','Are we going '+x+at+'?']))}
 else if(pick(PLACE)&&is(PLACE,['go','going','where','see'])){const p=pick(PLACE);say(...(has(rest,'where')?['Where is the '+p+'?','Can you show me the '+p+', please?']:p==='doctor'?['I need to see the doctor'+at+'.','Can you call the doctor'+at+', please?','I want to talk to the doctor'+at+'.']:['I need to go to the '+p+at+', please.','Can you take me to the '+p+at+', please?','Where is the '+p+'?']))}
 else if(pick(FEEL)&&is(FEEL,['very','too','not','no','really','feel','so'])){const f=rest.filter(x=>has(FEEL,x)).join(' and '),v=pick(['very','too','really','so']);say(...(not?['I am not '+f+at+'.','I do not feel '+f+at+'.']:['I am '+(v?v+' ':'')+f+at+'.','I feel '+(v?v+' ':'')+f+at+'.']),'Are you '+f+'?')}
 else if(is(WHO)&&rest.length===1){const p=rest[0],my=has(['mum','dad'],p)?'':p==='doctor'||p==='nurse'?'the ':'my ';say('I want to see '+my+p+at+', please.','Can you call '+my+p+at+', please?','Where is '+my+p+'?')}
 const typed=cap(names(w.join(' '))),same=x=>x.toLowerCase().replace(/[^\p{L}\d]/gu,'');
 if(!out.some(x=>same(x)===same(typed)))out.push(typed);
 return{picks:[...new Set(out)].slice(0,4),unclear}};
}
