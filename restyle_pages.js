const fs = require('fs');
const path = require('path');

const siteDir = '/Users/gopal/Public/reelmela/site';
const files = fs.readdirSync(siteDir).filter(f => f.endsWith('.html') && f !== 'index.html' && f !== 'events.html');

const NEW_HEAD = `<!doctype html>
<html lang="en" data-type="software" data-radius="soft" data-buttons="solid|pill|tonal">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#150A26">
<meta name="page-type" content="software">
<meta name="site-kind" content="software">
<link rel="canonical" href="https://reelmela.overc.in/{{PAGE}}">
<link rel="manifest" href="/manifest.json">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="ReelMela">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="icon" href="/icon.svg">

<meta name="description" content="{{DESC}}">
<meta name="author" content="ReelMela">
<meta name="robots" content="index, follow">

<!-- Open Graph -->
<meta property="og:type" content="website">
<meta property="og:title" content="{{TITLE}}">
<meta property="og:description" content="{{DESC}}">
<meta property="og:url" content="https://reelmela.overc.in/{{PAGE}}">
<meta property="og:site_name" content="ReelMela">
<meta property="og:locale" content="en_IN">

<!-- Twitter Card -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{{TITLE}}">
<meta name="twitter:description" content="{{DESC}}">

<title>{{TITLE}}</title>
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://reelmela.overc.in/#website",
      "name": "ReelMela",
      "url": "https://reelmela.overc.in/"
    },
    {
      "@type": "WebPage",
      "@id": "https://reelmela.overc.in/{{PAGE}}#webpage",
      "url": "https://reelmela.overc.in/{{PAGE}}",
      "name": "{{JSONLD_NAME}} — ReelMela",
      "description": "{{DESC}}",
      "isPartOf": {
        "@id": "https://reelmela.overc.in/#website"
      },
      "about": {
        "@type": "Organization",
        "@id": "https://reelmela.overc.in/#organization",
        "name": "ReelMela",
        "url": "https://reelmela.overc.in/",
        "contactPoint": {
          "@type": "ContactPoint",
          "email": "admin.reelmela.overc.in",
          "contactType": "customer support",
          "areaServed": "IN",
          "availableLanguage": ["en", "hi"]
        }
      }
    }
  ]
}
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito:wght@400;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/design-system.css">
<style>`;

const NEW_FOOTER = `<footer aria-label="ReelMela footer"><div class="wrap" style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center"><span><strong style="color:#fff">ReelMela</strong> — Don't post alone. Founded in Harda, Madhya Pradesh.</span><span><a href="legal.html" style="color:#fff;text-decoration:underline;font-weight:700">Terms, Privacy &amp; Legal</a></span><span>Official email: <a href="mailto:admin.reelmela.overc.in" style="color:#fff;text-decoration:underline">admin.reelmela.overc.in</a></span><span class="mono" style="font-size:12px">PRO ₹199/month · Organizer ₹4,999–₹19,999/event · Sponsor ₹3,000–₹10,000 · Pilot ask ₹50K / 3 EVENTS</span></div></footer>`;

const PAGE_META = {
  'aftermovie.html': { title: 'Free Aftermovie — ReelMela', desc: 'Watch the free event aftermovie made from every clip at Harda College Fest, Indore Garba Night and Bhopal Music Fest. PRO gets HD, no watermark.', jsonld: 'Aftermovie' },
  'auth.html': { title: 'Sign in — ReelMela', desc: 'Sign in to ReelMela with Google or phone OTP. Join events, upload clips, earn from verified views.', jsonld: 'Sign in' },
  'bhopal.html': { title: 'Bhopal Events — ReelMela', desc: 'Bhopal Music Fest and upcoming events in Bhopal. Join, upload clips, get a free aftermovie.', jsonld: 'Bhopal Events' },
  'business.html': { title: 'For Business — ReelMela', desc: 'ReelMela for event organizers and local brands. Sponsor aftermovies, reach creators, promote your event in Harda, Indore, Bhopal.', jsonld: 'For Business' },
  'case-study-harda-college-fest.html': { title: 'Case Study: Harda College Fest — ReelMela', desc: 'How 30 students at Harda College Fest made one collab reel and a free aftermovie with ReelMela.', jsonld: 'Case Study Harda College Fest' },
  'creators.html': { title: 'Creators — ReelMela', desc: 'ReelMela creators who upload event clips and earn from verified views on their own videos.', jsonld: 'Creators' },
  'earn.html': { title: 'Earn — ReelMela', desc: 'Earn from verified views on your own video. Pool split by watch-time, capped at 30%, ₹100 minimum payout.', jsonld: 'Earn' },
  'events.html': { title: 'College Fest Reels — Harda, Indore, Bhopal | ReelMela', desc: 'Live and upcoming college fest reels in Harda, Indore and Bhopal — join an event, upload 15–30 sec clips, get one free aftermovie.', jsonld: 'Events' },
  'feed.html': { title: 'Reels Feed — ReelMela', desc: 'Vertical feed of collab reels, aftermovies and best clips from Harda, Indore and Bhopal events.', jsonld: 'Reels Feed' },
  'harda.html': { title: 'Harda Events — ReelMela', desc: 'Harda College Fest and upcoming events in Harda, MP. Join, upload clips, get a free aftermovie.', jsonld: 'Harda Events' },
  'hindi-studio.html': { title: 'Hindi Studio — ReelMela', desc: 'ReelMela in Hindi. घटना में शामिल हों, क्लिप अपलोड करें, फ्री आफ्टरमूवी पाएं और कमाएं.', jsonld: 'Hindi Studio' },
  'hire-creators.html': { title: 'Hire Creators — ReelMela', desc: 'Hire local creators and influencers for your event in Harda, Indore, Bhopal through ReelMela.', jsonld: 'Hire Creators' },
  'how-it-works.html': { title: 'How it works — ReelMela', desc: 'Join an event, upload your clip, get one free aftermovie, earn from verified views.', jsonld: 'How it works' },
  'how-much-does-an-event-aftermovie-cost.html': { title: 'Event Aftermovie Cost — ReelMela', desc: 'How much does an event aftermovie cost? ReelMela pricing for organizers in Harda, Indore, Bhopal.', jsonld: 'Event Aftermovie Cost' },
  'how-to-hire-local-influencers-one-budget.html': { title: 'Hire Local Influencers — ReelMela', desc: 'How to hire local influencers on one budget for your event with ReelMela.', jsonld: 'Hire Local Influencers' },
  'how-to-promote-an-event-with-reels.html': { title: 'Promote Event with Reels — ReelMela', desc: 'How to promote an event with reels — collab reels and aftermovies from Harda, Indore, Bhopal.', jsonld: 'Promote Event with Reels' },
  'indore.html': { title: 'Indore Events — ReelMela', desc: 'Indore Garba Night and upcoming events in Indore. Join, upload clips, get a free aftermovie.', jsonld: 'Indore Events' },
  'join.html': { title: 'Join — ReelMela', desc: 'Join a ReelMela event, upload your 15–30 sec clip, become part of the collab reel and free aftermovie.', jsonld: 'Join' },
  'leaderboard.html': { title: 'Leaderboard — ReelMela', desc: 'Top creators by clip watch-time and likes at ReelMela events in Harda, Indore and Bhopal.', jsonld: 'Leaderboard' },
  'legal.html': { title: 'Terms, Privacy & Legal — ReelMela', desc: 'ReelMela terms, privacy policy and legal information under the India DPDP Act 2023.', jsonld: 'Terms Privacy Legal' },
  'mela-meet.html': { title: 'Mela Meet — ReelMela', desc: 'Mela Meet — opt-in matching with people from the same event. 18+, mutual match reveals Instagram handle.', jsonld: 'Mela Meet' },
  'organisers.html': { title: 'Organisers — ReelMela', desc: 'Create your event on ReelMela. Free Aftermovie, promotion, sponsor slot. ₹4,999–₹19,999 per event.', jsonld: 'Organisers' },
  'pricing.html': { title: 'Pricing — ReelMela', desc: 'ReelMela pricing: PRO ₹199/month, organizer ₹4,999–₹19,999/event, sponsor ₹3,000–₹10,000.', jsonld: 'Pricing' },
  'pro.html': { title: 'PRO — ReelMela', desc: 'ReelMela PRO ₹199/month — guaranteed spot in aftermovie, HD no-watermark download, 1.5x earning boost, Mela Meet access.', jsonld: 'PRO' },
  'profile.html': { title: 'Profile — ReelMela', desc: 'Your ReelMela profile — clips, earnings, events, PRO status.', jsonld: 'Profile' },
  'shops.html': { title: 'Shops — ReelMela', desc: 'Local shops and sponsors on ReelMela aftermovies in Harda, Indore, Bhopal.', jsonld: 'Shops' },
  'sponsors.html': { title: 'Sponsors — ReelMela', desc: 'Event sponsors on ReelMela aftermovies — logo in intro/outro, 5-sec brand clip, pinned comment.', jsonld: 'Sponsors' },
  'upload.html': { title: 'Upload — ReelMela', desc: 'Upload your 15–30 sec event clip to ReelMela. Best clips make the collab reel and free aftermovie.', jsonld: 'Upload' },
  'wallet.html': { title: 'Wallet — ReelMela', desc: 'Your ReelMela wallet — earnings from verified views, split breakdown, UPI withdrawal.', jsonld: 'Wallet' },
  'welcome.html': { title: 'Welcome — ReelMela', desc: 'Welcome to ReelMela. Post together, go viral together, earn together.', jsonld: 'Welcome' },
};

function trimStats(html) {
  // ticker unverified stats
  html = html.replace(/128 clips in/g, 'clips in');
  html = html.replace(/214 joined/g, 'joined');
  html = html.replace(/₹25,000 pool/g, 'prize pool');
  html = html.replace(/42 CREATORS PAID/g, 'CREATORS PAID');
  html = html.replace(/· 1\.2M views total/g, '· views total');
  // card/event stats
  html = html.replace(/<b><span id="cardClips">128<\/span> clips<\/b>/g, '<b><span id="cardClips">Clips</span></b>');
  html = html.replace(/<b><span id="cardCreators">42<\/span> creators<\/b>/g, '<b><span id="cardCreators">Creators</span></b>');
  html = html.replace(/<b>₹10,000<\/b><small>Prize pool<\/small>/g, '<b>Prize pool</b><small>Live</small>');
  html = html.replace(/<b><span id="evClips">128<\/span> clips<\/b>/g, '<b><span id="evClips">Clips</span></b>');
  html = html.replace(/<b><span id="evCreators">42<\/span> creators<\/b>/g, '<b><span id="evCreators">Creators</span></b>');
  html = html.replace(/<b>₹10,000<\/b><small>Prize pool<\/small>/g, '<b>Prize pool</b><small>Live</small>');
  html = html.replace(/<b>1\.2M views<\/b><small>Collab reel reach<\/small>/g, '<b>Views</b><small>Collab reel reach</small>');
  // earnings model: keep formula but trim specific pool amount
  html = html.replace(/× ₹10,000, capped at ₹3,000 \(30%\), ₹100 minimum payout/g, '× the pool, capped at 30%, ₹100 minimum payout');
  return html;
}

let processed = 0;
for (const file of files) {
  const filePath = path.join(siteDir, file);
  let html = fs.readFileSync(filePath, 'utf8');

  const meta = PAGE_META[file];
  if (!meta) {
    console.log('SKIP (no meta):', file);
    continue;
  }

  const page = file;
  const title = meta.title;
  const desc = meta.desc;
  const jsonld = meta.jsonld;

  // 1. Add data-type to html tag
  html = html.replace(/<html lang="en">/, '<html lang="en" data-type="software" data-radius="soft" data-buttons="solid|pill|tonal">');

  // 2. Replace head up to the inline <style> opening tag
  const headEndIdx = html.indexOf('<style>');
  if (headEndIdx === -1) {
    console.log('NO STYLE BLOCK:', file);
    continue;
  }
  const headPart = html.slice(0, headEndIdx);
  const rest = html.slice(headEndIdx); // starts with <style>...

  // Build new head
  let newHead = NEW_HEAD
    .replace(/{{PAGE}}/g, page)
    .replace(/{{TITLE}}/g, title)
    .replace(/{{DESC}}/g, desc)
    .replace(/{{JSONLD_NAME}}/g, jsonld);

  html = newHead + rest;

  // 3. Update nav links meet.html → mela-meet.html
  html = html.replace(/href="meet\.html"/g, 'href="mela-meet.html"');

  // 4. Replace footer
  html = html.replace(
    /<footer aria-label="ReelMela footer">[\s\S]*?<\/footer>/,
    NEW_FOOTER
  );

  // 5. Trim unverified stats
  html = trimStats(html);

  fs.writeFileSync(filePath, html, 'utf8');
  processed++;
  console.log('OK:', file);
}

console.log('\nProcessed', processed, 'of', files.length, 'pages');
