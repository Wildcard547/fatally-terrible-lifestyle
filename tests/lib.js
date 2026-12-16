// Shared helpers: serve the game from disk, expose its block-scoped internals to tests only.
const fs=require('fs'),path=require('path');
let pw;try{pw=require('playwright');}catch{console.error('Install Playwright first: npm i -D playwright && npx playwright install');process.exit(1);}
const ROOT=process.env.GAME_ROOT||path.join(__dirname,'..');
const HOOK=`window.__g={get S(){return S},set S(v){S=v},get record(){return record},set record(v){record=v},CEN,ANC,CL,CLV,PACE,LESSONS,UNLOCK,GUIDE_EVENTS,has,endLesson:()=>endLesson(),nextMove,organNeed,PACE,ACT,EVENTS,BOSS,KEYS,ORG,CELLS,BUGS,RELICS,VARIANTS,tick:d=>tick(d),setPow,organTap,saveRun,night:()=>night(),win:()=>win(),gameOver:()=>gameOver(),fire:g=>fire(g),resolve:p=>resolve(p),ep,dmgMul,usable,broken,freeATP,travelTime,bugsAt,crewAt,menu,SFX,useAudio:c=>{AC=c;master=makeBus(c);},hitDamage,guardReady,spawnBug,addCrew,closeModal,hurt,repair,warningTime};`;
const ANCHOR='buildBoard();buildHud();newGame();';
const TYPES={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png'};
async function serve(ctx,{hook=true,seed,tips=false}={}){
 if(!tips)await ctx.addInitScript(()=>{try{localStorage.setItem('gary-seen','{"bug":1,"hit":1,"inside":1,"broken":1}');localStorage.setItem('gary-learned','true');}catch{}});
 await ctx.route('**/*',r=>{const u=new URL(r.request().url());const f=path.join(ROOT,u.pathname==='/'?'index.html':u.pathname);
  if(!fs.existsSync(f))return r.fulfill({status:404,body:''});
  let body=fs.readFileSync(f);
  if(hook&&f.endsWith('index.html')){body=body.toString();if(!body.includes(ANCHOR))throw Error('Test hook anchor missing from index.html');body=body.replace(ANCHOR,()=>HOOK+ANCHOR);}
  r.fulfill({body,contentType:TYPES[path.extname(f)]||'application/octet-stream'});});
 if(seed!=null)await ctx.addInitScript(s=>{window.__seed=n=>{let a=n>>>0;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};window.__seed(s);},seed);
}
module.exports={pw,serve,ROOT};
