/* The "Put it on my home screen" button. Android and computers with Chrome or Edge can add it with one press.
   iPhones and iPads do not let a page do that, so there it shows the steps. It needs a button with id="install". */
{
const T={
 en:{btn:'Put it on my home screen',done:'It is on your home screen now.',top:'Put it on your home screen',close:'Close',copy:'Copy the address',copied:'Copied',
  ios:['Press the Share button: a square with an arrow pointing up. If you cannot see it, press the three dots first.','Scroll down and press “Add to Home Screen”.','Press “Add”.'],
  android:['Press the three dots at the top of the browser.','Press “Add to home screen” or “Install”.','Press “Add” or “Install” again.'],
  mac:['In Safari, open the File menu.','Press “Add to Dock”.','Press “Add”.'],
  other:['Open the browser menu: three dots or three lines.','Look for “Install” or “Add to home screen”.','If it is not there, save the page as a bookmark.'],
  inapp:['You are inside another app, which cannot do this.','Copy the address with the button below.','Open Safari on an iPhone, or Chrome on Android, paste it, and press this button again.']},
 pt:{btn:'Pôr no meu ecrã principal',done:'Já está no teu ecrã principal.',top:'Pôr no teu ecrã principal',close:'Fechar',copy:'Copiar o endereço',copied:'Copiado',
  ios:['Carrega no botão Partilhar: um quadrado com uma seta para cima. Se não o vires, carrega primeiro nos três pontos.','Desce e carrega em “Adicionar ao ecrã principal”.','Carrega em “Adicionar”.'],
  android:['Carrega nos três pontos, no cimo do navegador.','Carrega em “Adicionar ao ecrã principal” ou “Instalar”.','Carrega outra vez em “Adicionar” ou “Instalar”.'],
  mac:['No Safari, abre o menu Ficheiro.','Carrega em “Adicionar à Dock”.','Carrega em “Adicionar”.'],
  other:['Abre o menu do navegador: três pontos ou três riscos.','Procura “Instalar” ou “Adicionar ao ecrã principal”.','Se não estiver lá, guarda a página nos favoritos.'],
  inapp:['Estás dentro de outra aplicação, que não consegue fazer isto.','Copia o endereço com o botão em baixo.','Abre o Safari no iPhone, ou o Chrome no Android, cola-o e carrega neste botão outra vez.']}};
const b=document.getElementById('install'),app=b?.dataset.app,link=document.querySelector('link[rel=manifest]'),pick=document.getElementById('lang');
const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
const kind=/FBAN|FBAV|Instagram|LinkedInApp/.test(ua)?'inapp':ios?'ios':/Android/.test(ua)?'android':/Macintosh/.test(ua)&&!/Chrome|Firefox/.test(ua)?'mac':'other';
const already=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let ask=null,box=null,lang='en';
const el=(tag,text,parent)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent?.append(e);return e};
function words(){const v=(pick?.value||window.LANG||'en');lang=T[v]?v:'en';if(b)b.textContent=T[lang].btn;if(link)link.href=`icons/${app}-${lang}.webmanifest`;if(box){box.remove();box=null;b.setAttribute('aria-expanded','false')}}
function steps(){
 if(box){box.remove();box=null;b.setAttribute('aria-expanded','false');return}
 const t=T[lang];box=el('section');box.id='installSteps';box.tabIndex=-1;box.style.cssText='margin:14px 0;padding:18px;border:2px solid var(--ink);border-radius:4px';
 const h=el('h2',t.top,box);h.style.cssText='font-size:22px;line-height:1.2;margin:0 0 12px;padding:0;border:0';
 const o=el('ol','',box);o.style.cssText='padding-left:1.4em;margin:0 0 14px';for(const x of t[kind]){const li=el('li',x,o);li.style.marginBottom='8px'}
 if(kind==='inapp'){const c=el('button',t.copy,box);c.style.marginRight='10px';c.onclick=async()=>{try{await navigator.clipboard.writeText(location.href);c.textContent=t.copied}catch{prompt(t.copy,location.href)}}}
 el('button',t.close,box).onclick=()=>{steps();b.focus()};
 b.after(box);b.setAttribute('aria-expanded','true');box.focus({preventScroll:true});box.scrollIntoView({block:'nearest'})}
if(b&&!already&&window.top===window){
 b.hidden=false;b.setAttribute('aria-expanded','false');
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
 addEventListener('appinstalled',()=>{if(box)steps();b.textContent=T[lang].done;b.disabled=true});
 b.onclick=async()=>{if(!ask)return steps();const a=ask;ask=null;a.prompt()};
 pick?.addEventListener('change',words)}
words();
/* The list of languages is filled in a moment after the page opens */
if(pick&&!pick.value){const m=new MutationObserver(()=>setTimeout(()=>{if(pick.value){m.disconnect();words()}}));m.observe(pick,{childList:true})}
}
