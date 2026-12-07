/* Versioned garment finishing. The source description and functional features are
   immutable; legacy axis maps are deliberately not migrated on load. */
(function (root) {
  'use strict';
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  function identity(s) {
    var c = s.cosplay || {};
    return [s.ofam || '', s.item || '', c.source || '', c.game || '', c.character || '', c.cut || ''].join('|');
  }
  function base(t, s) {
    var f = (t.v1.outfits || []).find(function (f) { return f.key === s.ofam; });
    var it = f && (f.items || []).find(function (it) { return it.key === s.item; });
    if (!it) return null;
    var co = s.cosplay && s.cosplay.outfit;
    return { row: it, en: co && co.key === s.item ? co.en : it.en, identity: identity(s) };
  }
  function garmentFeatures(t, s) {
    var co = s.cosplay && s.cosplay.outfit;
    if (co && co.key === s.item && Array.isArray(co.features)) return co.features.filter(function (f) { return typeof f === 'string' && f !== 'glasses'; });
    var table = t.v2.outfit_features || {}, fs = ((table.defaults || {})[s.ofam] || []).slice();
    ((table.add || {})[s.item] || []).forEach(function (f) { if (fs.indexOf(f) < 0) fs.push(f); });
    return fs.filter(function (f) { return f !== 'glasses' && ((table.remove || {})[s.item] || []).indexOf(f) < 0; });
  }
  function custom(s) { return !!(s.sfree || s.ofree || s.xfree || String(s.outfit || '').trim()); }
  function saved(s) {
    var st = s && s.ostyle;
    return st && st.version === 2 && st.base && st.base.identity === identity(s) && !custom(s) && Array.isArray(st.options) && st.options.every(function (o) { return o && typeof o.en === 'string'; }) && typeof st.prefix === 'string' && typeof st.preserve === 'string' ? st : null;
  }
  function eligible(t, s) {
    var p = t.v2.outfit_variations, b = base(t, s);
    if (!p || !b || custom(s) || b.row.legacy) return null;
    if (s.ofam === 'game_cosplay' && (!s.cosplay || !s.cosplay.outfit || s.cosplay.outfit.key !== s.item || s.cosplay.cut === 'faithful')) return null;
    var profile = p.profiles[s.ofam + '/' + s.item];
    return profile && !profile.skip ? { policy: p, profile: profile, base: b } : null;
  }
  function options(t, s, axis, opts, selected) {
    var e = eligible(t, s); if (!e) return [];
    var tags = e.profile.tags, picked = selected || [];
    return e.policy.options.filter(function (o) {
      if (axis && o.axis !== axis) return false;
      if (o.identity === false && e.profile.identity) return false;
      if ((o.needs || []).some(function (k) { return tags.indexOf(k) < 0; })) return false;
      if ((o.blocks || []).some(function (k) { return tags.indexOf(k) >= 0; })) return false;
      if (picked.some(function (p) { return p.axis === o.axis || p.group === o.group || (p.excludes || []).indexOf(o.key) >= 0 || (o.excludes || []).indexOf(p.key) >= 0; })) return false;
      return !opts || !opts.ok || opts.ok(o.en, s);
    });
  }
  function spread(t, scenes, rnd, old, opts) {
    rnd = rnd || Math.random; var used = {};
    (old || []).forEach(function (s) { var st = saved(s); if (st) st.options.forEach(function (o) { used[o.key] = (used[o.key] || 0) + 1; }); });
    (scenes || []).forEach(function (s) {
      if (!s) return;
      // Old records keep their exact axis map. New snapshots also never reroll on load.
      if (s.ostyle && s.ostyle.version !== 2) return;
      var st = saved(s);
      if (st) { st.options.forEach(function (o) { used[o.key] = (used[o.key] || 0) + 1; }); return; }
      delete s.ostyle;
      var e = eligible(t, s); if (!e) return;
      var chosen = [];
      for (var i = 0; i < (e.profile.identity ? e.policy.max_identity_options : e.policy.max_options); i++) {
        if (rnd() >= e.policy.rate) break;
        var pool = options(t, s, null, opts, chosen); if (!pool.length) break;
        var min = Math.min.apply(null, pool.map(function (o) { return used[o.key] || 0; }));
        pool = pool.filter(function (o) { return (used[o.key] || 0) === min; });
        var o = pool[Math.min(pool.length - 1, Math.floor(rnd() * pool.length))];
        chosen.push(clone(o)); used[o.key] = (used[o.key] || 0) + 1;
      }
      if (chosen.length) s.ostyle = { version: 2, base: { identity: e.base.identity, en: e.base.en, features: garmentFeatures(t, s) }, options: chosen,
        prefix: e.policy.prefix, preserve: e.policy.preserve };
    });
    return scenes;
  }
  function text(s) {
    var st = saved(s); if (!st || !st.options.length) return '';
    return st.prefix + st.options.map(function (o) { return o.en; }).join('; ') + '. ' + st.preserve;
  }
  function features(s, original) {
    // Finishes do not create straps, pockets, collars or legwear. Never infer
    // pose features from decorative words such as "stitching" or "lace".
    var st = saved(s);
    if (!st || !Array.isArray(st.base.features)) return original.slice();
    return st.base.features.slice().concat(original.indexOf('glasses') >= 0 ? ['glasses'] : []);
  }
  function row(s, current) {
    var st = saved(s);
    return st && current && typeof st.base.en === 'string' ? Object.assign({}, current, { en: st.base.en }) : current;
  }
  function clean(s) { if (s.ostyle && s.ostyle.version === 2 && !saved(s)) delete s.ostyle; return s; }
  root.AtelierOutfitVariations = { row: row, identity: identity, saved: saved, options: options, spread: spread, text: text, features: features, clean: clean };
})(typeof window !== 'undefined' ? window : globalThis);
