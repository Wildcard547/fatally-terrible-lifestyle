// Can the player actually see every organ, and the germs in it, whatever else is on screen?
// Usage: node tests/visible.js          prints a table and fails if anything that matters is covered, cropped or tiny
const {pw,serve}=require('./lib');
const SIZES=[[320,568],[360,640],[375,553],[375,667],[390,664],[390,844],[430,932],[667,331],[844,390],[768,1024],[1280,800]];
const probe=async()=>{
 const g=__g,S=g.S,wait=()=>new Promise(r=>setTimeout(r,90)),out=[],small=new Set();
 const svg=document.querySelector('#gary'),B=document.querySelector('#board').getBoundingClientRect();
 const boxes=()=>[...document.querySelectorAll('.co:not(.away),#msg,#paused,#coach.on')].map(e=>({e,r:e.getBoundingClientRect(),v:getComputedStyle(e)})).filter(x=>x.r.width&&x.r.height&&x.v.display!=='none'&&x.v.visibility!=='hidden');
 const hidden=(x,y,bs)=>x<B.left||x>B.right||y<B.top||y>B.bottom?'cropped':(bs.find(b=>x>b.r.left&&x<b.r.right&&y>b.r.top&&y<b.r.bottom)||{e:null}).e;
 for(const k of g.KEYS){
  S.bugs=[];S.pend=[];S.paused=true;S.o2=100;S.tox=0;S.lesson=null;for(const q of g.KEYS){S.organs[q].hurt=0;S.organs[q].pow=1;}
  for(let i=0;i<3;i++)g.spawnBug('bact',k,true);S.crew.forEach((c,i)=>{c.loc=i<2?k:'heart';c.dest=null;});
  for(const state of ['running','paused','organ picked','cell picked','message','alert']){
   S.paused=state!=='running';S.modal=false;S.sel=null;S.selOrg=null;S.toastT=0;S.organs.heart.pow=state==='alert'?0:1;
   if(state==='organ picked')S.selOrg=k;if(state==='cell picked')S.sel=S.crew[0].id;if(state==='message'){S.toast='💥 Backflip attempted, frontflop achieved! Muscles −1.2 bar (power cut it by 41%)';S.toastT=9;}
   if(state==='running'){S.paused=true;}
   await wait();const bs=boxes(),m=svg.getScreenCTM(),path=document.querySelector('#sil-'+k),bb=path.getBBox();let n=0,cov=0;const by={};
   for(let i=0;i<24;i++)for(let j=0;j<24;j++){const p=svg.createSVGPoint();p.x=bb.x+bb.width*(i+.5)/24;p.y=bb.y+bb.height*(j+.5)/24;if(!path.isPointInFill(p))continue;n++;const s=p.matrixTransform(m),h=hidden(s.x,s.y,bs);if(h){cov++;const nm=h==='cropped'?h:h.id||'card '+h.dataset.k;by[nm]=(by[nm]||0)+1;}}
   const Q=g.ANC[k].v?g.CLV:g.CL;let germs=0;for(let i=0;i<3;i++){const p=svg.createSVGPoint();p.x=g.ANC[k].g[0]+Q[i][0];p.y=g.ANC[k].g[1]+Q[i][1];const s=p.matrixTransform(m);if(hidden(s.x,s.y,bs))germs++;}
   out.push({k,state,cov:Math.round(cov/n*100),germs,by:Object.keys(by).join('+'),px:Math.round(Math.min(bb.height,bb.width)*m.a)});
   document.querySelectorAll('#app *').forEach(e=>{if(![...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())||e.closest('svg')||e.closest('.away'))return;const r=e.getBoundingClientRect(),c=getComputedStyle(e);if(!r.width||c.visibility==='hidden'||c.display==='none'||!parseFloat(c.fontSize))return;const f=parseFloat(c.fontSize);const q=document.createRange();q.selectNodeContents(e);const t=q.getBoundingClientRect(),box=(e.closest('.pc,.co,.db,.chip')||e).getBoundingClientRect();if(e.id!=='crisis'&&(t.right>box.right+1||t.left<box.left-1))small.add('cut off '+e.textContent);if(f<(innerWidth<360||innerHeight<345?10:11))small.add(`${e.className||e.id||e.tagName}:${f}`);});
  }
 }
 return {out,small:[...small]};
};
(async()=>{const b=await pw.chromium.launch();let bad=0;
 for(const [w,h] of SIZES){const m=w<1000,c=await b.newContext({serviceWorkers:'block',viewport:{width:w,height:h},isMobile:m,hasTouch:m});await serve(c,{seed:4});const p=await c.newPage();await p.goto('http://game.test/');await p.waitForFunction(()=>window.__g);await p.evaluate(()=>{__g.ACT.variant('classic');__g.ACT.choose(0);__g.ACT.begin();});await p.waitForTimeout(1700);
  const {out,small}=await p.evaluate(probe);const worst={};for(const r of out){const q=worst[r.k];if(!q||r.cov>q.cov||r.germs>q.germs)worst[r.k]={...r,germs:Math.max(r.germs,q?.germs||0)};}
  const fail=Object.values(worst).filter(r=>r.cov>15||r.germs>0||r.px<(r.k==='immune'?10:15));bad+=fail.length+small.length;
  console.log(`${w}x${h}`.padEnd(10),Object.values(worst).map(r=>`${r.k} ${r.cov}%${r.germs?` GERMS HIDDEN ${r.germs}/3`:''}${r.cov>15?` by ${r.by} (${r.state})`:''} ${r.px}px`).join(' | '),fail.length?'PROBLEM '+fail.map(r=>r.k+' '+r.px+'px').join(', '):'',small.length?'TEXT '+small.join(', '):'');await c.close();}
 await b.close();console.log(bad?`\n${bad} visibility problems`:'\nEvery organ and germ is visible in every state');process.exit(bad?1:0);})();
