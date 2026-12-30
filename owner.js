// The owner's panel, opened at #owner by page.html. It writes one database document per item:
// products, cats, branches, contacts (over the built list, or a new item) and texts/home.
window.ownerPanel=(()=>{
let box,shop,tab='products',cat='',word='',edit=null;
const T={products:'المنتجات',cats:'الأقسام',branches:'الفروع',contacts:'التواصل',texts:'الترحيب'},ONE={products:'منتج',cats:'قسم',branches:'فرع',contacts:'رقم'};
const F={
 products:[['name','اسم المنتج',1],['model','رقم الموديل',0,'ltr'],['cat','القسم',1,'cat'],['text','وصف قصير تحت الاسم',0,'area'],['more','تفاصيل المنتج',0,'area','new'],['words','كلمات تساعد في البحث، مثل رقم المحل']],
 cats:[['name','اسم القسم',1]],
 branches:[['name','اسم الفرع',1],['place','المنطقة'],['phone','رقم الهاتف',0,'tel'],['hours','الدوام',0,'area'],['map','رابط الموقع في خرائط جوجل',0,'url']],
 contacts:[['name','العنوان، مثل: واتساب المبيعات',1],['kind','النوع',1,'kind'],['value','الرقم أو عنوان الموقع',1,'ltr']],
 texts:[['title','جملة الترحيب',1],['sub','الوصف تحتها',0,'area']]};
const css=`#own{min-height:100dvh;background:#F5F6FA}#own .bar{position:sticky;top:0;z-index:5}
#own .tabs{display:flex;gap:5px;overflow-x:auto;padding:12px 0;scrollbar-width:none}#own .tabs button{flex:none;flex:1 0 auto;min-height:44px;padding:0 7px;border-radius:14px;background:#fff;border:1px solid var(--line);color:var(--blue);font-weight:700;font-size:15px}#own .tabs .on{background:var(--blue);border-color:var(--blue);color:#fff}
#own .tools{display:grid;gap:8px;margin-bottom:12px}#own .two{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}
.oi{width:100%;min-height:48px;padding:9px 13px;border:1px solid #cfd4e3;border-radius:13px;background:#fff;color:var(--ink);font:500 16px/1.5 Tajawal,Tahoma,sans-serif}.oi:focus{outline:3px solid var(--gold);outline-offset:0}
.ob{min-height:46px;padding:0 16px;border-radius:13px;background:var(--blue);color:#fff;font-weight:700;font-size:15.5px;white-space:nowrap;transition:transform .22s ease}.ob:active{transform:scale(.97)}.ob.lt{background:#fff;color:var(--blue);border:1px solid #cfd4e3}.ob.no{background:#fff;color:#b3261e;border:1px solid #e3b9b6}.ob:disabled{opacity:.55}
#own ol{list-style:none;margin:0;padding:0 0 40px;display:grid;gap:8px}@media(min-width:900px){#own ol{grid-template-columns:1fr 1fr}}
#own li{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:6px;background:#fff;border:1px solid #e6e9f2;border-radius:16px;padding:7px}
#own .ro{display:flex;align-items:center;gap:11px;text-align:start;background:none;color:inherit;padding:0;min-height:58px;width:100%}#own .ro img{flex:none;width:58px;height:58px;object-fit:contain;border-radius:11px;background:#F1F3F9}#own .ro b{display:block;color:var(--blue);font-size:16px;line-height:1.35}#own .ro small{display:block;font-size:14px;line-height:1.4;color:var(--soft)}
#own .hid{opacity:.62}#own .ro i{font-style:normal;font-weight:700;color:#8a5a00}
#own .mv{display:flex;gap:4px}#own .mv button{width:44px;height:44px;border-radius:12px;background:#F1F3F9;color:var(--blue)}#own .mv button:disabled{opacity:.3}#own .mv svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
#own .say{padding:4px 0 12px;color:var(--soft);font-size:15px}
#ed form{display:flex;flex-direction:column;min-height:0;gap:12px}#ed .in{overflow-y:auto;display:grid;gap:12px;padding:4px}#ed label{display:grid;gap:4px;font-weight:700;font-size:15px;color:var(--ink)}#ed textarea{min-height:84px;resize:vertical}
#ed .pc{display:flex;align-items:center;gap:12px}#ed .pc img{width:96px;height:96px;object-fit:contain;border-radius:14px;background:#F1F3F9}#ed .pc input{position:absolute;opacity:0;width:1px;height:1px}#ed .pc label{display:inline-grid;place-items:center;cursor:pointer}#ed .pc input:focus-visible+label{outline:3px solid var(--gold)}
#ed .ck{display:flex;align-items:center;gap:10px;min-height:44px}#ed .ck input{width:24px;height:24px;accent-color:var(--blue)}
#ed .act{display:grid;grid-template-columns:1fr 1fr;gap:8px}#ed .act button{width:auto;height:auto;min-height:48px}#ed .act .no{grid-column:1/-1;background:#fff;color:#b3261e}#ed .act .lt{background:#fff;color:var(--blue)}#ed .er{color:#b3261e;font-weight:700;font-size:15px}#ed .er:empty{display:none}
#toast{position:fixed;z-index:30;inset-inline:16px;bottom:calc(22px + env(safe-area-inset-bottom));margin:auto;width:fit-content;max-width:calc(100% - 32px);padding:12px 18px;border-radius:14px;background:#0b1438;color:#fff;font-weight:700}`;
const up='<path d="M6 14l6-6 6 6"/>',down='<path d="M6 10l6 6 6-6"/>';
let tt;const toast=t=>{let e=document.getElementById('toast');if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status');document.body.append(e)}e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,2600)};
const why=e=>e?.code==='quota_exceeded'?'المساحة امتلت، ما انحفظ.':e?.code==='invalid_argument'||e?.code==='not_granted'?'ما عندك صلاحية تعديل من هذا الحساب.':'ما انحفظ. تأكد من الإنترنت وجرّب مرة ثانية.';
// the newest saved copy first, so a change made on another device stays
const put=async(k,id,patch)=>{const ref=shop.db.doc(k+'/'+id),now=await ref.get(),v={...(now.exists?now.data():{}),...patch};for(const x in v)if(v[x]===undefined||v[x]===null)delete v[x];await ref.set(v)};
const {esc}={esc:t=>shop.esc(t)};
const rows=()=>{let l=shop.LIST(tab,true);if(tab==='products'){if(cat)l=l.filter(p=>p.cat===cat);const w=word.trim().toLowerCase();if(w)l=l.filter(p=>[p.name,p.model,p.words,p.id].join(' ').toLowerCase().includes(w))}return l};
const list=()=>{const ol=box.querySelector('ol');if(!ol)return;const l=rows(),ps=shop.LIST('products',true),cs=Object.fromEntries(shop.LIST('cats',true).map(c=>[c.id,c.name])),mv=!word&&(tab!=='products'||cat);
 const sub=x=>tab==='products'?[x.model,cat?'':cs[x.cat]].filter(Boolean).join(' · '):tab==='cats'?ps.filter(p=>p.cat===x.id&&!p.hidden).length+' منتج ظاهر':tab==='branches'?[x.place,x.phone].filter(Boolean).join(' · '):x.value;
 ol.innerHTML=l.map((x,i)=>`<li class="${x.hidden?'hid':''}"><button class="ro" data-id="${esc(x.id)}">${tab==='products'||tab==='cats'?`<img loading="lazy" alt="" src="${tab==='cats'?shop.catPic(x,ps):shop.pic(x)}">`:''}<span><b>${esc(x.name)}</b><small>${x.hidden?'<i>مخفي</i> · ':''}<bdi>${esc(sub(x))}</bdi></small></span></button>${mv?`<span class="mv"><button data-mv="-1" data-i="${i}" aria-label="قدّم ${esc(x.name)}"${i?'':' disabled'}>${shop.ic(up)}</button><button data-mv="1" data-i="${i}" aria-label="أخّر ${esc(x.name)}"${i<l.length-1?'':' disabled'}>${shop.ic(down)}</button></span>`:''}</li>`).join('')||'<li><span style="padding:12px">ما فيه نتيجة.</span></li>'};
const page=()=>{const p=tab==='products';
 box.innerHTML=`<div class="bar"><a class="back" href="#all" aria-label="رجوع إلى صفحة العملاء">${shop.ic(shop.I.back)}</a><h1>مختبر الخنجر غاليري<small>أي تعديل تحفظه يظهر في الصفحة على طول</small></h1>${shop.db.signOut?'<button class="back" id="oOut" style="width:auto;padding:0 13px;margin-inline-start:auto;color:#fff;font-weight:700">خروج</button>':''}</div><div class="w"><div class="tabs" role="tablist">${Object.entries(T).map(([k,n])=>`<button role="tab" aria-selected="${k===tab}" class="${k===tab?'on':''}" data-tab="${k}">${n}</button>`).join('')}</div>
 ${tab==='texts'?'<p class="say">الكلام اللي يشوفه العميل فوق في الصفحة الرئيسية.</p><button class="ob" id="oText">عدّل الترحيب</button>':`<div class="tools">${p?`<input class="oi" id="oFind" type="search" placeholder="ابحث باسم المنتج أو الموديل" aria-label="ابحث في المنتجات" value="${esc(word)}">`:''}<div class="two">${p?`<select class="oi" id="oCat" aria-label="القسم"><option value="">كل الأقسام</option>${shop.LIST('cats',true).map(c=>`<option value="${esc(c.id)}"${c.id===cat?' selected':''}>${esc(c.name)}</option>`).join('')}</select>`:`<span></span>`}<button class="ob" id="oNew">+ ${ONE[tab]} جديد</button></div></div>${p&&!cat?'<p class="say">اختر قسم عشان ترتّب منتجاته بالأسهم.</p>':''}<ol></ol>`}</div>`;list()};
// ---- one item
const form=(k,id)=>{const t=k==='texts',x=t?{id:'home',...shop.BASE.texts.home,...shop.OVER.texts.home}:id?shop.LIST(k,true).find(y=>y.id===id):{added:true,cat:cat||undefined,kind:'wa'};if(!x)return;
 const isNew=!t&&!id,key=k+'/'+(id||'new'),pics=k==='products'||k==='cats';edit={k,id:t?'home':id,x,isNew,img:undefined,blob:null,key};
 let d={};try{const s=JSON.parse(localStorage.getItem('own-draft'));if(s?.key===key)d=s.v}catch{}
 const val=n=>d[n]??x[n]??'',f=F[k].filter(a=>a[4]!=='new'||x.added);let D=document.getElementById('ed');if(!D){D=document.createElement('dialog');D.id='ed';D.className='sheet';D.setAttribute('aria-labelledby','edh');document.body.append(D);D.addEventListener('cancel',drop)}
 const fld=([n,l,,ty])=>{const a=`class="oi" id="f-${n}" name="${n}"`;return`<label for="f-${n}">${l}${ty==='area'?`<textarea ${a}>${esc(val(n))}</textarea>`:ty==='cat'?`<select ${a}><option value="">اختر القسم</option>${shop.LIST('cats',true).map(c=>`<option value="${esc(c.id)}"${c.id===val(n)?' selected':''}>${esc(c.name)}</option>`).join('')}</select>`:ty==='kind'?`<select ${a}>${[['wa','واتساب'],['tel','اتصال'],['web','موقع']].map(([v,m])=>`<option value="${v}"${v===val(n)?' selected':''}>${m}</option>`).join('')}</select>`:`<input ${a} value="${esc(val(n))}"${ty==='tel'?' inputmode="tel" dir="ltr"':ty==='url'?' inputmode="url" dir="ltr" placeholder="https://"':ty==='ltr'?' dir="ltr"':''} autocomplete="off">`}</label>`};
 const ch=!isNew&&!!shop.OVER[k][edit.id];
 D.innerHTML=`<h2 id="edh">${isNew?ONE[k]+' جديد':t?'الترحيب':'تعديل '+ONE[k]}</h2><form novalidate><div class="in">${pics?`<div class="pc"><img id="edp" alt="الصورة الحالية" src="${isNew?shop.pic(null):k==='cats'?shop.catPic(x,shop.LIST('products',true)):shop.pic(x)}"><input type="file" id="edf" accept="image/*"><label class="ob lt" for="edf">غيّر الصورة</label></div>`:''}${f.map(fld).join('')}${t?'':`<label class="ck"><input type="checkbox" id="f-hidden"${(d.hidden??x.hidden)?' checked':''}>مخفي عن العملاء</label>`}</div><p class="er" role="alert"></p><div class="act"><button class="ob" type="submit">حفظ</button><button class="ob lt" type="button" data-x="close">إلغاء</button>${isNew?'':x.added?'<button class="ob no" type="button" data-x="del">حذف نهائي</button>':ch?'<button class="ob no" type="button" data-x="del">رجّع الأصلي</button>':''}</div></form>`;
 D.showModal()};
const vals=()=>{const v={};for(const[n]of F[edit.k]){const e=document.getElementById('f-'+n);if(e)v[n]=e.value.trim()}const h=document.getElementById('f-hidden');if(h)v.hidden=h.checked;return v};
const drop=()=>{try{localStorage.removeItem('own-draft')}catch{}edit=null};
const err=t=>{const e=document.querySelector('#ed .er');if(e)e.textContent=t};
// photos are made smaller on the phone before they are sent; a cut-out keeps its clear background
const small=async f=>{const b=await createImageBitmap(f),z=Math.min(1,900/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*z);c.height=Math.round(b.height*z);c.getContext('2d').drawImage(b,0,0,c.width,c.height);return new Promise((r,n)=>c.toBlob(o=>o?r(o):n(Error('pic')),'image/webp',.88))};
const save=async()=>{const e=edit,v=vals(),bad=F[e.k].find(([n,,must])=>must&&n in v&&!v[n]);if(bad)return err('اكتب '+bad[1]+'.');
 if(e.k==='branches'&&v.map&&!/^https:\/\//.test(v.map))return err('رابط الخريطة يبدأ بـ https://');
 if((e.k==='branches'&&v.phone||e.k==='contacts'&&v.kind!=='web')&&!/[0-9٠-٩]{3}/.test((v.phone||v.value).replace(/[\s-]/g,'')))return err('الرقم ناقص.');
 const b=document.querySelector('#ed [type=submit]');b.disabled=true;b.textContent='يحفظ';err('');
 try{if(e.blob){const a=await shop.assets.upload(e.blob);v.img=a.id}
  const id=e.id||e.k[0]+Date.now().toString(36);
  if(e.isNew||e.k==='products'&&v.cat!==e.x.cat)v.order=Math.max(0,...shop.LIST(e.k,true).map(y=>y.order))+10;
  await put(e.k,id,v);document.getElementById('ed').close();drop();toast('انحفظ')}
 catch(x){b.disabled=false;b.textContent='حفظ';err(why(x))}};
const del=async b=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent=edit.x.added?'متأكد؟ اضغط مرة ثانية للحذف':'متأكد؟ بترجع كل تعديلاتك عليه';return}
 if(edit.k==='cats'&&shop.LIST('products',true).some(p=>p.cat===edit.id)&&edit.x.added)return err('انقل منتجات القسم إلى قسم ثاني قبل الحذف.');
 b.disabled=true;const added=edit.x.added;try{await shop.db.doc(edit.k+'/'+edit.id).delete();document.getElementById('ed').close();drop();toast(added?'انحذف':'رجع الأصلي')}catch(x){b.disabled=false;err(why(x))}};
const move=async(i,d)=>{const l=rows(),x=l[i],j=i+d,a=l[j],b=l[j+d];if(!a)return;for(const m of box.querySelectorAll('.mv button'))m.disabled=true;try{await put(tab,x.id,{order:(a.order+(b?b.order:a.order+d*20))/2});toast('تغيّر الترتيب')}catch(e){toast(why(e))}list()};
const wire=()=>{const st=document.createElement('style');st.textContent=css;document.head.append(st);
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab){tab=b.dataset.tab;page();scrollTo(0,0)}else if(b.id==='oOut')shop.db.signOut();else if(b.id==='oNew'||b.id==='oText'||b.dataset.id){if(!shop.ready.has(tab))return toast('لحظة، البيانات تتحمّل');form(tab,b.dataset.id)}else if(b.dataset.mv){if(shop.ready.has(tab))move(+b.dataset.i,+b.dataset.mv)}});
 box.addEventListener('input',e=>{if(e.target.id==='oFind'){word=e.target.value;list()}});box.addEventListener('change',e=>{if(e.target.id==='oCat'){cat=e.target.value;page()}});
 document.addEventListener('click',e=>{const b=e.target.closest('#ed [data-x]');if(!b||!edit)return;if(b.dataset.x==='close'){document.getElementById('ed').close();drop()}else del(b)});
 document.addEventListener('submit',e=>{if(e.target.closest('#ed')){e.preventDefault();if(edit)save()}});
 document.addEventListener('input',e=>{if(edit&&e.target.closest?.('#ed')&&e.target.type!=='file'){err('');try{localStorage.setItem('own-draft',JSON.stringify({key:edit.key,v:vals()}))}catch{}}});
 document.addEventListener('change',async e=>{if(e.target.id!=='edf'||!e.target.files[0]||!edit)return;const at=edit;try{at.blob=await small(e.target.files[0]);if(edit===at)document.getElementById('edp').src=URL.createObjectURL(at.blob);err('')}catch{err('ما قدرت أفتح هذه الصورة. جرّب صورة JPG أو PNG.')}})};
return(b,s)=>{const first=!box;box=b;shop=s;if(first)wire();shop.changed=()=>{if(!box.hidden)list()};shop.lost=()=>toast('انقطع الاتصال بالبيانات. افتح الصفحة من جديد.');page()};
})();
