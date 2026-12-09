/* ReelMela — ONE shared event form.
   events.html, organisers.html and admin.html all render this same form:
   same fields, same order, same labels — an event is an event.
   The only difference is who saves it and what happens next:
   - organiser mode: the event saves as PENDING; the admin approves it
     before it goes live on the public list.
   - admin mode: the event saves as UPCOMING; it is live straight away.
   The form never touches Firebase itself. The page supplies:
   - mount: the element the form renders into
   - mode: 'organiser' | 'admin'
   - user: the signed-in user {uid, displayName, email} (or null)
   - onSave(values, editing): returns a Promise that writes the event.
     values = {orgName, orgEmail, orgPhone, type, name, date, venue,
     visibility, pool, quota, quotaRange, workMode, creatorTypes, script, audioUrl, notes}
   - beforeSave(): optional, returns an error string or null
     (e.g. the organiser-blocked check on events.html)
   - onSaved(values, editing): optional, runs after a successful save.
   Usage: <script src="/assets/event-form.js?v=20261204b"></script>
     var form = RMEventForm.render({mount: el, mode: 'organiser',
       user: u, onSave: function (v, editing) { ... }});
   The form brings its own styles (.rm-evform) so it looks identical on
   every page, whatever that page's own CSS does. */

(function () {
  var CREATOR_TYPES = ['Vlog', 'Foodie', 'Travel', 'Fashion', 'Tech',
    'Fitness', 'Comedy', 'Music', 'Dance', 'Lifestyle'];
  /* How many creators can join this event — the organiser picks a band.
     The band's top number is the quota: creators only ever see the quota
     as a % approved, never the raw counts. */
  var QUOTA_RANGES = [
    { label: '10–20', max: 20 },
    { label: '20–30', max: 30 },
    { label: '30–50', max: 50 },
    { label: '50–90', max: 90 },
    { label: '90–100', max: 100 }
  ];
  var LOC_HINTS = {
    site: 'On site: creators come to your event / venue, film there and post.',
    wfm: 'Work from home: creators make the reel from home using your photos, products or brief — no visit needed.'
  };
  var CL_CLOUD = 'gmppxw8j', CL_PRESET = 'reelmela-clips';

  var CSS = '.rm-evform .field{margin-bottom:16px}'
    + '.rm-evform label{display:block;font-size:13px;font-weight:700;color:var(--muted,#CDBCEC);margin:0 0 6px}'
    + '.rm-evform input,.rm-evform select,.rm-evform textarea{width:100%;min-height:44px;padding:10px 14px;border-radius:10px;border:1px solid var(--line,#3D2566);background:#180C2E;color:#FFF7EA;font-size:15px;font-family:inherit;box-sizing:border-box}'
    + '.rm-evform input:focus,.rm-evform select:focus,.rm-evform textarea:focus{outline:none;border-color:var(--gold,#FFB62E)}'
    + '.rm-evform input[readonly]{opacity:.75}'
    + '.rm-evform textarea{min-height:90px;resize:vertical}'
    + '.rm-evform .sec-label{color:var(--dim,#9D88C9);font-size:12px;font-weight:700;letter-spacing:.06em}'
    + '.rm-evform .toggle-row{display:inline-flex;gap:4px;background:#150A26;border:1px solid var(--line,#3D2566);border-radius:999px;padding:4px}'
    + '.rm-evform .toggle-row button{border:0;background:transparent;color:var(--muted,#CDBCEC);padding:9px 15px;border-radius:999px;font-weight:800;cursor:pointer;min-height:40px;font-family:inherit;font-size:13.5px}'
    + '.rm-evform .toggle-row button.active{background:var(--gold,#FFB62E);color:#33124D}'
    + '.rm-evform .pills{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}'
    + '.rm-evform .pill{border:1px solid var(--line,#3D2566);background:#180C2E;color:var(--muted,#CDBCEC);border-radius:999px;padding:7px 12px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit}'
    + '.rm-evform .pill.active{background:var(--gold,#FFB62E);border-color:var(--gold,#FFB62E);color:#33124D}'
    + '.rm-evform .hint{color:var(--muted,#CDBCEC);font-size:13px;margin-top:8px}'
    + '.rm-evform .upload-row{display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap}'
    + '.rm-evform .msg{display:none;margin-top:14px;padding:14px 16px;border-radius:8px;font-weight:600}'
    + '.rm-evform .msg.ok{display:block;background:#0F2416;border:1px solid #1E4D2E;color:#86EFAC}'
    + '.rm-evform .msg.err{display:block;background:#2A0E12;border:1px solid #5B1F24;color:#FFB3B8}'
    + '.rm-evform .msg a{color:#86EFAC;text-decoration:underline}';

  function injectCSS() {
    if (document.getElementById('rmEvFormCss')) return;
    var st = document.createElement('style');
    st.id = 'rmEvFormCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function formHTML(mode) {
    var pills = CREATOR_TYPES.map(function (t) {
      return '<button type="button" class="pill" data-type="' + t + '">' + t + '</button>';
    }).join('');
    return '<form class="rm-evform" novalidate>'
      + '<div class="field"><label>Your name (organiser)</label><input type="text" data-field="orgName" placeholder="Your full name" required></div>'
      + '<div class="field"><label>Your email</label><input type="email" data-field="orgEmail" placeholder="you@example.com" readonly required></div>'
      + '<div class="field"><label>Phone / WhatsApp (optional)</label><input type="tel" data-field="orgPhone" placeholder="Your WhatsApp number"></div>'
      + '<div class="field"><label>Event type</label><select data-field="type"><option>College Fest</option><option>Wedding</option><option>Garba</option><option>Music</option><option>Corporate</option><option>Other</option></select></div>'
      + '<div class="field"><label>Event name</label><input type="text" data-field="name" placeholder="e.g. College Fest" required></div>'
      + '<div class="field"><label>Date &amp; time</label><input type="text" data-field="date" placeholder="e.g. Sat, 4 PM" required></div>'
      + '<div class="field"><label>Venue</label><input type="text" data-field="venue" placeholder="e.g. Main Ground" required></div>'
      + '<div class="field"><label>Public or private?</label><select data-field="visibility"><option value="public">Public — anyone can join</option><option value="private">Private — QR / invite only</option></select></div>'
      + '<div class="field"><label>Prize pool (&#8377;)</label><input type="number" data-field="pool" value="10000" min="0" required></div>'
      + '<div class="field"><label>How many creators can join? (expected creators)</label><select data-field="quota">' + QUOTA_RANGES.map(function (r) { return '<option value="' + r.max + '">' + r.label + ' creators</option>'; }).join('') + '</select><p class="hint">Pick the band you expect. The top number is the quota — creators only see how much of the quota is approved, as a %, and when they apply they join the waiting list.</p></div>'
      + '<div style="margin-top:4px"><div class="sec-label">WHERE WILL CREATORS WORK?</div>'
      + '<div class="toggle-row" style="margin-top:10px" role="group" aria-label="Work location">'
      + '<button type="button" data-loc="site" class="active" aria-pressed="true">\uD83D\uDCCD On site</button>'
      + '<button type="button" data-loc="wfm" aria-pressed="false">\uD83C\uDFE0 Work from home</button>'
      + '</div><p class="hint" data-hint>' + LOC_HINTS.site + '</p></div>'
      + '<div style="margin-top:16px"><div class="sec-label">WHAT TYPE OF CREATORS DO YOU NEED? <span style="font-weight:400;letter-spacing:0">(pick as many as you like — none means any type)</span></div>'
      + '<div class="pills">' + pills + '</div></div>'
      + '<div class="field" style="margin-top:16px"><label>Script for creators (optional)</label><textarea data-field="script" rows="3" placeholder="e.g. Open with the varmala, then the pheras, end with the couple\u2019s first dance. Keep it under 30 seconds."></textarea></div>'
      + '<div class="field"><label>Audio for the reel (optional)</label><input type="url" data-field="audio" placeholder="Paste a link to the audio / song — e.g. Instagram audio or YouTube"><div class="upload-row"><label class="btn btn-line" style="cursor:pointer">Upload an audio file<input type="file" data-audio-file accept="audio/*" style="display:none"></label><span class="hint" data-audio-msg style="margin-top:0"></span></div></div>'
      + '<div class="field"><label>Comments / notes for creators (optional)</label><textarea data-field="notes" rows="3" placeholder="Anything else creators should know — e.g. focus on the varmala, no flash photography, best moments are the entry and the pheras."></textarea></div>'
      + '<button type="submit" class="btn btn-accent" data-submit>' + (mode === 'admin' ? 'Create event — go live now' : 'Create event') + '</button>'
      + '<div class="msg ok" data-ok hidden></div>'
      + '<div class="msg err" data-err hidden role="alert"></div>'
      + '</form>';
  }

  function render(opts) {
    injectCSS();
    var mount = opts.mount;
    var mode = opts.mode === 'admin' ? 'admin' : 'organiser';
    mount.innerHTML = formHTML(mode);
    var form = mount.querySelector('form');
    var submit = mount.querySelector('[data-submit]');
    var okBox = mount.querySelector('[data-ok]');
    var errBox = mount.querySelector('[data-err]');
    var hintEl = mount.querySelector('[data-hint]');
    var audioMsg = mount.querySelector('[data-audio-msg]');
    var editing = false;
    var loc = 'site';
    var user = opts.user || null;

    function q(field) { return mount.querySelector('[data-field="' + field + '"]'); }
    function setVal(field, val) { var el = q(field); if (el && val != null) el.value = val; }
    function hideMessages() { okBox.hidden = true; errBox.hidden = true; okBox.textContent = ''; errBox.textContent = ''; }
    function showOk(html) { errBox.hidden = true; okBox.innerHTML = html; okBox.hidden = false; }
    function showErr(text) { okBox.hidden = true; errBox.textContent = text; errBox.hidden = false; }
    function pickLoc(m) {
      loc = m;
      mount.querySelectorAll('[data-loc]').forEach(function (b) {
        var on = b.getAttribute('data-loc') === m;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      if (hintEl) hintEl.textContent = LOC_HINTS[m] || '';
    }
    function types() {
      var out = [];
      mount.querySelectorAll('.pill.active').forEach(function (b) { out.push(b.getAttribute('data-type')); });
      return out;
    }
    function collect() {
      return {
        orgName: q('orgName').value.trim(),
        orgEmail: q('orgEmail').value.trim(),
        orgPhone: q('orgPhone').value.trim(),
        type: q('type').value,
        name: q('name').value.trim(),
        date: q('date').value.trim(),
        venue: q('venue').value.trim(),
        visibility: q('visibility').value,
        pool: parseFloat(q('pool').value) || 0,
        quota: parseInt(q('quota').value, 10) || 20,
        quotaRange: (function () { var m = parseInt(q('quota').value, 10) || 20; var r = QUOTA_RANGES.filter(function (x) { return x.max === m; })[0]; return r ? r.label : '10–20'; })(),
        workMode: loc,
        creatorTypes: types(),
        script: q('script').value.trim(),
        audioUrl: q('audio').value.trim(),
        notes: q('notes').value.trim()
      };
    }
    function applyUser(u) {
      user = u || null;
      if (!user) return;
      var n = q('orgName'); if (n && !n.value) n.value = user.displayName || '';
      var em = q('orgEmail'); if (em) em.value = user.email || '';
    }
    function resetForm() {
      form.reset();
      mount.querySelectorAll('.pill.active').forEach(function (b) { b.classList.remove('active'); });
      pickLoc('site');
      if (audioMsg) audioMsg.textContent = '';
      setEditing(false);
      applyUser(user);
    }
    function setEditing(on) {
      editing = !!on;
      submit.textContent = editing ? 'Save changes'
        : (mode === 'admin' ? 'Create event — go live now' : 'Create event');
    }
    function prefill(d) {
      if (!d) return;
      var org = d.organiser || {};
      setVal('orgName', org.name);
      setVal('orgEmail', org.email);
      setVal('orgPhone', d.phone);
      setVal('type', d.type);
      setVal('name', d.name);
      setVal('date', d.date);
      setVal('venue', d.venue);
      setVal('visibility', d.visibility);
      if (d.pool != null) setVal('pool', d.pool);
      var qv = d.quota != null ? d.quota : (QUOTA_RANGES.filter(function (x) { return x.label === d.quotaRange; })[0] || {}).max;
      if (qv != null) setVal('quota', qv);
      setVal('script', d.script);
      setVal('audio', d.audioUrl);
      setVal('notes', d.notes);
      pickLoc(d.workMode || 'site');
      (d.creatorTypes || []).forEach(function (t) {
        var b = mount.querySelector('.pill[data-type="' + t + '"]');
        if (b) b.classList.add('active');
      });
    }
    function uploadAudio(file) {
      if (audioMsg) audioMsg.textContent = 'Uploading audio…';
      var fd = new FormData();
      fd.append('file', file);
      fd.append('upload_preset', CL_PRESET);
      fd.append('folder', 'reelmela-audio');
      return fetch('https://api.cloudinary.com/v1_1/' + CL_CLOUD + '/auto/upload', { method: 'POST', body: fd })
        .then(function (r) { return r.json(); }).then(function (j) {
          if (j && j.secure_url) { q('audio').value = j.secure_url; if (audioMsg) audioMsg.textContent = 'Audio uploaded ✓'; }
          else if (audioMsg) audioMsg.textContent = 'Upload did not work — paste an audio link instead.';
        }).catch(function () { if (audioMsg) audioMsg.textContent = 'Upload failed — paste an audio link instead.'; });
    }

    mount.querySelectorAll('[data-loc]').forEach(function (b) {
      b.addEventListener('click', function () { pickLoc(b.getAttribute('data-loc')); });
    });
    mount.querySelectorAll('.pill').forEach(function (b) {
      b.addEventListener('click', function () { b.classList.toggle('active'); });
    });
    var fileInput = mount.querySelector('[data-audio-file]');
    if (fileInput) fileInput.addEventListener('change', function () {
      if (fileInput.files && fileInput.files[0]) uploadAudio(fileInput.files[0]);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      hideMessages();
      if (!user) { showErr('Please sign in with Google first — only signed-in organisers can create events.'); return; }
      if (opts.beforeSave) { var blocked = opts.beforeSave(); if (blocked) { showErr(blocked); return; } }
      var v = collect();
      if (!v.orgName || !v.orgEmail || !v.name || !v.date || !v.venue) {
        showErr('Please fill in your name and email, and the event name, date and venue.');
        return;
      }
      submit.disabled = true;
      Promise.resolve(opts.onSave(v, editing)).then(function () {
        submit.disabled = false;
        if (editing) showOk('Your changes are saved — your event is still pending approval.');
        else if (mode === 'admin') showOk('Event created — it is live now (Upcoming).');
        else showOk('Your event is pending approval — it will go live once approved.');
        if (opts.onSaved) opts.onSaved(v, editing);
        if (!editing) resetForm();
      }).catch(function (err) {
        submit.disabled = false;
        showErr('Could not save the event' + (err && err.code ? ' (' + err.code + ')' : '') + '. Please try again.');
      });
    });

    applyUser(user);
    return {
      el: form, mount: mount, mode: mode,
      prefill: prefill, setEditing: setEditing, setUser: applyUser, reset: resetForm,
      showOk: showOk, showErr: showErr, collect: collect,
      focus: function () { if (form.scrollIntoView) form.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    };
  }

  window.RMEventForm = { render: render, CREATOR_TYPES: CREATOR_TYPES };
})();
