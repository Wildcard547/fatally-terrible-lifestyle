// Seeded bot playthroughs. Same seed + same rules = same digest, so this doubles as a "did mechanics change?" check.
// Usage: node tests/balance.js [runsPerSetup] [skills]     PACE='{"repair":3}' overrides pacing for an experiment
const {pw,serve}=require('./lib');const crypto=require('crypto');
const N=+process.argv[2]||60,SKILLS=(process.argv[3]||'passive,human,basic,good').split(',');
function play({seed,variant,skill}){
 __seed(seed);const g=__g,{KEYS}=g;g.record={runs:0,wins:1,best:0,blocks:0,discoveries:[],achievements:[]};
 if(variant==='learn')g.ACT.learn();else g.ACT.variant(variant);let S=g.S;const trail=[],stat={bugs:0,met:0};
 const give=k=>{if(k===window.__neglect)return false;if(g.freeATP()<=0){const c=KEYS.filter(x=>x!==k&&S.organs[x].pow>(x==='heart'||x==='lungs'?1:0)&&!S.pend.some(p=>p.room===x)).sort((a,b)=>want(a)-want(b)||S.organs[b].pow-S.organs[a].pow)[0];if(!c)return false;g.setPow(c,-1);}const b=S.organs[k].pow;g.setPow(k,1);return S.organs[k].pow>b;};
 const want=k=>{let w={heart:3,lungs:S.o2<60?6:3,brain:1.5,immune:S.bugs.length?3:1,liver:S.tox>30?5:1.5,gut:1,muscle:.6,skin:.7}[k];if(g.bugsAt(k).length)w+=2;return w-S.organs[k].pow*.9;};
 // A person: one action every 1.5s, needs 1s to notice a threat, never pauses.
 const free=()=>S.crew.filter(c=>!c.dest&&!g.bugsAt(c.loc).length);
 const go=(c,k)=>{S.sel=c.id;g.organTap(k);S.selOrg=null;};
 const human=n=>{
  for(const p of S.pend)if(p.kind==='bug'&&p.t<=.051){stat.bugs++;if(g.crewAt(p.room).length)stat.met++;}
  if(n%30)return;
  const use=window.__use||'',press=q=>document.querySelector(q).click();
  if(use.includes('surge')&&!S.surgeUsed&&(S.pend.length>=2||S.o2<35||S.tox>55)){press('#boost');return;}
  if(use.includes('patch')&&!S.patchUsed){const k=KEYS.find(k=>S.organs[k].hurt>=1);if(k){S.sel=null;S.selOrg=k;press('#patch');S.selOrg=null;return;}}
  if(use.includes('skill'))for(const c of S.crew){if(c.dest||c.cd>0)continue;const bs=g.bugsAt(c.loc),o=S.organs[c.loc];if(c.k==='tcell'&&bs.length||c.k==='macro'&&bs.length&&Math.min(...bs.map(b=>b.hp))<=35||c.k==='platelet'&&o.hurt>=1||c.k==='stem'&&o.hurt>=.5){S.sel=c.id;press('#abilityBtn');S.sel=null;return;}}
  if(S.organs.heart.pow===0&&give('heart'))return;
  if(S.o2<45&&S.organs.lungs.pow<g.usable('lungs')&&give('lungs'))return;
  if(S.tox>45&&S.organs.liver.pow<g.usable('liver')&&give('liver'))return;
  for(const p of [...S.pend].sort((a,b)=>a.t-b.t)){if(p.tmax-p.t<1)continue;
   if(p.kind==='bug'&&!S.crew.some(c=>c.loc===p.room&&!c.dest||c.dest===p.room)){const c=free()[0];if(c){go(c,p.room);return;}}
   if(S.organs[p.room].pow<Math.min(g.usable(p.room),3)&&give(p.room))return;}
  for(const k of KEYS)if(g.bugsAt(k).length&&!S.crew.some(c=>(c.dest||c.loc)===k)){const c=free()[0];if(c){go(c,k);return;}}
  for(const k of KEYS.slice().sort((a,b)=>S.organs[b].hurt-S.organs[a].hurt))if(S.organs[k].hurt>.4&&!g.bugsAt(k).length&&!S.crew.some(c=>(c.dest||c.loc)===k)){const c=free().find(c=>S.organs[c.loc].hurt<.1);if(c){go(c,k);return;}}
  const b=KEYS.filter(k=>k!==window.__neglect&&S.organs[k].pow<g.usable(k))[0];if(b&&g.freeATP()>0)g.setPow(b,1);
 };
 // A first-timer: does only what the game lights up, one tap every 1.2s.
 const follow=n=>{if(n%24)return;const m=g.nextMove();if(m.plus)g.setPow(m.plus,1);else if(m.minus)g.setPow(m.minus,-1);else if(m.co)g.organTap(m.co);else if(m.chip){S.sel=m.chip;g.organTap(m.room);S.selOrg=null;}};
 const days=[];
 // NEGLECT=organ: leave one organ without power all game, to see how much it matters.
 const off=window.__neglect;if(off)S.organs[off].pow=0;
 let guard=0;
 while(!S.over&&guard++<400){
  if(variant==='learn'&&S.day>=5){if(g.learnOnly)break;skill='human';}
  if(S.phase==='event'){
   if(S.route&&S.route.length&&!S.used.includes(S.route[0].id)&&!(S.route[1]&&S.used.includes(S.route[1].id))&&S.day>1&&S.day<S.maxDay)g.ACT.route(skill==='good'&&S.route[1]&&S.route[1].good?1:0);
   const ch=S.ev.ch.map((c,i)=>({c,i})).filter(x=>!x.c.req||S.organs[x.c.req[0]].lvl>=x.c.req[1]);
   const o=skill==='passive'?ch[0]:ch.find(x=>x.c.req)||ch[ch.length-1];
   S.pending=null;g.ACT.choose(o.i);
   if(S.pending){g.ACT.begin();if(S.lesson)g.endLesson();}else g.ACT.night();
  }else if(S.phase==='crisis'){
   S.paused=false;let steps=0;
   while(S.phase==='crisis'&&!S.over&&steps++<6000){
    if(S.paused)S.paused=false;
    if(skill==='follow')follow(steps);
    else if(skill==='human')human(steps);
    else if(skill!=='passive'&&steps%6===0){
     for(const p of S.pend){if(p.t<2.6&&S.organs[p.room].pow<Math.min(g.usable(p.room),3))give(p.room);}
     if(steps%12===0){const b=KEYS.filter(k=>S.organs[k].pow<g.usable(k)).sort((a,b)=>want(b)-want(a))[0];if(b&&want(b)>1.2)give(b);if(S.organs.heart.pow===0)give('heart');}
     if(skill==='good'){
      for(const c of S.crew){if(c.dest||g.bugsAt(c.loc).length)continue;const t=KEYS.filter(k=>g.bugsAt(k).length).sort((a,b)=>g.crewAt(a).length-g.crewAt(b).length)[0]||KEYS.filter(k=>S.organs[k].hurt>.5&&!g.crewAt(k).length)[0];if(t&&t!==c.loc){S.sel=c.id;g.organTap(t);S.selOrg=null;}}
      for(const c of S.crew){if(c.dest||c.cd>0)continue;const bs=g.bugsAt(c.loc);if(bs.length&&(c.k==='tcell'||c.k==='macro'&&Math.min(...bs.map(b=>b.hp))<=35)){S.sel=c.id;document.querySelector('#abilityBtn').disabled=false;document.querySelector('#abilityBtn').click();S.sel=null;}}
     }
    }
    g.tick(.05);
   }
   if(steps>=6000)trail.push('STUCK');
  }else if(S.phase==='night'){
   days.push([S.day,+S.vit.toFixed(1),S.crew.length]);if(skill==='follow'){if(S.reward&&S.reward.length)g.ACT.relic(S.reward[0]);const x=document.querySelector('.buy.gp:not([disabled])');if(x)g.ACT.buy(x.dataset.arg);while(g.freeATP()>0){const b=KEYS.find(k=>S.organs[k].pow<g.usable(k));if(!b)break;g.setPow(b,1);}g.ACT.wake();continue;}
  trail.push([S.day,+S.vit.toFixed(3),S.nutr,S.kills,S.lost,S.crew.length].join('/'));
   if(S.reward&&S.reward.length)g.ACT.relic(S.reward[0]);
   if(skill!=='passive'){
    for(const k of KEYS)if(S.organs[k].lvl>=3&&!(S.perks||{})[k])g.ACT.perk(k+':output');
    for(let i=0;i<12;i++){const n=S.nutr;const L=k=>S.organs[k].lvl;
     const buy=S.vit<15?'veg':S.crew.length<5?'rec:macro':S.atp<12?'atp':L('immune')<3?'up:immune':L('brain')<3?'up:brain':L('liver')<3?'up:liver':S.atp<16?'atp':L('heart')<4?'up:heart':S.crew.length<7?'rec:tcell':'atp';
     g.ACT.buy(buy);if(S.nutr===n)break;}
    while(g.freeATP()>0){const b=KEYS.filter(k=>k!==window.__neglect&&S.organs[k].pow<g.usable(k)).sort((a,b)=>want(b)-want(a))[0];if(!b)break;g.setPow(b,1);}
   }
   g.ACT.wake();
  }else break;
 }
 return {day:S.day,win:S.day>=S.maxDay&&S.vit>0,cause:S.vit>0?'':S.cause,vit:S.vit,blocks:S.blocks,lost:S.lost,trail:trail.join(' '),stat,days};
}
(async()=>{const b=await pw.chromium.launch();const c=await b.newContext({serviceWorkers:'block'});await serve(c,{seed:1});const p=await c.newPage();p.on('pageerror',e=>{console.log('PAGE ERROR',e.message);process.exitCode=1;});
 await p.goto('http://game.test/');await p.waitForFunction(()=>window.__g);await p.addStyleTag({content:'#app,#modal{display:none!important}'});const all=[]; // no layout work, much faster
 if(process.env.PACE)await p.evaluate(o=>Object.assign(__g.PACE,o),JSON.parse(process.env.PACE));
 if(process.env.USE)await p.evaluate(k=>window.__use=k,process.env.USE);
 if(process.env.NEGLECT)await p.evaluate(k=>window.__neglect=k,process.env.NEGLECT);
 for(const skill of SKILLS.filter(x=>x!=='learn'))for(const variant of ['classic','gym','office','foodie','crisis']){const rs=await p.evaluate(`(()=>{const play=${play};const o=[];for(let i=0;i<${N};i++)o.push(play({seed:1000+i*7,variant:'${variant}',skill:'${skill}'}));return o;})()`);
  all.push(rs);const w=rs.filter(r=>r.win).length,cs={};rs.forEach(r=>{if(r.cause)cs[r.cause]=(cs[r.cause]||0)+1;});
  console.log(skill.padEnd(8),variant.padEnd(8),`win ${(w/N*100).toFixed(0)}%`.padEnd(9),`avg day ${(rs.reduce((a,r)=>a+r.day,0)/N).toFixed(1)}`,`guards ${(rs.reduce((a,r)=>a+r.blocks,0)/N).toFixed(1)}`,JSON.stringify(cs),skill==='human'?`cell there in time ${Math.round(100*rs.reduce((a,r)=>a+r.stat.met,0)/Math.max(1,rs.reduce((a,r)=>a+r.stat.bugs,0)))}%`:'',rs.some(r=>r.trail.includes('STUCK'))?'STUCK!':'');}
 if(SKILLS.includes('learn')||process.argv[3]===undefined){
  for(const skill of ['follow','human']){const rs=await p.evaluate(`(()=>{const play=${play};const o=[];for(let i=0;i<${N};i++)o.push(play({seed:1000+i*7,variant:'learn',skill:'${skill}'}));return o;})()`);
   const wins=rs.filter(r=>r.win).length;
   const at=d=>rs.filter(r=>r.day>=d).length/N*100,m=(d,i)=>{const v=rs.map(r=>r.days.find(x=>x[0]===d)).filter(Boolean).map(x=>x[i]);return v.length?(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1):'-';};
   console.log('learning run',skill.padEnd(7),'reached day 2/3/4/5:',[2,3,4,5].map(d=>at(d).toFixed(0)+'%').join(' '),'| night 1-4 vitality',[1,2,3,4].map(d=>m(d,1)).join(' '),'cells',[1,2,3,4].map(d=>m(d,2)).join(' '),`| then at human speed: reached day 7 ${at(7).toFixed(0)}%, day 10 ${at(10).toFixed(0)}%, won ${(wins/N*100).toFixed(0)}%`);}
 }
 console.log('digest',crypto.createHash('sha1').update(JSON.stringify(all.map(a=>a.map(({stat,days,...r})=>r)))).digest('hex').slice(0,16));await b.close();})();
