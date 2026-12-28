// Raulisil: choose words with your eyes. Licensed under AGPL 3.0. See README.md.
/* start(root, source) runs the page. root is the document or a shadow root holding index.html's markup.
   source supplies what can be chosen. Leave it out to use the built in words. */
export async function start(root,source,onClose){
const $=i=>root.getElementById(i);
const DIRS=['left','up','right','down'];
const at=f=>new URL(f,document.baseURI).href;
const phone=matchMedia('(pointer:coarse)').matches;

/* All words live in languages/<code>.json, listed in languages/index.json. L is the language in use. */
const LANGS=await (await fetch(at('languages/index.json'),{cache:'no-cache'})).json();
let L,WORDS;
const t=(key,v={})=>(L.text[key]??key).replace(/\{(\w+)\}/g,(_,k)=>v[k]??'');
async function useLanguage(code){
 L=await (await fetch(at(`languages/${code}.json`),{cache:'no-cache'})).json();WORDS=L.words;
 const top=root.documentElement||root.host;top.lang=code;top.dir=L.direction;
 for(const e of root.querySelectorAll('[data-t]'))e.textContent=t(e.dataset.t);
 $('keys').textContent=t(phone?'try_touch':'try_keys');
 try{localStorage.setItem('language',code)}catch{}
}

let lost=false,slip=0,rest=0,shut=0,page=0,menu=0,shown=[],painted='',usingCam=false,mode='home';
let test=null,cal=null,calib=null,smooth=null,lastSample=0;
let hold={dir:null,t:0},armed=true,last=performance.now(),reading=0,stuck=0,asked=false,centre=[],seen='home';

function show(name){mode=name;$('menuBtn').disabled=name!=='words';for(const id of ['home','stage','result'])$(id).hidden=id!==(['words','test','cal','paused'].includes(name)?'stage':name);$('cam').classList.toggle('off',!(usingCam&&!$('stage').hidden));
 /* Move keyboard and screen reader focus with the screen, so it is never left on something hidden */
 const now=['home','stage','result'].find(id=>!$(id).hidden);if(now!==seen){seen=now;$(now).tabIndex=-1;$(now).focus({preventScroll:true})}}
function speak(text){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=L.speech;speechSynthesis.speak(u)}catch{}}
let audio;
function wake(){try{audio??=new (window.AudioContext||webkitAudioContext)();audio.resume();speechSynthesis.speak(new SpeechSynthesisUtterance(''))}catch{}}
function beep(f=660){try{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(.15,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.2)}catch{}}
/* Built in words. Any other source must offer the same functions. */
let picked=[],spoken='';
source??={
 options(){
  if(!picked.length)return Object.keys(WORDS).map(this.word);
  const w=WORDS[picked[0]];
  if(w.next&&picked.length<2)return Object.keys(w.next).map(this.word);
  return w.say.map(x=>x.replace('{p}',w.next?w.next[picked[1]]:'')).map(x=>({label:x,run(){spoken=x;picked=[]}}));
 },
 word:x=>({label:x,run(){spoken='';picked.push(x)}}),
 title:()=>spoken||picked.join(' '),
 hint:()=>spoken?t('said_aloud'):picked.length&&(!WORDS[picked[0]].next||picked.length===2)?t('which'):'',
 canRepeat:()=>!!spoken,repeat(){tell(spoken)},remove(){picked.pop()},restart(){picked=[];spoken=''}
};
/* The bottom box is closed eyes with the camera, and an ordinary button without it */
const PLAIN={close_more:'more',close_menu:'menu',close_settings:'settings',close_back:'go_back',paused_help:'resume'};
const down=k=>t(usingCam?k:PLAIN[k]);
function setTiles(l,u,r,d){[l,u,r,d].forEach((text,i)=>$(DIRS[i]).querySelector('span').textContent=text)}
const look=()=>JSON.stringify([source.title(),source.hint(),source.options().map(x=>x.label)]);
const menuAfter=()=>3;
/* Closed eyes never need longer than 1.4 seconds, so there is time to open them before the menu */
const need=d=>d==='down'?Math.min(1.4,+$('dwell').value):+$('dwell').value;
/* After a choice nothing counts for READ seconds, so people can read the new words without choosing one */
const READ=1.5;
function settle(){armed=false;rest=stuck=0;reading=READ;asked=false;centre=[];hold={dir:null,t:0}}
function paint(){
 $('menuBtn').textContent=usingCam?t('menu_eyes',{n:menuAfter()}):t('menu');
 for(const d of DIRS)$(d).classList.remove('target');
 if(menu){
  const m=[[t('go_back'),t(source.canRepeat()?'say_again':'remove_word'),t('start_again'),down('close_settings')],
   [t('go_back'),t('test'),t('setup'),down('close_more')],
   [t('slower'),t('faster'),t('pause'),down('close_back')]][menu-1];
  setTiles(...m);$('said').textContent=t(menu===1?'menu':'settings');$('hint').textContent=menu===3?t('hold_seconds',{n:(+$('dwell').value).toFixed(1)}):'';return}
 const o=source.options(),n=Math.max(1,Math.ceil(o.length/3));page%=n;shown=o.slice(page*3,page*3+3);painted=look();
 setTiles(shown[0]?.label||'',shown[1]?.label||'',shown[2]?.label||'',down(n>1?'close_more':'close_menu'));
 $('said').textContent=source.title()||t(usingCam?'look_word':phone?'hold_box':'hold_key');$('hint').textContent=[source.hint(),n>1?t('count',{a:page+1,b:n}):''].filter(Boolean).join(' · ');
}
/* Tell people in four ways, so nobody depends on hearing: a sound, a voice,
   one bright flash (noticeable through closed eyelids) and a vibration where the phone allows it */
function flash(){$('flash').getAnimations().forEach(a=>a.cancel());$('flash').animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:700});try{navigator.vibrate?.(200)}catch{}}
function tell(text){beep();flash();speak(text)}
function setDwell(by){const e=$('dwell');e.value=+e.value+by}
/* Pause keeps the camera on, so eyes alone can start it again */
function pause(){show('paused');shut=0;setTiles('','','',down('paused_help'));$('said').textContent=t('paused');$('hint').textContent='';step(null,0)}
function choose(dir){
 if(mode==='test')return testPick(dir);
 if(mode==='result'){if(dir==='left')startTest();if(dir==='right')begin();return}
 if(mode!=='words')return;
 const n=Math.max(1,Math.ceil(source.options().length/3));
 if(menu){
  if(dir==='down'){menu=(menu+1)%4;tell((usingCam?t('say_open')+' ':'')+t(menu?'settings':'say_words'));return paint()}
  const label=$(dir).querySelector('span').textContent;
  if(menu===3&&dir!=='right'){tell(label);setDwell(dir==='left'?.2:-.2);return paint()}
  const was=menu;menu=0;if(was===1&&dir==='up'&&source.canRepeat()){source.repeat();return paint()}
  tell(label);
  if(was===1&&dir==='up')source.remove();
  if(was===1&&dir==='right'){source.restart();page=0}
  if(was===2&&dir==='up')return startTest();
  if(was===2&&dir==='right'&&usingCam)return startCal();
  if(was===3)return pause();
  return paint();
 }
 if(dir==='down'){if(page<n-1)page++;else{page=0;menu=1}tell((usingCam?t('say_open')+' ':'')+t(menu?'menu':'say_more'));return paint()}
 const c=shown[DIRS.indexOf(dir)];if(!c?.label)return;
 page=0;if(c.quiet){beep();flash()}else tell(c.label);
 c.run();paint();
}

/* Hold a direction to choose, then return to the middle before the next one */
function step(dir,dt){
 if(!['words','test','result'].includes(mode))return;
 /* Forgive a flicker of up to 0.3 seconds */
 if(armed&&hold.dir&&dir!==hold.dir&&(slip+=dt)<.3)return;
 slip=0;
 /* After a choice: time to read, then a short look at the middle, and only then can the next look choose. */
 if(!armed){
  hold={dir:null,t:0};
  if(reading>0)reading-=dt;
  else if(!dir){rest+=dt;if(rest>.4){armed=true;if(stuck>0&&mode==='words')paint();stuck=0;asked=false}}
  else if(dir!=='down'){
   /* The head may have moved, so the middle now looks like a side. Ask for the middle, then take that as the new middle. */
   rest=0;stuck+=dt;
   if(stuck>2&&!asked){asked=true;centre=[];if(mode==='words')$('hint').textContent=t('say_mid');speak(t('say_mid'))}
   if(asked&&stuck>3.5&&smooth)centre.push({x:smooth.x,y:smooth.y});
   if(asked&&stuck>4.5&&centre.length>4){recentre();settle();reading=0;if(mode==='words')paint()}
  }
 }
 else if(!dir)hold={dir:null,t:0};
 else{
  if(hold.dir!==dir)hold={dir,t:0};
  hold.t+=dt;
  if(hold.t>=need(dir)){settle();choose(dir)}
 }
 const p=hold.dir?hold.t/need(hold.dir):0;
 for(const d of DIRS){const on=d===hold.dir;$(d).classList.toggle('lit',on&&p>.4&&!$(d).classList.contains('target'));$(d).querySelector('i').style.transform=`scaleX(${on?p:0})`}
}

/* Accuracy test: 12 directions in a random order, 9 seconds each */
function startTest(){
 const list=[...DIRS,...DIRS,...DIRS];
 for(let i=list.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 test={list,i:-1,ok:0,bad:0,miss:0,times:[],by:{}};show('test');nextTrial();
}
function nextTrial(){
 test.i++;test.gap=2.2;test.t=0;setTiles('','','','');for(const d of DIRS)$(d).classList.remove('target');
 if(test.i>=test.list.length)return endTest();
 $('said').textContent=t('look_here');$('hint').textContent=t('count',{a:test.i+1,b:test.list.length});
}
function testTick(dt){
 if(test.gap>0){test.gap-=dt;if(test.gap<=0){const d=test.list[test.i];$(d).classList.add('target');$(d).querySelector('span').textContent=t(d==='down'?'close_beep':'look_this');if(d==='down')speak(t('say_down'));$('said').textContent=''}return}
 test.t+=dt;if(test.t>9){test.miss++;tally(null);beep(300);speak(t('say_next'));nextTrial()}
}
const NAME=d=>t(d?'dir_'+d:'nothing');
function tally(got){const b=test.by[test.list[test.i]]??={ok:0,saw:[]};if(got===test.list[test.i])b.ok++;else b.saw.push(got?NAME(got):NAME(null))}
function testPick(dir){if(test.gap>0)return;tally(dir);tell(t(dir==='down'?'say_open':'say_next'));if(dir===test.list[test.i]){test.ok++;test.times.push(test.t)}else test.bad++;nextTrial()}
function endTest(){
 const n=test.list.length,avg=test.times.length?test.times.reduce((a,b)=>a+b)/test.times.length:0;
 $('rOk').textContent=`${test.ok}/${n}`;$('rBad').textContent=test.bad;$('rMiss').textContent=test.miss;
 $('rBy').replaceChildren(...DIRS.map(d=>{const b=test.by[d],li=document.createElement('li'),n=NAME(d);li.textContent=n[0].toUpperCase()+n.slice(1)+': '+t('count',{a:b.ok,b:3})+(b.saw.length?'. '+t('saw',{list:b.saw.join(', ')}):'');return li}));
 $('rTime').textContent=avg?t('average',{a:avg.toFixed(1),b:$('dwell').value}):'';
 $('rSay').textContent=t(test.ok>=11?'result_good':test.bad>test.miss?'result_wrong':'result_missed');
 show('result');
}

/* Camera reading: x is right minus left, y is up minus down */
function read(b){
 const g=n=>b[n]||0;
 return{x:(g('eyeLookInLeft')+g('eyeLookOutRight')-g('eyeLookOutLeft')-g('eyeLookInRight'))/2,
  y:(g('eyeLookUpLeft')+g('eyeLookUpRight')-g('eyeLookDownLeft')-g('eyeLookDownRight'))/2,
  blink:Math.min(g('eyeBlinkLeft'),g('eyeBlinkRight'))};
}
function classify(s,c){
 if(s.blink>c.blinkMax)return'blink';
 const dx=s.x-c.mid.x,dy=s.y-c.mid.y;
 const v={left:dx/(c.left.x-c.mid.x),right:dx/(c.right.x-c.mid.x),up:dy/(c.up.y-c.mid.y)};
 const best=['left','right','up'].reduce((a,b)=>v[b]>v[a]?b:a);
 /* While resting near the middle, follow slow head drift */
 if(v[best]<.25)for(const k of ['x','y']){const by=(s[k]-c.mid[k])*.01;for(const p of ['mid','left','right','up'])c[p][k]+=by}
 /* Easier to keep a look going than to start one */
 return v[best]>(hold.dir===best?.3:.42)?best:null;
}
function recentre(){
 const med=k=>{const a=centre.map(c=>c[k]).sort((p,q)=>p-q);return a[a.length>>1]};
 for(const k of ['x','y']){const by=med(k)-calib.mid[k];for(const p of ['mid','left','right','up'])calib[p][k]+=by}
}
function sample(b){
 const r=read(b);lastSample=performance.now();
 if(cal){if(cal.t>2.2)cal.got.push(r);return}
 smooth=smooth?{x:smooth.x+.4*(r.x-smooth.x),y:smooth.y+.4*(r.y-smooth.y),blink:r.blink}:r;
}
const ORDER=['mid','left','right','up','down'];
let retry;
function startCal(){clearTimeout(retry);cal={i:0,t:0,got:[],out:{}};show('cal');calPaint()}
function calPaint(){
 setTiles('','','','');const k=ORDER[cal.i];
 for(const d of DIRS)$(d).classList.toggle('target',d===k);
 if(k!=='mid')$(k).querySelector('span').textContent=k==='down'?t('close_until_open'):phone?t('edge_'+k):t('look_here');
 speak(t('say_'+k));
 $('said').textContent=k==='mid'?t('look_here'):'';$('hint').textContent=t('setting_up',{a:cal.i+1,b:5});
}
function calTick(dt){
 cal.t+=dt;if(cal.t<4.6)return;
 const med=k=>{const a=cal.got.map(s=>s[k]).sort((p,q)=>p-q);return a[a.length>>1]};
 if(cal.got.length<5)return fail(t('fail_face'));
 cal.out[ORDER[cal.i]]={x:med('x'),y:med('y'),blink:med('blink')};
 cal.i++;cal.t=0;cal.got=[];
 if(cal.i<5)return calPaint();
 const c=cal.out;cal=null;
 const weak=[[c.mid.x-c.left.x,'left'],[c.right.x-c.mid.x,'right'],[c.up.y-c.mid.y,'up']].filter(a=>a[0]<.06).map(a=>a[1]);
 if(weak.length)return fail(t('fail_look',{list:weak.map(NAME).join(', ')}));
 const open=Math.max(c.mid.blink,c.left.blink,c.right.blink,c.up.blink);
 if(c.down.blink-open<.12)return fail(t('fail_closed'));
 c.blinkMax=(open+c.down.blink)/2;tell(t('say_open'));calib=c;smooth=null;settle();begin();
}
function fail(msg){cal=null;show('home');if(usingCam){msg+=' '+t('retry');speak(msg);clearTimeout(retry);retry=setTimeout(startCal,10000)}$('msg').textContent=msg;$('start').disabled=false}
function begin(){source.begin?source.begin():source.restart();page=0;menu=0;show('words');paint()}

let lm;
async function startCam(){
 wake();
 $('start').disabled=true;$('msg').textContent=t('loading');
 try{
  if(!usingCam){
   if(!navigator.mediaDevices?.getUserMedia)throw new Error('no camera support');
   if(!lm){
    const {FaceLandmarker}=await import(at('vendor/vision.js'));
    const files={wasmLoaderPath:at('vendor/vision_wasm_internal.js'),wasmBinaryPath:at('vendor/vision_wasm_internal.wasm')};
    const make=d=>FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:at('vendor/face.bin'),delegate:d},runningMode:'VIDEO',numFaces:1,outputFaceBlendshapes:true});
    lm=phone?await make('CPU'):await make('GPU').catch(()=>make('CPU'));
   }
   $('msg').textContent=t('allow_camera');
   const stream=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},facingMode:'user'}});
   $('cam').srcObject=stream;await $('cam').play();
   usingCam=true;let vt=-1;const closed=()=>!$('cam')?.srcObject;
   (function watch(){
    if(closed())return;const v=$('cam');
    if(v.readyState>=2&&v.currentTime!==vt){vt=v.currentTime;
     const f=lm.detectForVideo(v,performance.now()).faceBlendshapes?.[0];
     if(f)sample(Object.fromEntries(f.categories.map(c=>[c.categoryName,c.score])));}
    requestAnimationFrame(watch);
   })();
  }
  try{await navigator.wakeLock?.request('screen')}catch{}
  $('msg').textContent='';startCal();
 }catch(e){
  const s=$('cam').srcObject;if(s)s.getTracks().forEach(t=>t.stop());usingCam=false;
  fail(e.name==='NotAllowedError'?t('camera_blocked'):e.name==='NotFoundError'?t('camera_none'):e.name==='NotReadableError'?t('camera_busy'):!navigator.mediaDevices?.getUserMedia?t('camera_unsupported'):t('load_failed'));
 }
}

let polled=0,ended=false,jumped=false;
(function tick(){
 if(ended)return;
 const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
 if(cal)calTick(dt);
 if(mode==='test')testTick(dt);
 if(['words','test','result','paused'].includes(mode)){
  let d=null;
  if(!d&&usingCam&&calib){
   if(now-lastSample>500)smooth=null;
   d=smooth?classify(smooth,calib):null;
   if(mode==='words'&&lost!==!smooth){lost=!smooth;if(lost)$('hint').textContent=t('no_face');else paint()}
  }
  /* If the choices change by themselves, redraw only while the eyes are resting */
  if(mode==='words'&&!menu&&!hold.dir&&now-polled>300){polled=now;if(look()!==painted)paint()}
  if(mode==='paused'){shut=d==='blink'||d==='down'?shut+dt:0;if(shut>3){shut=0;jumped=true;settle();tell(t('say_open'));show('words');paint()}}else
  /* A normal blink is ignored; eyes kept closed count as a choice */
  if(d==='blink'){shut+=dt;if(shut>.35)step('down',dt);
   /* Eyes kept closed for 3 seconds, or longer with a long hold time, go straight to the menu, wherever the person is */
   if(shut>menuAfter()&&mode==='words'&&!jumped){jumped=true;settle();page=0;menu=1;tell(t('say_open')+' '+t('menu'));paint()}}else{if(d!==null||shut)jumped=false;shut=0;step(d,dt)}
 }
 requestAnimationFrame(tick);
})();

/* A key or a tap chooses at once. The short gap stops a shaky hand choosing twice. */
let pressed=0;
function press(d){if(ended)return;const now=performance.now();if(now-pressed<400)return;pressed=now;
 if(mode==='paused'){settle();show('words');return paint()}
 if(['words','test','result'].includes(mode))choose(d)}
const KEY={ArrowLeft:'left',ArrowUp:'up',ArrowRight:'right',ArrowDown:'down'};
addEventListener('keydown',e=>{if(!ended&&KEY[e.key]&&!$('stage').hidden&&e.target.id!=='dwell'){e.preventDefault();if(!e.repeat)press(KEY[e.key])}});
$('start').onclick=startCam;
$('keys').onclick=()=>{wake();begin()};
for(const d of DIRS){$(d).onclick=()=>press(d);$(d).onkeydown=e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();press(d)}}}
$('menuBtn').onclick=()=>{menu=menu?0:1;paint()};$('again').onclick=startTest;$('toWords').onclick=begin;
$('quit').onclick=()=>{const s=$('cam').srcObject;if(s)s.getTracks().forEach(t=>t.stop());$('cam').srcObject=null;speechSynthesis.cancel();ended=true;clearTimeout(retry);if(onClose)onClose();else location.reload()};
if(location.hash==='#selftest')window.eye={sample,startCal,startTest,cam:()=>{usingCam=true},state:()=>({armed,mode,title:source.title(),menu,calib})};

let saved;try{saved=localStorage.getItem('language')}catch{}
const first=source.language||[new URLSearchParams(location.search).get('lang'),saved,navigator.language?.slice(0,2),'en'].find(c=>LANGS[c]);
for(const [code,name] of Object.entries(LANGS))$('lang').add(new Option(name,code,false,code===first));
$('lang').onchange=()=>useLanguage($('lang').value);
await useLanguage(first);
$('start').disabled=$('keys').disabled=false;
}
