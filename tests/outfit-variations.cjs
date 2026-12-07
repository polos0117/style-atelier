'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.resolve(__dirname,'../..'),names=['game','pkm','element','sam','city','bestiary'];
const plain=x=>JSON.parse(JSON.stringify(x));
function rng(seed){let n=seed;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
let rows=0, styled=0;
for(const name of names){
 const dir=path.join(base,name+'-atelier'),ctx={};vm.createContext(ctx);
 for(const f of ['casual-tree.js','casual-tree-v2.js'])vm.runInContext(fs.readFileSync(path.join(dir,'lib',f),'utf8'),ctx);
 const C=ctx.AtelierCasualTreeV2,V=ctx.AtelierOutfitVariations;
 const v1=JSON.parse(fs.readFileSync(path.join(dir,'data/casual-tree.json'))),v2=JSON.parse(fs.readFileSync(path.join(dir,'data/casual-tree-v2.json'))),t=C.make(v2,v1);
 const original=JSON.stringify(v1),scenes=[],byFamily={};
 for(const f of v1.outfits)for(const it of f.items){
  rows++;assert(v2.outfit_variations.profiles[f.key+'/'+it.key],name+' missing profile '+it.key);
  const s={treeV:2,era:'now',place:'arcade_hall',frame:'full_body',ofam:f.key,item:it.key};
  if(it.outfit)s.cosplay={source:'game',game:'overwatch',character:'Mercy',cut:it.cut,outfit:plain(it.outfit)};
  const before=plain(C.sceneFeatures(t,s));
  for(let seed=1;seed<=5;seed++){
   const a=plain(s),b=plain(s);C.spreadStyles(t,[a],rng(seed),[]);C.spreadStyles(t,[b],rng(seed),[]);
   assert.deepEqual(plain(a),plain(b),'same seed must reproduce '+name+it.key);
   assert.deepEqual(plain(C.sceneFeatures(t,a)),before,'finishing must not invent/remove pose features '+it.key);
   if(a.ostyle){
    styled++;byFamily[f.key]=true;assert.equal(a.ostyle.version,2);assert(a.ostyle.options.length<=2);
    const axes=a.ostyle.options.map(o=>o.axis),groups=a.ostyle.options.map(o=>o.group);
    assert.equal(new Set(axes).size,axes.length);assert.equal(new Set(groups).size,groups.length);
    assert(!axes.some(k=>['fit','wear','layer','pattern'].includes(k)),'structural styling is not automatic');
    const reload=plain(a),text=C.styleText(t,a);C.spreadStyles(t,[reload],rng(999),[]);
    assert.equal(C.styleText(t,reload),text,'saved finish does not reroll');
    assert.equal(C.styleText(t,{...reload,item:'changed_item'}),'','stale finish after item change');
    assert.equal(C.styleText(t,{...reload,outfit:'custom dress'}),'','custom clothes override');
   }
  }
  scenes.push(s);
 }
 assert.equal(JSON.stringify(v1),original,'wardrobe source is immutable');
 for(const f of v1.outfits)assert(byFamily[f.key],name+' family has no usable finishes: '+f.key);
 const scene=(ofam,item)=>({era:'now',place:'arcade_hall',frame:'full_body',ofam,item});
 assert.deepEqual(plain(C.styleOpts(t,scene('swimwear','oring_bikini'),'fit')),[],'ring bikini waist fixed');
 assert.deepEqual(plain(C.styleOpts(t,scene('resort','sundress_backless'),'layer')),[],'backless halter stays visible');
 const velvet=scene('lingerie','velvet_set');assert(C.styleOpts(t,velvet,'finish').some(o=>o.key==='velvet_pile'),'velvet gets compatible finish');
 let mini=scene('evening','cocktail_mini');C.spreadStyles(t,[mini],rng(15),[],{cold:()=>true});assert(!(mini.ostyle?.wear==='belted'&&mini.ostyle?.acc==='belt'),'waist belt duplication');
 if(v2.outfit_style){
  const old={...mini,ostyle:{material:'embroidery',wear:'belted',fit:'bodycon',acc:'belt',pattern:'dot'}};
  const legacy=JSON.stringify(old),text=C.styleText(t,old);assert(text.includes('styled with'));
  C.spreadStyles(t,[old],rng(123),[]);assert.equal(JSON.stringify(old),legacy,'legacy record untouched');assert.equal(C.styleText(t,old),text);
 }
 const snap=scenes.map(s=>plain(s));C.spreadStyles(t,snap,rng(25),[]);
 const frozen=snap.find(s=>s.ostyle);assert(frozen);const text=C.styleText(t,frozen);
 const oldBase=C.sceneItem(t,frozen).en, oldFeatures=plain(C.sceneFeatures(t,frozen));
 C.item(t,frozen.ofam,frozen.item).en='changed catalogue silhouette';
 assert.equal(C.sceneItem(t,frozen).en,oldBase,'saved base description is frozen');
 v2.outfit_features.add[frozen.item]=['new_test_feature'];
 assert.deepEqual(plain(C.sceneFeatures(t,frozen)),oldFeatures,'saved pose features are frozen');
 assert.equal(C.styleText(t,{...frozen,ostyle:{...frozen.ostyle,options:[null]}}),'','malformed snapshot is ignored');
 v2.outfit_variations.options.forEach(o=>{o.en='new catalog wording';});assert.equal(C.styleText(t,plain(frozen)),text,'snapshot survives catalog wording update');
 const faithful={ofam:'game_cosplay',item:'gc_faithful',cosplay:{cut:'faithful'}};C.spreadStyles(t,[faithful],rng(1),[]);assert(!faithful.ostyle);
 assert(!V.text({ ...frozen,cosplay:{game:'other',character:'other',cut:'other'}}),'identity change invalidates finishing');
 console.log('PASS '+name+': all '+scenes.length+' garments, '+Object.keys(byFamily).length+' families');
}
console.log('PASS wardrobe: '+rows+' rows × 5 seeds; '+styled+' styled snapshots; shape, feature, collision and replay checks');
