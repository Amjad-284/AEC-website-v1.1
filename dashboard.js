/* TEMPORARY local admin dashboard (embedded in the main page) – remove dashboard.js, backup.js, dashboard.css and their <script>/<link> tags for production */
(function(){
const A=AEC,ic=A.ic,$=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let D=A.get(),lang=A.ls.getItem('aec_lang')||'ar',tab='general',ed=null,R=null;
const I=()=>lang=='ar'?0:1;
const U={title:['لوحة التحكم المؤقتة','Temporary admin dashboard'],site:['عرض الموقع','View site'],lang:['English','العربية'],
general:['الإعدادات العامة','General'],stats:['الإحصائيات','Statistics'],projects:['المشاريع','Projects'],contacts:['التواصل','Contact'],certs:['الشهادات','Certificates'],colors:['المظهر والألوان','Appearance'],backup:['النسخ الاحتياطي','Backup'],
add:['إضافة','Add'],edit:['تعديل','Edit'],del:['حذف','Delete'],save:['حفظ','Save'],cancel:['إلغاء','Cancel'],cover:['غلاف','Cover'],rm:['إزالة','Remove'],
confDel:['هل تريد حذف هذا العنصر؟','Delete this item?'],saved:['تم الحفظ','Saved'],
logo:['الشعار (استبدال)','Logo (replace)'],imgs:['صور المشروع (الأولى = الغلاف)','Project images (first = cover)'],file:['ملف الشهادة (صورة أو PDF)','Certificate file (image or PDF)'],none:['لا توجد عناصر','No items'],
exp:['تصدير نسخة احتياطية (ZIP)','Export backup (ZIP)'],imp:['استيراد نسخة احتياطية','Import backup'],reset:['إعادة البيانات التجريبية','Restore sample data'],resetC:['سيتم استبدال المحتوى الحالي بالبيانات التجريبية. تأكد من تصدير نسخة احتياطية أولاً. متابعة؟','This replaces current content with sample data. Export a backup first. Continue?'],
impC:['سيتم استبدال كل المحتوى الحالي بمحتوى النسخة. هل تريد المتابعة؟','This will overwrite ALL current content with the backup. Continue?'],imported:['تم الاستيراد','Imported'],
bnote:['البيانات محفوظة في هذا المتصفح فقط (LocalStorage وIndexedDB) ولا تتزامن بين الأجهزة، وقد تُمسح بتنظيف المتصفح. صدّر نسخة احتياطية بانتظام. على file:// قد تختلف مساحة التخزين بين المتصفحات.','Data lives only in this browser (LocalStorage + IndexedDB), is not synced across devices and may be cleared by the browser. Export backups regularly. Under file:// storage can differ between browsers.'],
resetColors:['استعادة الألوان الافتراضية','Reset colors'],req:['الاسم/العنوان مطلوب','A name/title is required']};
const u=k=>U[k][I()];
const LB={name_ar:['اسم المكتب (عربي)','Company name (Arabic)'],name_en:['اسم المكتب (إنجليزي)','Company name (English)'],tag_ar:['الوصف تحت الاسم (عربي)','Sidebar tagline (Arabic)'],tag_en:['الوصف تحت الاسم (إنجليزي)','Sidebar tagline (English)'],eyebrow_ar:['عنوان صغير (عربي)','Eyebrow (Arabic)'],eyebrow_en:['عنوان صغير (إنجليزي)','Eyebrow (English)'],hero_title_ar:['العنوان الرئيسي (عربي)','Hero heading (Arabic)'],hero_title_en:['العنوان الرئيسي (إنجليزي)','Hero heading (English)'],hero_hl_ar:['السطر المميز (عربي)','Hero highlight (Arabic)'],hero_hl_en:['السطر المميز (إنجليزي)','Hero highlight (English)'],hero_text_ar:['وصف الواجهة (عربي)','Hero description (Arabic)'],hero_text_en:['وصف الواجهة (إنجليزي)','Hero description (English)'],footer_ar:['نص التذييل (عربي)','Footer (Arabic)'],footer_en:['نص التذييل (إنجليزي)','Footer (English)'],notice_ar:['ملاحظة التذييل (عربي)','Footer notice (Arabic)'],notice_en:['ملاحظة التذييل (إنجليزي)','Footer notice (English)'],
icon:['الأيقونة','Icon'],value:['الرقم / القيمة','Number / value'],label_ar:['التسمية (عربي)','Label (Arabic)'],label_en:['التسمية (إنجليزي)','Label (English)'],
desc_ar:['الوصف (عربي)','Description (Arabic)'],desc_en:['الوصف (إنجليزي)','Description (English)'],cat_ar:['التصنيف (عربي)','Category (Arabic)'],cat_en:['التصنيف (إنجليزي)','Category (English)'],year:['السنة / التاريخ','Year / date'],loc_ar:['الموقع (عربي)','Location (Arabic)'],loc_en:['الموقع (إنجليزي)','Location (English)'],extra_ar:['معلومات إضافية (عربي)','Additional info (Arabic)'],extra_en:['معلومات إضافية (إنجليزي)','Additional info (English)'],featured:['مشروع مميز','Featured project'],
type:['النوع','Type'],val:['الرقم / الحساب المعروض','Displayed number / account'],url:['الرابط (اختياري للهاتف/واتساب)','URL (optional for phone/WhatsApp)'],
title_ar:['العنوان (عربي)','Title (Arabic)'],title_en:['العنوان (إنجليزي)','Title (English)'],org_ar:['الجهة المصدرة (عربي)','Issuer (Arabic)'],org_en:['الجهة المصدرة (إنجليزي)','Issuer (English)'],issue:['تاريخ الإصدار','Issue date'],exp:['تاريخ الانتهاء (اختياري)','Expiry date (optional)'],
primary:['اللون الأساسي','Primary'],secondary:['اللون الثانوي','Secondary'],side:['خلفية الشريط الجانبي','Sidebar background'],bg:['خلفية الموقع','Website background'],accent:['لون التمييز','Accent'],card:['خلفية البطاقات','Card background'],text:['لون النص','Text'],border:['لون الحدود','Borders']};
const l=k=>LB[k]?LB[k][I()]:k;
const ICONS=Object.keys(A.I);
const SC={stats:[['icon','sel',ICONS],['value'],['label_ar'],['label_en']],
projects:[['name_ar'],['name_en'],['cat_ar'],['cat_en'],['year'],['featured','chk'],['loc_ar'],['loc_en'],['desc_ar','area'],['desc_en','area'],['extra_ar','area'],['extra_en','area'],['imgs','imgs']],
contacts:[['type','sel',['phone','whatsapp','linkedin','facebook','other']],['icon','sel',ICONS],['label_ar'],['label_en'],['val'],['url']],
certs:[['title_ar'],['title_en'],['org_ar'],['org_en'],['issue','date'],['exp','date'],['desc_ar','area'],['desc_en','area'],['file','file']]};
const NM={stats:o=>(o.value+' · '+(lang=='ar'?o.label_ar:o.label_en)),projects:o=>lang=='ar'?o.name_ar:o.name_en,contacts:o=>(lang=='ar'?o.label_ar:o.label_en)+' — '+o.val,certs:o=>lang=='ar'?o.title_ar:o.title_en};
const NEW={stats:()=>({icon:'star',value:'0',label_ar:'',label_en:''}),projects:()=>({name_ar:'',name_en:'',desc_ar:'',desc_en:'',cat_ar:'',cat_en:'',year:String(new Date().getFullYear()),loc_ar:'',loc_en:'',extra_ar:'',extra_en:'',featured:false,imgs:[]}),contacts:()=>({type:'phone',icon:'phone',label_ar:'',label_en:'',val:'',url:''}),certs:()=>({title_ar:'',title_en:'',org_ar:'',org_en:'',issue:'',exp:'',desc_ar:'',desc_en:'',file:''})};
const save=()=>{A.save(D);toast(u('saved'))};
function toast(m){const e=document.createElement('div');e.className='msg';e.textContent=m;document.body.appendChild(e);setTimeout(()=>e.remove(),1800)}
const inp=(k,v,type,at)=>`<label>${l(k)}</label><input ${at||'data-k'}="${k}" type="${type||'text'}" value="${esc(v)}">`;
function main(){if(A.blocked&&!document.getElementById('bw'))setTimeout(()=>{const w=document.createElement('div');w.id='bw';w.className='warn';w.textContent=lang=='ar'?'تنبيه: المتصفح يمنع التخزين المحلي، لن تُحفظ التغييرات. جرّب Chrome/Edge أو صدّر نسخة احتياطية.':'Warning: this browser blocks local storage, changes will NOT persist. Try Chrome/Edge.';const x=document.querySelector('.wrap');x&&x.prepend(w)},0);
 const tabs=['general','stats','projects','contacts','certs','colors','backup'];
 R.innerHTML=`<div class="wrap"><div class="tabs">${tabs.map(x=>`<button data-t="${x}" class="${x==tab?'on':''}">${u(x)}</button>`).join('')}</div><div id="pn" class="card pad"></div></div>`;

 document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;ed=null;main()});panel()}
function panel(){const p=$('#pn');
 if(tab=='general')general(p);else if(tab=='colors')colors(p);else if(tab=='backup')backup(p);else if(ed)form(p);else lst(p);A.hydrate(p)}
function general(p){const s=D.settings,keys=Object.keys(LB).filter(k=>/^(name|tag|eyebrow|hero_title|hero_hl|hero_text|footer|notice)_/.test(k));
 p.innerHTML=`<label>${u('logo')}</label><div style="display:flex;gap:14px;align-items:center"><div class="logo-box" style="width:90px;height:90px"><img data-m="${esc(s.logo)}" alt=""></div><input type="file" id="lf" accept="image/*"></div><div class="fg">${keys.map(k=>`<div>${k.startsWith('hero_text')?`<label>${l(k)}</label><textarea data-k="${k}">${esc(s[k])}</textarea>`:inp(k,s[k])}</div>`).join('')}</div>`;
 p.querySelectorAll('[data-k]').forEach(e=>e.oninput=()=>{s[e.dataset.k]=e.value;A.save(D)});
 $('#lf').onchange=async e=>{const f=e.target.files[0];if(!f)return;s.logo=await A.putMedia(f);save();panel()}}
function colors(p){const c=D.colors;p.innerHTML=`<div class="fg">${Object.keys(c).map(k=>`<div><label>${l(k)}</label><input type="color" data-c="${k}" value="${c[k]}"></div>`).join('')}</div><button class="btn" id="rc" style="margin-top:16px">${u('resetColors')}</button>`;
 p.querySelectorAll('[data-c]').forEach(e=>e.oninput=()=>{c[e.dataset.c]=e.value;A.theme();A.save(D)});
 $('#rc').onclick=()=>{D.colors=A.defaults().colors;A.save(D);A.theme();panel()}}
function lst(p){const a=D[tab];p.innerHTML=`<button class="btn p" id="ad">+ ${u('add')}</button><div style="margin-top:10px">${a.length?a.map((o,i)=>`<div class="item">${tab=='projects'?`<img data-m="${esc(o.imgs[0]||'ph:0')}" alt="">`:''}<div class="t">${esc(NM[tab](o))}${o.featured?' ★':''}</div><button class="ib" data-u="${i}">▲</button><button class="ib" data-d="${i}">▼</button><button class="ib" data-e="${i}">${u('edit')}</button><button class="ib d" data-x="${i}">${u('del')}</button></div>`).join(''):`<p class="empty">${u('none')}</p>`}</div>`;
 $('#ad').onclick=()=>{ed={w:NEW[tab](),i:-1};panel()};
 const mv=(i,j)=>{if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];A.save(D);panel()};
 p.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>mv(+b.dataset.u,+b.dataset.u-1));p.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>mv(+b.dataset.d,+b.dataset.d+1));
 p.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{ed={w:JSON.parse(JSON.stringify(a[+b.dataset.e])),i:+b.dataset.e};panel()});
 p.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{if(confirm(u('confDel'))){a.splice(+b.dataset.x,1);save();panel()}})}
function form(p){const w=ed.w;p.innerHTML=`<div class="fg">${SC[tab].map(([k,t,o])=>{
 if(t=='area')return`<div style="grid-column:1/-1"><label>${l(k)}</label><textarea data-f="${k}">${esc(w[k])}</textarea></div>`;
 if(t=='chk')return`<div><label>${l(k)}</label><input type="checkbox" data-f="${k}" ${w[k]?'checked':''}></div>`;
 if(t=='sel')return`<div><label>${l(k)}</label><select data-f="${k}">${o.map(x=>`<option ${x==w[k]?'selected':''}>${x}</option>`).join('')}</select></div>`;
 if(t=='imgs')return`<div style="grid-column:1/-1"><label>${u('imgs')}</label><input type="file" id="fi" accept="image/*" multiple><div class="thumbs">${w.imgs.map((m,i)=>`<div><img data-m="${esc(m)}" alt=""><span><button data-c="${i}">${u('cover')}</button><button data-r="${i}">${u('rm')}</button></span></div>`).join('')}</div></div>`;
 if(t=='file')return`<div style="grid-column:1/-1"><label>${u('file')}</label><input type="file" id="ff" accept="image/*,application/pdf">${w.file&&!w.file.startsWith('ph:')?`<p><a data-m="${esc(w.file)}" target="_blank">${ic('file')} open</a></p>`:''}</div>`;
 return`<div>${inp(k,w[k],t,'data-f')}</div>`}).join('')}</div><div class="btns"><button class="btn p" id="sv">${u('save')}</button><button class="btn" id="cn">${u('cancel')}</button></div>`;
 p.querySelectorAll('[data-f]').forEach(e=>e.oninput=e.onchange=()=>{w[e.dataset.f]=e.type=='checkbox'?e.checked:e.value});
 const fi=$('#fi');if(fi)fi.onchange=async e=>{for(const f of e.target.files)w.imgs.push(await A.putMedia(f));panel()};
 const ff=$('#ff');if(ff)ff.onchange=async e=>{if(e.target.files[0]){w.file=await A.putMedia(e.target.files[0]);panel()}};
 p.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const i=+b.dataset.c;w.imgs.unshift(w.imgs.splice(i,1)[0]);panel()});
 p.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{w.imgs.splice(+b.dataset.r,1);panel()});
 $('#cn').onclick=()=>{ed=null;panel()};
 $('#sv').onclick=()=>{if(!(tab=='stats'?w.label_ar||w.label_en:NM[tab](w)).trim()||(tab=='projects'&&!(w.name_ar||w.name_en))){alert(u('req'));return}
  if(!w.id)w.id=A.uid(tab[0]);ed.i<0?D[tab].push(w):D[tab][ed.i]=w;ed=null;save();panel()}}
function backup(p){
 const ar=lang=='ar',B=(a,b)=>ar?a:b;
 p.innerHTML=`<div class="warn">${u('bnote')}</div>
 <div class="opts">
  <section class="opt a"><span class="oc">A</span><h3>${B('الخيار أ: تنزيل نسخة احتياطية كاملة','OPTION A: DOWNLOAD FULL BACKUP')}</h3>
   <p>${B('لحفظ واستعادة بيئة التطوير بالكامل.','To save and restore the complete development environment.')}</p>
   <ul><li>${B('كل بيانات الموقع (عربي + إنجليزي) والإعدادات والإحصائيات والألوان','All website data (Arabic + English), settings, statistics, colors')}</li><li>${B('كل المشاريع والصور والشهادات وملفات PDF المرفوعة','All projects, images, certificates and uploaded PDFs')}</li><li>${B('المشروع التطويري كاملاً بما فيه لوحة التحكم','The development project including this dashboard')}</li></ul>
   <button class="btn p" id="ex">${B('تنزيل النسخة الاحتياطية الكاملة','DOWNLOAD FULL BACKUP')}</button></section>
  <section class="opt b"><span class="oc">B</span><h3>${B('الخيار ب: تصدير الموقع النهائي (بدون لوحة التحكم)','OPTION B: EXPORT FINAL WEBSITE (WITHOUT ADMIN DASHBOARD)')}</h3>
   <p>${B('موقع مستقل جاهز للنشر على GitHub Pages — لا يحتوي على أي أدوات تحكم أو تعديل.','A separate, ready-to-publish website for GitHub Pages — contains no dashboard and no editing tools.')}</p>
   <ul><li>${B('آخر محتوى محفوظ + الشعار + الألوان + كل الصور والشهادات','Latest saved content + logo + colors + all images and certificates')}</li><li>${B('يعمل بدون إنترنت وبدون LocalStorage','Works offline, no LocalStorage needed')}</li><li>${B('يُنشأ كملف ZIP منفصل — لا يتغير موقع التطوير','Created as a separate ZIP — this development site is not changed')}</li></ul>
   <button class="btn p" id="ws">${B('تصدير الموقع النهائي (بدون لوحة التحكم)','EXPORT FINAL WEBSITE (WITHOUT ADMIN DASHBOARD)')}</button></section>
 </div>
 <div id="bm" aria-live="polite"></div>
 <hr class="sep"><label>${u('imp')}</label><input type="file" id="im" accept=".zip,application/zip"><div class="btns"><button class="btn" id="rs">${u('reset')}</button></div>`;
 const busy=on=>p.querySelectorAll('button,input').forEach(e=>e.disabled=on);
 const show=(r,title)=>{$('#bm').innerHTML=`<div class="rep ${r.ok?'good':'bad'}"><h4>${r.ok?'✓':'✗'} ${title}</h4>${r.name?`<p><b dir="ltr">${esc(r.name)}</b> · ${(r.size/1024).toFixed(0)} KB · ${B('ملفات وسائط: ','media files: ')}${r.media}</p>`:''}<ul>${r.checks.map(c=>`<li class="${c.ok?'ok':c.warn?'wn':'no'}">${c.ok?'✓':c.warn?'!':'✗'} ${esc(ar?c.ar:c.en)}</li>`).join('')}</ul></div>`};
 const run=async(fn,title,wait)=>{busy(true);$('#bm').innerHTML=`<p class="wait">${wait}</p>`;try{const r=await fn();if(r.needConfirm){$('#bm').innerHTML='';const list=r.missing.map(m=>'• '+m.where).join('\n');if(confirm(B('بعض الصور/الملفات المشار إليها غير موجودة في هذا المتصفح:\n','Some referenced images/files are not stored in this browser:\n')+list+B('\n\nهل تريد التصدير مع استبدالها بصورة بديلة (في النسخة المصدّرة فقط)؟','\n\nExport anyway, replacing them with a placeholder (in the exported copy only)?'))){return run(()=>Backup.exportSite({allowMissing:true}),title,wait)}return}
  if(r.ok){Backup.download(r.blob,r.name);show(r,title+B(' — تم التنزيل',' — downloaded'))}else show(r,title+B(' — فشل التحقق، لم يُنزّل أي ملف',' — verification FAILED, nothing was downloaded'))}catch(e){$('#bm').innerHTML=`<div class="rep bad"><h4>✗ ${B('خطأ','Error')}</h4><p>${esc(e.message)}</p></div>`}finally{busy(false)}};
 $('#ex').onclick=()=>run(()=>Backup.exportFull(),B('النسخة الاحتياطية الكاملة','Full backup'),B('جارٍ إنشاء النسخة الاحتياطية والتحقق منها…','Building and verifying the full backup…'));
 $('#ws').onclick=()=>run(()=>Backup.exportSite(),B('الموقع النهائي','Final website'),B('جارٍ إنشاء الموقع النهائي والتحقق منه…','Building and verifying the final website…'));
 $('#im').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const r=await Backup.parse(f);if(!confirm(u('impC')+(r.missing.length?'\n\n'+B('تحذير: بعض الملفات المشار إليها غير موجودة داخل النسخة: ','Warning: referenced files missing inside this backup: ')+r.missing.map(m=>m.where).join('; '):'')))return;await Backup.apply(r);D=A.get();toast(u('imported'));main()}catch(x){alert((ar?'نسخة غير صالحة: ':'Invalid backup: ')+x.message)}};
 $('#rs').onclick=()=>{if(confirm(u('resetC'))){A.reset();D=A.get();main()}}}
A.plugins.push({route:'admin',icon:'settings',label:{ar:'لوحة التحكم',en:'Admin dashboard'},title:{ar:'لوحة التحكم المؤقتة',en:'Temporary admin dashboard'},mount(el){R=el;D=A.get();lang=A.ls.getItem('aec_lang')||'ar';ed=null;main()}});
})();
