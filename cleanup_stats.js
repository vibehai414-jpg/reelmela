const fs = require('fs');
const path = require('path');
const siteDir = '/Users/gopal/Public/reelmela/site';

const replacements = [
  // aftermovie.html
  ['aftermovie.html', '✓ Clips in — 128 clips collected', '✓ Clips in — collected'],
  // case-study
  ['case-study-harda-college-fest.html', 'Harda College Fest: 42 creators, 128 clips, 1.2M views.', 'Harda College Fest: case study.'],
  ['case-study-harda-college-fest.html', 'section aria-label="Harda College Fest: 42 creators, 128 clips, 1.2M views."', 'section aria-label="Harda College Fest — case study."'],
  ['case-study-harda-college-fest.html', 'One fest, one reel, 1.2M views — from the same crowd that used to get 200 views each.', 'One fest, one reel — from the same crowd that used to get 200 views each.'],
  // creators.html
  ['creators.html', '<div><b>₹10,000</b><small>Pool / event</small></div>', '<div><b>Pool / event</b><small>Live</small></div>'],
  ['creators.html', '<div><b>₹3,000</b><small>Max / creator</small></div>', '<div><b>Max / creator</b><small>Capped at 30%</small></div>'],
  ['creators.html', '<b style="color:#fff">Example:</b> ₹5,000 hires about 20 rising creators for an event.', '<b style="color:#fff">Example:</b> Hire rising creators for an event.'],
  // earn.html
  ['earn.html', 'earns a real share of ₹10,000.', 'earns a real share of the pool.'],
  // events.html comment
  ['events.html', 'Fresh read per load; falls back to the published totals (128 clips, 42 creators) if the read fails.', 'Fresh read per load; falls back to published totals if the read fails.'],
  // hindi-studio
  ['hindi-studio.html', '<div class="line" data-en="42 creators. 128 clips. Every angle of the same night." data-hi="42 क्रिएटर्स। 128 क्लिप्स। एक ही रात, हर एंगल से।" data-hing="42 creators. 128 clips. Ek hi raat, har angle se.">42 क्रिएटर्स। 128 क्लिप्स। एक ही रात, हर एंगल से।</div>', '<div class="line" data-en="Creators. Clips. Every angle of the same night." data-hi="क्रिएटर्स। क्लिप्स। एक ही रात, हर एंगल से।" data-hing="Creators. Clips. Ek hi raat, har angle se.">क्रिएटर्स। क्लिप्स। एक ही रात, हर एंगल से।</div>'],
  ['hindi-studio.html', '<option value="harda">Harda College Fest — Aftermovie (1.2M views)</option>', '<option value="harda">Harda College Fest — Aftermovie</option>'],
  // how-it-works
  ['how-it-works.html', 'You\'re in the event. The counter on screen says 42 creators and climbing.', 'You\'re in the event. The counter on screen shows the collab growing.'],
  ['how-it-works.html', '<span class="mono" style="color:var(--orange)">1.2M views</span>', '<span class="mono" style="color:var(--orange)">Verified views</span>'],
  ['how-it-works.html', '<div class="stat"><b>1.2M</b><small>Views</small></div><div class="stat"><b>42</b><small>Creators</small></div><div class="stat"><b>128</b><small>Clips</small></div></div>', '<div class="stat"><b>Views</b><small>Verified</small></div><div class="stat"><b>Creators</b><small>Joined</small></div><div class="stat"><b>Clips</b><small>Uploaded</small></div></div>'],
  // leaderboard
  ['leaderboard.html', 'your verified views ÷ total verified views × ₹10,000, capped at ₹3,000, ₹100 minimum.', 'your verified views ÷ total verified views × pool, capped at 30%, ₹100 minimum.'],
  // pricing
  ['pricing.html', 'you get one free aftermovie, 42 creators posting about your fest from their own accounts,', 'you get one free aftermovie, creators posting about your fest from their own accounts,'],
  // sponsors
  ['sponsors.html', '<li><b style="color:#fff">Harda College Fest</b> — live now · 42 creators · 128 clips · 1.2M views</li>', '<li><b style="color:#fff">Harda College Fest</b> — live now · creators joined · clips uploaded</li>'],
  // upload.html comment
  ['upload.html', 'Falls back to the event\'s published totals (128 clips, 42 creators) if the read fails.', 'Falls back to the event\'s published totals if the read fails.'],
];

let changed = 0;
for (const [file, oldStr, newStr] of replacements) {
  const filePath = path.join(siteDir, file);
  let html = fs.readFileSync(filePath, 'utf8');
  if (html.includes(oldStr)) {
    html = html.replace(oldStr, newStr);
    fs.writeFileSync(filePath, html, 'utf8');
    changed++;
    console.log('OK:', file);
  } else {
    console.log('NOT FOUND:', file);
  }
}
console.log('\nChanged', changed, 'of', replacements.length, 'replacements');
