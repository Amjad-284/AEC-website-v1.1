/* Public website: i18n, routing, rendering */
(function(){
const A=AEC,ic=A.ic,$=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let D=A.get(),lang=AEC.ls.getItem('aec_lang')||'ar',page='overview',gal=null;
const T={ar:{overview:'نظرة عامة',projects:'المشاريع',contact:'التواصل',certs:'الشهادات',lp:'نسخة محلية',lps:'البيانات محفوظة في هذا المتصفح',demo:'نسخة تجريبية',
t_overview:'نظرة عامة على المكتب',t_projects:'أعمالنا السابقة',t_contact:'التواصل والمواقع الاجتماعية',t_certs:'الشهادات والاعتمادات',
vp:'عرض المشاريع',cu:'تواصل معنا',st:'أرقام المكتب',fp:'مشاريع مميزة',qc:'تواصل سريع',cp:'الشهادات',all:'عرض الكل',cat:'التصنيف',loc:'الموقع',date:'السنة',extra:'معلومات إضافية',
issuer:'الجهة المصدرة',issued:'تاريخ الإصدار',exp:'تاريخ الانتهاء',openf:'فتح الشهادة',none:'لا توجد عناصر بعد.',ch:'قنوات التواصل',cdesc:'اضغط على أي وسيلة للتواصل مباشرة.',pdesc:'اضغط على أي مشروع لعرض التفاصيل والصور.',cdd:'الشهادات المعتمدة للمكتب.',close:'إغلاق'},
en:{overview:'Overview',projects:'Projects',contact:'Contact',certs:'Certificates',lp:'Local project',lps:'Data stays in this browser',demo:'Demo version',
t_overview:'Office overview',t_projects:'Previous work',t_contact:'Contact & social media',t_certs:'Certificates & accreditations',
vp:'View projects',cu:'Contact us',st:'Office in numbers',fp:'Featured projects',qc:'Quick contact',cp:'Certificates',all:'View all',cat:'Category',loc:'Location',date:'Year',extra:'Additional information',
issuer:'Issuing organization',issued:'Issue date',exp:'Expiry date',openf:'Open certificate',none:'Nothing here yet.',ch:'Channels',cdesc:'Tap any channel to reach us directly.',pdesc:'Select a project to view details and photos.',cdd:'Official certificates held by the office.',close:'Close'}};
const t=k=>T[lang][k]||k,L=(o,k)=>o[k+'_'+lang]||o[k+'_'+(lang=='ar'?'en':'ar')]||'';
const href=c=>c.url||(c.type=='phone'?'tel:'+String(c.val).replace(/[^+\d]/g,''):c.type=='whatsapp'?'https://wa.me/'+String(c.val).replace(/\D/g,''):'#');
const ext=c=>/^https?:/.test(href(c))?' target="_blank" rel="noopener"':'';
const NAV=[['overview','grid'],['projects','building'],['contact','phone'],['certs','award']];
function shell(){
 document.documentElement.lang=lang;document.documentElement.dir=lang=='ar'?'rtl':'ltr';A.theme();
 const s=D.settings;document.title=L(s,'name');
 $('#brand').innerHTML=`<div class="logo-box"><img data-m="${esc(s.logo)}" alt=""></div><div><b>${esc(L(s,'name'))}</b><small>${esc(L(s,'tag'))}</small></div>`;
 $('#nav').innerHTML=NAV.map(n=>`<a href="#/${n[0]}" class="${n[0]==page?'on':''}">${ic(n[1])}<span>${t(n[0])}</span></a>`).join('')+A.plugins.map(p=>`<a href="#/${p.route}" class="plug ${page==p.route?'on':''}">${ic(p.icon)}<span>${p.label[lang]}</span></a>`).join('');
 const pub=A.mode=='public';$('#lp').textContent=pub?t('demo'):t('lp');$('#lps').textContent=pub?'':t('lps');
 $('#foot').innerHTML=`<span>${esc(L(s,'footer'))}</span><span>${esc(L(s,'notice'))}</span>`;
 A.hydrate($('#brand'));
}
const head=(ey,title)=>`<div class="top"><div style="display:flex;gap:12px;align-items:center"><button class="menu-btn" id="mb" aria-label="menu">${ic('menu')}</button><div><div class="eyebrow">${esc(ey)}</div><h1>${esc(title)}</h1></div></div><span class="pill"><i class="dot"></i>${t('demo')}</span></div>`;
const projCard=p=>`<button class="card proj" data-p="${p.id}"><div class="im"><img data-m="${esc(p.imgs[0]||'ph:0')}" alt=""><span class="chip">${esc(L(p,'cat'))}</span>${p.featured?`<span class="star">${ic('star')}</span>`:''}</div><div class="pb"><h4>${esc(L(p,'name'))}</h4><div class="meta"><span>${ic('pin')}${esc(L(p,'loc'))}</span><span>${ic('calendar')}${esc(p.year)}</span></div><p>${esc(L(p,'desc'))}</p></div></button>`;
const contactCard=c=>`<a class="card cc" href="${esc(href(c))}"${ext(c)}><span class="ico">${ic(c.icon)}</span><span><b>${esc(L(c,'label'))}</b><small>${esc(c.val)}</small></span></a>`;
const certCard=c=>`<div class="card cert"><span class="ico">${ic('award')}</span><h4>${esc(L(c,'title'))}</h4><div class="meta"><span>${esc(L(c,'org'))}</span></div><div class="meta"><span>${ic('calendar')}${t('issued')}: ${esc(c.issue||'—')}</span>${c.exp?`<span>${t('exp')}: ${esc(c.exp)}</span>`:''}</div><p>${esc(L(c,'desc'))}</p>${c.file?`<a class="btn" data-m="${esc(c.file)}" target="_blank" rel="noopener">${ic('file')}${t('openf')}</a>`:''}</div>`;
const list=(a,f)=>a.length?a.map(f).join(''):`<div class="empty">${t('none')}</div>`;
const views={
overview(){const s=D.settings,feat=D.projects.filter(p=>p.featured).slice(0,3);
 return head(L(s,'eyebrow'),t('t_overview'))+`<section class="hero"><div><div class="tag">✦ ${esc(L(s,'eyebrow'))}</div><h3>${esc(L(s,'hero_title'))}<span>${esc(L(s,'hero_hl'))}</span></h3><p>${esc(L(s,'hero_text'))}</p><div class="btns"><a class="btn p" href="#/projects">${t('vp')} ${ic('arrow').replace('<svg','<svg class="ar"')}</a><a class="btn g" href="#/contact">${t('cu')}</a></div></div><div class="ring"><i></i><i></i><div class="logo-box"><img data-m="${esc(s.logo)}" alt=""></div></div></section>
 <section class="sec"><div class="eyebrow">${t('st')}</div><h2>${t('st')}</h2><div class="grid g4">${list(D.stats,x=>`<div class="card stat"><span class="ico">${ic(x.icon)}</span><div><small>${esc(L(x,'label'))}</small><b>${esc(x.value)}</b></div></div>`)}</div></section>
 <section class="sec"><div class="eyebrow">${t('projects')}</div><h2>${t('fp')}</h2><div class="grid g3">${list(feat,projCard)}</div></section>
 <section class="sec grid g2"><div class="card pad"><div class="eyebrow">${t('contact')}</div><h2>${t('qc')}</h2>${D.contacts.slice(0,4).map(c=>`<a class="row" href="${esc(href(c))}"${ext(c)}><span class="ico">${ic(c.icon)}</span><span><b>${esc(L(c,'label'))}</b><small dir="ltr">${esc(c.val)}</small></span><span class="go">${ic('arrow')}</span></a>`).join('')}</div>
 <div class="card pad"><div class="eyebrow">${t('certs')}</div><h2>${t('cp')}</h2>${D.certs.slice(0,3).map(c=>`<a class="row" href="#/certs"><span class="ico">${ic('award')}</span><span><b>${esc(L(c,'title'))}</b><small>${esc(L(c,'org'))}</small></span><span class="go">${ic('arrow')}</span></a>`).join('')||`<div class="empty">${t('none')}</div>`}</div></section>`},
projects(){return head(t('projects'),t('t_projects'))+`<p style="color:var(--muted);margin:-8px 0 18px">${t('pdesc')}</p><div class="grid g3">${list(D.projects,projCard)}</div>`},
contact(){return head(t('contact'),t('t_contact'))+`<div class="eyebrow">${t('ch')}</div><h2>${t('cdesc')}</h2><div class="grid g3">${list(D.contacts,contactCard)}</div>`},
certs(){return head(t('certs'),t('t_certs'))+`<p style="color:var(--muted);margin:-8px 0 18px">${t('cdd')}</p><div class="grid g3">${list(D.certs,certCard)}</div>`}};
function render(){D=A.get();const h=location.hash.slice(2),pl=A.plugins.find(p=>p.route==h);page=pl?h:Object.prototype.hasOwnProperty.call(views,h)?h:'overview';shell();
 $('#view').innerHTML=pl?head(pl.label[lang],pl.title[lang])+'<div id="plug"></div>':views[page]();A.hydrate();if(pl)pl.mount($('#plug'));$('#side').classList.remove('open');$('#scrim').classList.remove('on');
 const mb=$('#mb');if(mb)mb.onclick=()=>{$('#side').classList.add('open');$('#scrim').classList.add('on')};
 document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>openP(b.dataset.p))}
async function showGal(){const p=gal.p,i=gal.i,n=p.imgs.length;$('#gm').src=await A.url(p.imgs[i]);
 document.querySelectorAll('.th img').forEach((e,j)=>e.classList.toggle('on',j==i));$('.gal .pv').style.display=$('.gal .nx').style.display=n>1?'':'none'}
function openP(id){const p=D.projects.find(x=>x.id==id);if(!p)return;if(!p.imgs.length)p={...p,imgs:['ph:0']};gal={p,i:0};
 $('#mbox').innerHTML=`<button class="mx" id="mx" aria-label="${t('close')}">×</button><div class="gal"><img id="gm" alt=""><button class="pv" aria-label="prev">${ic('left')}</button><button class="nx" aria-label="next">${ic('right')}</button></div><div class="th">${p.imgs.map((m,j)=>`<img data-m="${esc(m)}" data-j="${j}" alt="">`).join('')}</div><div class="mb"><div class="eyebrow">${esc(L(p,'cat'))}</div><h2>${esc(L(p,'name'))}</h2><div class="meta" style="margin:0 0 14px"><span>${ic('pin')}${esc(L(p,'loc'))}</span><span>${ic('calendar')}${esc(p.year)}</span></div><p>${esc(L(p,'desc'))}</p>${L(p,'extra')?`<h4 style="margin:16px 0 4px">${t('extra')}</h4><p>${esc(L(p,'extra'))}</p>`:''}</div>`;
 $('#modal').classList.add('on');A.hydrate($('#mbox'));showGal();
 const go=d=>{gal.i=(gal.i+d+gal.p.imgs.length)%gal.p.imgs.length;showGal()};
 $('.gal .pv').onclick=()=>go(lang=='ar'?1:-1);$('.gal .nx').onclick=()=>go(lang=='ar'?-1:1);
 document.querySelectorAll('.th img').forEach(e=>e.onclick=()=>{gal.i=+e.dataset.j;showGal()});$('#mx').onclick=closeP}
const closeP=()=>$('#modal').classList.remove('on');
document.addEventListener('DOMContentLoaded',()=>{
 $('#langbtn').onclick=()=>{lang=lang=='ar'?'en':'ar';AEC.ls.setItem('aec_lang',lang);render()};
 $('#scrim').onclick=()=>{$('#side').classList.remove('open');$('#scrim').classList.remove('on')};
 $('#modal').onclick=e=>{if(e.target.id=='modal')closeP()};
 document.addEventListener('keydown',e=>{if(!$('#modal').classList.contains('on'))return;if(e.key=='Escape')closeP();if(e.key=='ArrowRight'||e.key=='ArrowLeft'){const d=(e.key=='ArrowRight')==(lang!='ar')?1:-1;gal.i=(gal.i+d+gal.p.imgs.length)%gal.p.imgs.length;showGal()}});
 window.addEventListener('hashchange',render);window.addEventListener('aec:changed',()=>{D=A.get();A.plugins.some(p=>p.route==page)?shell():render()});render()});
})();
