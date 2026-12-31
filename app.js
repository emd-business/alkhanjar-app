// The shop's app outside Claude: the same page, with the owner's changes kept in Supabase (config.js), plus install and offline.
// It offers the page the two services it asks for, claude.use('db') and claude.use('assets'). Without config.js values the app shows the built list.
{
const {url,key}=window.CFG||{},apk=/KhanjarApp/.test(navigator.userAgent),boss=/KhanjarOwner/.test(navigator.userAgent),$=s=>document.querySelector(s),KINDS=['products','cats','branches','contacts','texts'];
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{v?localStorage.setItem(k,JSON.stringify(v)):localStorage.removeItem(k)}catch{}};
let ses=get('own-session'),items=get('shop-items')||{},fresh=false,subs=[];
if(url)window.PICS=url+'/storage/v1/object/public/pics/';
const fail=(code,m)=>Object.assign(Error(m||code),{code});
const auth=async(grant,body)=>{const r=await fetch(`${url}/auth/v1/token?grant_type=${grant}`,{method:'POST',headers:{apikey:key,'content-type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw fail(r.status<500?'not_granted':'unavailable',j.msg);ses={a:j.access_token,r:j.refresh_token,x:Date.now()+j.expires_in*1e3};put('own-session',ses)};
let busy=null;const token=async()=>{if(!ses)return key;if(ses.x<Date.now()+6e4)await(busy??=auth('refresh_token',{refresh_token:ses.r}).catch(e=>{if(e.code==='not_granted'){ses=null;put('own-session')}throw e}).finally(()=>busy=null));return ses.a};
const api=async(path,o={},own)=>{const t=own?await token():key;const r=await fetch(url+path,{...o,headers:{apikey:key,...(t!==key||!key.startsWith('sb_')?{authorization:'Bearer '+t}:{}),...o.headers}}).catch(()=>{throw fail('unavailable')});if(!r.ok)throw fail(r.status===401||r.status===403?'not_granted':r.status<500?'invalid_argument':'unavailable',await r.text());return r};
const snap=k=>({docs:Object.entries(items[k]||{}).map(([id,d])=>({id,exists:true,data:()=>d})),docChanges:()=>[1],metadata:{fromCache:!fresh}});
const fire=k=>{for(const s of subs)if(!k||s.k===k)s.f(snap(s.k))};
const load=async()=>{const l=await(await api('/rest/v1/items?select=kind,id,data')).json(),n={};for(const x of l)(n[x.kind]??={})[x.id]=x.data;const same=fresh&&JSON.stringify(n)===JSON.stringify(items);items=n;fresh=true;put('shop-items',n);if(!same)fire()};
const at=(k,id)=>`/rest/v1/items?kind=eq.${k}&id=eq.${encodeURIComponent(id)}`;
const db={collection:k=>({onSnapshot(f){subs.push({k,f});if(items[k]||fresh)setTimeout(()=>f(snap(k)))}}),
 doc:p=>{const[k,id]=p.split('/');return{
  async get(){const l=await(await api(at(k,id)+'&select=data')).json();return{exists:!!l.length,data:()=>l[0]?.data}},
  async set(v){await api('/rest/v1/items',{method:'POST',headers:{'content-type':'application/json',prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({kind:k,id,data:v})},true);(items[k]??={})[id]=v;put('shop-items',items);fire(k)},
  async delete(){await api(at(k,id),{method:'DELETE'},true);if(items[k])delete items[k][id];put('shop-items',items);fire(k)}}},
 signOut:()=>{ses=null;put('own-session');location.hash='all';location.reload()}};
if(!ses)delete db.signOut;
const assets={async upload(b){const id=crypto.randomUUID();await api('/storage/v1/object/pics/'+id,{method:'POST',headers:{'content-type':b.type,'cache-control':'max-age=31536000'},body:b},true);return{id}}};
window.claude={use:async n=>!url?null:n==='db'?db:n==='assets'&&ses?assets:null};
if(url){const again=()=>load().catch(()=>{});again();document.addEventListener('visibilitychange',()=>{if(!document.hidden)again()});addEventListener('online',again)}

// ---- the owner's way in: #owner
const css=document.createElement('style');css.textContent=`#login label{display:grid;gap:4px;font-weight:700;font-size:15px;margin-top:12px}#login input{width:100%;min-height:50px;padding:9px 13px;border:1px solid #cfd4e3;border-radius:13px;font:500 16px Tajawal,sans-serif;direction:ltr;text-align:right}#login input:focus{outline:3px solid var(--gold)}#login .er{color:#b3261e;font-weight:700;min-height:24px;margin:8px 0}#login button+button{margin-top:8px;background:#fff;color:var(--blue);border:1px solid #cfd4e3}
#inst{display:flex;align-items:center;gap:12px;margin:14px 0 6px;padding:12px;background:var(--blue);color:#fff;border-radius:18px}#inst img{width:48px;height:48px;border-radius:12px}#inst b{display:block;font-size:16.5px;line-height:1.35}#inst span{font-size:14.5px;line-height:1.4;display:block}#inst div{flex:1}#inst button{min-height:44px;padding:0 16px;border-radius:13px;background:var(--gold);color:#101c4a;font-weight:800}`;document.head.append(css);
const login=first=>{let d=$('#login');if(!d){d=document.createElement('dialog');d.id='login';d.className='sheet';d.setAttribute('aria-labelledby','hl');document.body.append(d);d.addEventListener('close',()=>{if(boss&&!ses)return setTimeout(()=>login(false));if(location.hash==='#owner'&&!ses)location.hash='all'})}
 d.innerHTML=`<h2 id="hl">${first?'أول دخول للوحة التحكم':'دخول لوحة التحكم'}</h2><form novalidate>${first?'<label>رمز التفعيل<input name="code" autocomplete="off" inputmode="numeric"></label>':''}<label>البريد الإلكتروني<input name="email" type="email" autocomplete="username"></label><label>${first?'اختر كلمة سر، 8 أحرف أو أكثر':'كلمة السر'}<input name="pass" type="password" autocomplete="${first?'new-password':'current-password'}"></label><p class="er" role="alert"></p><button type="submit">${first?'فعّل وادخل':'دخول'}</button><button type="button">${first?'عندي حساب':'أول مرة؟ عندي رمز تفعيل'}</button></form>`;
 const f=d.querySelector('form'),er=t=>f.querySelector('.er').textContent=t;f.querySelector('[type=button]').onclick=()=>login(!first);
 f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('[type=submit]'),email=f.email.value.trim(),password=f.pass.value;if(!/^\S+@\S+\.\S+$/.test(email))return er('اكتب البريد الإلكتروني صح.');if(password.length<8)return er('كلمة السر 8 أحرف أو أكثر.');b.disabled=true;er('');
  try{if(first){const r=await fetch(url+'/functions/v1/owner-setup',{method:'POST',headers:{'content-type':'application/json',apikey:key},body:JSON.stringify({code:f.code.value.replace(/[٠-٩]/g,x=>'٠١٢٣٤٥٦٧٨٩'.indexOf(x)).trim(),email,password})});if(!r.ok){b.disabled=false;return er(r.status===403?'رمز التفعيل غلط أو انتهى.':'ما ضبط التفعيل. جرّب مرة ثانية.')}}
   await auth('password',{email,password});location.reload()}catch(x){b.disabled=false;er(x.code==='not_granted'?'البريد أو كلمة السر غلط.':'ما فيه اتصال. جرّب مرة ثانية.')}};
 if(!d.open)d.showModal()};
const own=()=>{if(url&&(boss||location.hash==='#owner')&&!ses)login(false)};addEventListener('hashchange',own);addEventListener('DOMContentLoaded',own);

// ---- on the phone's home screen, and without internet
// once: drop the product pages kept before 2026-12-31, which stood still on iPhones with Reduce Motion
if(!apk&&self.caches&&get('pages-kept')!==2)caches.open('khanjar-1').then(async c=>{let n=0;for(const r of await c.keys())if(/[^/]\.html$/.test(new URL(r.url).pathname))n+=await c.delete(r);put('pages-kept',2);const f=n&&$('#view iframe');if(f)f.src=f.getAttribute('src')}).catch(()=>{});
if(!apk&&'serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
const inApp=apk||matchMedia('(display-mode: standalone)').matches||navigator.standalone||window!==top,ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;let ask=null;
const offer=()=>{if(inApp||$('#inst')||!(ask||ios))return;const d=document.createElement('div');d.id='inst';d.innerHTML=`<img src="icons/192.png" alt=""><div><b>ثبّت التطبيق على جوالك</b><span>${ask?'يفتح بضغطة، وحتى بدون إنترنت.':'اضغط زر المشاركة تحت، ثم "إضافة إلى الشاشة الرئيسية".'}</span></div>${ask?'<button>ثبّت</button>':''}`;$('#home').prepend(d);const b=d.querySelector('button');if(b)b.onclick=async()=>{const a=ask;ask=null;await a.prompt();d.remove()}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;offer()});addEventListener('appinstalled',()=>$('#inst')?.remove());addEventListener('DOMContentLoaded',offer);
}
