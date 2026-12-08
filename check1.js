
'use strict';
const $=s=>document.querySelector(s);
const enc=encodeURIComponent;
const A=window.Android||{};
const call=(n,...a)=>{try{if(typeof A[n]==='function')A[n](...a)}catch(e){}};
const LS={
  get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
function h(tag,attrs,...kids){
  const e=document.createElement(tag);
  for(const [k,v] of Object.entries(attrs||{})){
    if(v===false||v==null)continue;
    if(k==='class')e.className=v;
    else if(k.slice(0,2)==='on')e.addEventListener(k.slice(2),v);
    else if(k==='html')e.innerHTML=v;
    else e.setAttribute(k,v);
  }
  kids.flat().forEach(c=>{if(c==null||c===false)return;e.append(c.nodeType?c:document.createTextNode(String(c)))});
  return e;
}
const P_=(d,extra)=>'<svg viewBox="0 0 24 24" fill="currentColor" '+(extra||'')+'>'+d+'</svg>';
const OUT='fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const ICONS={
  play:P_('<path d="M8 5v14l11-7z"/>'),
  pause:P_('<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>'),
  rew:P_('<path d="M11 18V6l-8.5 6zM21 18V6l-8.5 6z"/>'),
  fwd:P_('<path d="M13 6v12l8.5-6zM3 6v12l8.5-6z"/>'),
  prev:P_('<path d="M6 6h2v12H6zM9.5 12l8.5 6V6z"/>'),
  next:P_('<path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z"/>'),
  arr:P_('<path d="M4 11h12.2l-5.6-5.6L12 4l8 8-8 8-1.4-1.4 5.6-5.6H4z"/>'),
  rot:P_('<path d="M16.48 2.52c3.27 1.55 5.61 4.72 5.97 8.48h1.5C23.44 4.84 18.29 0 12 0l-.66.03 3.81 3.81 1.33-1.32zm-6.25-.77c-.59-.59-1.54-.59-2.12 0L1.75 8.11c-.59.59-.59 1.54 0 2.12l12.02 12.02c.59.59 1.54.59 2.12 0l6.36-6.36c.59-.59.59-1.54 0-2.12L10.23 1.75zm4.6 19.44L2.81 9.17l6.36-6.36 12.02 12.02-6.36 6.36zm-7.31.29C4.25 19.94 1.91 16.76 1.55 13H.05C.56 19.16 5.71 24 12 24l.66-.03-3.81-3.81-1.33 1.32z"/>'),
  gear:P_('<path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>'),
  bm:P_('<path d="M6 3h12v18l-6-4-6 4z"/>',OUT),
  search:P_('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',OUT),
  grid:P_('<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>'),
  clap:P_('<path d="M3 10h18v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3.3 5.6l16.6-3 .6 3.2L3.9 8.8z"/>'),
  film:P_('<path d="M4 3h16v18H4zM6 5v2h2V5zm0 4v2h2V9zm0 4v2h2v-2zm0 4v2h2v-2zM16 5v2h2V5zm0 4v2h2V9zm0 4v2h2v-2zm0 4v2h2v-2zM10 5v14h4V5z" fill-rule="evenodd"/>')
};
function svg(n){return h('span',{class:'ic',html:ICONS[n]||''})}

/* ===== NOVIFILM icons ===== */
const O_=d=>'<svg viewBox="0 0 24 24" '+OUT+'>'+d+'</svg>';
Object.assign(ICONS,{
  bm:O_('<path d="M6 3h12v18l-6-4-6 4z"/>'),
  search:O_('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>'),
  home:P_('<path d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3z"/>'),
  heart:O_('<path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.5 3.2 5 6.6 5c2 0 3.6 1.1 5.4 3 1.8-1.9 3.4-3 5.4-3 3.4 0 5.4 3.5 4.1 6.8C19.5 16.4 12 21 12 21z"/>'),
  dots:P_('<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>'),
  tv:O_('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M8 2l4 4 4-4"/>'),
  star:P_('<path d="M12 2l3.1 6.6 7.2.9-5.3 4.9 1.4 7.1L12 18l-6.4 3.5L7 14.4 1.7 9.5l7.2-.9z"/>'),
  kids:O_('<circle cx="12" cy="12" r="9"/><path d="M8 14c1 2 2.3 3 4 3s3-1 4-3M9 9.5h.01M15 9.5h.01"/>'),
  bolt:P_('<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>'),
  globe:O_('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
  doc:O_('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
  chev:O_('<path d="M11 6l-6 6 6 6M19 6l-6 6 6 6"/>'),
  move:O_('<path d="M12 2v20M2 12h20M12 2l-3 3M12 2l3 3M12 22l-3-3M12 22l3-3M2 12l3-3M2 12l3 3M22 12l-3-3M22 12l-3 3"/>'),
  rot:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="4.5" width="10" height="15" rx="2.2" transform="rotate(45 12 12)"/><path d="M3.6 10.5A8.6 8.6 0 0 1 9.5 3.6"/><path d="M20.4 13.5A8.6 8.6 0 0 1 14.5 20.4"/></svg>',
  snow:O_('<path d="M12 2v20M4.5 7l15 10M19.5 7l-15 10M9 4l3 2 3-2M9 20l3-2 3 2"/>'),
  bell:P_('<path d="M12 22a2.4 2.4 0 0 0 2.4-2.4H9.6A2.4 2.4 0 0 0 12 22zm7-6.3V11a7 7 0 0 0-5.3-6.8V3.5a1.7 1.7 0 0 0-3.4 0v.7A7 7 0 0 0 5 11v4.7l-2 2v1h18v-1z"/>')
});
const LOGO='<svg viewBox="0 0 48 48"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0fbff"/><stop offset="1" stop-color="#2a9dff"/></linearGradient></defs><circle cx="24" cy="24" r="20" fill="none" stroke="url(#lg)" stroke-width="3.2"/><path d="M19 14.5l15 9.5-15 9.5z" fill="url(#lg)"/></svg>';

const CATS=[["أفلام أجنبية","/category/0"],["مسلسلات أجنبية","/category/1"],["أفلام عربية","/category/7"],["مسلسلات عربية","/category/4"],["أفلام مدبلجة","/category/21"],["أنمي","/category/9"],["كرتون","/category/16"],["أفلام تركية","/category/14"],["أفلام آسيوية","/category/6"],["أفلام هندية","/category/3"]];
const MOVIE_CHIPS=[["أجنبية","/category/0"],["عربية","/category/7"],["مدبلجة","/category/21"],["أنمي","/category/9"],["كرتون","/category/16"],["تركية","/category/14"],["آسيوية","/category/6"],["هندية","/category/3"]];
const SERIES_CHIPS=[["أجنبية","/category/1"],["عربية","/category/4"]];
const TURK_Q='q:مسلسل تركي|turkish series|dizi';
const SERIES_RE=/مسلسل|series|حلقات|episodes|درام|drama/i,TURK_RE=/تركي|turk/i;
const GROUP={movies:[],series:[]};
/* movies + series groups built from the hard-coded list AND every category the site really has */
async function catGroups(){
  const dyn=await getCats();
  const mv=new Map(MOVIE_CHIPS.map(([n,p])=>[p,n])),sr=new Map(SERIES_CHIPS.map(([n,p])=>[p,n])),known=new Set([...mv.keys(),...sr.keys()]);
  dyn.forEach(c=>{if(!c.title||known.has(c.path))return;known.add(c.path);(SERIES_RE.test(c.title)?sr:mv).set(c.path,c.title)});
  const hasTurk=[...sr.values()].some(n=>TURK_RE.test(n));
  GROUP.movies=[...mv.keys()];GROUP.series=[...sr.keys()];
  const movies=[['الكل','all:movies'],...[...mv].map(([p,n])=>[n,p])];
  const series=[['الكل','all:series'],...[...sr].map(([p,n])=>[n,p])];
  if(!hasTurk)series.splice(1,0,['دراما تركية',TURK_Q]);
  return {movies,series};
}
async function openGroup(title,kind){
  const g=await catGroups();
  push(()=>renderList(title,'all:'+kind,g[kind]));
}

/* Home sections. "re" = find a matching category on the site by name; "cat" = fixed category;
   "q" = fallback: search these words. A section with nothing found is hidden. */
const SECS=[
  {t:'أحدث الأفلام',ic:'clap',cat:'/category/0'},
  {t:'أحدث المسلسلات',ic:'tv',cat:'/category/1'},
  {t:'أحدث أفلام B',ic:'clap',cat:'wc:movies'},
  {t:'أحدث مسلسلات B',ic:'tv',cat:'wc:series'},
  {t:'دراما تركية',ic:'star',re:/(تركي|turk).*(مسلسل|series|drama|درام)|(مسلسل|series|drama|درام).*(تركي|turk)/i,q:['مسلسل تركي','turkish series','dizi']},
  {t:'أفلام عربية',ic:'film',cat:'/category/7'},
  {t:'مسلسلات عربية',ic:'tv',cat:'/category/4'},
  {t:'أفلام مدبلجة',ic:'globe',cat:'/category/21'},
  {t:'أنمي',ic:'bolt',cat:'/category/9'},
  {t:'كرتون',ic:'kids',cat:'/category/16'},
  {t:'أفلام تركية',ic:'star',cat:'/category/14'},
  {t:'أفلام آسيوية',ic:'globe',cat:'/category/6'},
  {t:'أفلام هندية',ic:'film',cat:'/category/3'},
  {t:'وثائقيات',ic:'doc',re:/وثائق/,q:['وثائقي','documentary']},
  {t:'برامج الأطفال',ic:'kids',re:/أطفال|اطفال/,cat:'/category/16'},
  {t:'أفلام أكشن',ic:'bolt',re:/أكشن|اكشن|action/i,q:['action','اكشن']},
  {t:'أفلام إسبانية',ic:'globe',re:/إسبان|اسبان|spanish/i,q:['spanish','إسباني','اسباني']},
  {t:'دراما آسيوية',ic:'tv',re:/دراما.*آسي|آسي.*دراما|كوري/,q:['korean','كوري','دراما كورية','japanese']},
  {t:'ديزني بلس',ic:'star',re:/ديزني|disney/i,q:['disney','ديزني']}
];

async function api(u,retry=1){
  try{
    const r=await fetch(u);let d;
    try{d=await r.json()}catch(e){throw Error('استجابة غير صالحة ('+r.status+')')}
    if(!r.ok||d.error)throw Error(d.error||String(r.status));
    return d;
  }catch(e){
    if(retry>0){await new Promise(r=>setTimeout(r,700));return api(u,retry-1)}
    throw e;
  }
}
window.addEventListener('online',()=>{CATP=null;if(curTab==='home'&&nav.length<=1&&!(typeof plOpen==='function'&&plOpen()))RENDER.home()});
let CATP=null;const USED=new Set(),SEEN=new Set();
function getCats(){
  if(!CATP)CATP=api('/api/cats').then(d=>d.cats||[]).catch(()=>{CATP=null;return []});
  return CATP;
}

/* ---------- storage: watch later + favorites + progress ---------- */
function listStore(key){
  const S={
    all(){return LS.get(key,[])},
    has(u){return S.all().some(x=>x.url===u)},
    toggle(x){
      let a=S.all();
      if(a.some(y=>y.url===x.url))a=a.filter(y=>y.url!==x.url);
      else a.unshift({url:x.url,title:x.title,poster:x.poster,dub:x.dub||undefined});
      LS.set(key,a);return S.has(x.url);
    }
  };
  return S;
}
const WL=listStore('wl'),FV=listStore('fv');
const PR={
  get(u){const p=LS.get('vp:'+u,null);if(p&&!p.eps)p.eps={};return p||{eps:{}}},
  put(u,p){
    LS.set('vp:'+u,p);
    const ix=LS.get('vpi',[]).filter(x=>x!==u);ix.unshift(u);LS.set('vpi',ix.slice(0,30));
  },
  recent(){return LS.get('vpi',[]).map(u=>LS.get('vp:'+u,null)).filter(p=>p&&p.url&&p.title&&p.last)}
};

/* ---------- ui helpers ---------- */
const app=$('#app');
let token=0,nav=[],curTab='home';
function screen(){app.replaceChildren();window.scrollTo(0,0);return app}
function posterEl(src){
  const fb=()=>h('div',{class:'pf'},'▶');
  if(!src)return fb();
  const i=h('img',{loading:'lazy',alt:'',src:'/api/img?url='+enc(src)});
  i.addEventListener('error',()=>{if(!i.dataset.d){i.dataset.d='1';i.src=src}else i.replaceWith(fb())});
  return i;
}
const DUB_RE=/مدبلج|دبلج|dubbed/i;
const isDub=x=>!!x&&(x.dub===true||DUB_RE.test(x.title||''));
const DUBR='<svg viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="dg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0a2f7a"/><stop offset=".55" stop-color="#1b5fd6"/><stop offset="1" stop-color="#0a2a6e"/></linearGradient><radialGradient id="dm" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#cfe8ff"/><stop offset="1" stop-color="#7fb3e8"/></radialGradient></defs><polygon points="52,0 112,0 0,112 0,52" fill="url(#dg)" stroke="#9fdcff" stroke-width="2"/><circle cx="17" cy="62" r="9.5" fill="url(#dm)" stroke="#e6f6ff" stroke-width="1"/><circle cx="14.5" cy="59.5" r="2" fill="#a9c9ea" opacity=".7"/><circle cx="20" cy="65" r="1.5" fill="#a9c9ea" opacity=".7"/><text transform="translate(47,47) rotate(-45)" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="800" fill="#e8f7ff" stroke="#6ec5ff" stroke-width=".6" style="paint-order:stroke;font-family:inherit">مدبلج</text><text x="86" y="14" font-size="9" fill="#d6f1ff" opacity=".95">❄</text><text x="62" y="38" font-size="6" fill="#d6f1ff" opacity=".8">❄</text><text x="26" y="86" font-size="8" fill="#d6f1ff" opacity=".9">❄</text></svg>';
function ribbonEl(x){return isDub(x)?h('div',{class:'dubr',html:DUBR}):null}
function card(x){
  const b=h('button',{class:'bm'+(WL.has(x.url)?' on':''),'aria-label':'حفظ للمشاهدة لاحقاً',onclick:ev=>{
    ev.stopPropagation();b.classList.toggle('on',WL.toggle(x));
  }},svg('bm'));
  return h('article',{class:'card',onclick:()=>openDetail(x)},
    h('div',{class:'poster'},posterEl(x.poster),ribbonEl(x),b,h('span',{class:'wn'},svg('play'),'مشاهدة الآن')),
    h('div',{class:'ct'},x.title));
}
function skelRow(n){
  return h('div',{class:'row'},Array.from({length:n||4},()=>h('div',{class:'card'},h('div',{class:'poster skel'}),h('div',{class:'ct skel',style:'height:10px;width:70%;border-radius:5px'}))));
}
function sectionHead(title,onMore,ic){
  return h('div',{class:'sh'},
    h('div',{class:'st'},ic?svg(ic):null,h('h2',null,title)),
    onMore?h('button',{class:'more-b',onclick:onMore},svg('chev'),'عرض الكل'):null);
}
function chipsRow(list,active,onPick){
  return h('div',{class:'chips'},list.map(([n,p])=>h('button',{class:'chip'+(p===active?' on':''),onclick:()=>onPick(n,p)},n)));
}
function errBox(e,retry){
  return h('div',{class:'status'},'تعذر الاتصال: '+e.message,h('br'),h('br'),h('button',{class:'btn',onclick:retry},'إعادة المحاولة'));
}
function topbar(title,withBack){
  return h('div',{class:'tb'},withBack?h('button',{class:'ib',onclick:back,'aria-label':'رجوع'},svg('arr')):null,h('h1',null,title),
    withBack&&title!=='بحث'?h('button',{class:'ib',onclick:openSearch,'aria-label':'بحث'},svg('search')):null);
}
function headerEl(){
  const badge=h('span',{class:'nbadge',hidden:true});
  const hd=h('header',{class:'top'},
    h('img',{class:'ice l',src:'/assets/ice.png',alt:''}),
    h('img',{class:'ice r',src:'/assets/ice.png',alt:''}),
    h('div',{class:'tl'},
      h('button',{class:'tbtn','aria-label':'الإعدادات',onclick:()=>goTab('more')},svg('gear')),
      h('button',{class:'tbtn','aria-label':'الإشعارات',onclick:()=>push(()=>renderNotifs())},svg('bell'),badge)),
    h('div',{class:'brand'},h('img',{class:'rose',src:'/assets/rose.png',alt:''}),
      h('div',{class:'bn'},h('div',{class:'l1'},h('b',null,'NOVIFILM'),svg('snow')),h('small',null,'MOVIES & SERIES'))),
    h('button',{class:'sbtn','aria-label':'بحث عن الأفلام',onclick:openSearch},svg('search')));
  setTimeout(()=>NF.paint(),0);
  return hd;
}

/* ---------- new-film notifications ---------- */
const KU_RE=/[\u0695\u06B5\u06C6\u06CE\u06D5\u06A4\u067E\u0686\u0698\u06AF\u06A9\u06CC]/;
const isKu=t=>!/[A-Za-z]/.test(t||'')&&KU_RE.test(t||'');
const NF={
  list:LS.get('nf_list',[]),known:LS.get('nf_known3',[]),busy:false,
  unread(){return this.list.filter(x=>!x.r&&!isKu(x.title)).length},
  save(){LS.set('nf_list',this.list.slice(0,60));LS.set('nf_known3',this.known.slice(-6000))},
  paint(pop){
    const n=this.unread();
    document.querySelectorAll('.nbadge').forEach(b=>{
      b.hidden=!n;b.textContent=n>9?'9+':String(n);
      if(n&&pop){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}
    });
  },
  markRead(){let c=false;this.list.forEach(x=>{if(!x.r){x.r=1;c=true}});if(c){this.save();this.paint()}},
  async check(){
    try{const pj=window.Android&&Android.takePending&&Android.takePending();
      if(pj){const arr=JSON.parse(pj);if(arr.length){const now=Date.now(),have=new Set(this.list.map(x=>x.id));
        arr.forEach(x=>{if(!this.known.includes(x.id))this.known.push(x.id)});
        this.list=[...arr.filter(x=>!have.has(x.id)&&!isKu(x.title)).map(x=>({id:x.id,title:x.title,url:x.url,poster:x.poster,t:now,r:0})),...this.list].slice(0,60);
        this.save();this.paint(true)}}}catch(e){}
    if(this.busy||navigator.onLine===false)return;this.busy=true;
    try{
      const cats=await getCats();
      const paths=[...new Set(['/category/0',...cats.map(c=>c.path)])].filter(p=>/^\/category\/\d+$/.test(p));
      const chunks=[];for(let i=0;i<paths.length;i+=10)chunks.push(paths.slice(i,i+10));
      const res=await Promise.all(chunks.map(c=>api('/api/multicat?paths='+enc(c.join(',')),0).then(d=>d.items||[]).catch(()=>null)));
      if(res.some(r=>r===null))return;
      /* site B (WeCima): newest movies + series, two pages; a failure here never blocks site A */
      const wres=await Promise.all([1,2].map(pg=>api('/api/category?path='+enc('wc:all')+'&page='+pg,0).then(d=>d.items||[]).catch(()=>[])));
      const items=[],seen=new Set();
      [...res,...wres].forEach(r=>r.forEach(x=>{if(x&&x.id&&!seen.has(x.id)){seen.add(x.id);items.push(x)}}));
      if(!items.length)return;
      const first=!this.known.length,ks=new Set(this.known);
      const all=items.filter(x=>!ks.has(x.id));
      if(!all.length)return;
      all.forEach(x=>this.known.push(x.id));
      const fresh=all.filter(x=>!isKu(x.title));
      if(!first){
        const now=Date.now();
        this.list=[...fresh.slice(0,20).map(x=>({id:x.id,title:x.title,url:x.url,poster:x.poster,t:now,r:0})),...this.list].slice(0,60);
      }
      this.save();this.paint(!first);
    }catch(e){}finally{this.busy=false}
  }
};
function agoAr(t){
  const m=Math.max(1,Math.round((Date.now()-t)/60000));
  if(m<60)return 'قبل '+m+' دقيقة';
  const hr=Math.round(m/60);if(hr<24)return 'قبل '+hr+' ساعة';
  const d=Math.round(hr/24);return 'قبل '+d+' يوم';
}

function renderNotifs(){
  token++;const root=screen();
  root.append(topbar('الإشعارات',true));
  const list=NF.list.filter(x=>!isKu(x.title));
  if(!list.length){
    root.append(h('div',{class:'status'},'لا توجد إشعارات حالياً',h('br'),'راح يوصلك إشعار هنا كلما ينزل فلم جديد'));
  }else{
    list.forEach(x=>{
      root.append(h('button',{class:'nrow gl',onclick:()=>openDetail(x)},
        h('div',{class:'nth'},posterEl(x.poster)),
        h('div',{class:'nmt'},h('b',null,x.title),h('small',null,'فيلم جديد · '+agoAr(x.t))),
        x.r?null:h('span',{class:'nnew'})));
    });
  }
  NF.markRead();
}
setTimeout(()=>NF.check(),2500);
setInterval(()=>NF.check(),10*60*1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)NF.check()});
window.addEventListener('online',()=>NF.check());

/* ---------- navigation ---------- */
const TABS=[['fav','المفضلة','heart'],['saved','قائمتي','bm'],['home','الرئيسية','home'],['cats','الأقسام','tv'],['more','المزيد','dots']];
const RENDER={
  home:()=>renderHome(),
  fav:()=>renderFav(),
  saved:()=>renderSaved(),
  cats:()=>renderCats(),
  more:()=>renderMore(),
  search:()=>renderSearch()
};
function paintTabs(){
  $('#tabs').replaceChildren(...TABS.map(([k,n,ic])=>h('button',{class:(k==='home'?'hm ':'')+(k===curTab?'on':''),'aria-label':n,onclick:()=>goTab(k)},svg(ic),k==='home'?null:h('span',null,n))));
}
function goTab(k){curTab=k;nav=[RENDER[k]];paintTabs();RENDER[k]()}
function push(fn){nav.push(fn);fn()}
function back(){if(nav.length>1){nav.pop();nav[nav.length-1]()}}
async function CATP_TURK_PATH(){const c=(await getCats()).find(c=>TURK_RE.test(c.title)&&SERIES_RE.test(c.title));return c?c.path:TURK_Q}
function openCategory(title,path){push(()=>renderList(title,path,null))}
function openDetail(x){push(()=>renderDetail(x))}
function openSearch(){push(()=>renderSearch(true))}

/* ---------- hero carousel ---------- */
function heroEl(items){
  const track=h('div',{class:'htrack'}),dots=h('div',{class:'dots'});
  items.forEach(x=>{
    track.append(h('article',{class:'hc',onclick:()=>openDetail(x)},h('div',{class:'poster'},posterEl(x.poster))));
    dots.append(h('i'));
  });
  let raf=0,cur=0,pause=0;
  const kids=()=>[...track.children];
  function upd(){
    const r=track.getBoundingClientRect(),c=r.left+r.width/2;let best=0,bd=1e9;
    kids().forEach((el,i)=>{
      const b=el.getBoundingClientRect(),d=Math.abs(b.left+b.width/2-c),k=Math.max(0,1-d/(r.width*0.42));
      el.style.transform='scale('+(0.84+0.16*k).toFixed(3)+')';el.style.opacity=(0.6+0.4*k).toFixed(2);
      if(d<bd){bd=d;best=i}
    });
    cur=best;[...dots.children].forEach((d,i)=>d.classList.toggle('on',i===best));
  }
  function goto(i,smooth){
    const el=kids()[i];if(!el)return;
    track.scrollTo({left:el.offsetLeft-(track.clientWidth-el.offsetWidth)/2,behavior:smooth?'smooth':'auto'});
  }
  track.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(upd)},{passive:true});
  track.addEventListener('touchstart',()=>{pause=Date.now()+9000},{passive:true});
  setTimeout(()=>{if(track.isConnected){goto(Math.min(1,items.length-1),false);upd()}},0);
  const iv=setInterval(()=>{
    if(!track.isConnected){clearInterval(iv);return}
    if(Date.now()<pause||document.hidden||(typeof plOpen==='function'&&plOpen()))return;
    goto((cur+1)%items.length,true);
  },4500);
  return h('div',{class:'hero'},track,dots);
}
async function loadHero(my,slot){
  slot.replaceChildren(h('div',{class:'htrack'},[0,1,2].map(()=>h('div',{class:'hc'},h('div',{class:'poster skel'})))));
  try{
    const [a,b]=await Promise.all([api('/api/category?path='+enc('/category/0')),api('/api/category?path='+enc('/category/1')).catch(()=>({items:[]}))]);
    if(my!==token)return;
    const A=(a.items||[]).filter(x=>x.poster),B=(b.items||[]).filter(x=>x.poster),mix=[];
    for(let i=0;i<6&&mix.length<7;i++){if(A[i])mix.push(A[i]);if(B[i]&&mix.length<7)mix.push(B[i])}
    if(!mix.length){slot.remove();return}
    slot.replaceChildren(heroEl(mix));
  }catch(e){if(my===token)slot.remove()}
}


/* ---------- recommendations ---------- */
const idOf=u=>(String(u).match(/\/item\/(\d+)/)||[])[1]||(String(u).startsWith('wc:')?'wc'+String(u).slice(3):u);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
async function similarOf(x){
  try{return (await api('/api/similar?url='+enc(x.url)+'&title='+enc(x.title||''),0)).items||[]}catch(e){return []}
}
async function recoItems(){
  const seeds=[];const seen=new Set();
  [...FV.all(),...PR.recent(),...WL.all()].forEach(x=>{if(x&&x.url&&!seen.has(x.url)){seen.add(x.url);seeds.push(x)}});
  const pick=seeds.slice(0,5);
  if(!pick.length){
    const d=await api('/api/multicat?paths='+enc('/category/0,/category/7,/category/14,/category/21')+'&page='+(1+Math.floor(Math.random()*3)));
    return shuffle(d.items||[]).slice(0,30);
  }
  const lists=await Promise.all(pick.map(similarOf));
  const mine=new Set([...seeds.map(x=>idOf(x.url)),...PR.recent().map(x=>idOf(x.url))]);
  const out=[],got=new Set();
  for(let k=0;k<30;k++)for(const l of lists){const c=l[k];if(c&&!mine.has(c.id)&&!got.has(c.id)){got.add(c.id);out.push(c)}}
  return out.slice(0,30);
}
async function loadReco(my,slot,title){
  try{
    const items=await recoItems();if(my!==token)return;
    if(!items.length){slot.remove();return}
    items.forEach(x=>SEEN.add(x.id));
    slot.replaceChildren(sectionHead(title||'مقترح لك',openReco,'star'),h('div',{class:'row'},items.map(card)));
  }catch(e){if(my===token)slot.remove()}
}

/* Separate provider recommendations on the home screen. Each row prefers
   items from its own catalog, then falls back to fresh items from that source. */
async function providerRecoItems(provider){
  const seeds=[],seen=new Set();
  [...FV.all(),...PR.recent(),...WL.all()].forEach(x=>{
    if(!x||!x.url)return;
    const isWc=String(x.url).startsWith('wc:');
    if((provider==='wecima')!==isWc||seen.has(x.url))return;
    seen.add(x.url);seeds.push(x);
  });
  const pick=seeds.slice(0,5),out=[],got=new Set();
  if(pick.length){
    const lists=await Promise.all(pick.map(similarOf));
    const mine=new Set(seeds.map(x=>idOf(x.url)));
    for(let k=0;k<30;k++)for(const list of lists){
      const c=list[k];if(c&&!mine.has(c.id)&&!got.has(c.id)&&((provider==='wecima')===String(c.url).startsWith('wc:'))){got.add(c.id);out.push(c)}
    }
  }
  if(out.length>=8)return shuffle(out).slice(0,30);
  const spec=provider==='wecima'?'wc:all':'/category/0';
  const page=1+Math.floor(Math.random()*3);
  const d=await api('/api/category?path='+enc(spec)+'&page='+page,0);
  const fresh=(d.items||[]).filter(c=>!got.has(c.id)&&((provider==='wecima')===String(c.url).startsWith('wc:')));
  return shuffle(out.concat(fresh)).slice(0,30);
}
async function loadProviderReco(my,slot,provider,title){
  slot.replaceChildren(sectionHead(title,null,provider==='wecima'?'globe':'star'),skelRow(4));
  try{
    const items=await providerRecoItems(provider);if(my!==token)return;
    if(!items.length){slot.replaceChildren(sectionHead(title,null,provider==='wecima'?'globe':'star'),h('div',{class:'status small'},'ماكو اقتراحات متاحة حالياً. اسحب للتحديث لاحقاً.'));return}
    slot.replaceChildren(sectionHead(title,()=>openCategory(title,provider==='wecima'?'wc:all':'/category/0'),provider==='wecima'?'globe':'star'),h('div',{class:'row'},items.map(card)));
  }catch(e){if(my===token)slot.replaceChildren(sectionHead(title,null,provider==='wecima'?'globe':'star'),h('div',{class:'status small'},'تعذر تحميل الاقتراحات ',h('button',{class:'btn alt sm',onclick:()=>loadProviderReco(my,slot,provider,title)},'إعادة')))}
}

const RECO_CHIPS=[['الكل','reco:'],['أفلام','paths:/category/0,/category/7,/category/14,/category/6,/category/3,/category/21'],['أنمي','paths:/category/9'],['كرتون','paths:/category/16'],['مسلسلات','paths:/category/1,/category/4']];
function openReco(){push(()=>renderList('اقتراحات لك','reco:',RECO_CHIPS))}
/* ---------- Ramadan series + recommendations (A = VODU, B = WeCima) ---------- */
const isWcItem=x=>String((x&&x.url)||'').startsWith('wc:');
async function ramSource(provider,page){
  page=page||1;
  if(provider==='b'){
    const d=await api('/api/category?path='+enc('wc:ramadan')+'&page='+page,0);return d.items||[];
  }
  let path=null;
  try{const f=(await getCats()).find(c=>/رمضان|ramadan/i.test(c.title));if(f)path=f.path}catch(e){}
  const d=await api(path?'/api/category?path='+enc(path)+'&page='+page:'/api/multi?qs='+enc('رمضان|مسلسلات رمضان|رمضان 2026|مسلسلات رمضان 2026|ramadan 2026|رمضان 2025')+'&page='+page,0);
  return (d.items||[]).filter(x=>!isWcItem(x));
}
function interleave(a,b){const o=[],seen=new Set();for(let i=0;i<Math.max(a.length,b.length);i++)[a[i],b[i]].forEach(x=>{if(x&&!seen.has(x.url)){seen.add(x.url);o.push(x)}});return o}
async function ramPage(kind,page){
  if(kind==='a')return ramSource('a',page);
  if(kind==='b')return ramSource('b',page);
  const [a,b]=await Promise.all([ramSource('a',page).catch(()=>[]),ramSource('b',page).catch(()=>[])]);
  return interleave(a,b);
}
async function ramRecoItems(provider){
  const base=await ramSource(provider,1).catch(()=>[]);
  const mine=new Set(base.map(x=>idOf(x.url)));
  const out=[],got=new Set();
  if(base.length){
    const lists=await Promise.all(base.slice(0,5).map(similarOf));
    for(let k=0;k<20;k++)for(const list of lists){
      const c=list[k];
      if(c&&!mine.has(c.id)&&!got.has(c.id)&&(provider==='b')===isWcItem(c)){got.add(c.id);out.push(c)}
    }
  }
  if(out.length<8){
    const more=await ramSource(provider,2).catch(()=>[]);
    more.forEach(c=>{if(!mine.has(c.id)&&!got.has(c.id)){got.add(c.id);out.push(c)}});
  }
  return shuffle(out).slice(0,30);
}
const RAM_CHIPS=[['الكل','ram:all'],['A','ram:a'],['B','ram:b']];
function openRam(kind){push(()=>renderList('مسلسلات رمضان','ram:'+kind,RAM_CHIPS))}
async function loadRamRow(my,slot,title,fetcher,onMore,ic){
  slot.replaceChildren(sectionHead(title,null,ic),skelRow(4));
  try{
    const items=await fetcher();if(my!==token)return;
    if(!items.length){slot.remove();return}
    slot.replaceChildren(sectionHead(title,onMore,ic),h('div',{class:'row'},items.slice(0,40).map(card)));
  }catch(e){if(my===token)slot.remove()}
}
/* ---------- home ---------- */
/* a home row keeps loading the next page of its category as you scroll it sideways: the first screen stays as fast as before, but the row can hold every movie */
function rowMore(row,path,my,first){
  const have=new Set(first.map(x=>x.url));let pg=1,busy=false,done=false;
  const near=()=>row.clientWidth>0&&Math.abs(row.scrollLeft)+row.clientWidth>=row.scrollWidth-700;
  async function load(){
    if(busy||done||my!==token||!row.isConnected)return;busy=true;
    try{
      for(let t=0;t<3&&!done;t++){
        pg++;
        const d=await api(path.startsWith('q:')?'/api/multi?qs='+enc(path.slice(2))+'&page='+pg:'/api/category?path='+enc(path)+'&page='+pg,0);
        if(my!==token)return;
        const raw=d.items||[];
        if(!raw.length){done=true;break}
        const fresh=raw.filter(x=>!have.has(x.url));
        if(fresh.length){fresh.forEach(x=>{have.add(x.url);row.append(card(x))});break}
        if(t===2)done=true;
      }
    }catch(e){}
    finally{busy=false}
    if(!done&&my===token&&near())setTimeout(load,50);
  }
  row.addEventListener('scroll',()=>{if(near())load()},{passive:true});
  setTimeout(()=>{if(near())load()},400);
}
async function loadSection(my,s,slot){
  slot.replaceChildren(sectionHead(s.t,null,s.ic),skelRow(4));
  try{
    let path=s.cat||null;
    if(s.re){const f=(await getCats()).find(c=>s.re.test(c.title));if(f)path=f.path}
    if(!path&&s.q)path='q:'+s.q.join('|');
    if(!path){slot.remove();return}
    USED.add(path);
    const d=await api(path.startsWith('q:')?'/api/multi?qs='+enc(path.slice(2)):'/api/category?path='+enc(path));
    if(my!==token)return;
    let items=(d.items||[]);const fresh=items.filter(x=>!SEEN.has(x.id));if(fresh.length>=6)items=fresh;items=items.slice(0,60);items.forEach(x=>SEEN.add(x.id));
    if(!items.length){slot.remove();return}
    const row=h('div',{class:'row'},items.map(card));
    slot.replaceChildren(sectionHead(s.t,()=>openCategory(s.t,path),s.ic),row);
    rowMore(row,path,my,items);
  }catch(e){
    if(my!==token)return;
    slot.replaceChildren(sectionHead(s.t,null,s.ic),h('div',{class:'status small'},'تعذر التحميل ',h('button',{class:'btn alt sm',onclick:()=>loadSection(my,s,slot)},'إعادة')));
  }
}
async function renderHome(){
  const my=++token,root=screen();USED.clear();SEEN.clear();
  const heroSlot=h('div'),cwBox=h('div'),box=h('div');
  root.append(headerEl(),heroSlot,cwBox,box);
  loadHero(my,heroSlot);
  const wcRecoSlot=h('div'),voduRecoSlot=h('div'),recoSlot=h('div');
  const ramSlot=h('div'),ramASlot=h('div'),ramBSlot=h('div');
  [voduRecoSlot,wcRecoSlot,ramSlot,ramASlot,ramBSlot,recoSlot].forEach(el=>root.insertBefore(el,box));
  loadProviderReco(my,voduRecoSlot,'vodu','اقتراحات A');
  loadProviderReco(my,wcRecoSlot,'wecima','اقتراحات B');
  loadRamRow(my,ramSlot,'مسلسلات رمضان',()=>ramPage('all',1),()=>openRam('all'),'star');
  loadRamRow(my,ramASlot,'اقتراحات رمضان A',()=>ramRecoItems('a'),()=>openRam('a'),'star');
  loadRamRow(my,ramBSlot,'اقتراحات رمضان B',()=>ramRecoItems('b'),()=>openRam('b'),'globe');
  loadReco(my,recoSlot,PR.recent().length||FV.all().length||WL.all().length?'مقترح لك':'اقتراحات متنوعة');
  const cw=PR.recent();
  if(cw.length)cwBox.append(sectionHead('أكمل المشاهدة',null,'play'),h('div',{class:'row'},cw.slice(0,12).map(p=>card(p))));
  const slots=SECS.map(s=>{const el=h('div');box.append(el);return [s,el]});
  const q=slots.slice();
  const worker=async()=>{while(q.length&&my===token){const [s,el]=q.shift();await loadSection(my,s,el)}};
  await Promise.all([worker(),worker(),worker()]);
  if(my!==token)return;
  /* every remaining category on the site gets its own row */
  const dyn=(await getCats()).filter(c=>c.title&&!USED.has(c.path)&&!SECS.some(s=>s.cat===c.path));
  dyn.forEach(c=>{const el=h('div');box.append(el);q.push([{t:c.title,ic:'film',cat:c.path},el])});
  await Promise.all([worker(),worker(),worker()]);
}

/* ---------- list / category ---------- */
function renderList(title,path,chips){
  const my=++token,root=screen();
  root.append(topbar(title,nav.length>1));
  if(chips)root.append(chipsRow(chips,path,(n,p)=>{
    nav[nav.length-1]=()=>renderList(title,p,chips);nav[nav.length-1]();
  }),h('div',{style:'height:14px'}));
  const gridEl=h('div',{class:'grid'}),foot=h('div');
  root.append(gridEl,foot);
  const seen=new Set();let page=1;
  let busy=false,io=null,empties=0;
  async function load(){
    if(busy)return;busy=true;if(io){io.disconnect();io=null}
    foot.replaceChildren(h('div',{class:'status'},'جاري التحميل...'));
    try{
      let added=0,ended=false;
      /* keep fetching pages until something new appears or the site runs out */
      for(let tries=0;tries<6&&!added&&!ended;tries++){
        let u,pre=[];
        if(path.startsWith('ram:')){u=''}
        else if(path.startsWith('reco:')){
          if(page===1)pre=await recoItems().catch(()=>[]);
          await catGroups();
          const all=[...new Set([...GROUP.movies,...GROUP.series])];
          u='/api/multicat?paths='+enc(all.join(','))+'&page='+page;
        }else if(path.startsWith('paths:')){
          u='/api/multicat?paths='+enc(path.slice(6))+'&page='+page;
        }else if(path.startsWith('all:')){
          if(!GROUP[path.slice(4)].length)await catGroups();
          u='/api/multicat?paths='+enc(GROUP[path.slice(4)].join(','))+'&page='+page;
        }else u=path.startsWith('q:')?'/api/multi?qs='+enc(path.slice(2))+'&page='+page:'/api/category?path='+enc(path)+'&page='+page;
        const d=path.startsWith('ram:')?{items:await ramPage(path.slice(4),page)}:await api(u);if(my!==token)return;
        const raw=d.items||[];
        if(!raw.length&&!pre.length){empties++;if(!path.startsWith('ram:')||empties>=3)ended=true}else empties=0;
        const fresh=[...pre,...raw].filter(x=>!seen.has(x.url));
        fresh.forEach(x=>{seen.add(x.url);gridEl.append(card(x));added++});
        page++;
      }
      foot.replaceChildren();
      if(added){
        const b=h('button',{class:'btn alt more',onclick:load},'عرض المزيد');foot.append(b);
        if('IntersectionObserver' in window){io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)&&my===token&&b.isConnected)load()},{rootMargin:'1200px'});io.observe(b)}
      }else foot.append(h('div',{class:'status'},seen.size?'انتهت كل الأفلام':'لا توجد نتائج'));
    }catch(e){if(my!==token)return;foot.replaceChildren(errBox(e,load))}
    finally{busy=false}
  }
  load();
}

/* ---------- search ---------- */
let lastQ='';
function renderSearch(focus){
  const my=++token,root=screen();
  root.append(nav.length>1?topbar('بحث',true):h('h2',{class:'pt'},'بحث'));
  const inp=h('input',{type:'search',placeholder:'ابحث عن فيلم أو مسلسل...',value:lastQ,autocomplete:'off',autocorrect:'off',spellcheck:'false'});
  const out=h('div'),sug=h('div',{class:'sug'});
  let sk=0,tm=0;
  const hist=()=>LS.get('shist',[]);
  const addHist=q=>LS.set('shist',[q,...hist().filter(x=>x!==q)].slice(0,8));
  const showSug=list=>sug.replaceChildren(...list.map(t=>h('button',{class:'sg',onclick:()=>{inp.value=t;sug.replaceChildren();inp.blur();go()}},svg('search'),h('span',null,t))));
  const suggest=async()=>{
    const q=inp.value.trim(),k=++sk;
    if(!q){showSug(hist());return}
    try{const d=await api('/api/suggest?q='+enc(q),0);if(k!==sk||my!==token||!inp.value.trim())return;showSug(d.titles||[])}catch(e){}
  };
  const go=async()=>{
    const q=inp.value.trim();if(!q)return;lastQ=q;sk++;sug.replaceChildren();addHist(q);
    out.replaceChildren(h('div',{class:'status'},'جاري البحث...'));
    const seenU=new Set();let pg=1;
    const grid=h('div',{class:'grid'}),foot=h('div');
    const more=async()=>{
      foot.replaceChildren(h('div',{class:'status'},'جاري التحميل...'));
      try{
        let added=0,ended=false;
        for(let t=0;t<3&&!added&&!ended;t++){
          const d=await api('/api/search?q='+enc(q)+'&page='+pg);if(my!==token)return;
          const raw=d.items||[];if(!raw.length)ended=true;
          raw.filter(x=>!seenU.has(x.url)).forEach(x=>{seenU.add(x.url);grid.append(card(x));added++});pg++;
        }
        foot.replaceChildren();
        if(added)foot.append(h('button',{class:'btn alt more',onclick:more},'عرض المزيد'));
        else if(!seenU.size)out.replaceChildren(h('div',{class:'status'},'لا توجد نتائج'));
      }catch(e){if(my!==token)return;if(!seenU.size)out.replaceChildren(errBox(e,go));else foot.replaceChildren(errBox(e,more))}
    };
    out.replaceChildren(grid,foot);
    await more();
  };
  inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(suggest,250)});
  inp.addEventListener('focus',()=>{if(!inp.value.trim())suggest()});
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){inp.blur();go()}});
  root.append(h('div',{class:'sbox'},inp,h('button',{class:'btn',onclick:go},'بحث')),sug,out);
  if(lastQ)go();
  if(focus)setTimeout(()=>{try{inp.focus()}catch(e){}},150);
}

/* ---------- my list / favorites / categories / more ---------- */
function renderSaved(){
  token++;const root=screen();
  root.append(h('h2',{class:'pt'},'قائمتي'));
  const cw=PR.recent();
  if(cw.length)root.append(sectionHead('أكمل المشاهدة',null,'play'),h('div',{class:'grid'},cw.map(p=>card(p))));
  const a=WL.all();
  root.append(sectionHead('للمشاهدة لاحقاً',null,'bm'));
  root.append(a.length?h('div',{class:'grid'},a.map(card)):h('div',{class:'status'},'ما محفوظ شي بعد.',h('br'),'اضغط أيقونة الحفظ على أي فيلم أو مسلسل.'));
}
function renderFav(){
  token++;const root=screen();
  root.append(h('h2',{class:'pt'},'المفضلة'));
  const a=FV.all();
  root.append(a.length?h('div',{class:'grid'},a.map(card)):h('div',{class:'status'},'ما أكو مفضلات بعد.',h('br'),'افتح أي فيلم أو مسلسل واضغط زر المفضلة.'));
}
async function renderCats(){
  const my=++token,root=screen();
  root.append(h('h2',{class:'pt'},'الأقسام'));
  const g=h('div',{class:'ctiles'});root.append(g);
  const tile=(n,p)=>h('button',{class:'tile gl',onclick:()=>openCategory(n,p)},n);
  CATS.forEach(([n,p])=>g.append(tile(n,p)));
  const cats=await getCats();if(my!==token)return;
  const known=new Set(CATS.map(c=>c[1]));
  const grp=await catGroups();if(my!==token)return;
  g.prepend(tile('مسلسلات رمضان','wc:ramadan'),tile('كل المسلسلات','all:series'),tile('كل الأفلام','all:movies'),tile('كل أفلام B','wc:movies'),tile('كل مسلسلات B','wc:series'));
  api('/api/wc/cats',0).then(d=>{if(my!==token)return;(d.cats||[]).forEach(c=>g.append(tile(c.name+' (B)','wc:cat:'+c.slug)))}).catch(()=>{});
  if(!cats.some(c=>TURK_RE.test(c.title)&&SERIES_RE.test(c.title)))g.append(tile('دراما تركية',TURK_Q));
  cats.filter(c=>c.title&&!known.has(c.path)).forEach(c=>g.append(tile(c.title,c.path)));
}
async function runAudit(out){
  out.textContent='جاري الفحص... (ممكن يطول دقيقة)';
  try{
    const d=await api('/api/audit',0);
    out.textContent=d.rows.map(r=>r.title+': '+(r.depth?(r.depth+' صفحة'+(r.exact?'':' أو أكثر')+' · '+r.p1+' بالصفحة'):(r.errors?'ما قدر يتصل':'فارغ'))).join('\n');
  }catch(e){out.textContent='فشل الفحص: '+e.message}
}
function renderMore(){
  token++;const root=screen();
  root.append(h('h2',{class:'pt'},'المزيد'));
  const item=(ic,t,fn,sub)=>h('button',{class:'mi gl',onclick:fn},svg(ic),h('span',{class:'mt'},h('span',{class:'ml'},t),sub?h('small',null,sub):null),svg('chev'));
  const aud=h('div',{class:'status small',style:'white-space:pre-wrap;text-align:right;direction:rtl'});
  let armed=false;
  const clr=item('doc','مسح سجل المشاهدة',()=>{
    if(!armed){armed=true;clr.querySelector('.ml').textContent='اضغط مرة ثانية للتأكيد';return}
    try{Object.keys(localStorage).filter(k=>k.startsWith('vp:')||k==='vpi').forEach(k=>localStorage.removeItem(k))}catch(e){}
    armed=false;clr.querySelector('.ml').textContent='تم المسح ✓';
  });
  root.append(
    item('clap','الأفلام',()=>openGroup('أفلام','movies')),
    item('film','المسلسلات',()=>openGroup('مسلسلات','series')),
    item('star','دراما تركية',async()=>openCategory('دراما تركية',await CATP_TURK_PATH())),
    item('doc','فحص تغطية الموقع',()=>runAudit(aud),'يفحص كم صفحة فيها كل تصنيف'),aud,
    clr,
    h('div',{class:'status small'},'NOVIFILM · الإصدار '+((window.Android&&Android.version&&Android.version())||'40')));
}

/* ---------- detail ---------- */
const DET={};
const epLabel=(ep,j)=>{const t=(ep.title||'').trim();return !t||/^\d+$/.test(t)?'الحلقة '+(j+1):t};
async function renderDetail(x){
  const my=++token,root=screen();
  root.append(topbar(x.title||'',true));
  const ld=h('div',{class:'status'},'جاري التحميل...');root.append(ld);
  let d;
  try{d=DET[x.url]||(DET[x.url]=await api('/api/detail?url='+enc(x.url)))}
  catch(e){if(my!==token)return;ld.replaceWith(errBox(e,()=>renderDetail(x)));return}
  if(my!==token)return;
  ld.remove();
  const title=d.title||x.title,poster=d.poster||x.poster,seasons=d.seasons||[];
  const item={url:x.url,title,poster};
  const bg=h('div',{class:'dbg'});
  if(poster)bg.style.backgroundImage='url("/api/img?url='+enc(poster)+'")';
  const wlBtn=h('button',{class:'btn alt'+(WL.has(x.url)?' on':''),onclick:()=>{wlBtn.classList.toggle('on',WL.toggle(item))}},svg('bm'),'حفظ للمشاهدة لاحقاً');
  const fvBtn=h('button',{class:'btn alt'+(FV.has(x.url)?' on':''),onclick:()=>{fvBtn.classList.toggle('on',FV.toggle(item))}},svg('heart'),'المفضلة');
  const playBtn=h('button',{class:'btn'});
  root.append(bg,
    h('div',{class:'dh'},h('div',{class:'poster'},posterEl(poster),ribbonEl({title,dub:d.dub||x.dub})),h('div',{class:'info'},h('h2',null,title),h('p',null,d.story||'لا يتوفر وصف لهذا العمل.'))),
    h('div',{class:'acts'},playBtn,wlBtn,fvBtn));
  let cs=0;
  const list=h('div',{class:'eps'}),seasonsEl=h('div',{class:'seasons'});
  const start=(s,e)=>openPlayer({url:x.url,title,poster,seasons,movieUrl:d.movie_play_url,s,e,onSaved:refresh});
  function refresh(){
    const P=PR.get(x.url),last=P.last;
    if(seasons.length){
      if(last&&seasons[last.s]&&!refresh.init){cs=last.s}
      refresh.init=true;
      playBtn.replaceChildren(svg('play'),last?'متابعة الحلقة '+(last.e+1):'ابدأ المشاهدة');
      playBtn.onclick=()=>last?start(last.s,last.e):start(0,0);
      seasonsEl.replaceChildren(...seasons.map((s,i)=>h('button',{class:'chip'+(i===cs?' on':''),onclick:()=>{cs=i;refresh()}},s.name)));
      list.replaceChildren(...(seasons[cs].episodes||[]).map((ep,j)=>{
        const pr=P.eps[cs+'-'+j];
        const isCur=last&&last.s===cs&&last.e===j;
        const pct=pr&&pr.d?Math.min(100,pr.t/pr.d*100):0;
        return h('button',{class:'ep'+(isCur?' cur':''),onclick:()=>start(cs,j)},
          h('span',{class:'epn'},String(j+1)),h('span',{class:'ept'},epLabel(ep,j)),h('span',{class:'epi'},svg('play')),
          pct>1?h('i',{class:'epp',style:'width:'+pct+'%'}):null);
      }));
    }else{
      const pr=P.eps['0-0'];
      playBtn.replaceChildren(svg('play'),pr&&pr.t>5&&pr.d&&pr.d-pr.t>25?'متابعة من '+fmt(pr.t):'تشغيل الفيلم');
      playBtn.onclick=()=>start(0,0);
    }
  }
  refresh();
  if(seasons.length)root.append(h('div',{class:'sec'},'المواسم'),seasonsEl,list);
  else if(!d.movie_play_url)root.append(h('div',{class:'status'},'لم يتم العثور على رابط تشغيل.'));
  const simSlot=h('div');root.append(simSlot);
  similarOf({url:x.url,title}).then(list=>{
    if(my!==token)return;const a=list.slice(0,24);if(!a.length)return;
    simSlot.replaceChildren(sectionHead('أفلام مشابهة',null,'film'),h('div',{class:'row'},a.map(card)));
  });
}

/* ---------- snow ---------- */
(function(){
  const bg=$('#bg');if(!bg)return;
  for(let i=0;i<22;i++){
    const f=document.createElement('i'),s=2+Math.random()*3.2;
    f.style.cssText='left:'+(Math.random()*100).toFixed(1)+'%;width:'+s.toFixed(1)+'px;height:'+s.toFixed(1)+'px;opacity:'+(0.35+Math.random()*0.5).toFixed(2)+';animation-duration:'+(9+Math.random()*12).toFixed(1)+'s;animation-delay:-'+(Math.random()*18).toFixed(1)+'s;--dx:'+((Math.random()-0.5)*80).toFixed(0)+'px';
    bg.append(f);
  }
})();

/* ---------- player ---------- */
const V=$('#v'),PLW=$('#pl'),SUB=$('#sub'),MSG=$('#msg'),UI=$('#ui'),SEEK=$('#seek');
document.querySelectorAll('[data-i]').forEach(b=>b.prepend(svg(b.dataset.i)));
const PL={ctx:null,cues:[],delay:0,manual:false,subOn:LS.get('subon',true),fs:LS.get('subfs',22),resumeAt:0,drag:false,ht:0,tok:0,q:LS.get('pq','720p'),vq:[],cur:'',wm:LS.get('wm',true),sx:LS.get('subx',0),sy:LS.get('suby',24)};
const qn=l=>parseInt(String(l).replace(/\D/g,''))||0;
function pickQ(list,want){const pf=list.find(x=>x.pref);if(pf)return pf;const w=qn(want),lo=list.filter(x=>qn(x.label)<=w);return lo.length?lo[lo.length-1]:list[0]}
const plOpen=()=>!PLW.hidden;
function fmt(s){
  if(!isFinite(s)||s<0)return '--:--';
  s=Math.floor(s);const hh=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=s%60,p=n=>String(n).padStart(2,'0');
  return hh?hh+':'+p(m)+':'+p(ss):p(m)+':'+p(ss);
}
function parseSub(t){
  t=String(t).replace(/\r/g,'');
  const out=[],re=/(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})\s*-->\s*(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})[^\n]*\n([\s\S]*?)(?=\n\n|\n*$)/g;
  let m;
  while((m=re.exec(t))){
    const a=Number(m[1]||0)*3600+Number(m[2])*60+Number(m[3])+Number(m[4].padEnd(3,'0'))/1000;
    const b=Number(m[5]||0)*3600+Number(m[6])*60+Number(m[7])+Number(m[8].padEnd(3,'0'))/1000;
    const txt=m[9].replace(/<[^>]+>/g,'').replace(/\{\\[^}]*\}/g,'').trim();
    if(txt)out.push({a,b,t:txt});
  }
  return out.sort((p,q)=>p.a-q.a);
}
function setMsg(t){if(t){MSG.textContent=t;MSG.hidden=false}else MSG.hidden=true}
function showUI(){
  UI.classList.remove('hide');clearTimeout(PL.ht);
  if(!V.paused&&MSG.hidden)PL.ht=setTimeout(()=>UI.classList.add('hide'),3500);
}
function setPlayIcon(){$('#pplay').replaceChildren(svg(V.paused?'play':'pause'))}
function applySub(){
  SUB.style.fontSize=PL.fs+'px';SUB.style.bottom=PL.sy+'%';SUB.style.transform='translateX('+PL.sx+'px)';
  $('#pcc').classList.toggle('on',PL.subOn);
  if(!PL.subOn)SUB.textContent='';
}
function toast(t,ms){setMsg(t);setTimeout(()=>{if(MSG.textContent===t&&!V.paused)setMsg('')},ms||2800)}


function touchLast(){
  const c=PL.ctx;if(!c)return;
  const P=PR.get(c.url);
  P.url=c.url;P.title=c.title;P.poster=c.poster;P.last={s:c.s,e:c.e};P.ts=Date.now();
  PR.put(c.url,P);
}
function saveProg(){
  const c=PL.ctx;
  if(!c||!V.src||V.readyState<1||!isFinite(V.duration)||V.duration<=0||V.currentTime<=0)return;
  const P=PR.get(c.url);
  P.url=c.url;P.title=c.title;P.poster=c.poster;P.last={s:c.s,e:c.e};P.ts=Date.now();
  P.eps[c.s+'-'+c.e]={t:V.currentTime,d:V.duration};
  PR.put(c.url,P);
}
window.saveNow=saveProg;

function openPlayer(ctx){
  PL.ctx=ctx;
  PLW.hidden=false;document.body.classList.add('playing');applySub();setPlayIcon();
  call('immersive',true);call('keepOn',true);
  loadEpisode(ctx.s,ctx.e);
}
function closePlayer(){
  saveProg();try{dubStop();V.volume=1}catch(e){}
  const c=PL.ctx;PL.ctx=null;PL.tok++;
  clearTimeout(WD);if(PL.hls){try{PL.hls.destroy()}catch(e){}PL.hls=null}V.pause();V.removeAttribute('src');V.load();
  SUB.textContent='';PL.cues=[];setMsg('');$('#menu').hidden=true;MV.hidden=true;WM.hidden=true;
  PLW.hidden=true;document.body.classList.remove('playing');
  call('immersive',false);call('keepOn',false);call('unlock');
  if(c&&c.onSaved)c.onSaved();
}
function adjacent(dir){
  const c=PL.ctx;if(!c||!c.seasons.length)return null;
  let s=c.s,e=c.e+dir;
  if(e<0){s--;if(s<0)return null;e=c.seasons[s].episodes.length-1}
  else if(e>=c.seasons[s].episodes.length){s++;if(s>=c.seasons.length)return null;e=0}
  return {s,e};
}
async function loadEpisode(s,e,q,force){
  const c=PL.ctx;if(!c)return;
  saveProg();
  c.s=s;c.e=e;touchLast();
  PL.delay=0;if(!force){PL.tried=new Set();PL.fb=0;asReset();const sv=LS.get('sa:'+AS.key,null);if(sv&&typeof sv==='object'){AS.anch=sv.a||[];AS.adj=sv.j||0}PL.delay=asDelay(0)}
  const my=++PL.tok,P=PR.get(c.url),pr=P.eps[s+'-'+e];
  PL.resumeAt=pr&&pr.t>5&&pr.d&&pr.d-pr.t>25?pr.t:0;
  const multi=c.seasons.length>0;
  $('#ptitle').textContent=multi?c.title+': '+c.seasons[s].name+' - E'+String(e+1).padStart(2,'0'):c.title;
  $('#pprev').classList.toggle('dis',!adjacent(-1));
  $('#pnext').classList.toggle('dis',!adjacent(1));
  V.pause();PL.cues=[];PL.cov=null;SUB.textContent='';
  setMsg('جاري تجهيز البث والترجمة...');showUI();
  const url=multi?c.seasons[s].episodes[e].url:c.movieUrl;
  if(!url){setMsg('لا يوجد رابط تشغيل');return}
  try{
    const d=await api('/api/play?url='+enc(url)+'&title='+enc(c.title)+'&type='+(multi?'tv':'movie')+'&season='+(s+1)+'&episode='+(e+1)+'&quality='+(q||PL.q)+(force?'&force=1':''));
    if(my!==PL.tok)return;
    PL.vq=force?[]:(d.vodu_qualities||[]);PL.cur='';
    let src='';
    let hls=false;
    if(PL.vq.length){const x=pickQ(PL.vq,q||PL.q);PL.cur=x.label;src=px(x.url);hls=!!x.hls}
    else if(d.moviebox_url)src='/api/mp4-proxy?url='+enc(d.moviebox_url)+'&ref='+enc(d.moviebox_referer||'https://movieboxapp.in/')+'&ua='+enc(d.moviebox_ua||'');
    if(!src){setMsg('تعذر العثور على رابط تشغيل'+(d.moviebox_error?': '+d.moviebox_error:''));return}
    setVideo(src,hls);armWD();dubApply();
    loadSubs(d.subtitles||[],my);
  }catch(err){if(my===PL.tok)setMsg('خطأ: '+err.message)}
}
async function loadSubs(subs,my){
  if(!subs.length)return;
  const isAr=x=>/^ar/i.test(x.srclang||'')||/arab|عرب/i.test(x.label||'');
  const isKuL=x=>/^(ku|ckb|kmr)/i.test(x.srclang||'')||/kurd|كرد|کورد|کوردی|کوردي/i.test(x.label||'');
  const s=subs.find(isAr)||subs.find(isKuL)||subs[0];
  /* Arabic: use as is. Anything else (English, Turkish, Kurdish...) goes through /api/vtt-ar and is translated to Arabic */
  const ar=isAr(s),force=!ar;
  if(!ar)setMsg('جاري تحضير الترجمة العربية...');
  try{
    const r=await fetch((ar?'/api/vtt?url=':'/api/vtt-ar?'+(force?'force=1&':'')+'url=')+enc(s.src));const t=await r.text();
    if(my!==PL.tok)return;
    PL.cues=parseSub(t);PL.cov=buildCov(PL.cues);
    if(!ar&&!V.paused)setMsg('');
  }catch(e){if(my===PL.tok&&!ar&&!V.paused)setMsg('')}
}
const px=u=>u.startsWith('/api/')?u:'/api/mp4-proxy?url='+enc(u)+'&ref='+enc('https://movie.vodu.me/');
function setVideo(url,isHls){
  if(PL.hls){try{PL.hls.destroy()}catch(e){}PL.hls=null}
  if(isHls&&window.Hls&&Hls.isSupported()){
    const hl=new Hls({maxBufferLength:40,enableWorker:true});PL.hls=hl;
    hl.on(Hls.Events.ERROR,(ev,dt)=>{if(dt&&dt.fatal){if(dt.type===Hls.ErrorTypes.NETWORK_ERROR&&!hl._r){hl._r=1;hl.startLoad()}else if(dt.type===Hls.ErrorTypes.MEDIA_ERROR&&!hl._m){hl._m=1;hl.recoverMediaError()}else srcFail()}});
    hl.loadSource(url);hl.attachMedia(V);
  }else V.src=url;
  V.play().catch(()=>{});
}
function swapSource(src,isHls){
  const t=V.currentTime;PL.resumeAt=t>2?t:0;setVideo(src,isHls);armWD();
}

/* events */
V.addEventListener('loadedmetadata',()=>{
  if(PL.resumeAt>0&&PL.resumeAt<V.duration){V.currentTime=PL.resumeAt}
  PL.resumeAt=0;$('#td').textContent=fmt(V.duration);
});
V.addEventListener('timeupdate',()=>{
  $('#td').textContent=fmt(V.duration);
  if(PL.drag)return;
  $('#tc').textContent=fmt(V.currentTime);
  const p=V.duration?V.currentTime/V.duration*1000:0;
  SEEK.value=p;SEEK.style.setProperty('--p',(p/10)+'%');paintBuf();
});

/* ---- buffered / loaded-ahead indicator (browser buffer + server read-ahead cache) ---- */
PL.srv=0;
function paintBuf(){
  const d=V.duration;if(!d||!isFinite(d)){SEEK.style.setProperty('--b','0%');return}
  const t=V.currentTime;let e=t;
  try{const b=V.buffered;for(let i=0;i<b.length;i++){if(b.start(i)<=t+0.5&&b.end(i)>e)e=b.end(i)}}catch(x){}
  e=Math.max(e,PL.srv*d);
  SEEK.style.setProperty('--b',(Math.min(1,e/d)*100).toFixed(2)+'%');
}

V.addEventListener('progress',paintBuf);
V.addEventListener('loadedmetadata',()=>{PL.srv=0;paintBuf()});
V.addEventListener('seeked',paintBuf);
function syncSeek(){
  if(PL.drag||!V.duration)return;
  const p=V.currentTime/V.duration*1000;
  $('#tc').textContent=fmt(V.currentTime);SEEK.value=p;SEEK.style.setProperty('--p',(p/10)+'%');paintBuf();
}
V.addEventListener('seeking',syncSeek);V.addEventListener('seeked',syncSeek);V.addEventListener('durationchange',syncSeek);
V.addEventListener('playing',()=>{setMsg('');setPlayIcon();showUI();});
V.addEventListener('play',setPlayIcon);
V.addEventListener('pause',()=>{setPlayIcon();saveProg();showUI()});
V.addEventListener('waiting',()=>{if(plOpen()&&PL.ctx)setMsg('جاري التحميل...')});
V.addEventListener('canplay',()=>{if(!V.paused||!PL.ctx)setMsg('')});
PL.tried=new Set();
function srcFail(){
  if(!PL.ctx||!V.getAttribute('src'))return;
  PL.tried.add(PL.cur||'x');
  /* 1) try the other qualities automatically */
  const next=PL.vq.filter(x=>!PL.tried.has(x.label)).sort((a,b)=>Math.abs(qn(a.label)-qn(PL.q))-Math.abs(qn(b.label)-qn(PL.q)))[0];
  if(next){PL.cur=next.label;setMsg('جاري تجربة جودة '+next.label+'...');swapSource(px(next.url),next.hls);return}
  /* 2) all site qualities failed -> ask the server for the fallback stream once */
  if(!PL.fb){PL.fb=1;setMsg('جاري البحث عن مصدر بديل...');loadEpisode(PL.ctx.s,PL.ctx.e,PL.q,true);return}
  setMsg('تعذر تشغيل البث. جرّب لاحقاً أو افتح فيلماً آخر.');
}
V.addEventListener('error',srcFail);
/* watchdog: stream never starts (no metadata) -> move on to the next quality / fallback source */
let WD=0;
function armWD(){clearTimeout(WD);WD=setTimeout(()=>{if(plOpen()&&PL.ctx&&V.getAttribute('src')&&V.readyState<1){setMsg('المصدر بطيء، جاري تجربة مصدر ثاني...');srcFail()}},25000)}
V.addEventListener('loadedmetadata',()=>clearTimeout(WD));
V.addEventListener('emptied',()=>{});

V.addEventListener('ended',()=>{
  saveProg();const n=adjacent(1);
  if(n)loadEpisode(n.s,n.e);else{setPlayIcon();showUI()}
});
SEEK.addEventListener('input',()=>{
  PL.drag=true;$('#tc').textContent=fmt(SEEK.value/1000*(V.duration||0));
  SEEK.style.setProperty('--p',(SEEK.value/10)+'%');
});
SEEK.addEventListener('pointerup',()=>setTimeout(()=>{PL.drag=false;syncSeek()},50));
SEEK.addEventListener('change',()=>{
  if(V.duration)V.currentTime=SEEK.value/1000*V.duration;
  PL.drag=false;
});
$('#pplay').addEventListener('click',()=>{V.paused?V.play().catch(()=>{}):V.pause()});
$('#prew').addEventListener('click',()=>{V.currentTime=Math.max(0,V.currentTime-10);syncSeek()});
$('#pfwd').addEventListener('click',()=>{V.currentTime=Math.min(V.duration||1e9,V.currentTime+10);syncSeek()});
$('#pback').addEventListener('click',closePlayer);
$('#pprev').addEventListener('click',()=>{const n=adjacent(-1);if(n)loadEpisode(n.s,n.e)});
$('#pnext').addEventListener('click',()=>{const n=adjacent(1);if(n)loadEpisode(n.s,n.e)});
function rotateScreen(){
  if(typeof A.rotate==='function')call('rotate');
  else{try{const o=screen.orientation;o.lock(o.type.startsWith('landscape')?'portrait':'landscape')}catch(e){setMsg('تدوير الشاشة غير مدعوم هنا');setTimeout(()=>setMsg(''),1500)}}
}
$('#prot').addEventListener('click',rotateScreen);
$('#prot2').addEventListener('click',rotateScreen);
$('#rotfab').append(svg('rot'));$('#rotfab').addEventListener('click',rotateScreen);
$('#pcc').addEventListener('click',()=>{PL.subOn=!PL.subOn;LS.set('subon',PL.subOn);applySub()});
$('#pfm').addEventListener('click',()=>{PL.fs=Math.max(14,PL.fs-2);LS.set('subfs',PL.fs);applySub()});
$('#pfp').addEventListener('click',()=>{PL.fs=Math.min(44,PL.fs+2);LS.set('subfs',PL.fs);applySub()});
$('#pinfo').addEventListener('click',()=>{
  const c=PL.ctx;if(!c)return;
  setMsg((V.error?'خطأ في البث':'البث يعمل')+' · '+(PL.cues.length?PL.cues.length+' سطر ترجمة':'لا توجد ترجمة'));
  setTimeout(()=>{if(!V.paused)setMsg('')},2500);
});
$('#pset').addEventListener('click',openMenu);
const MV=$('#mvp'),WM=$('#wm');
function placeWM(){
  if(!PL.wm||!V.videoWidth||!plOpen()){WM.hidden=true;return}
  const W=PLW.clientWidth,H=PLW.clientHeight,sc=Math.min(W/V.videoWidth,H/V.videoHeight),dw=V.videoWidth*sc,dh=V.videoHeight*sc;
  const l=(W-dw)/2,t=(H-dh)/2,top=Math.max(0,t-dh*0.07);
  WM.style.left=Math.max(0,l-dw*0.01)+'px';WM.style.top=top+'px';
  WM.style.width=(dw*0.12)+'px';WM.style.height=(t+dh*0.05-top)+'px';WM.hidden=false;
}
V.addEventListener('loadedmetadata',placeWM);V.addEventListener('resize',placeWM);window.addEventListener('resize',()=>setTimeout(placeWM,150));
function moveSub(dx,dy){
  const mx=innerWidth*0.45;
  PL.sx=Math.max(-mx,Math.min(mx,PL.sx+dx));PL.sy=Math.max(1,Math.min(90,PL.sy+dy));
  LS.set('subx',PL.sx);LS.set('suby',PL.sy);applySub();
}
$('#pmv').addEventListener('click',()=>{MV.hidden=false;UI.classList.add('hide');clearTimeout(PL.ht)});
MV.addEventListener('click',e=>e.stopPropagation());
$('#mu').addEventListener('click',()=>moveSub(0,2));
$('#md').addEventListener('click',()=>moveSub(0,-2));
$('#ml').addEventListener('click',()=>moveSub(-20,0));
$('#mr').addEventListener('click',()=>moveSub(20,0));
$('#mc').addEventListener('click',()=>{PL.sx=0;PL.sy=24;LS.set('subx',0);LS.set('suby',24);applySub()});
$('#mrs').addEventListener('click',()=>{PL.sx=0;PL.sy=24;LS.set('subx',0);LS.set('suby',24);applySub()});
$('#mok').addEventListener('click',()=>{MV.hidden=true;showUI()});
let drg=null;
PLW.addEventListener('touchstart',e=>{if(MV.hidden||e.target.closest('#mvp'))return;const t=e.touches[0];drg={x:t.clientX,y:t.clientY}},{passive:true});
PLW.addEventListener('touchmove',e=>{if(!drg||MV.hidden)return;const t=e.touches[0];moveSub(t.clientX-drg.x,-(t.clientY-drg.y)/innerHeight*100);drg={x:t.clientX,y:t.clientY}},{passive:true});
PLW.addEventListener('touchend',()=>{drg=null});
PLW.addEventListener('click',e=>{
  if(!$('#menu').hidden||!MV.hidden)return;
  if(UI.classList.contains('hide'))showUI();
  else if(e.target.closest('button,input'))showUI();
  else UI.classList.add('hide');
});
function subTick(){
  requestAnimationFrame(subTick);
  if(!plOpen()||!PL.subOn||!PL.cues.length){const z=(plOpen()&&!MV.hidden)?'مكان الترجمة':'';if(SUB.textContent!==z)SUB.textContent=z;return}
  PL.delay=asDelay(V.currentTime);
  const t=V.currentTime-PL.delay+0.1,out=[];   /* +0.1s lead: show the line a touch early so it never feels late */
  for(const c of PL.cues){if(c.a>t)break;if(c.b>t)out.push(c.t)}
  const s=out.join('\n')||(!MV.hidden?'مكان الترجمة':'');if(SUB.textContent!==s)SUB.textContent=s;
}
requestAnimationFrame(subTick);
setInterval(()=>{if(plOpen()&&!V.paused)saveProg()},5000);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&plOpen()){saveProg();V.pause()}});
window.addEventListener('pagehide',saveProg);

/* ---------- conservative automatic subtitle synchronization ---------- */
/* This estimates dialogue activity against subtitle coverage. It is deliberately confidence-gated; it does not claim speech-to-text alignment. */
const AS={ac:null,an:null,buf:null,bins:[],play:0,nx:45,key:'',anch:[],adj:0,man:false,miss:0,pend:null};
/* delay (s) at media time t: interpolated between local anchors, so drift / cuts are followed along the whole film; + manual adjust */
function asAuto(t){
  const a=AS.anch;if(!a.length)return 0;
  if(t<=a[0].t)return a[0].d;
  const L=a[a.length-1];if(t>=L.t)return L.d;
  for(let i=1;i<a.length;i++){if(a[i].t>=t){const p=a[i-1],q=a[i],f=(t-p.t)/((q.t-p.t)||1);return p.d+(q.d-p.d)*f}}
  return L.d;
}
function asDelay(t){return asAuto(t)+AS.adj}
function asSave(){LS.set('sa:'+AS.key,{a:AS.anch.slice(-300),j:AS.adj})}
function buildCov(cues){
  const n=cues.length?Math.ceil(cues[cues.length-1].b*10)+20:0,cv=new Uint8Array(n);
  for(const c of cues){const i0=Math.max(0,Math.floor(c.a*10)),i1=Math.min(n-1,Math.ceil(c.b*10));for(let i=i0;i<=i1;i++)cv[i]=1}
  return cv;
}
function asInit(){
  if(AS.ac||AS.failed)return;
  try{
    const AC=window.AudioContext||window.webkitAudioContext;AS.ac=new AC();
    const src=AS.ac.createMediaElementSource(V);AS.an=AS.ac.createAnalyser();AS.an.fftSize=1024;
    src.connect(AS.an);AS.an.connect(AS.ac.destination);AS.buf=new Uint8Array(AS.an.frequencyBinCount);
  }catch(e){AS.failed=true;AS.ac=null;if(typeof toast==='function')toast('الضبط التلقائي للترجمة غير متاح على هذا الجهاز',3500)}
}
function asReset(){AS.man=false;AS.bins=[];AS.play=0;AS.nx=25;AS.anch=[];AS.adj=0;AS.miss=0;AS.pend=null;AS.key=PL.ctx?PL.ctx.url+'|'+PL.ctx.s+'-'+PL.ctx.e:''}
function asSample(){
  if(!plOpen()||V.paused||V.seeking||!AS.an)return;
  if(AS.ac.state==='suspended')AS.ac.resume().catch(()=>{});
  AS.an.getByteFrequencyData(AS.buf);
  /* voice band ~300-3400 Hz */
  const hz=AS.ac.sampleRate/AS.an.fftSize,lo=Math.floor(300/hz),hi=Math.ceil(3400/hz);let e=0;
  for(let i=lo;i<=hi;i++)e+=AS.buf[i];e/=(hi-lo+1);
  const i=Math.floor(V.currentTime*10);
  AS.bins[i]=Math.max(AS.bins[i]||0,e);AS.play+=0.1;
  if(AS.play>=AS.nx){AS.nx=AS.play+20;asSolve()}      /* re-solve every ~20 s of playing, on the last 2.5 min */
}
/* score every candidate delay d (in 0.1 s) around c0: how well "speech active" matches subtitle coverage */
function asScore(idx,act,c0,span){
  const n=idx.length,cov=PL.cov,L=cov.length;
  let sa=0;for(let k=0;k<n;k++)sa+=act[k];
  const pa=sa/n,va=pa*(1-pa);if(va<=0)return null;
  const sc=[];
  for(let d=c0-span;d<=c0+span;d++){
    let sc_=0,sac=0;
    for(let k=0;k<n;k++){const j=idx[k]-d,v=(j>=0&&j<L)?cov[j]:0;sc_+=v;if(v&&act[k])sac++}
    const pc=sc_/n,vc=pc*(1-pc);
    sc.push({d,r:vc>0?(sac/n-pa*pc)/Math.sqrt(va*vc):0});
  }
  const best=sc.reduce((a,b)=>b.r>a.r?b:a);
  const other=sc.filter(x=>Math.abs(x.d-best.d)>5).reduce((a,b)=>Math.max(a,b.r),0);
  return {best,other};
}
/* fallback for music-heavy audio (anime): speech = energy clearly above its own local floor (~4 s), so constant background music is ignored */
function asLocalAct(idx){
  const v=idx.map(i=>AS.bins[i]),n=v.length,W=40,act=new Array(n);
  for(let k=0;k<n;k++){
    const w=v.slice(Math.max(0,k-W),Math.min(n,k+W+1)).sort((x,y)=>x-y);
    act[k]=v[k]>w[Math.floor(w.length*0.3)]+3?1:0;
  }
  return act;
}
function asSolve(){
  if(AS.man||!PL.cov||PL.cues.length<8)return;
  const cur=Math.floor(V.currentTime*10),w0=Math.max(0,cur-1500),idx=[];
  for(let i=w0;i<=cur;i++)if(AS.bins[i]!==undefined)idx.push(i);
  if(idx.length<450)return;                              /* wait for at least 45 s of real playback before attempting a correction */
  const n=idx.length;let tc=0;idx.forEach(i=>tc+=i);tc=tc/n/10;   /* window centre (media time) */
  const wide=AS.miss>=4;                              /* after repeated uncertain windows, widen the search again */
  const c0=wide?0:Math.round(asAuto(tc)*10),ok=r=>r&&r.best.r>=0.18&&r.best.r-r.other>=0.055;
  let res=null;
  const vals=idx.map(i=>AS.bins[i]).sort((a,b)=>a-b),p30=vals[Math.floor(n*0.3)],p90=vals[Math.floor(n*0.9)];
  if(p90-p30>=5){                                       /* use relative energy so quiet and loud films are treated consistently */
    const thr=p30+(p90-p30)*0.48,act=idx.map(i=>AS.bins[i]>thr?1:0);
    const active=act.reduce((a,b)=>a+b,0)/act.length;
    if(active>=0.06&&active<=0.82){const r=asScore(idx,act,c0,wide||!AS.anch.length?600:100);if(ok(r))res=r;}
  }
  if(!res){                                             /* music-tolerant fallback; still requires strong, distinct correlation */
    const act=asLocalAct(idx),active=act.reduce((a,b)=>a+b,0)/act.length;
    if(active>=0.06&&active<=0.82){const r=asScore(idx,act,c0,wide||!AS.anch.length?600:150);if(ok(r))res=r;}
  }
  if(!res){AS.miss++;AS.pend=null;return}                /* not confident -> leave as is */
  const nd=res.best.d/10,first=!AS.anch.length,base=first?0:asAuto(tc),jump=Math.abs(nd-base)>0.25;
  /* Every meaningful correction, including the first one, must be confirmed by a second independent window. */
  if(jump&&!(AS.pend!==null&&Math.abs(AS.pend-nd)<=0.35)){AS.pend=nd;AS.miss++;return}
  AS.pend=null;AS.miss=0;
  AS.anch=AS.anch.filter(x=>Math.abs(x.t-tc)>(jump&&!first?60:15));AS.anch.push({t:tc,d:nd});AS.anch.sort((a,b)=>a.t-b.t);
  asSave();
  if((first||jump)&&typeof toast==='function')toast('تمت مزامنة الترجمة تلقائياً',1800);
}
setInterval(asSample,100);
V.addEventListener('play',asInit);

/* ---------- Arabic voice dubbing (reads the Arabic subtitle aloud over the film) ---------- */
const DUB={on:LS.get('dub',false),voice:LS.get('dubv','male'),vol:LS.get('dubvol',0.05),last:null,voices:[],cps:LS.get('dubcps',14),lat:0.3,rt:null};
const NTV=typeof A.ttsSpeak==='function';           /* native Android TextToSpeech (works inside the app) */
const WTTS=(!NTV&&window.speechSynthesis)||null;    /* browser fallback */
const TTS=NTV||WTTS;
function dubVoice(){
  const v=(WTTS&&WTTS.getVoices())||[];DUB.voices=v;
  const ar=v.filter(x=>/^ar/i.test(x.lang));
  if(!ar.length)return null;
  const want=DUB.voice==='female'?/female|أنث|woman/i:/male|ذكر|man/i;
  return ar.find(x=>want.test(x.name)&&(DUB.voice==='female'||!/female/i.test(x.name)))||ar[0];
}
function dubIsSpeaking(){
  try{return NTV?!!A.ttsSpeaking():!!(WTTS&&WTTS.speaking)}catch(e){return false}
}
function dubStop(){try{if(NTV)A.ttsStop();else if(WTTS)WTTS.cancel()}catch(e){}DUB.last=null;DUB.rt=null}
function dubApply(){
  $('#pdub').classList.toggle('on',DUB.on);
  V.volume=DUB.on?DUB.vol:1;
  if(!DUB.on)dubStop();
}
function dubSpeak(c){
  if(!TTS)return;dubStop();DUB.last=c;
  const txt=c.t.replace(/\n/g,' ').replace(/<[^>]+>/g,'').trim();if(!txt)return;
  const pr=V.playbackRate||1,dur=Math.max(0.6,(c.b-c.a)/pr);
  /* cps = speaking speed measured on this device at rate 1.0 (self-calibrating) */
  const rate=Math.max(0.85,Math.min(2.2,txt.length/(DUB.cps*dur*0.95)));
  DUB.rt={t0:performance.now(),n:txt.length,rate:rate,s:0};
  if(NTV){try{A.ttsSpeak(txt,DUB.voice==='female',rate)}catch(e){}return}
  const u=new SpeechSynthesisUtterance(txt);
  u.lang='ar-SA';const v=dubVoice();if(v)u.voice=v;
  u.pitch=DUB.voice==='female'?1.25:0.8;u.rate=rate;
  WTTS.speak(u);
}
$('#pdub').addEventListener('click',()=>{
  if(!TTS){toast('الجهاز لا يدعم الصوت');return}
  if(NTV){
    let st='fail';try{st=A.ttsStatus()}catch(e){}
    if(st==='init'){toast('جاري تجهيز الصوت... جرّب بعد ثواني');return}
    if(st==='nolang'){toast('صوت اللغة العربية غير مثبّت — ثبّته من الشاشة اللي راح تنفتح',4500);call('ttsInstall');return}
    if(st!=='ready'){toast('ما موجود محرك صوت (Google TTS) على الجهاز — راح أفتح صفحة تنزيله',4500);call('ttsInstall');return}
  }
  if(!PL.cues.length){toast('لا توجد ترجمة عربية لهذا الفيلم');return}
  DUB.on=!DUB.on;LS.set('dub',DUB.on);dubApply();
  toast(DUB.on?'تم تفعيل الدبلجة العربية':'تم إيقاف الدبلجة');
});
if(WTTS)WTTS.onvoiceschanged=()=>{};
setInterval(()=>{
  if(!DUB.on||!plOpen())return;
  if(V.paused||V.seeking){if(DUB.last)dubStop();return}
  const t=V.currentTime-PL.delay+DUB.lat*(V.playbackRate||1); /* start early to cancel TTS start-up lag */
  let cur=null;for(const c of PL.cues){if(c.a>t)break;if(c.b>t)cur=c}
  if(cur&&cur!==DUB.last)dubSpeak(cur);
  else if(!cur&&DUB.last&&!dubIsSpeaking())DUB.last=null;
  const r=DUB.rt;
  if(r){
    const sp=dubIsSpeaking(),now=performance.now();
    if(sp&&!r.s){r.s=now;DUB.lat=Math.max(0.1,Math.min(0.9,DUB.lat*0.6+((now-r.t0)/1000)*0.4))}
    else if(!sp&&r.s){
      const el=(now-r.s)/1000;
      if(el>0.5&&r.n>8){const c=r.n/(el*r.rate);if(c>5&&c<45){DUB.cps=DUB.cps*0.7+c*0.3;LS.set('dubcps',DUB.cps)}}
      DUB.rt=null;
    }
  }
},60);
V.addEventListener('seeking',dubStop);
V.addEventListener('pause',dubStop);

function openMenu(){
  const m=$('#menu');m.hidden=false;clearTimeout(PL.ht);
  const speeds=[0.75,1,1.25,1.5,2].map(r=>h('button',{class:'sb'+(V.playbackRate===r?' on':''),onclick:ev=>{V.playbackRate=r;ev.target.parentNode.querySelectorAll('.sb').forEach(b=>b.classList.toggle('on',b===ev.target))}},r+'x'));
  let qs;
  if(PL.vq.length){
    qs=PL.vq.map(x=>h('button',{class:'sb'+(x.label===PL.cur?' on':''),onclick:()=>{PL.q=x.label;PL.cur=x.label;LS.set('pq',x.label);m.hidden=true;swapSource(px(x.url),x.hls)}},x.label));
  }else{
    qs=['360p','480p','720p','1080p'].map(q=>h('button',{class:'sb'+(PL.q===q?' on':''),onclick:()=>{PL.q=q;LS.set('pq',q);m.hidden=true;loadEpisode(PL.ctx.s,PL.ctx.e,q)}},q));
  }
  m.replaceChildren(h('div',{class:'sheet',onclick:e=>e.stopPropagation()},
    h('h3',null,'الإعدادات'),
    h('div',{class:'srow'},h('div',{class:'sl'},'إخفاء شعار الفيديو (أعلى اليسار)'),h('div',{class:'sc'},h('button',{class:'sb'+(PL.wm?' on':''),onclick:ev=>{PL.wm=!PL.wm;LS.set('wm',PL.wm);ev.target.classList.toggle('on',PL.wm);ev.target.textContent=PL.wm?'مفعّل':'متوقف';placeWM()}},PL.wm?'مفعّل':'متوقف'))),
    h('div',{class:'srow'},h('div',{class:'sl'},'سرعة التشغيل'),h('div',{class:'sc'},speeds)),
    h('div',{class:'srow'},h('div',{class:'sl'},'صوت الدبلجة'),h('div',{class:'sc'},[['male','رجل'],['female','امرأة']].map(([k,n])=>h('button',{class:'sb'+(DUB.voice===k?' on':''),onclick:ev=>{DUB.voice=k;LS.set('dubv',k);ev.target.parentNode.querySelectorAll('.sb').forEach(b=>b.classList.toggle('on',b===ev.target));DUB.last=null}},n)))),
    h('div',{class:'srow'},h('div',{class:'sl'},'صوت الفلم الأصلي مع الدبلجة'),h('div',{class:'sc'},[[0,'صامت'],[0.05,'واطي جداً'],[0.12,'واطي']].map(([k,n])=>h('button',{class:'sb'+(DUB.vol===k?' on':''),onclick:ev=>{DUB.vol=k;LS.set('dubvol',k);ev.target.parentNode.querySelectorAll('.sb').forEach(b=>b.classList.toggle('on',b===ev.target));dubApply()}},n)))),
    h('div',{class:'srow'},h('div',{class:'sl'},'الجودة'),h('div',{class:'sc'},qs)),
    h('div',{class:'srow'},h('button',{class:'btn',onclick:()=>{m.hidden=true;showUI()}},'تم'))));
}
$('#menu').addEventListener('click',()=>{$('#menu').hidden=true;showUI()});

/* Android back button */
window.handleBack=function(){
  if(plOpen()){
    if(!MV.hidden){MV.hidden=true;showUI();return true}
    if(!$('#menu').hidden){$('#menu').hidden=true;return true}
    closePlayer();return true;
  }
  if(nav.length>1){back();return true}
  if(curTab!=='home'){goTab('home');return true}
  return false;
};

goTab('home');
