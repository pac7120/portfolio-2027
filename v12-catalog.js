/* V12 extensible catalog: existing config entries stay intact; new folders alone
   can become real, filterable projects with no manual config.js changes. */
(function(root){
"use strict";
function assetsOf(meta){const items=Array.isArray(meta?.items)?meta.items:[];return items.filter(a=>a&&(a.image||a.video))}
function build(data,manifest){const rows=Array.isArray(manifest?.projects)?manifest.projects:[],map=new Map(rows.map(r=>[r.id,r])),all=[],seen=new Set();
 (data.chapters||[]).forEach((c,ci)=>(c.projects||[]).forEach((raw,pi)=>{const id=raw.id||(pi?c.id+"-"+(pi+1):c.id),m=map.get(id),p={...raw,...m?.meta,id,chapter:c.id,category:c.title,ci,pi};
 const prior=[{image:raw.image,video:raw.video,title:raw.title},...(raw.gallery||[]).map(a=>typeof a==="string"?{image:a}:a)],known=new Map(prior.map(a=>[a.image||a.video,a.title]));
 p.items=(assetsOf(m).length?assetsOf(m):prior.filter(a=>a.image||a.video)).map(a=>({...a,title:known.get(a.image||a.video)||a.title}));if(!p.items.length)return;p.cover=p.items.find(a=>a.image)||p.items[0];p.count=p.items.length;seen.add(id);all.push(p)}));
 for(const row of rows){const m=row.meta||{},id=String(row.id||m.id||"");if(!id||seen.has(id)||!/^[a-zA-Z0-9_-]+$/.test(id))continue;const ci=data.chapters.findIndex(c=>c.id===m.chapter),items=assetsOf(row);if(ci<0||!m.title||!items.length)continue;const c=data.chapters[ci],p={...m,id,chapter:c.id,category:c.title,ci,pi:all.filter(x=>x.chapter===c.id).length,items,cover:items.find(a=>a.image)||items[0],count:items.length,color:m.color||"#8c1625",ink:m.ink||"#ffffff",tag:m.tag||c.title};
  seen.add(id);all.push(p)}
 return all
}
root.V12Catalog={build};
if(typeof module!=="undefined"&&module.exports)module.exports={build};
})(typeof window!=="undefined"?window:globalThis);
