#!/usr/bin/env node
/* Generate finishing profiles from each atelier's own wardrobe; never rewrite
   garment IDs, descriptions, legacy styling tables or cosplay candidates. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const home=path.resolve(__dirname,'../..'), check=process.argv.includes('--check');
const names=['game','pkm','element','sam','city','bestiary'];
const policy=JSON.parse(fs.readFileSync(path.join(__dirname,'data/outfit-variations.json')));
const runtime=fs.readFileSync(path.join(__dirname,'lib/outfit-variations.js'),'utf8');
const begin='/* BEGIN generated outfit-variations runtime */',end='/* END generated outfit-variations runtime */';
let bad=0;
function put(file,text){if(fs.readFileSync(file,'utf8')===text)return;if(check){console.error('stale: '+file);bad++;}else fs.writeFileSync(file,text);}
const rules={
  woven:/\b(cotton|linen|poplin|chambray|denim|twill|canvas|satin|silk|taffeta|organza)\b/i,
  knit:/\b(knit\w*|crochet\w*|jersey|cardigan|sweater)\b/i,
  velvet:/\bvelvet\b/i,leather:/\bleather\b/i,denim:/\bdenim\b/i,lace:/\blace\b/i,
  rib:/\brib(?:bed)?\b/i,mesh:/\bmesh\b/i,satin:/\bsatin\b/i,
  gloss:/\b(glossy|gloss|polished|shiny|patent)\b/i,matte:/\b(matte|matt)\b/i,
  sheer:/\b(sheer|transparent|see-through|mesh|lace|gauze|organza|tulle|fishnet)\b/i,
  decorated:/\b(print\w*|pattern\w*|stripe\w*|plaid|check\w*|tartan|dot\w*|floral|brocade|jacquard|sequin\w*|embroider\w*|bead\w*|motif\w*|graphic\w*|fringe\w*|ruffle\w*|lace)\b/i,
  embroidered:/\bembroider\w*\b/i,
  hardware:/\b(metal|metallic|silver|gold|brass|steel|chrome)\b[^.;]{0,35}\b(rings?|buckles?|clasps?|fittings?|hardware|studs?|chains?)\b|\b(rings?|buckles?|clasps?)\b[^.;]{0,35}\b(metal|silver|gold|brass|steel)\b/i,
  buttons:/\bbuttons?\b/i,lacing:/\b(lacing|lace-up|laces)\b/i,pleats:/\bpleat\w*\b/i,
  bound:/\b(binding|bound|piping|piped)\b/i,
  sewn:/\b(shirt|tee|jeans|leggings|blouse|trousers|pants|shorts|skirt|dress|gown|bikini|monokini|rashguard|swimsuit|swimwear|lingerie|slip|babydoll|bralette|bra|bustier|bodysuit|unitard|leotard|jacket|coat|waistcoat|uniform|suit|robe|kimono|yukata|hanbok|jeogori|qipao|cheongsam|apron|corset|top|vest|tunic|hoodie|cape|poncho|towel|loungewear|pajamas|pyjamas)\b/i,
  sturdy:/\b(denim|canvas|twill|leather|workwear)\b/i,
  plain_panel:/\b(plain|solid-colou?red|unpatterned)\b/i
};
function profile(f,it){
 const en=(it.outfit&&it.outfit.en)||it.en||'',tags=Object.keys(rules).filter(k=>rules[k].test(en));
 // Only explicit garment components are analysed. Faithful and legacy rows
 // remain selectable for replay but receive no additional automatic finishing.
 if (tags.includes('sewn')) tags.push('garment');
 if (/\b(seamless|laser-cut)\b/i.test(en)) { const i=tags.indexOf('sewn'); if(i>=0)tags.splice(i,1); }
 const skip=!!it.legacy||(f.key==='game_cosplay'&&(!it.outfit||it.cut==='faithful'));
 return {protect:'base',tags,identity:!!f.cosplay||/costume|roleplay|traditional|halloween/.test(f.key),...(skip?{skip:true}:{})};
}
for(const name of names){
 const dir=path.join(home,name+'-atelier'),v1=JSON.parse(fs.readFileSync(path.join(dir,'data/casual-tree.json')));
 const file=path.join(dir,'data/casual-tree-v2.json'),raw=fs.readFileSync(file,'utf8'),v2=JSON.parse(raw);
 const indent=(raw.match(/\n([ \t]+)"/)||[])[1]||'  ';
 const profiles={};for(const f of v1.outfits)for(const it of f.items||[])profiles[f.key+'/'+it.key]=profile(f,it);
 v2.outfit_variations={...policy,profiles};put(file,JSON.stringify(v2,null,indent)+'\n');
}
for(const file of [path.join(__dirname,'lib/casual-tree-v2.js'),path.join(home,'game-atelier/lib/casual-tree-v2.js'),path.join(home,'game-atelier/lib/prompt-game.js')]){
 let text=fs.readFileSync(file,'utf8'),start=text.indexOf(begin),block=begin+'\n'+runtime+end+'\n';
 put(file,start<0?block+text:text.slice(0,start)+block+text.slice(text.indexOf(end,start)+end.length).replace(/^\n/,''));
}
if(bad)process.exit(1);
console.log('wardrobe profiles '+(check?'checked':'synced')+' in '+names.length+' ateliers');
