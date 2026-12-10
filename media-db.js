/* DEVELOPMENT ONLY. IndexedDB storage for uploaded images / PDFs (the published site does not use it). */
(function(){
const A=AEC,DB='aec_media';let dbp=null;
const open=()=>dbp||(dbp=new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('m',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>{dbp=null;rej(r.error)}}));
const op=async(mode,fn)=>{const db=await open();return new Promise((res,rej)=>{const t=db.transaction('m',mode),r=fn(t.objectStore('m'));t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)})};
A.op=op;
A.dbUrl=async id=>{const r=await op('readonly',s=>s.get(id));return r?URL.createObjectURL(r.blob):null};
A.putMedia=async(file,id)=>{id=id||A.uid();await op('readwrite',s=>s.put({id,blob:file,type:file.type,name:file.name}));delete A.cache[id];return id};
A.allMedia=()=>op('readonly',s=>s.getAll());
A.delMedia=async id=>{await op('readwrite',s=>s.delete(id));delete A.cache[id]};
})();
