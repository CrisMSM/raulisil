// Turns a few everyday English words into sentences with no AI. Shortened or slightly misspelt words are written out first,
// such as "drnk cld pls" or "cn i hve wtr".
// It makes sentences from the lists here and reads the few thousand common words in words.js. Anything else is spoken as typed.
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
 PLAIN=L('i you he she we they it me my your his her our the a an is are am was be been can could would should will do does did have has had want need like love know think go going come came back get got give take make made say said said put let look listen talk speak wait stop start again more less much many some any no not yes please thanks thank hello hi goodbye bye sorry ok maybe what where when who why how which that this here there with without and or but for from to of in on off up down out at by about after before because very too so really good bad nice right wrong left loud slow slower fast louder quieter please turn help pain hurt hurts ache late early work family people love day night week happy birthday name address bus train taxi ticket price reply cancel remind book meet meeting appointment send bring leave live try use watch read write play eat sleep sit stand lie walk wash dress remember forget understand show hold keep finish old long short next last first same other every thing something nothing someone child children baby dog cat money card letter question answer problem idea news game film song school office road car hair face nose mouth skin cream dark bright heavy hard easy busy early mind matter care sure really maybe already still yet once twice hour minute week month year breathe breathing feel feeling cannot could'),
 SHORT={dtr:'daughter',dghtr:'daughter',pls:'please',plz:'please',thx:'thanks',ty:'thank you',u:'you',r:'are',ur:'your',tmrw:'tomorrow',tmw:'tomorrow',tdy:'today',tnght:'tonight',tngt:'tonight',dr:'doctor',gd:'good',mrng:'morning',cld:'cold',wc:'toilet',loo:'toilet',mom:'mum',tummy:'stomach',im:'i am',ive:'i have',id:'i would',dont:"don't",cant:"can't",wont:"won't",didnt:"didn't",doesnt:"doesn't",isnt:"isn't",whats:'what is',wheres:'where is',thats:'that is',t:'to',n:'and',w:'with',mm:'mum',nd:'need',hw:'how',wy:'why',tv:'tv',th:'the',ws:'was',dnt:"don't",cnt:"can't",ddnt:"didn't",ht:'hot',ms:'miss',lv:'love',wht:'what',thr:'there',hr:'her',hs:'his',te:'tea',bk:'book',hd:'head',trn:'turn',g:'go',b:'be',c:'see',y:'why',frm:'from',wll:'will',wld:'would',shld:'should',fr:'for',gt:'get',nw:'now',nt:'not',st:'sit',bd:'bed',ft:'foot',bg:'bag',wk:'week',kds:'kids',ppl:'people'};
// Words people need for care and daily living, many of them missing from general word lists or spelt the British way.
const CARE=L('porridge yoghurt squash lemonade cream medication painkiller inhaler orange duvet flannel remote pyjamas dentures drops commode catheter physio nurse ambulance appointment prescription hoist walker stick volume channel subtitles hearing aid nappy ointment dizzy nauseous waiting hour helping colour favourite neighbour');
SOME.push(...L('porridge yoghurt squash lemonade cream medication'));ONE.push(...L('orange inhaler duvet flannel remote painkiller'));MINE.push(...L('pyjamas dentures drops'));
const ALL=[...new Set([...CARE,...SOME,...ONE,...MINE,...KIND,...FEEL,...BODY,...PLACE,...GO,...WHO,...DO,...Object.keys(ACT),...THING,...WHEN,...PLAIN])],KNOWN=new Set(ALL);
const bones=w=>w[0]+w.slice(1).replace(/[aeiou]/g,''),tight=w=>bones(w).replace(/(.)\1+/g,'$1'),MAP={};
for(const w of ALL)for(const k of new Set([bones(w),tight(w)]))(MAP[k]??=[]).push(w);
const COMMON=L(window.commonWords||'a'),MORE={};for(const w of COMMON)for(const k of new Set([bones(w),tight(w)]))(MORE[k]??=[]).push(w);
// Words whose first letter is a vowel are often typed without it too ("ppl", "nly"), and less common words come last.
const BARE={},RARE={};for(const w of [...ALL,...COMMON])if(/^[aeiou]/.test(w)&&w.length>2){const k=w.replace(/[aeiou]/g,'');if(k.length>1)(BARE[k]??=[]).includes(w)||BARE[k].push(w)}
for(const w of L(window.rareWords||'a'))for(const k of new Set([bones(w),tight(w)]))(RARE[k]??=[]).push(w);
// Real words that look like a shortened or misspelt one, so they are left alone.
const SHORTS=new Set(Object.values(SHORT));
const REAL=new Set(L('cot bet bat hut net set sat seat tip top tap map mat wet win won gun sun fun run ran rang lit lot let lead led lid load nod feed fed fit fat fast feet pet pat pot pan pin ten tin tan ton tea toe tie hope hop hip hit hide hid dad did dead deed died done den din dine line lane lone loan lean lamb limb lime lame lake lack lock lick luck look like leak bike bake beak back bank bean been bone bin ban bun burn born barn hate heat hoot ice eye pie pay pea bee see sea saw say so sew six sick suck sock soak seek sake shoe shy she show sat site side sad said sod wine wing wind wild wide wade ward word worm warm hall hell hill hole hail heal shell shall small smell smile stale stole stool steal still steel meal mail mile mole mall mill meat mate mute moat boat boot beat bite bit rot rat rate ride rode road read red rid rod paid pad pod food feud fade foal fool fill fell fall fail feel file fuel tall tell till toll tool tail tale deal dial doll dull love leave lave move wave weave dive dove give gave cave cove coat cut cute kite kit quit quite')),
 near=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);return x.slice(1)===y.slice(1)||x===y.slice(1)||x.slice(1)===y||x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2)},
 inside=(a,b)=>{let i=0;for(const c of b)if(c===a[i])i++;return i===a.length};
for(const w of COMMON)REAL.add(w);
// A word nobody could mean as it stands, like "hve" or "watr", is replaced. A possible word, like "tird", is only offered.
const ODD=/^(?!(bl|br|ch|cl|cr|dr|fl|fr|gl|gn|gr|kn|ph|pl|pr|ps|qu|rh|sc|sh|sk|sl|sm|sn|sp|sq|st|sw|th|tr|tw|wh|wr))[^aeiouy]{2}|^phn|^wh[^aeiouy]|[^aeiouy]{4}|[^aeiouylrw]r$|[^aeiouylrsz]l$|v$/;
const has=(a,x)=>a.includes(x),cap=s=>s?s[0].toUpperCase()+s.slice(1):s,end=(s,q)=>/[.!?]$/.test(s)?s:s+(q?'?':'.');
const names=s=>s.replace(/\bi\b/g,'I').replace(/\b(mum|dad|monday|tuesday|wednesday|thursday|friday|saturday|sunday|tv)\b/g,(m,x)=>x==='tv'?'TV':cap(x));
// Only words typed with no vowels are written out, because any vowel typed is deliberate.
function full(t){if(t==='trid'||t==='tierd')return['tired'];if(SHORT[t])return[SHORT[t]];if(KNOWN.has(t)||REAL.has(t)||!/^[a-z]{2,}$/.test(t))return[t];
 if(!/[aeiou]/.test(t.slice(1))){const k=MAP[t]||MORE[t]||[],a=[...new Set([...k,...(k.length&&t.length<3?[]:BARE[t]||[])])];if(a.length)return a.slice(0,3);
  const one=t.slice(0,-1),b=t.length>2&&t.endsWith('s')&&(MAP[one]||MORE[one]||BARE[one]);if(b)return b.slice(0,2).map(x=>x+'s');if(RARE[t])return RARE[t].slice(0,3);
  // One consonant slipped as well, such as "hgry" for hungry. Care words first, and the words as typed are always offered too.
  if(t.length>2){const g=[...new Set([ALL,COMMON].map(l=>l.filter(w=>w[0]===t[0]&&w.length>3&&bones(w).length<=t.length+1&&bones(w).length>=t.length&&(near(t,bones(w))||near(t,tight(w))))).find(l=>l.length)||[])];if(g.length)return[...g.slice(0,2),t]}
  return[t]}
 if(t.length<3)return[t];
 const a=[...(MAP[bones(t)]||[]),...(MAP[tight(t)]||[])].filter(x=>inside(t,x)),m=(MORE[bones(t)]||[]).filter(x=>inside(t,x)),b=t.length>3?[...ALL,...COMMON].filter(x=>x.length>3&&x[0]===t[0]&&near(t,x)):[];
 const c=[...new Set([...a,...(a.length?[]:m),...b])].slice(0,3);if(c.length)return ODD.test(t)?c:[c[0],t];
 // Two slips in one word: the first letters swapped ("ahve"), or a vowel left out and two letters swapped ("thrsity"). The word as typed is offered too.
 const first=t[1]+t[0]+t.slice(2);if(t.length>3&&KNOWN.has(first))return[first,t];
 const z=bones(t),slip=(x,y)=>x.length===y.length&&x!==y&&[...x].some((_,i)=>x.slice(0,i)+(x[i+1]??'')+x[i]+x.slice(i+2)===y),g=z.length>2&&t.length>4?[...ALL,...COMMON].filter(w=>w.length>4&&w[0]===t[0]&&w.at(-1)===t.at(-1)&&(slip(z,bones(w))||z===bones(w)&&ODD.test(t))):[];
 return g.length?[g[0],t]:[t]}
// Single letters and short forms that mean different things depending on the words around them. p is the word before, n the word after.
const AROUND={s:()=>'is',m:p=>p==='i'?'am':'me',f:(p,n,i)=>i?'of':'if',p:()=>'up',v:()=>'very',y:p=>/^(cn|can|cld|could|wll|will|r|are|d|do)$/.test(p)?'you':'why',d:(p,n)=>/^(u|you)$/.test(n)?'do':'d',
 t:(p,n)=>!n&&/^(s|is)$/.test(p)?'it':'to',n:(p,n)=>/^(hr|hour|rng|orange|ambulance)$/.test(n)?'an':'and',hm:p=>/^(m|im|am|g|go|gng|going|at|b|be|cm|come|me|gt|get|tk|take)$/.test(p)?'home':'him',
 hr:p=>/^(n|an)$/.test(p)?'hour':/^(r|are|is|s|m|am|cm|come|b|be|ovr|over)$/.test(p)?'here':'her',nd:(p,n,i)=>!i||/^(i|u|you|we|they)$/.test(p)?'need':'and',pn:p=>/^(u|you)$/.test(p)?'open':'pen',rng:p=>/^(a|an|n)$/.test(p)?'orange':'ring',
 thnk:(p,n)=>/^(u|you)$/.test(n)?'thank':'think',thnks:()=>'thanks',sr:()=>'sore',sck:()=>'sick',bn:()=>'been',tm:()=>'time',whts:()=>'what is',whrs:()=>'where is',whns:()=>'when is',hws:()=>'how is'};
window.sentences=text=>{
 const raw=text.trim().split(/\s+/).filter(Boolean),clean=raw.map(t=>t.toLowerCase().replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,'')),opts=clean.map((t,i)=>t==='by'&&/^(to|t)$/.test(clean[i-1])?['buy']:t==='w'&&(!i||/^(cn|can|r|are|wll|will|nd|need|hv|have|g|go)$/.test(clean[i+1]||''))?['we']:t==='c'&&!i?[t]:t==='cld'&&has(['i','u','you','we'],clean[i+1])?['could']:Object.hasOwn(AROUND,t)?[AROUND[t](clean[i-1]||'',clean[i+1]||'',i)]:full(t));
 // The words around it often decide: "i m brd" is bored, not bread, and "my bk hrts" is my back.
 const fits=(list,t)=>list.filter(x=>x[0]===t[0]&&(bones(x)===t||tight(x)===t)).concat(t.length===2&&list===BODY?list.filter(x=>x[0]===t[0]&&x.at(-1)===t[1]&&x.length<5):[]).concat(t.length>3?list.filter(x=>x[0]===t[0]&&bones(x).length===t.length+1&&(near(t,bones(x))||near(t,tight(x)))):[]);
 opts.forEach((o,i)=>{const t=clean[i];if(/[aeiou]/.test(t.slice(1))||t.length<2)return;
  const before=opts.slice(Math.max(0,i-2),i).map(x=>x[0]).join(' '),after=opts[i+1]?.[0]||'';
  if(/ (name|called) (is )?$/.test(' '+before+' ')||/ called $/.test(' '+before+' ')){opts[i]=[t];return}
  const list=/(^| )(am|feel|im|i'm|so|very|too|not)$/.test(before)?FEEL:/^(hurt|hurts|ache|aches|sore)$/.test(after)?BODY:/(^| )in$/.test(before)?['pain']:/^(call|ring|see|ask|tell)( my)?$/.test(before.split(' ').slice(-2).join(' '))||/^(call|ring|see|ask|tell)$/.test(before.split(' ').at(-1))?WHO:null;
  if(!list||list.includes(o[0]))return;const f=[...new Set(fits(list,t))];if(f.length)opts[i]=[f[0],...o.filter(x=>x!==f[0]&&x!==t)].slice(0,2).concat(o.includes(t)?[t]:[])});
 const w=opts.map((o,i)=>o[0]===clean[i]?raw[i]:o[0]),all=opts.map(o=>o[0]).join(' ').split(' ').filter(Boolean),out=[];
 // "Can I have water" is a request for water
 const rq=/^((can|could|may) (i )?(please )?(have|get)|give me|get me|bring me|i would like|i want|i need) /.exec(all.join(' ')+' '),cut=rq?all.join(' ').slice(rq[0].length).split(' ').filter(x=>x&&!has(['a','an','the','some','to'],x)):[];
 const lw=cut.length&&cut.every(x=>has([...SOME,...ONE,...MINE,...KIND,...WHEN,'more','another','please'],x))?[...cut,'please']:all;
 const unclear=opts.map((o,i)=>o.length>1?{typed:raw[i],options:o}:null).filter(Boolean).slice(0,2);
 const say=(...s)=>out.push(...s.map(x=>cap(names(x))));
 const core=lw.filter(x=>!has(['please','thanks','a','an','the','some','to','my','me','i','want','need','is','of'],x)),when=core.filter(x=>has(WHEN,x)),rest=core.filter(x=>!has(WHEN,x));
 const at=when.length?' '+when.map(x=>x==='morning'||x==='afternoon'?(has(when,'tomorrow')||when.length>1?x:'this '+x):/day$/.test(x)&&x!=='today'?'on '+x:x).join(' '):'';
 const is=(...l)=>rest.length>0&&rest.every(x=>l.some(a=>has(a,x))),pick=a=>rest.find(x=>has(a,x));
 const not=pick(['no','not']),thing=pick([...SOME,...ONE,...MINE]),kinds=rest.filter(x=>has(KIND,x)&&x!==thing).join(' '),more=pick(['more','another']);
 const asks=has(lw,'please')||has(lw,'want')||has(lw,'need');
 const START=/^(i|you|he|she|we|they|it|my|can|could|would|will|is|are|do|does|did|where|when|what|who|why|how|the|please)$/,ASKS=/^(can|could|would|will|is|are|do|does|did|where|when|what|who|why|how)$/;
 if(lw.length>3&&START.test(lw[0])){const s=w.join(' ');say(end(s,ASKS.test(lw[0])))}
 else if(pick(['sleep'])&&/\b(cannot|can't|cant|can not|couldn't|not|no)\b/.test(all.join(' '))&&is(['sleep','can','cannot',"can't",'cant','not','no']))say('I cannot sleep'+at+'.','I am not sleepy yet.','Can you help me sleep, please?');
 else if(pick(['pain','pains'])&&is(['pain','pains','do','you','have','any','are','in','am'])&&/\b(you|have)\b/.test(all.join(' ')))say(...(has(all,'you')?['Do you have pain'+at+'?','Where does it hurt?','I have pain'+at+'.']:['I have pain'+at+'.','I am in pain'+at+'.','Do you have pain?']));
 else if(is(['sleep','sleepy','go','now','rest'])&&pick(['sleep','sleepy']))say('I want to sleep'+at+', please.','I need to rest'+at+'.','Please let me sleep.');
 else if(pick(['talk','speak','communicate','company'])&&(pick(['not','no'])||/\b(don't|dont|do not)\b/.test(all.join(' ')))&&is(['talk','speak','communicate','company','not','no',"don't",'dont','do','right','you','anyone']))say('I do not want to talk'+(at||' right now')+'.','Please come back later.','I would like some quiet time, please.');
 else if(is(['not','no','now'])&&has(lw,'now')&&pick(['not','no']))say('Not now, thank you.','I do not want to talk right now.','Please come back later.');
 else if(is(['alone','leave']))say('Please leave me alone for a while.','I would like some quiet time, please.','Please come back later.');
 else if(is(['stay','with','here'])&&has(rest,'stay'))say('Please stay with me.','Can you stay with me, please?','I do not want to be alone.');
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
 else if(has(rest,'help')&&pick([...PLACE,...GO])&&is(['help','go','going','get'],PLACE,GO)){const p=pick([...PLACE,...GO]),x=p==='bed'?'to bed':has(GO,p)?p:'to the '+p;say('Can you help me get '+x+at+', please?','I need help to get '+x+at+'.','Can someone help me '+x+at+', please?')}
 else if(pick(PLACE)&&is(PLACE,['go','going','where','see'])){const p=pick(PLACE);say(...(has(rest,'where')?['Where is the '+p+'?','Can you show me the '+p+', please?']:p==='doctor'?['I need to see the doctor'+at+'.','Can you call the doctor'+at+', please?','I want to talk to the doctor'+at+'.']:['I need to go to the '+p+at+', please.','Can you take me to the '+p+at+', please?','Where is the '+p+'?']))}
 else if(pick(FEEL)&&is(FEEL,['very','too','not','no','really','feel','so'])){const f=rest.filter(x=>has(FEEL,x)).join(' and '),v=pick(['very','too','really','so']);say(...(not?['I am not '+f+at+'.','I do not feel '+f+at+'.']:['I am '+(v?v+' ':'')+f+at+'.','I feel '+(v?v+' ':'')+f+at+'.']),'Are you '+f+'?')}
 else if(is(WHO)&&rest.length===1){const p=rest[0],my=has(['mum','dad'],p)?'':p==='doctor'||p==='nurse'?'the ':'my ';say('I want to see '+my+p+at+', please.','Can you call '+my+p+at+', please?','Where is '+my+p+'?')}
 const known=out.length>0,whole=all.length>2&&START.test(all[0])&&opts.every(o=>KNOWN.has(o[0])||COMMON.includes(o[0])||SHORTS.has(o[0])||/^(i|a|am|is|are|to|the|of|in|on|it|at|and|for)$/.test(o[0]));let typed=cap(names(w.join(' ')));if(all.length>2&&START.test(all[0]))typed=end(typed,ASKS.test(all[0]));const same=x=>x.toLowerCase().replace(/[^\p{L}\d]/gu,'');
 if(!out.some(x=>same(x)===same(typed)))out.push(typed);
 // If a word was only a possible slip, the words exactly as typed are always offered too
 const asIs=cap(names(raw.join(' ')));if(opts.some((o,i)=>o.length>1&&o.at(-1)===clean[i])&&!out.some(x=>same(x)===same(asIs)))out.splice(3,0,asIs);
 return{picks:[...new Set(out)].slice(0,4),unclear,known,whole}};
}
