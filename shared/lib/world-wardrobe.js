/* Optional, versioned world-costume variations. The original prompt stays byte
   identical unless a caller explicitly supplies a selection or snapshot. */
(function(root){
 'use strict';
 var P=root.AtelierWorldWardrobePolicy, copy=function(x){return JSON.parse(JSON.stringify(x));};
 function context(c){return [c.atelier,c.card,c.world,c.variant||1].join('|');}
 function section(text){
  var m=/^3[.)] [^\n]*(?:COSTUME|OUTFIT|WARDROBE|ARMOU?R)[^\n]*\n[\s\S]*?(?=^4[.)] |$(?![\s\S]))/m.exec(text);
  if(m)return {text:m[0].replace(/\s+$/,''),start:m.index};
  if (/^3[.)] /m.test(text)) return null;
  var rows=String(text).split('\n'),take=rows.filter(function(l){return /^(?:COSTUME|Costume|Outfit|SILHOUETTE|Silhouette|MECHA DETAILS|ARMOR|Armour|Armor|FORM —)/.test(l);});
  return take.length?{text:take.join('\n'),start:-1}:null;
 }
 function inspect(text,c){
  var s=section(text);if(!s)return {supported:false,tags:[],occupied:[],base:''};
  var lines=s.text.split('\n'),shape=lines.filter(function(l){return /^Silhouette:/i.test(l);}).join(' ')||s.text;
  var garment=lines.filter(function(l){return !/^(?:[345][.)]|Exposure|Colours|Colors|Signature|Weapon|Held)/i.test(l);}).join(' ').replace(/\bno [^;.,]+/gi,'');
  var tags=[],add=function(k,re,source){if(re.test((source||garment).toLowerCase()))tags.push(k);};
  add('cloth',/\b(?:robe|dress|skirt|coat|shirt|vest|jacket|tunic|cape|fabric|cloth|silk|knit|textile|bodysuit|suit|corset)\b/);
  add('robe',/\b(?:robe|kimono|hanfu|jeogori|tunic)\b/,shape);add('coat',/\b(?:coat|jacket)\b/,shape);
  add('armour',/\b(?:armou?r|plates?|pauldrons?|breastplate|lamellar|greaves)\b/,shape);
  add('corset',/\bcorset\b/,shape);add('technical',/\b(?:technical|tech|photovoltaic|solar|sensor|composite|nanofiber|polymer)\b/);
  add('silk',/\bsilk\b/);add('woven',/\b(?:woven|silk|linen|cotton|canvas|twill|denim)\b/);
  add('knit',/\b(?:knit|knitted|knitwear)\b/);add('leather',/\bleather\b/);add('metal',/\b(?:metal|steel|iron|brass|bronze|copper|titanium)\b/);
  add('gloss',/\b(?:polished|glossy|mirror|shiny)\b/);add('lacquer',/\blacquer\w*\b/);add('sheer',/\b(?:sheer|mesh|transparent|lace|tulle)\b/);
  add('hardware',/\b(?:buckles?|clasps?|rivets?|fittings?|fasteners?)\b/);add('embroidery',/\bembroider\w*\b/);
  add('solar',/\b(?:solar cells|photovoltaic)\b/);add('resin',/\bbio[- ]resin\b/);add('seamless',/\b(?:seamless|laser-cut)\b/);add('backless',/\b(?:backless|open-back)\b/);
  var fixed={panel:/\b(?:diagonal|vertical|horizontal|curved|angular|staggered|aligned|segmented|overlapping|ribbed|quilted)\b[^.;]{0,36}\b(?:panels?|plates?|seams?|scales?|joints?)\b/i,
   surface:/\b(?:brushed|engraved|hammered|embossed|matte|mirror|etched|textured)\b/i,edge:/\b(?:piping|binding|trim|edging|embroidered hem|filigree edges)\b/i,
   hardware:/\b(?:engraved|jeweled|carved|sculpted)\b[^.;]{0,24}\b(?:buckles?|clasps?|fasteners?)\b/i,pattern:/\b(?:pattern|grid|brocade|jacquard|stripes?|printed|embroidery)\b/i};
  var occupied=[];Object.keys(fixed).forEach(function(k){if(fixed[k].test(garment)){tags.push(k+'_fixed');occupied.push(k);}});
  return {supported:true,base:s.text,tags:tags,occupied:occupied,world:c.world};
 }
 function candidates(text,c){
  var a=inspect(text,c);if(!a.supported)return [];
  return P.options.filter(function(o){return o.worlds.indexOf(c.world)>=0&&a.occupied.indexOf(o.slot)<0&&(o.needs||[]).every(function(k){return a.tags.indexOf(k)>=0;})&&!(o.blocks||[]).some(function(k){return a.tags.indexOf(k)>=0;});});
 }
 function hash(s){var n=2166136261;for(var i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619);return n>>>0;}
 function plan(text,c,choice){
  choice=choice||'original';if(choice==='original')return null;
  var a=inspect(text,c);if(!a.supported)throw new Error('World wardrobe: no costume section');
  var pool=candidates(text,c),picked=[],seed=hash(context(c)+'|'+(c.seed||0));
  var constructions=pool.filter(function(o){return o.kind==='construction';});
  if(choice!=='finish'){
   var row=choice==='auto'?constructions[seed%Math.max(1,constructions.length)]:constructions.filter(function(o){return o.key===choice;})[0];
   if(!row&&choice!=='auto')throw new Error('World wardrobe: incompatible construction '+choice);
   if(row)picked.push(row);
  }
  var finish=pool.filter(function(o){return o.kind==='finish'&&!picked.some(function(x){return x.slot===o.slot;});});
  if(finish.length)picked.push(finish[Math.floor(seed/97)%finish.length]);
  return {version:1,context:context(c),choice:choice,base:a.base,profile:{tags:a.tags,occupied:a.occupied,world:a.world},options:copy(picked),label:P.label,preserve:P.preserve};
 }
 function valid(s,c){return !!(s&&s.version===1&&s.context===context(c)&&typeof s.base==='string'&&typeof s.label==='string'&&typeof s.preserve==='string'&&Array.isArray(s.options)&&s.options.length<=2&&s.options.every(function(o){return o&&typeof o.en==='string'&&typeof o.slot==='string';})&&new Set(s.options.map(function(o){return o.slot;})).size===s.options.length);}
 function render(text,s,c){
  if(!s)return text;if(!valid(s,c))throw new Error('World wardrobe: invalid or different character/world/design snapshot');
  var base=section(text);if(!base)throw new Error('World wardrobe: no costume section');
  var addition=s.options.length?'\n'+s.label+': '+s.options.map(function(o){return o.en;}).join('; ')+'. '+s.preserve:'';
  if(base.start>=0)return text.slice(0,base.start)+s.base+addition+text.slice(base.start+base.text.length);
  // Legacy line formats retain all unrelated lines and insert after the last costume line.
  var original=base.text.split('\n'),saved=s.base.split('\n');
  if(original.length!==saved.length)throw new Error('World wardrobe: legacy format changed');
  var i=0,out=text.split('\n').map(function(l){return original.indexOf(l)>=0?saved[i++]:l;}).join('\n');
  var last=saved[saved.length-1],at=out.lastIndexOf(last)+last.length;return out.slice(0,at)+addition+out.slice(at);
 }
 function resolve(text,c,selection){if(selection==null)return null;if(typeof selection==='string')return plan(text,c,selection);if(typeof selection!=='object')throw new Error('World wardrobe: invalid selection');return selection;}
 root.AtelierWorldWardrobe={policy:P,inspect:inspect,candidates:candidates,plan:plan,render:render,resolve:resolve,valid:valid,context:context};
 if(typeof module==='object'&&module.exports)module.exports=root.AtelierWorldWardrobe;
})(typeof window!=='undefined'?window:globalThis);
