#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),home=path.resolve(__dirname,'../..');
const files={element:'prompt-element.js',sam:'prompt-sam.js',city:'prompt-city.js',bestiary:'prompt-bestiary.js',game:'prompt-game.js',pkm:'prompt-anthro.js'};
const check=process.argv.includes('--check'),begin='/* BEGIN generated world-wardrobe runtime */',end='/* END generated world-wardrobe runtime */';
const policy=JSON.parse(fs.readFileSync(path.join(__dirname,'data/world-wardrobe.json')));
const block=begin+'\n(function(r){r.AtelierWorldWardrobePolicy='+JSON.stringify(policy)+';})(typeof window!=="undefined"?window:globalThis);\n'+fs.readFileSync(path.join(__dirname,'lib/world-wardrobe.js'),'utf8')+end+'\n';
let bad=0;for(const [name,file] of Object.entries(files)){
 const dest=path.join(home,name+'-atelier/lib',file),old=fs.readFileSync(dest,'utf8'),start=old.indexOf(begin);
 const next=start<0?block+old:old.slice(0,start)+block+old.slice(old.indexOf(end,start)+end.length).replace(/^\n/,'');
 if(next!==old){if(check){console.error('stale '+dest);bad++;}else fs.writeFileSync(dest,next);}
}
if(bad)process.exit(1);console.log('world wardrobe runtime '+(check?'checked':'synced')+' in six ateliers');
