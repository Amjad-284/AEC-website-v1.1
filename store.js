/* AEC shared storage: LocalStorage (structured data) + IndexedDB (uploaded files) */
(function(){
const KEY='aec_data_v1';
const mem=()=>{const m={};return{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)},removeItem:k=>{delete m[k]}}};
let blocked=false;const safe=n=>{try{const x=window[n];x.setItem('_t','1');x.removeItem('_t');return x}catch(e){blocked=true;return mem()}};
const ls=safe('localStorage'),ss=safe('sessionStorage');
const I={grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',building:'M4 21V5l8-3v19M12 9l8 3v9M8 8h1M8 12h1M8 16h1',phone:'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',chat:'M4 20l1.5-4A8 8 0 1112 20a8 8 0 01-4-1z',linkedin:'M4 9h3v11H4zM5.5 4.5a1.5 1.5 0 110 3 1.5 1.5 0 010-3M10 9h3v2c.8-1.4 5-2.5 5 2v7h-3v-6c0-2-3-2-2 0v6h-3z',facebook:'M14 21v-8h3l.5-3H14V8c0-1 .5-1.5 1.5-1.5H18V4h-3a4 4 0 00-4 4v2H8v3h3v8z',award:'M12 3a6 6 0 100 12 6 6 0 000-12zM8.5 14L7 22l5-3 5 3-1.5-8',users:'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3.5 3-5 6-5s6 1.5 6 5M17 11a2.5 2.5 0 100-5M18 15c2 .3 3 1.7 3 4',calendar:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',pin:'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4',link:'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',file:'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6',arrow:'M5 12h14M13 6l6 6-6 6',smile:'M12 21a9 9 0 100-18 9 9 0 000 18zM8 14c1 2 7 2 8 0M9 9.5h.01M15 9.5h.01',menu:'M4 7h16M4 12h16M4 17h16',settings:'M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M6 14v6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7'};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${I[n]||I.link}"/></svg>`;
const ph=n=>{const c=[['#0f2a44','#2392a8'],['#1b2a4a','#5b7cf5'],['#213a3f','#3fb6a8'],['#2b2f4a','#f0a830']][n%4];
const s=`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${c[0]}'/><stop offset='1' stop-color='${c[1]}'/></linearGradient></defs><rect width='800' height='500' fill='url(#g)'/><g fill='none' stroke='white' stroke-opacity='.35' stroke-width='3'><path d='M120 440V220h140v220M300 440V120h160v320M500 440V260h180v180M60 440h680'/><path d='M150 260h80M150 300h80M150 340h80M330 160h100M330 200h100M330 240h100M330 280h100M530 300h120M530 340h120'/></g><text x='400' y='480' fill='white' fill-opacity='.55' font-family='sans-serif' font-size='18' text-anchor='middle'>SAMPLE IMAGE ${n+1}</text></svg>`;
return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s)};
const defaults=()=>({v:1,
settings:{name_ar:'مكتب أمين للاستشارات الهندسية',name_en:'AEC – Amin Engineering Consultancy',tag_ar:'إدارة المشاريع والاستشارات',tag_en:'PM & Consultancy',logo:'assets/logos/AEC-logo.jpeg',
eyebrow_ar:'استشارات هندسية',eyebrow_en:'ENGINEERING CONSULTANCY',hero_title_ar:'نحوّل الرؤية الهندسية',hero_hl_ar:'إلى مشاريع قائمة.',hero_title_en:'Engineering vision,',hero_hl_en:'delivered with precision.',
hero_text_ar:'نص تعريفي تجريبي: نقدم خدمات إدارة المشاريع والاستشارات الهندسية من التصميم إلى التسليم.',hero_text_en:'Sample intro text: project management and engineering consultancy from design through handover.',
footer_ar:'مكتب أمين للاستشارات الهندسية · محتوى تجريبي',footer_en:'AEC Amin Engineering Consultancy · Demo content',notice_ar:'جميع البيانات في هذه النسخة تجريبية وخيالية.',notice_en:'All data in this development version is fictional sample content.'},
colors:{primary:'#2392a8',secondary:'#f0a830',side:'#0f1a30',bg:'#f6f8fb',accent:'#5b7cf5',card:'#ffffff',text:'#0f1b33',border:'#e3e8f0'},
stats:[{id:'s1',icon:'building',value:'00',label_ar:'عدد المشاريع (مثال)',label_en:'Projects (sample)'},{id:'s2',icon:'calendar',value:'00',label_ar:'سنوات الخبرة (مثال)',label_en:'Years of experience (sample)'},{id:'s3',icon:'users',value:'00',label_ar:'عدد المهندسين (مثال)',label_en:'Engineers (sample)'},{id:'s4',icon:'smile',value:'00%',label_ar:'رضا العملاء (مثال)',label_en:'Client satisfaction (sample)'}],
projects:[['برج سكني (نموذج)','Residential Tower (sample)','إشراف على أعمال الهيكل الإنشائي.','Structural works supervision.','سكني','Residential','2024','القاهرة','Cairo'],['مجمع تجاري (نموذج)','Commercial Complex (sample)','تصميم وإدارة مشروع مجمع تجاري.','Design and project management for a commercial complex.','تجاري','Commercial','2023','الجيزة','Giza'],['مصنع (نموذج)','Factory Facility (sample)','استشارات هندسية لمنشأة صناعية.','Engineering consultancy for an industrial facility.','صناعي','Industrial','2023','العاشر من رمضان','10th of Ramadan'],['مدرسة (نموذج)','School Building (sample)','تصميم مبنى تعليمي.','Educational building design.','تعليمي','Educational','2022','الإسكندرية','Alexandria'],['فيلا (نموذج)','Private Villa (sample)','تصميم داخلي وإنشائي لفيلا.','Structural and interior design of a villa.','سكني','Residential','2022','التجمع','New Cairo'],['جسر (نموذج)','Bridge Works (sample)','مراجعة تصميم أعمال جسر.','Design review of bridge works.','بنية تحتية','Infrastructure','2021','أسوان','Aswan']].map((p,i)=>({id:'p'+i,name_ar:p[0],name_en:p[1],desc_ar:p[2],desc_en:p[3],cat_ar:p[4],cat_en:p[5],year:p[6],loc_ar:p[7],loc_en:p[8],extra_ar:'',extra_en:'',featured:i<3,imgs:['ph:'+i,'ph:'+(i+1),'ph:'+(i+2)]})),
contacts:[{id:'c1',type:'phone',icon:'phone',label_ar:'الهاتف الرئيسي',label_en:'Main phone',val:'+20 100 000 0000',url:''},{id:'c2',type:'phone',icon:'phone',label_ar:'هاتف إضافي',label_en:'Additional phone',val:'+20 100 000 0001',url:''},{id:'c3',type:'whatsapp',icon:'chat',label_ar:'واتساب',label_en:'WhatsApp',val:'+20 100 000 0000',url:''},{id:'c4',type:'linkedin',icon:'linkedin',label_ar:'لينكدإن',label_en:'LinkedIn',val:'linkedin.com/company/example',url:'https://www.linkedin.com/'},{id:'c5',type:'facebook',icon:'facebook',label_ar:'فيسبوك',label_en:'Facebook',val:'facebook.com/example',url:'https://www.facebook.com/'}],
certs:[['شهادة تسجيل (نموذج)','Registration Certificate (sample)','جهة إصدار تجريبية','Sample Authority'],['شهادة جودة (نموذج)','Quality Certificate (sample)','جهة اعتماد تجريبية','Sample Accreditation Body'],['ترخيص مزاولة (نموذج)','Practice License (sample)','نقابة تجريبية','Sample Syndicate']].map((c,i)=>({id:'k'+i,title_ar:c[0],title_en:c[1],org_ar:c[2],org_en:c[3],issue:'2024-01-01',exp:i?'2027-01-01':'',desc_ar:'وصف تجريبي للشهادة.',desc_en:'Sample certificate description.',file:'ph:'+i}))});
let data=null;
/* Static (published) site: content comes from data/site-data.js, no LocalStorage / IndexedDB needed. */
const SITE=window.AEC_SITE_DATA||null;
/* Older builds pointed at a logo file name that does not exist (aec-logo.jpg). */
const migrate=d=>{if(d&&d.settings&&/^assets\/logos\/aec-logo\.jpg$/i.test(d.settings.logo||''))d.settings.logo=defaults().settings.logo;return d};
const get=()=>{if(SITE)return SITE.data;if(data)return data;try{data=JSON.parse(ls.getItem(KEY))}catch(e){}if(!data||!data.settings){data=defaults()}return migrate(data)};
const save=d=>{if(SITE)return;data=d||data;ls.setItem(KEY,JSON.stringify(data));window.dispatchEvent(new Event('aec:changed'))};
/* every media reference used by the content */
const refs=D=>{D=D||get();const r=[];if(D.settings.logo)r.push({where:'logo',ref:D.settings.logo});
D.projects.forEach(p=>(p.imgs||[]).forEach((m,i)=>r.push({where:'project "'+(p.name_en||p.name_ar||p.id)+'" image '+(i+1),ref:m})));
D.certs.forEach(c=>{if(c.file)r.push({where:'certificate "'+(c.title_en||c.title_ar||c.id)+'"',ref:c.file})});return r};
const isMedia=r=>!!r&&!/^(ph:|assets\/)/.test(r);
const uid=p=>(p||'m')+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const cache={};
/* ids of uploaded files: in the published site they map to static files; in the local project a storage layer (loaded separately) supplies them */
const url=async id=>{if(!id)return '';if(id.startsWith('ph:'))return ph(+id.slice(3));if(id.startsWith('assets/'))return id;
if(SITE){const m=SITE.media&&SITE.media[id];return m?m.path:ph(0)}
if(cache[id])return cache[id];
try{const u=window.AEC&&AEC.dbUrl?await AEC.dbUrl(id):null;if(u)return cache[id]=u}catch(e){}return ph(0)};
const theme=()=>{const c=get().colors;for(const k in c)document.documentElement.style.setProperty('--'+k,c[k])};
const hydrate=async(root)=>{for(const e of (root||document).querySelectorAll('[data-m]')){const u=await url(e.dataset.m);e.tagName=='IMG'?e.src=u:e.href=u}};
window.AEC={mode:SITE?'public':'dev',plugins:[],ls,ss,blocked,I,ic,ph,defaults,migrate,refs,isMedia,get,save,uid,url,theme,hydrate,cache,reset:()=>{data=defaults();save(data)}};
})();
