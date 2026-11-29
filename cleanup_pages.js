const fs = require('fs');
const path = require('path');

const siteDir = '/Users/gopal/Public/reelmela/site';
const files = fs.readdirSync(siteDir).filter(f => f.endsWith('.html'));

let changes = 0;
for (const file of files) {
  const filePath = path.join(siteDir, file);
  let html = fs.readFileSync(filePath, 'utf8');
  let orig = html;

  // 1. Nav link text: Meet → Mela Meet (only in navlinks where href is mela-meet.html)
  html = html.replace(/href="mela-meet\.html">Meet<\/a>/g, 'href="mela-meet.html">Mela Meet</a>');

  // 2. Contact email
  html = html.replace(/vibehai414@gmail\.com/g, 'admin.reelmela.overc.in');

  // 3. Any remaining reelmela.in canonical/og/jsonld → reelmela.overc.in
  html = html.replace(/https:\/\/reelmela\.in/g, 'https://reelmela.overc.in');

  // 4. Footer pricing if any slipped through
  html = html.replace(/PRO ₹99\/EVENT/g, 'PRO ₹199/month');
  html = html.replace(/ORGANIZER GROWTH ₹4,999\/EVENT/g, 'Organizer ₹4,999–₹19,999/event');

  if (html !== orig) {
    fs.writeFileSync(filePath, html, 'utf8');
    changes++;
    console.log('OK:', file);
  }
}

console.log('\nCleaned', changes, 'of', files.length, 'pages');
