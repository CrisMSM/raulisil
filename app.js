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

let lost=false,slip=0,away=0,lastDir='none',shut=0,page=0,menu=0,shown=[],painted='',usingCam=false,mode='home';
let test=null,cal=null,calib=null,smooth=null,lastSample=0;
let hold={dir:null,t:0},armed=true,last=performance.now(),reading=0,stuck=0,asked=false,centre=[],seen='home',pend=null,refused=[],forgive=0;

function show(name){mode=name;$('menuBtn').disabled=name!=='words';for(const id of ['home','stage','result'])$(id).hidden=id!==(['words','test','cal','paused'].includes(name)?'stage':name);$('cam').classList.toggle('off',!(usingCam&&!$('stage').hidden));
 /* Move keyboard and screen reader focus with the screen, so it is never left on something hidden */
 const now=['home','stage','result'].find(id=>!$(id).hidden);if(now!==seen){seen=now;$(now).tabIndex=-1;$(now).focus({preventScroll:true})}}
function speak(text){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=L.speech;speechSynthesis.speak(u)}catch{}}
let audio;
function wake(){try{audio??=new (window.AudioContext||webkitAudioContext)();audio.resume();speechSynthesis.speak(new SpeechSynthesisUtterance(''))}catch{}}
function beep(f=660){try{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(.15,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.2)}catch{}}
/* Built in words. Any other source must offer the same functions. */
let picked=[],spoken='',asks=0,nos=0,fix=null,frames=[],told=0;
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
/* Long sentences get slightly smaller letters, so that the whole sentence always fits beside the dot */
function fit(d){const e=$(d),s=e.querySelector('span');e.style.fontSize='';let f=parseFloat(getComputedStyle(e).fontSize);const c=getComputedStyle(e),high=e.clientHeight-parseFloat(c.paddingTop)-parseFloat(c.paddingBottom),wide=e.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight);while(f>14&&(s.offsetHeight>high||s.scrollWidth>wide))e.style.fontSize=--f+'px'}
function setTiles(l,u,r,d){[l,u,r,d].forEach((text,i)=>{$(DIRS[i]).querySelector('span').textContent=text;if(!$('stage').hidden)fit(DIRS[i])})}
const look=()=>JSON.stringify([source.title(),source.hint(),source.options().map(x=>x.label)]);
const menuAfter=()=>3;
/* Closed eyes never need longer than 1.4 seconds, so there is time to open them before the menu */
const need=d=>d==='down'?Math.min(1.4,+$('dwell').value):+$('dwell').value;
/* After a choice nothing counts for a while, so people can read the new words without choosing one:
   at least 3 seconds, up to 7 for long sentences. Slower and Faster change it too. */
const readTime=()=>{if(mode!=='words')return 1;const n=DIRS.slice(0,3).reduce((a,d)=>a+$(d).querySelector('span').textContent.length,0);return Math.min(7,Math.max(3,1.5*$('dwell').value+.03*n))};
/* Looking is not choosing. The first look at a card gives time to read it, longer for long sentences, and nothing fills yet.
   Coming back to a card already seen needs only a short moment, because by then the person has probably decided. */
let glimpsed={};
const calm=d=>d==='down'?0:(mode!=='words'||glimpsed[d]?.4:Math.min(2,.8+.03*$(d).querySelector('span').textContent.length))*Math.min(1.5,$('dwell').value/1.6);
function settle(from='none'){glimpsed={};armed=false;away=stuck=slip=0;reading=null;asked=false;centre=[];lastDir=from;hold={dir:null,t:0}}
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
function setDwell(by){const e=$('dwell');e.value=+e.value+by;try{localStorage.setItem('raulisil-hold',e.value)}catch{}}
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
 if(dir==='down'){refused=[];if(page<n-1)page++;else{page=0;menu=1}tell((usingCam?t('say_open')+' ':'')+t(menu?'menu':'say_more'));return paint()}
 const c=shown[DIRS.indexOf(dir)];if(!c?.label)return;
 if(usingCam)return ask(c,dir);
 page=0;if(c.quiet){beep();flash()}else tell(c.label);
 c.run();paint();
}
/* The camera can get it wrong, so every choice made by eye is checked before it counts: closed eyes mean no, and no answer means yes.
   A whole sentence is only shown at first, so a wrong one is never said aloud. */
const sentence=c=>c.quiet||/[.!?]$/.test(c.label);
function ask(c,dir){
 pend={c,dir,look:smooth&&{x:smooth.x,y:smooth.y},t:0,shut:0,n:0,open:0,sure:false};setTiles('',t('blink_yes'),'',t('blink_no'));$('said').textContent=c.label;$('hint').textContent=t('is_right')+' '+t('blink_ask');
 beep();flash();speak((sentence(c)?'':c.label+'. ')+t('is_right')+(asks++<4?' '+t('blink_ask'):''));
}
function answer(yes,open){
 const {c,dir,look}=pend;pend=null;
 if(yes&&look&&calib?.[dir]&&dir!=='down')aim(look,dir);
 if(!yes){if(dir!=='down'){refused.push(dir);clearTimeout(forgive);forgive=setTimeout(()=>refused=[],10000)}jumped=true;settle('down');beep(300);if(++nos>1)return refocus(open);speak(t('choose_again')+(open?'':' '+t('say_open')));return paint()}
 nos=0;
 refused=[];page=0;settle(dir);if(!c.quiet&&sentence(c))tell(c.label);c.run();paint();
}
/* A confirmed choice shows where this look really lands now. The part of it that is off to one side is drift, so follow half of it. */
function aim(look,dir){
 const m=calib.mid,ux=calib[dir].x-m.x,uy=calib[dir].y-m.y,l=Math.hypot(ux,uy)||1e-6,dx=look.x-m.x,dy=look.y-m.y,a=(dx*ux+dy*uy)/l,cut=v=>Math.max(-.6*l,Math.min(.6*l,v))*.6,by={x:cut(dx-a*ux/l),y:cut(dy-a*uy/l)};
 for(const k of ['x','y'])for(const p of ['mid','left','right','up'])calib[p][k]+=by[k];
 calib.home={...calib.mid};calib.old=null;
}
/* Two wrong choices in a row: the head or the phone has moved. One short look at the middle puts every direction right again. */
function refocus(open){nos=0;refused=[];fix={t:0,got:[]};setTiles('','','','');$('said').textContent=t('look_dot');$('hint').textContent='';$('grid').classList.add('mid');speak((open?'':t('say_open')+' ')+t('dot_mid'))}
function fixTick(dt){
 fix.t+=dt;if(fix.t<3)return;
 const got=fix.got.filter(s=>s.at>fix.t-1.2&&s.blink<=calib.blinkMax);if(got.length<3)return;
 fix=null;$('grid').classList.remove('mid');centre=got;recentre();calib.old=null;smooth=null;settle('down');beep(880);paint();
}
/* One slow blink is yes, two blinks are no, and so is keeping the eyes closed. One quick blink is only a natural blink and is ignored.
   People who cannot blink on purpose can wait: no answer still means yes. */
function askTick(d,dt){
 if(smooth)pend.t+=dt;
 if(d==='blink'){pend.open=0;if((pend.shut+=dt)>1.2)answer(false);return}
 if(pend.shut){if(pend.shut>=.05){pend.n++;if(pend.shut>=.25)pend.sure=true}pend.shut=0;if(pend.n>1)return answer(false,true)}
 if(pend.n){if((pend.open+=dt)>1){if(pend.sure){jumped=true;return answer(true)}pend.n=0}}
 else if(smooth&&pend.t>Math.max(6,3*$('dwell').value))answer(true);
}

/* Hold a direction to choose, then return to the middle before the next one */
function step(dir,dt){
 if(!['words','test','result'].includes(mode))return;
 /* Forgive a flicker of up to half a second */
 if(armed&&hold.dir&&dir!==hold.dir&&(slip+=dt)<.5)return;
 slip=0;
 /* After a choice: time to read, and then any new look can choose. There is no need to look at the middle.
    Only the box just chosen needs a look away first, so nobody chooses twice by looking too long. */
 if(!armed){
  hold={dir:null,t:0};
  if(reading===null){reading=readTime();if(mode==='words')$('hint').textContent=t('read_time')}
  const was=reading;reading-=dt;
  if(was>0&&reading<=0&&mode==='words'){paint();$('hint').textContent=t('choose_now')}
  if(dir!==lastDir)away+=dt;
  if(reading<=0){
   if(away>.25){armed=true;if(asked&&mode==='words'){paint();$('hint').textContent=t('choose_now')}}
   else if(dir!=='down'){
    stuck+=dt;
    if(stuck>2.5&&!asked){asked=true;if(mode==='words')$('hint').textContent=t('look_away')}
    /* Still the same after 5 seconds: the head has probably moved, so quietly take this as the new middle */
    if(stuck>5&&smooth&&calib?.far?.[dir]<.8)centre.push({x:smooth.x,y:smooth.y});
    if(stuck>6&&centre.length>4){recentre();settle();reading=0;away=1;if(mode==='words')paint()}
   }
  }
 }
 else if(!dir){if(hold.dir)glimpsed[hold.dir]=true;hold={dir:null,t:0}}
 else{
  if(hold.dir!==dir){if(hold.dir)glimpsed[hold.dir]=true;hold={dir,t:-calm(dir)}}
  hold.t+=hold.t>=0&&calib?.small&&usingCam&&dir!=='down'?dt*.6:dt;
  if(hold.t>=need(dir)){settle(dir);choose(dir)}
 }
 const p=hold.dir?Math.max(0,hold.t)/need(hold.dir):0;
 for(const d of DIRS){const on=d===hold.dir;$(d).classList.toggle('lit',on&&p>.4&&!$(d).classList.contains('target'));$(d).querySelector('i').style.transform=`scaleX(${on?p:0})`;$(d).style.setProperty('--p',on?p:0)}
 $('grid').classList.toggle('asking',!!pend);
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
/* Many people turn the head a little as well as the eyes. Where someone looks is both together, so both are added.
   This also cancels small head movements: when the head turns but the eyes stay on the same spot, the sum stays the same.
   The nose moves sideways and up between the eyes when the head turns. p holds the points of the face. */
function headTurn(p,W,H){
 const a=p[33],c=p[263],n=p[1],w=Math.hypot((c.x-a.x)*W,(c.y-a.y)*H)||1;
 return{x:2.5*((a.x+c.x)/2-n.x)*W/w,y:1.8*((a.y+c.y)/2-n.y)*H/w};
}
function read(b,h){
 const g=n=>b[n]||0;
 return{x:(h?.x||0)+(g('eyeLookInLeft')+g('eyeLookOutRight')-g('eyeLookOutLeft')-g('eyeLookInRight'))/2,
  y:(h?.y||0)+(g('eyeLookUpLeft')+g('eyeLookUpRight')-g('eyeLookDownLeft')-g('eyeLookDownRight'))/2,
  blink:Math.min(g('eyeBlinkLeft'),g('eyeBlinkRight'))};
}
function classify(s,c){
 if(s.blink>c.blinkMax)return'blink';
 /* Eyes move much less up than sideways, so each look is measured against how far this person's eyes went in the setup.
    The closest direction wins. If two are about as close, it waits instead of guessing. */
 const H=(Math.abs(c.left.x-c.mid.x)+Math.abs(c.right.x-c.mid.x))/2||.1,V=Math.max(Math.abs(c.up.y-c.mid.y)||.06,Math.min(.8*H,.09)),dx=(s.x-c.mid.x)/H,dy=(s.y-c.mid.y)/V,len=Math.hypot(dx,dy)||1e-6,v={},near={};
 for(const k of ['left','right','up']){const a=(c[k].x-c.mid.x)/H,b=(c[k].y-c.mid.y)/V,l=Math.hypot(a,b)||1e-6;v[k]=(dx*a+dy*b)/(l*l);near[k]=(dx*a+dy*b)/(l*len)}
 const order=['left','right','up'].sort((a,b)=>near[b]-near[a]),top=order[0];
 /* A box the person has just said no to needs a much clearer look */
 const least=refused.includes(top)?.85:hold.dir===top?.28:top==='up'?.34:.42;
 const sure=v[top]>least&&near[top]>.6&&near[top]-near[order[1]]>(hold.dir===top?.04:.12)?top:null;
 /* People look at the word itself, which is a much smaller look than past the edge in the setup.
    A small look counts too if its direction is clear, but it has to be held for longer (see step). */
 c.small=!sure&&!refused.includes(top)&&v[top]>(hold.dir===top?.19:.24)&&near[top]>.8&&near[top]-near[order[1]]>.12;
 const best=sure||(c.small?top:null);
 /* While resting near the middle, follow slow head drift. It must be slow and small: people also rest their eyes near the
    middle when they read a box, and following that would move the middle towards the box until it stopped working. */
 const now=performance.now(),dt=Math.min(.1,(now-(c.at??now))/1000);c.at=now;c.home??={...c.mid};
 if(Math.max(v.left,v.right,v.up)<.25)for(const [k,room] of [['x',.15*H],['y',.15*V]]){
  const to=Math.min(c.home[k]+room,Math.max(c.home[k]-room,c.mid[k]+(s[k]-c.mid[k])*dt/15)),by=to-c.mid[k];for(const p of ['mid','left','right','up'])c[p][k]+=by}
 c.far=v;
 /* If the eyes come back to rest at the old middle after it was moved, the head had not moved: put it back */
 if(c.old){c.back=Math.hypot((s.x-c.old.x)/H,(s.y-c.old.y)/V)<.2?(c.back||0)+dt:0;
  if(c.back>.6){for(const k of ['x','y']){const by=c.old[k]-c.mid[k];for(const p of ['mid','left','right','up'])c[p][k]+=by}c.home={...c.mid};c.old=null;c.back=0;return null}}
 return best;
}
function recentre(){
 calib.old={...calib.mid};calib.back=0;
 const med=k=>{const a=centre.map(c=>c[k]).sort((p,q)=>p-q);return a[a.length>>1]};
 for(const k of ['x','y']){const by=med(k)-calib.mid[k];for(const p of ['mid','left','right','up'])calib[p][k]+=by}
 calib.home={...calib.mid};
}
function sample(b,h){
 const r=read(b,h);frames.push(performance.now());while(frames[0]<performance.now()-1000)frames.shift();lastSample=performance.now();
 if(cal){if(cal.t>1.4)cal.got.push({...r,at:cal.t});return}
 if(fix)fix.got.push({...r,at:fix.t});
 smooth=smooth?{x:smooth.x+.4*(r.x-smooth.x),y:smooth.y+.4*(r.y-smooth.y),blink:r.blink}:r;
}
const ORDER=['mid','left','right','up','down'];
let retry;
function startCal(){pend=fix=null;nos=0;clearTimeout(retry);cal={i:0,t:0,got:[],out:{},tries:0,back:0,guess:[]};show('cal');calPaint()}
function calPaint(again){
 setTiles('','','','');const k=ORDER[cal.i];
 for(const d of DIRS)$(d).classList.toggle('target',d===k);
 if(k!=='mid')$(k).querySelector('span').textContent=k==='down'?t('close_until_open'):again?t('edge_'+k):t('look_dot');
 $('grid').classList.toggle('mid',k==='mid');
 speak(k==='down'?t('say_down'):again&&k!=='mid'?t('edge_'+k)+'. '+t('turn_head'):t('dot_'+k));
 $('said').textContent=k==='mid'?t('look_dot'):'';$('hint').textContent=(again?t('missed')+' '+(k==='mid'?'':t('turn_head')+' '):'')+t('setting_up',{a:cal.i+1,b:5});
}
/* The setup waits until it has clearly seen each look. If it misses one, the middle may have been read wrongly, so it takes
   the middle again, then accepts smaller looks. If left or right still cannot be seen, it is worked out from the other one,
   so nobody gets stuck. */
const CLEAR={left:.06,right:.06,up:.04,down:.15};
function signal(k,s){const m=cal.out.mid;return k==='left'?m.x-s.x:k==='right'?s.x-m.x:k==='up'?s.y-m.y:s.blink-m.blink}
function calTick(dt){
 cal.t+=dt;if(cal.t<2.6)return;
 const k=ORDER[cal.i],now=cal.got.filter(s=>s.at>cal.t-.9),med=f=>{const a=now.map(f).sort((p,q)=>p-q);return a[a.length>>1]};
 const steady=now.length>2&&now.at(-1).at-now[0].at>.4,side=k==='left'||k==='right'||k==='up',least=CLEAR[k]*(side?cal.tries?.5:1:1);
 const ok=steady&&(k==='mid'||now.filter(s=>signal(k,s)>=least).length>=now.length*(cal.tries&&side?.6:.8));
 if(!ok){
  if(cal.t<(side?7:9))return;
  if(side&&cal.got.length){
   if(!cal.tries){cal.tries=1;cal.back=cal.i;cal.i=0;cal.t=0;cal.got=[];return calPaint(true)}
   if(k!=='up'&&!cal.guess.length){cal.guess.push(k);cal.i++;cal.t=0;cal.got=[];cal.tries=0;beep(880);return calPaint()}
  }
  if(++cal.tries>3)return fail(!cal.got.length?t('fail_face'):k==='down'?t('fail_closed'):k==='mid'?t('fail_face'):t('fail_look',{list:NAME(k)}));
  cal.t=0;cal.got=[];return calPaint(true);
 }
 cal.out[k]={x:med(s=>s.x),y:med(s=>s.y),blink:med(s=>s.blink)};
 cal.t=0;cal.got=[];beep(880);
 if(k==='mid'&&cal.back){cal.i=cal.back;cal.back=0;return calPaint(true)}
 cal.i++;cal.tries=0;
 if(cal.i<5)return calPaint();
 const c=cal.out;c.guess=cal.guess;for(const g of cal.guess){const o=c[g==='left'?'right':'left'];c[g]={x:2*c.mid.x-o.x,y:c.mid.y,blink:c.mid.blink}}
 cal=null;
 const open=Math.max(c.mid.blink,c.left.blink,c.right.blink,c.up.blink);
 if(c.down.blink-open<.12)return fail(t('fail_closed'));
 c.blinkMax=(open+c.down.blink)/2;tell(t('say_open'));calib=c;smooth=null;settle('down');begin();
}
function fail(msg){cal=null;show('home');if(usingCam){msg+=' '+t('retry');speak(msg);clearTimeout(retry);retry=setTimeout(startCal,10000)}$('msg').textContent=msg;$('start').disabled=false}
function begin(){pend=fix=null;nos=0;$('grid').classList.remove('mid');refused=[];source.begin?source.begin():source.restart();page=0;menu=0;show('words');paint()}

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
     const res=lm.detectForVideo(v,performance.now()),f=res.faceBlendshapes?.[0],pts=res.faceLandmarks?.[0];
     if(f)sample(Object.fromEntries(f.categories.map(c=>[c.categoryName,c.score])),pts&&headTurn(pts,v.videoWidth,v.videoHeight));}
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
 /* Test version only: what the camera sees, for a screenshot */
 if($('nums')&&now-told>300){told=now;const n=x=>x===undefined?'?':x.toFixed(2),c=cal?.out||calib||{},m=c.mid;$('nums').textContent=usingCam?`now ${n(smooth?.x)} ${n(smooth?.y)} | left ${m&&c.left?n(m.x-c.left.x):'?'} right ${m&&c.right?n(c.right.x-m.x):'?'} up ${m&&c.up?n(c.up.y-m.y):'?'} shut ${m&&c.down?n(c.down.blink-m.blink):'?'}${(cal?.guess||calib?.guess||[]).length?' guessed '+(cal?.guess||calib.guess):''} | ${frames.length}/s`:''}
 if(cal)calTick(dt);
 if(mode==='test')testTick(dt);
 if(['words','test','result','paused'].includes(mode)){
  let d=null;
  if(!d&&usingCam&&calib){
   if(now-lastSample>500)smooth=null;
   d=smooth?classify(smooth,calib):null;
   if(mode==='words'&&lost!==!smooth){lost=!smooth;if(lost)$('hint').textContent=t('no_face');else if(fix)$('hint').textContent='';else if(pend)$('hint').textContent=t('is_right')+' '+t('blink_ask');else paint()}
  }
  /* If the choices change by themselves, redraw only while the eyes are resting */
  if(mode==='words'&&!fix&&!pend&&!menu&&!hold.dir&&now-polled>300){polled=now;if(look()!==painted)paint()}
  if(fix&&mode==='words')fixTick(dt);else
  if(pend&&mode==='words')askTick(d,dt);else
  if(mode==='paused'){shut=d==='blink'||d==='down'?shut+dt:0;if(shut>3){shut=0;jumped=true;settle('down');tell(t('say_open'));show('words');paint()}}else
  /* A normal blink is ignored; eyes kept closed count as a choice */
  if(d==='blink'){shut+=dt;if(shut>.35)step('down',dt);
   /* Eyes kept closed for 3 seconds, or longer with a long hold time, go straight to the menu, wherever the person is */
   if(shut>menuAfter()&&mode==='words'&&!jumped){jumped=true;settle('down');page=0;menu=1;tell(t('say_open')+' '+t('menu'));paint()}}else{if(d!==null||shut)jumped=false;shut=0;step(d,dt)}
 }
 requestAnimationFrame(tick);
})();

/* A key or a tap chooses at once. The short gap stops a shaky hand choosing twice. */
let pressed=0;
function press(d){if(ended)return;const now=performance.now();if(now-pressed<400)return;pressed=now;
 if(fix)return;
 if(pend)return answer(d!=='down');
 if(mode==='paused'){settle();show('words');return paint()}
 if(['words','test','result'].includes(mode))choose(d)}
const KEY={ArrowLeft:'left',ArrowUp:'up',ArrowRight:'right',ArrowDown:'down'};
addEventListener('keydown',e=>{if(!ended&&KEY[e.key]&&!$('stage').hidden&&e.target.id!=='dwell'){e.preventDefault();if(!e.repeat)press(KEY[e.key])}});
$('start').onclick=startCam;
$('keys').onclick=()=>{wake();begin()};
for(const d of DIRS){$(d).onclick=()=>press(d);$(d).onkeydown=e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' ')){e.preventDefault();press(d)}}}
$('menuBtn').onclick=()=>{pend=fix=null;$('grid').classList.remove('mid');menu=menu?0:1;paint()};$('again').onclick=startTest;$('toWords').onclick=begin;
$('quit').onclick=()=>{const s=$('cam').srcObject;if(s)s.getTracks().forEach(t=>t.stop());$('cam').srcObject=null;speechSynthesis.cancel();ended=true;clearTimeout(retry);if(onClose)onClose();else location.reload()};
if(location.hash==='#selftest')window.eye={setTiles,sample,startCal,startTest,cam:()=>{usingCam=true},state:()=>({armed,mode,title:source.title(),menu,calib})};

let saved;try{saved=localStorage.getItem('language');const h=+localStorage.getItem('raulisil-hold');if(h)$('dwell').value=h}catch{}
const first=source.language||[new URLSearchParams(location.search).get('lang'),saved,navigator.language?.slice(0,2),'en'].find(c=>LANGS[c]);
for(const [code,name] of Object.entries(LANGS))$('lang').add(new Option(name,code,false,code===first));
$('lang').onchange=()=>useLanguage($('lang').value);
await useLanguage(first);
$('start').disabled=$('keys').disabled=false;
}
