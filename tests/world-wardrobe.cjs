'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),cp=require('node:child_process');
const HOME=path.resolve(__dirname,'../..'),policy=require('../shared/data/world-wardrobe.json');
global.AtelierWorldWardrobePolicy=policy;
const W=require('../shared/lib/world-wardrobe.js'),c={atelier:'test',card:'fox',world:'lore',variant:1};
const text='1. STYLE\nunchanged\n\n2. BODY\nunchanged\n\n3. COSTUME\nSilhouette: a silk robe with metal clasps.\nExposure: original.\n\n4. SCENE\nunchanged';
const a=W.plan(text,c,'auto');assert(a.options.length);assert.deepEqual(W.plan(text,c,'auto'),a);
assert.equal(W.render(text,null,c),text);
assert.equal(W.render(text,a,c).replace(/\nConstruction and finish:[^\n]+/,''),text);
assert.throws(()=>W.render(text,a,{...c,world:'cyberpunk'}));
assert.throws(()=>W.render(text,a,{...c,card:'other'}));
assert.throws(()=>W.render(text,a,{...c,variant:2}));
assert.throws(()=>W.plan(text,c,'does_not_exist'));
assert.throws(()=>W.render(text,{...a,options:[a.options[0],a.options[0]]},c));
const frozen=W.render(text,a,c),before=policy.options[0].en;policy.options[0].en='changed future policy';assert.equal(W.render(text,a,c),frozen);policy.options[0].en=before;
const locked=text.replace('a silk robe with metal clasps','a silk robe with diagonal panels, matte metal clasps, gold piping and brocade pattern');
assert(W.candidates(locked,c).every(o=>!['panel','surface','edge'].includes(o.slot)));
assert(W.candidates(text,c).every(o=>!o.key.startsWith('tech_')&&!o.key.startsWith('solar_')));
assert.equal(W.inspect(text.replace('3. COSTUME','3. POSE'),c).supported,false);
assert(W.plan(text,c,'finish').options.every(o=>o.kind==='finish'));
const oldLine='INPUT: text only\nSILHOUETTE: silk robe\nFACE: unchanged\nCOSTUME: silk robe\nSCENE: unchanged';
assert.equal(W.render(oldLine,W.plan(oldLine,c,'auto'),c).replace(/\nConstruction and finish:[^\n]+/,''),oldLine);
let total=0,empty=0;const summary={};
function load(name,old=false){
 const root=path.join(HOME,name+'-atelier'),ctx={window:{},console};vm.createContext(ctx);
 for(const f of ['prompt-spec','look-spec','casual-tree','casual-tree-v2','prompt-'+name]){
  const file='lib/'+f+'.js';if(!fs.existsSync(path.join(root,file)))continue;
  const code=old&&f==='prompt-'+name?cp.execFileSync('git',['show','HEAD:'+file],{cwd:root,encoding:'utf8',maxBuffer:8e6}):fs.readFileSync(path.join(root,file),'utf8');vm.runInContext(code,ctx);
 }
 return {P:ctx.window.AtelierPrompt,D:require(path.join(root,'data/'+name+'-design.json')),S:require(path.join(root,'data/style.json'))};
}
for(const name of ['element','sam','city']){
 const {P,D,S}=load(name),old=load(name,true).P,stats={total:0,construction:0,finish:0,unchanged:0};
 for(const key of P.cards(D))for(const world of P.worldsOf(D,key)){
  const opts={style:S.default},base=P.build(D,S,key,world,opts);
  assert.equal(base,old.build(D,S,key,world,opts),name+' legacy '+key+' '+world);
  if(!base)continue;
  const snap=P.planWorldWardrobe(D,S,key,world,opts,'auto'),changed=P.build(D,S,key,world,{...opts,shot:{wardrobe:snap}});
  assert.equal(changed.replace(/\nConstruction and finish:[^\n]+/,''),base,name+' sections '+key+' '+world);
  assert.equal(P.record(D,S,key,world,{...opts,shot:{wardrobe:'auto'}}).prompt,changed);
  for(const kind of ['construction','finish'])if(snap.options.some(o=>o.kind===kind))stats[kind]++;
  stats.total++;total++;if(!snap.options.length){stats.unchanged++;empty++;}
 }
 summary[name]=stats;
 const K=require(path.join(HOME,name+'-atelier/tools/prompt-pack.cjs')),key={element:'he',sam:'축융',city:'seoul'}[name],card=K.cardOf(key),set=K.initSettings(card,[]);
 assert.equal(K.validate(set,card,[]).length,0,name+' pack validation');
 for(const slot of K.slots(card,[]).filter(s=>s.kind==='world')){
  const rec=K.recordOf(card,set,slot);assert.equal(rec.shot.wardrobe.version,1,name+' frozen pack');
  const legacy=JSON.parse(JSON.stringify(set));for(const x of Object.values(legacy.worlds))delete x.shot.wardrobe;
  const oldrec=K.recordOf(card,legacy,slot);assert(!oldrec.shot.wardrobe);assert(!oldrec.prompt.includes('Construction and finish:'));
 }
 set.worlds[card.worlds[0]].shot.wardrobe='does_not_exist';assert(K.validate(set,card,[]).length,name+' invalid choice');
}
const B=require(path.join(HOME,'bestiary-atelier/lib/prompt-bestiary.js')),BD=require(path.join(HOME,'bestiary-atelier/data/bestiary-design.json'));
const bs={total:0,construction:0,finish:0,unchanged:0};
for(const card of BD.creatures)for(const world of B.WORLDS)for(const variant of [1,2]){
 const base=B.build(BD,card.key,world,variant),out=B.build(BD,card.key,world,variant,{wardrobe:'auto'}),snap=out.worldWardrobe;
 assert.equal(out.text.replace(/\nConstruction and finish:[^\n]+/,''),base.text);assert.equal(out.sections.s2,base.sections.s2);
 for(const kind of ['construction','finish'])if(snap.options.some(o=>o.kind===kind))bs[kind]++;
 bs.total++;total++;if(!snap.options.length){bs.unchanged++;empty++;}
}
summary.bestiary=bs;
console.log(JSON.stringify(summary,null,2));console.log('PASS world wardrobe: '+total+' designs; '+empty+' kept original because no compatible variation');
// Every game form/open state must keep all original costume and non-costume lines.
const G=require(path.join(HOME,'game-atelier/tools/prompt-pack.cjs')),games=require(path.join(HOME,'game-atelier/data/game-design.json')).games;
let gameCount=0,gameEmpty=0;
for(const game of games){
 const set=G.initSettings(game),{pilot,list}=G.slots(game);
 for(const slot of list){const st=G.stateOf(game,set,slot,pilot),base=G.promptOf(game,{...st,worldWardrobe:undefined},slot),out=G.promptOf(game,st,slot);
  assert.equal(out.replace(/\nConstruction and finish:[^\n]+/,''),base,game.key+' '+slot.slot);
  assert.equal(st.worldWardrobe.version,1);if(!st.worldWardrobe.options.length)gameEmpty++;gameCount++;
 }
}
console.log('PASS game: '+gameCount+' forms/open states; '+gameEmpty+' preserved without added details');
// Pokemon's legacy ARMOR heading and current COSTUME heading both use the same engine.
const root=path.join(HOME,'pkm-atelier'),pk={window:{},console};vm.createContext(pk);
for(const f of ['prompt-spec','casual-tree','figures','prompt-anthro'])vm.runInContext(fs.readFileSync(path.join(root,'lib/'+f+'.js'),'utf8'),pk);
const PP=pk.window.AtelierPrompt,app=require(path.join(root,'data/source-appearance.json')).entries,cards=require(path.join(root,'data/card.json')).cards.character;
let pkmCount=0,pkmEmpty=0;
for(const card of cards)for(const form of ['light','heavy','overdrive']){
 const st={mech:card.name,sourceName:card.en,series:[card.element,card.element2].filter(Boolean).join(' / '),sourceAppearance:app[String(card.no)],style:pk.window.AtelierSpec.DEFAULT_STYLE,params:[],outputMode:'action',identityMode:'create',form};
 const base=PP.buildPrompt(st),snap=PP.planWorldWardrobe(st,'auto'),out=PP.buildPrompt({...st,worldWardrobe:snap});
 assert.equal(out.replace(/\nConstruction and finish:[^\n]+/,''),base,card.name+' '+form);
 assert.equal(PP.buildPrompt({...st,worldWardrobe:JSON.parse(JSON.stringify(snap))}),out);
 if(!snap.options.length)pkmEmpty++;pkmCount++;
}
console.log('PASS Pokemon: '+pkmCount+' forms; '+pkmEmpty+' preserved without added details');
const freeState={mech:'피카츄',sourceName:'Pikachu',params:[],outputMode:'action',identityMode:'create',form:'light',style:'anime_25d_gloss_r2'},concept=require(path.join(root,'data/concept-mecha.json'));
const freeBase=PP.buildPrompt(freeState),freeSnap=PP.planWorldWardrobe(freeState,'auto'),freeChanged=PP.buildPrompt({...freeState,worldWardrobe:freeSnap});
assert.equal(PP.freeTemplate(freeChanged,{...freeState,worldWardrobe:freeSnap},concept),PP.freeTemplate(freeBase,freeState,concept));
assert.equal(PP.buildPrompt({...freeState,outfit:'a custom robe',worldWardrobe:'auto'}),PP.buildPrompt({...freeState,outfit:'a custom robe'}));
console.log('PASS independent GPT silhouette template and manual outfit precedence');
