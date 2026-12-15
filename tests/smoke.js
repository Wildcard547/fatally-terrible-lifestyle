// End-to-end checks in a real browser. Usage: node tests/smoke.js
const {pw,serve,ROOT}=require('./lib');const http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
let fails=0,n=0;const ok=(c,m,x)=>{n++;if(!c)fails++;if(!c||process.env.V)console.log(c?'  ok  ':'  FAIL',m,x===undefined?'':JSON.stringify(x));};
(async()=>{
 const b=await pw.chromium.launch();
 const open=async(o={},seed=7)=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:664},hasTouch:true,isMobile:true,...o});await serve(c,{seed});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()==='error'&&p.errs.push(m.text()));await p.goto('http://game.test/');await p.waitForFunction(()=>window.__g);await p.waitForTimeout(120);return p;};
 const st=(p,f)=>p.evaluate(f);

 console.log('Real taps, menu to day 2');
 {const p=await open();
  await p.tap('[data-arg=crisis]');ok(await p.locator('.choice.go[disabled]').count()===1,'locked variant cannot start');
  await p.tap('[data-arg=foodie]');await p.tap('[data-act=variant]');
  ok(await st(p,()=>__g.S.day===1&&__g.S.organs.gut.lvl===4&&__g.S.nutr===25),'Foodie starts on day 1');
  await p.locator('[data-act=choose]').first().tap();await p.tap('[data-act=begin]');
  ok(await st(p,()=>__g.S.paused&&__g.S.phase==='crisis'),'crisis starts paused');
  await p.tap('.pc[data-k=skin] [data-d="-1"]');ok(await st(p,()=>__g.S.organs.skin.pow===0&&__g.freeATP()===1),'minus frees ATP');
  await p.tap('.pc[data-k=gut] [data-d="1"]');ok(await st(p,()=>__g.S.organs.gut.pow===2&&__g.freeATP()===0),'plus spends ATP');
  await p.tap('.pc[data-k=muscle] [data-d="1"]');await p.waitForTimeout(60);ok((await p.textContent('#toast')).includes('No free ATP'),'no-ATP tap explains itself');
  await p.locator('.chip').nth(2).tap();await p.waitForTimeout(40);ok(await st(p,()=>__g.S.sel===__g.S.crew[2].id),'chip selects a cell');
  await p.tap('.pc[data-k=gut] .pcm');ok(await st(p,()=>__g.S.crew[2].dest==='gut'),'organ tap sends it');
  await p.tap('#pauseBtn');await p.waitForTimeout(500);ok(await st(p,()=>!__g.S.paused&&__g.S.t>.2),'Go runs the clock');
  await p.tap('#boost');ok(await st(p,()=>__g.S.atp===11&&__g.S.surgeLeft>7),'Surge adds 2 ATP');
  await p.tap('#speedBtn');await p.tap('#speedBtn');ok(await st(p,()=>__g.S.speed===3),'speed 3x');
  await p.waitForFunction(()=>__g.S.surgeLeft<=0,null,{timeout:9000});ok(await st(p,()=>__g.S.atp===9&&__g.freeATP()>=0),'Surge ends cleanly');
  await st(p,()=>{__g.S.organs.liver.hurt=.8;__g.S.sel=null;__g.S.selOrg=null;});await p.tap('#patch');ok(await st(p,()=>!__g.S.patchUsed),'Patch needs an organ first');
  await p.tap('.pc[data-k=liver] .pcm');await p.tap('#patch');ok(await st(p,()=>__g.S.patchUsed&&__g.S.organs.liver.hurt===0),'Patch repairs the chosen organ');
  await p.waitForFunction(()=>__g.S.phase!=='crisis'||__g.S.over,null,{timeout:60000});ok(await st(p,()=>__g.S.phase==='night'),'a full crisis plays to night in real time');
  await p.waitForTimeout(1900);await st(p,()=>{__g.S.nutr=99;});await p.tap('[data-arg=atp]');ok(await st(p,()=>__g.S.atp===10&&__g.S.nutr===83),'shop charges the listed price');
  await p.tap('[data-arg="heart:swift"]');ok(await st(p,()=>__g.S.perks.heart==='swift')&&await p.locator('[data-arg^="heart:"]').count()===0,'specialization is one choice');
  await p.tap('[data-act=wake]');ok(await p.locator('[data-act=route]').count()===2,'day 2 offers two routes');ok(!p.errs.length,'no page errors',p.errs);await p.context().close();}

 console.log('Every event choice resolves');
 {const p=await open();const r=await st(p,()=>{const g=__g,bad=[];let c=0;for(const ev of [...g.EVENTS,g.BOSS])ev.ch.forEach((_,i)=>{g.ACT.variant('classic');const S=g.S;S.day=8;S.vit=S.vmax=9999;for(const k of g.KEYS)S.organs[k].lvl=6;S.ev=ev;S.pending=null;g.ACT.choose(i);c++;if(S.pending){g.ACT.begin();S.autoPause=false;S.paused=false;let s=0;while(S.phase==='crisis'&&s++<9000)g.tick(.05);}else g.ACT.night();if(S.phase!=='night'||[S.vit,S.nutr,S.o2,S.tox].some(x=>!Number.isFinite(x)))bad.push(ev.id+i);});return {c,bad};});ok(!r.bad.length,'choices finish with sane numbers',r);ok(!p.errs.length,'no page errors',p.errs);await p.context().close();}

 console.log('Abilities');
 {const p=await open();const r=await st(p,()=>{const g=__g,o={},B=document.querySelector('#abilityBtn');g.ACT.variant('classic');g.ACT.choose(0);g.ACT.begin();const S=g.S;S.crew=[];for(const k of ['macro','platelet','tcell','stem'])g.addCrew(k,'gut');const [m,pl,t,s]=S.crew;const use=c=>{S.sel=c.id;B.click();};
   use(m);o.noTarget=!m.cd&&S.toast.includes('No germs');g.spawnBug('parasite','gut');use(m);o.tooStrong=!m.cd&&S.toast.includes('35 hp');use(t);o.tcell=S.bugs[0].hp===85&&t.cd===14;S.bugs[0].hp=30;use(m);o.devour=S.bugs[0].hp===0&&m.cd===14;
   use(m);o.cooldown=S.toast.includes('ready in');S.organs.gut.hurt=1.7;use(pl);o.seal=Math.abs(S.organs.gut.hurt-.2)<1e-9&&pl.cd===18;t.hp=50;use(s);o.regen=t.hp===75&&S.organs.gut.hurt===0&&s.cd===20;
   S.autoPause=false;S.paused=false;for(let i=0;i<20;i++)g.tick(.05);o.ticks=Math.abs(m.cd-13)<1e-6;S.paused=true;g.tick(.05);o.frozen=Math.abs(m.cd-13)<1e-6;return o;});for(const k in r)ok(r[k],'ability '+k);await p.context().close();}

 console.log('Variants, bonuses, specializations');
 {const p=await open();const r=await st(p,()=>{const g=__g,o={};g.record={...g.record,wins:1};for(const v of Object.keys(g.VARIANTS)){g.ACT.variant(v);const S=g.S;o['ATP '+v]=g.freeATP()===(v==='crisis'?2:0)&&g.KEYS.every(k=>S.organs[k].pow<=S.organs[k].lvl&&S.organs[k].lvl>0);}
   const fresh=()=>{g.ACT.variant('classic');g.S.nightLines=[];return g.S;};let S=fresh();
   for(const d of [3,6,9]){S.phase='crisis';S.crisis={name:'x'};g.closeModal();S.day=d;g.night();o['bonus on night '+d]=S.reward.length===3&&document.querySelector('[data-act=wake]').disabled;g.ACT.relic(S.reward[0]);o['wake opens after bonus '+d]=S.reward.length===0&&!document.querySelector('[data-act=wake]').disabled;}
   S.day=4;S.phase='crisis';g.night();o['no bonus on night 4']=!S.reward.length;
   S=fresh();S.organs.muscle.lvl=6;S.organs.immune.lvl=6;let w=0;for(let i=0;i<60;i++){S.day=3;S.rewardDay=0;g.night();if(S.reward.some(k=>k==='knees'||k==='antibody'))w++;}o['useless bonuses not offered']=w===0;
   S=fresh();S.relics=[];const a=S.atp,n=S.nutr;S.vit=10;S.reward=['mito'];g.ACT.relic('mito');S.reward=['snack'];g.ACT.relic('snack');S.reward=['vitamins'];g.ACT.relic('vitamins');S.reward=['knees'];g.ACT.relic('knees');S.reward=['antibody'];g.ACT.relic('antibody');o['instant bonuses']=S.atp===a+1&&S.nutr===n+20&&S.vit===18&&S.organs.muscle.lvl===3&&S.organs.immune.lvl===3;
   S=fresh();const w0=g.warningTime(3);S.relics=['reflex'];S.perks={brain:'foresight'};o['warning time stacks']=g.warningTime(3)===w0+2.5;
   S=fresh();const e0=g.ep('gut'),d0=g.dmgMul('gut'),t0=g.travelTime();S.perks={gut:'output'};o.overdrive=Math.abs(g.ep('gut')-e0-.65)<1e-9;S.perks={gut:'armor'};o.reinforced=Math.abs(g.dmgMul('gut')/d0-.78)<1e-9;S.perks={heart:'swift'};o.turbo=Math.abs(g.travelTime()/t0-.65)<1e-9;
   S=fresh();g.ACT.choose(0);g.ACT.begin();S.relics=['secondwind'];S.paused=false;S.vit=.001;S.organs.heart.pow=0;g.tick(.05);o['second wind saves once']=S.vit===6&&!S.over&&S.paused;S.paused=false;S.vit=.001;g.tick(.05);o['but not twice']=S.over;return o;});for(const k in r)ok(r[k],k);await p.context().close();}

 console.log('Perfect guard and critical pause');
 {const p=await open();const r=await st(p,()=>{const g=__g,o={};g.ACT.variant('classic');g.ACT.choose(0);g.ACT.begin();const S=g.S;S.organs.gut.lvl=6;S.organs.gut.pow=5;const h={kind:'hit',room:'gut',msg:'x',dmg:1.5,noDodge:1};o.predicted=g.guardReady(h);const d=g.hitDamage(h),n=S.nutr;g.resolve(h);o.rewarded=S.blocks===1&&S.nutr===n+1&&Math.abs(S.organs.gut.hurt-d)<1e-9;
   for(const sp of [1,2,3]){S.speed=sp;S.vit=5;S.paused=false;g.fire({type:'hit',rooms:['brain'],msgs:['x']});o['pauses at '+sp+'x']=S.paused;}S.autoPause=false;S.paused=false;g.fire({type:'hit',rooms:['brain'],msgs:['x']});o['off means off']=!S.paused;
   S.autoPause=true;S.vit=30;S.organs.heart.hurt=2.999;S.organs.heart.pow=1;S.pend=[{...h,room:'heart',t:.01,tmax:1}];S.paused=false;g.tick(.05);o['pauses on arrest']=S.organs.heart.pow===0&&S.paused;return o;});for(const k in r)ok(r[k],k);await p.context().close();}

 console.log('Fair warning, repair and tips');
 {const p=await open();const r=await st(p,()=>{const g=__g,o={};g.ACT.variant('office');o['slowest Gary still gets 2s to react before a cell must leave']=g.warningTime(g.PACE.warnBug)-g.travelTime()>=2;
   g.ACT.variant('classic');g.ACT.choose(0);g.ACT.begin();const S=g.S;S.autoPause=false;S.paused=false;S.crisis.gens=Array.from({length:8},()=>({type:'hit',rooms:['skin'],every:1,msgs:['x'],next:0}));let most=0,last=-9,gapOk=1,n=0;for(let i=0;i<200;i++){const b=S.pend.length;g.tick(.05);if(S.pend.length>b){if(S.t-last<1.9)gapOk=0;last=S.t;n++;}most=Math.max(most,S.pend.length);}o['never more than 2 threats at once in Act I']=most===2&&n>2;o['new threats are spaced out']=!!gapOk;
   g.ACT.variant('classic');g.ACT.choose(0);g.ACT.begin();const Z=g.S;Z.crisis.gens=[];Z.crisis.dur=99;Z.autoPause=false;Z.paused=false;g.hurt('heart',2.2);o['broken bars drop power']=Z.organs.heart.pow===1;for(let i=0;i<200;i++)g.tick(.05);o['a cell repairs broken bars and power comes back']=Z.organs.heart.hurt===0&&Z.organs.heart.pow===2;return o;});for(const k in r)ok(r[k],k);
   await st(p,()=>{const g=__g;g.S.pend=[];g.S.speed=.5;g.S.paused=false;g.hurt('liver',1.2);g.fire({type:'bug',bug:'virus',rooms:['lungs']});});await p.waitForTimeout(120);ok((await p.textContent('.co[data-k=lungs]')).includes('Germs in'),'card names the threat');ok((await p.textContent('.co[data-k=liver]')).includes('send a cell'),'card says what would help');ok((await p.textContent('.pc[data-k=liver] .stt'))==='broken','broken organ says so');ok((await p.textContent('.pc[data-k=lungs] .stt')).startsWith('germ '),'target organ counts down');ok(await p.textContent('#speedBtn')==='½×','half speed shown');
   const a=await st(p,()=>__g.S.t);await p.waitForTimeout(1000);const d=await st(p,()=>__g.S.t)-a;ok(d>.35&&d<.65,'half speed runs at half speed',d);await p.context().close();
   const c=await b.newContext({serviceWorkers:'block',viewport:{width:375,height:553},isMobile:true,hasTouch:true});await serve(c,{seed:7,tips:true});const q=await c.newPage();await q.goto('http://game.test/');await q.waitForFunction(()=>window.__g);await st(q,()=>{const g=__g;g.ACT.variant('classic');g.ACT.choose(0);g.ACT.begin();g.S.paused=false;g.fire({type:'bug',bug:'virus',rooms:['lungs']});});await q.waitForSelector('#coach.on');ok(await st(q,()=>__g.S.paused),'first germ pauses with a tip');
   ok(await st(q,()=>{const a=document.querySelector('#coach').getBoundingClientRect(),b=document.querySelector('#board').getBoundingClientRect();return a.top>=b.bottom-1&&a.bottom<=innerHeight;}),'tip never covers Gary');await q.tap('#coach button');await q.tap('#pauseBtn');await st(q,()=>__g.fire({type:'bug',bug:'virus',rooms:['lungs']}));await q.waitForTimeout(900);ok(await st(q,()=>!__g.S.paused),'and only once');await c.close();}

 console.log('Saving');
 {const p=await open();await st(p,()=>{const g=__g;g.ACT.variant('gym');g.ACT.choose(0);g.ACT.begin();const S=g.S;S.paused=false;S.autoPause=false;for(let i=0;i<260;i++)g.tick(.05);S.paused=true;S.perks={heart:'swift'};S.relics=['reflex'];S.crew[0].cd=7;S.surgeUsed=true;g.saveRun();});
  const pickS=()=>{const S=__g.S,{sel,selOrg,pos,fx,toast,toastT,modal,paused,clock,speed,ev,route,shake,...r}=S;r.organs=JSON.parse(JSON.stringify(r.organs));for(const k in r.organs)delete r.organs[k].flash;return JSON.stringify({...r,ev:ev&&ev.id});};
  const a=await st(p,pickS);await p.reload();await p.waitForFunction(()=>window.__g);await p.tap('[data-act=resume]');const z=await st(p,pickS);ok(a===z,'mid-crisis save restores exactly');ok(await st(p,()=>__g.S.paused),'and comes back paused');
  ok(await st(p,()=>{const g=__g;g.S.paused=false;g.S.autoPause=false;let i=0;while(g.S.phase==='crisis'&&i++<9000)g.tick(.05);return g.S.phase==='night';}),'restored crisis plays on to night');
  await p.reload();await p.waitForFunction(()=>window.__g);await p.tap('[data-act=resume]');ok(await p.locator('.shop [data-act=wake]').count()===1,'night save reopens the shop');
  await p.reload();await p.waitForFunction(()=>window.__g);await p.tap('[data-act=instructions]');await p.tap('[data-act=helpBack]');ok(await p.locator('[data-act=resume]').count()===1,'reading the help keeps the save');
  await p.tap('[data-act=confirmNew]');await p.tap('[data-act=toMenu]');ok(await p.locator('[data-act=resume]').count()===1,'backing out of a new run keeps the save');
  for(const bad of ['{"phase":"night"}','nonsense','{"phase":"crisis","crew":[]}']){await st(p,`localStorage.setItem('gary-run-v3',${JSON.stringify(bad)});localStorage.setItem('gary-record-v3','{"runs":2}')`);await p.evaluate(()=>{window.onpagehide=null;});await p.reload();await p.waitForFunction(()=>window.__g);ok(await p.locator('[data-act=resume]').count()===0&&!p.errs.length,'broken save is ignored',p.errs);}
  await p.tap('[data-act=records]');ok(await p.locator('text=Achievements').count()===1,'old records still open');await p.context().close();}

 console.log('Endings');
 {const p=await open();await st(p,()=>{const g=__g;g.ACT.variant('classic');g.S.day=10;g.S.crew.length=1;g.win();});await p.waitForTimeout(2100);ok(await st(p,()=>__g.record.wins===1&&__g.record.achievements.length===3&&!localStorage['gary-run-v3']),'win records achievements and clears the save');await p.tap('[data-act=restart]');await p.tap('[data-arg=crisis]');await p.tap('[data-act=variant]');ok(await st(p,()=>__g.S.vit===21&&__g.S.atp===11),'win unlocks Midlife Crisis Gary');
  await st(p,()=>{__g.S.vit=0;__g.S.cause='arrest';__g.gameOver();});await p.waitForTimeout(2100);ok((await p.textContent('#mcard')).includes('Cardiac arrest'),'death names the cause');await p.tap('[data-act=restart]');ok(await p.locator('.vars').count()===1,'and returns to the title');ok(!p.errs.length,'no page errors',p.errs);await p.context().close();}

 console.log('Keyboard and tap reliability');
 {const p=await open({viewport:{width:1280,height:800},isMobile:false,hasTouch:false});await st(p,()=>{__g.ACT.variant('classic');__g.ACT.choose(0);__g.ACT.begin();});await p.waitForTimeout(60);const k=x=>p.keyboard.press(x);
  await k('Space');ok(await st(p,()=>!__g.S.paused),'Space runs');await k('Space');ok(await st(p,()=>__g.S.paused),'Space pauses');await k('8');await k('-');ok(await st(p,()=>__g.S.selOrg==='skin'&&__g.S.organs.skin.pow===0),'8 then - drains skin');await k('3');await k('=');ok(await st(p,()=>__g.S.organs.brain.pow===2),'3 then + feeds brain');
  await k('c');await k('5');ok(await st(p,()=>__g.S.crew[0].dest==='liver'),'C then 5 sends a cell');await k('s');ok(await st(p,()=>__g.S.surgeUsed),'S surges');await k('f');ok(await st(p,()=>__g.S.speed===2),'F changes speed');await k('Escape');await k('Escape');ok(await st(p,()=>__g.S.modal),'Esc opens the menu');await k('Escape');ok(await st(p,()=>!__g.S.modal),'Esc closes it');
  await p.click('#pauseBtn');await k('Space');ok(await st(p,()=>__g.S.paused),'Space with Pause focused toggles once');
  await st(p,()=>{const S=__g.S;S.paused=true;S.selOrg=null;S.sel=null;S.pend=[{kind:'hit',room:'brain',msg:'x',dmg:1,t:3.02,tmax:3.5}];});await p.waitForTimeout(350);const q=await p.locator('.co[data-k=brain]').boundingBox();await p.mouse.move(q.x+30,q.y+20);await p.mouse.down();await st(p,()=>{__g.S.pend[0].t=2.9;});await p.waitForTimeout(80);await p.mouse.up();ok(await st(p,()=>__g.S.selOrg==='brain'),'card tap survives a countdown tick');ok(!p.errs.length,'no page errors',p.errs);await p.context().close();}

 console.log('Layout: nothing cut off, nothing too small');
 for(const [w,h,min] of [[320,568,32],[360,640,36],[375,553,38],[375,667,38],[390,664,38],[430,932,38],[667,331,34],[844,390,36],[768,1024,40],[1024,768,38],[1280,720,38],[1920,1080,38]]){
  const m=w<1000,p=await open({viewport:{width:w,height:h},isMobile:m,hasTouch:m});
  const r=await st(p,async()=>{const g=__g,f=()=>new Promise(r=>setTimeout(r,60)),o=[];const chk=(t,min)=>{document.querySelectorAll('#modal:not(.hidden) .choice.go,#app button').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||(document.body.classList.contains('menu')&&e.closest('#app')))return;if(t==='menu'&&!e.closest('#modal'))return;if(r.bottom>innerHeight+1||r.right>innerWidth+1||r.left<-1||r.top<-1)o.push(t+' off-screen '+(e.id||e.textContent));});};
   chk('menu');g.ACT.variant('classic');g.ACT.choose(0);g.ACT.begin();const S=g.S;for(const k of g.KEYS)S.organs[k].lvl=6;while(S.crew.length<8)g.addCrew('tcell','gut');for(const k of ['gut','brain','skin','heart'])g.fire({type:'hit',rooms:[k],msgs:['Someone ordered a "Liquid Regret"']});S.atp=20;S.crisis.name='The Big Four-Oh (Hydrated)';S.sel=S.crew[7].id;await new Promise(r=>setTimeout(r,450));chk('crisis');
   let mn=99;document.querySelectorAll('#app button').forEach(e=>{const r=e.getBoundingClientRect();if(r.width)mn=Math.min(mn,r.width,r.height);});const x=document.querySelector('#board').getBoundingClientRect(),i=document.querySelector('#info'),c=[...document.querySelectorAll('#app .db small,#app .pcn')].filter(e=>e.scrollWidth>e.parentNode.clientWidth+1).map(e=>e.textContent);
   S.sel=null;for(const k of g.KEYS)S.organs[k].hurt=2.2;S.pend=S.pend.filter(p=>p.room!=='skin');await new Promise(r=>setTimeout(r,80));document.querySelectorAll('.co').forEach(e=>{const r=e.getBoundingClientRect();for(const x of e.querySelectorAll('b,span,small')){if(!x.textContent)continue;const q=document.createRange();q.selectNodeContents(x);const z=q.getBoundingClientRect();if(z.right>r.right-1||z.bottom>r.bottom+2||z.top<r.top-2)c.push('card: '+x.textContent);}if(parseFloat(getComputedStyle(e.children[0]).fontSize)<13)c.push('card name too small');});const out={o,mn:Math.round(mn*10)/10,board:[Math.round(x.width),Math.round(x.height)],info:i.scrollHeight<=i.clientHeight+2,c};S.day=3;S.phase='crisis';g.night();await new Promise(r=>setTimeout(r,60));chk('shop');return out;});
  ok(!r.o.length&&r.info&&!r.c.length&&r.mn>=min-.5,`${w}x${h}`,r);await p.context().close();}

 console.log('Sound: every effect is audible and none clips');
 {const p=await open();const r=await st(p,async()=>{const o={};for(const n of Object.keys(__g.SFX)){const c=new OfflineAudioContext(1,44100*3,44100);__g.useAudio(c);__g.SFX[n](n==='beat'?1:n==='hit'?1.6:4);const d=(await c.startRendering()).getChannelData(0);let m=0,bad=0;for(const x of d){if(x!==x)bad=1;m=Math.max(m,Math.abs(x));}o[n]=bad?NaN:+m.toFixed(3);}return o;});for(const k in r)ok(r[k]>.008&&r[k]<1,'sound '+k,r[k]);if(process.env.V)console.log(r);await p.context().close();}

 console.log('Offline and upgrade');
 {const OLD=process.env.OLD_REF;let files=null;const srv=http.createServer((q,s)=>{const f=q.url==='/'?'index.html':q.url.slice(1);let d;try{d=files?files(f):fs.readFileSync(path.join(ROOT,f));}catch{s.writeHead(404);return s.end();}s.writeHead(200,{'content-type':{html:'text/html',js:'text/javascript',json:'application/json',png:'image/png'}[f.split('.').pop()],'cache-control':'no-cache'});s.end(d);});await new Promise(r=>srv.listen(0,r));const url=`http://localhost:${srv.address().port}/`;
  const c=await b.newContext(),p=await c.newPage();const keys=()=>p.evaluate(()=>caches.keys());const want=fs.readFileSync(path.join(ROOT,'sw.js'),'utf8').match(/gary-v\d+/)[0];
  if(OLD){files=f=>execFileSync('git',['-C',ROOT,'show',`${OLD}:${f}`],{maxBuffer:1e8});await p.goto(url);await p.waitForFunction(async()=>(await caches.keys()).length&&navigator.serviceWorker.controller);const was=await keys();ok(was[0]!==want,'old version installed',was);files=null;await p.reload();await p.evaluate(async()=>(await navigator.serviceWorker.getRegistration()).update());}else await p.goto(url);
  await p.waitForFunction(async w=>{const k=await caches.keys();return k.length===1&&k[0]===w&&navigator.serviceWorker.controller;},want,{timeout:10000});ok(true,'current cache active, old one removed');let got=0;for(let i=0;i<3&&!got;i++){await p.waitForTimeout(400);await p.reload();got=await p.locator('.vars').count();}ok(got===1,'new build is served');srv.closeAllConnections();await new Promise(r=>srv.close(r));await p.reload();ok(await p.locator('.vars').count()===1,'loads with the server gone');await c.close();}
 await b.close();console.log(fails?`\n${fails} of ${n} checks FAILED`:`\nAll ${n} checks passed`);process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
