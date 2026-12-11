/* ReelMela homepage — Midnight Mela.
   3D wheel (Three.js, ported from Template A), live events from Firestore,
   creator-pack builder that writes a real hire request, GSAP reveals.
   Everything degrades honestly: no WebGL -> bubbles rest beside the wheel;
   no Firebase -> empty/error states, never sample data presented as real. */
(function () {
  'use strict';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function inr(n) { return '₹' + Number(n || 0).toLocaleString('en-IN'); }

  /* ---------- Marquee: duplicate the strip for a seamless loop ---------- */
  var marqueeTrack = document.getElementById('marquee-track');
  if (marqueeTrack) marqueeTrack.innerHTML += marqueeTrack.innerHTML + marqueeTrack.innerHTML + marqueeTrack.innerHTML;

  /* ---------- Motion: GSAP load moment + scroll reveals.
     Elements stay visible if GSAP is absent — nothing hides without JS. ---------- */
  if (window.gsap && !reduced) {
    gsap.from('[data-enter]', { y: 26, duration: 0.85, ease: 'power3.out', stagger: 0.09, clearProps: 'transform' });
    if (window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      gsap.utils.toArray('[data-reveal]').forEach(function (el) {
        gsap.from(el, {
          y: 36, duration: 0.85, ease: 'power3.out', immediateRender: false,
          scrollTrigger: { trigger: el, start: 'top 94%', once: true },
          clearProps: 'transform'
        });
      });
    }
  }

  /* ---------- Pricing from the single source of truth (assets/pricing-config.js) ---------- */
  if (window.RM_PRICING) {
    var P = window.RM_PRICING;
    var fill = function (key, val) {
      document.querySelectorAll('[data-rm-price="' + key + '"]').forEach(function (el) { el.textContent = val; });
    };
    fill('growth', P.fmt(P.organiser.growth));
    fill('premium', P.fmt(P.organiser.premium));
    fill('proEvent', P.fmt(P.pro.perEvent));
    fill('proMonth', P.fmt(P.pro.perMonth));
    fill('sponsorRange', P.fmtRange(P.sponsor.min, P.sponsor.max));
  }

  /* ---------- 3D wheel (ported from Template A) ---------- */
  var canvas = document.getElementById('scene');
  var quotesEl = document.querySelector('.wheel-quotes');
  var errEl = document.getElementById('scene-error');
  var state = { scene: null, camera: null, renderer: null, wheel: null, bubbles: [] };

  function showError(msg) {
    if (quotesEl) quotesEl.classList.add('is-fallback');
    if (errEl) { errEl.style.display = 'block'; errEl.textContent = msg; }
  }

  function initWheel() {
    if (!canvas) return;
    try {
      var w = canvas.clientWidth || window.innerWidth;
      var h = canvas.clientHeight || window.innerHeight;
      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 1000);
      camera.position.set(3.2, 2.2, 15);
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      scene.add(new THREE.AmbientLight(0xffffff, 0.7));
      var key = new THREE.DirectionalLight(0xffd98a, 1.6);
      key.position.set(5, 9, 6); scene.add(key);
      var rim = new THREE.DirectionalLight(0x7c3aed, 2.1);
      rim.position.set(-7, 4, -4); scene.add(rim);
      var magenta = new THREE.PointLight(0xe879f9, 90, 26);
      magenta.position.set(3.5, -1.2, 5); scene.add(magenta);

      var wheel = new THREE.Group();
      var wheelCentre = new THREE.Vector3(0.85, 0.35, 0);
      wheel.position.copy(wheelCentre);
      var metal = new THREE.MeshStandardMaterial({ color: 0x8f7ee6, metalness: 0.7, roughness: 0.3, emissive: 0x1e1247, emissiveIntensity: 0.6 });
      var hubGeo = new THREE.TorusGeometry(2.95, 0.065, 10, 110);
      var hub = new THREE.Mesh(hubGeo, new THREE.MeshStandardMaterial({ color: 0x3b2568, metalness: 0.5, roughness: 0.4, emissive: 0x1a0c33, emissiveIntensity: 0.6 }));
      wheel.add(hub);
      var innerGeo = new THREE.TorusGeometry(1.5, 0.05, 10, 64);
      wheel.add(new THREE.Mesh(innerGeo, metal));
      var outerGeo = new THREE.TorusGeometry(2.95, 0.12, 12, 110);
      wheel.add(new THREE.Mesh(outerGeo, new THREE.MeshStandardMaterial({ color: 0xf5b942, metalness: 0.65, roughness: 0.3, emissive: 0x6b4d00, emissiveIntensity: 0.8 })));
      for (var i = 0; i < 8; i++) {
        var a = (i / 8) * Math.PI * 2;
        var spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.95, 8), metal);
        spoke.position.set(Math.cos(a) * 1.475, Math.sin(a) * 1.475, 0);
        spoke.rotation.z = a + Math.PI / 2;
        wheel.add(spoke);
      }
      var legMat = new THREE.MeshStandardMaterial({ color: 0x2a1650, metalness: 0.4, roughness: 0.55 });
      [-0.8, 0.8].forEach(function (x) {
        var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4.2, 8), legMat);
        leg.position.set(x, -2.05, 0); leg.rotation.z = x * -0.34;
        wheel.add(leg);
      });
      var floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 0.1), new THREE.MeshBasicMaterial({ color: 0x1a0e33 }));
      floor.position.set(0, -4.05, 0); wheel.add(floor);
      var hubBall = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 16), new THREE.MeshStandardMaterial({ color: 0xf5b942, emissive: 0xa56c00, emissiveIntensity: 1.6, roughness: 0.3, metalness: 0.4 }));
      wheel.add(hubBall);

      var bubbles = [];
      var silhouettes = [
        { color: 0xffe066, phrase: 'wave', arms: 'up', body: 0.58 },
        { color: 0xe879f9, phrase: 'camera', arms: 'down', body: 0.56 },
        { color: 0x2ed3b7, phrase: 'point', arms: 'up', body: 0.6 },
        { color: 0xff8b3d, phrase: 'wave', arms: 'down', body: 0.57 },
        { color: 0xf5b942, phrase: 'point', arms: 'up', body: 0.59 },
        { color: 0x9e7bff, phrase: 'camera', arms: 'down', body: 0.56 },
        { color: 0xff8fa3, phrase: 'wave', arms: 'up', body: 0.58 },
        { color: 0x60d9b2, phrase: 'camera', arms: 'down', body: 0.57 },
        { color: 0xffc94d, phrase: 'point', arms: 'up', body: 0.6 },
        { color: 0xc4b5fd, phrase: 'wave', arms: 'down', body: 0.56 },
        { color: 0xf472b6, phrase: 'camera', arms: 'up', body: 0.58 },
        { color: 0xfbbf24, phrase: 'point', arms: 'down', body: 0.59 }
      ];
      var cabinData = [];
      for (var c = 0; c < 12; c++) {
        var ang = (c / 12) * Math.PI * 2;
        var pivot = new THREE.Group();
        pivot.rotation.z = ang;
        var holder = new THREE.Group();
        holder.position.y = 3.65;
        var gondola = new THREE.Group();
        gondola.position.z = 0.24;
        var body = new THREE.Mesh(new THREE.CapsuleGeometry(0.225, 0.34, 4, 12),
          new THREE.MeshStandardMaterial({ color: silhouettes[c].color, metalness: 0.4, roughness: 0.45 }));
        body.scale.set(1.05, 1, 0.85);
        body.position.y = -0.06; body.userData.baseY = -0.06;
        gondola.add(body);
        var head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12),
          new THREE.MeshStandardMaterial({ color: 0x1a0e33, roughness: 0.9 }));
        head.position.y = 0.22; head.userData.baseY = 0.22;
        gondola.add(head);
        var roof = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.045, 0.5),
          new THREE.MeshStandardMaterial({ color: 0x2a1650, metalness: 0.4, roughness: 0.5 }));
        roof.position.y = 0.32; gondola.add(roof);
        var bulbGeo = new THREE.SphereGeometry(0.032, 8, 8);
        var bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe066 });
        var bulbL = new THREE.Mesh(bulbGeo, bulbMat); bulbL.position.set(-0.28, 0.2, 0.18); gondola.add(bulbL);
        var bulbR = new THREE.Mesh(bulbGeo, bulbMat); bulbR.position.set(0.28, 0.2, 0.18); gondola.add(bulbR);
        holder.add(gondola);
        pivot.add(holder);
        wheel.add(pivot);
        cabinData.push({ pivot: pivot, gondola: gondola, body: body, head: head });
      }
      var moon = new THREE.Mesh(new THREE.CircleGeometry(0.55, 40),
        new THREE.MeshBasicMaterial({ color: 0xffe066 }));
      moon.position.set(-3.4, 3.4, -3.8); scene.add(moon);
      var starGeo = new THREE.BufferGeometry();
      var starPos = new Float32Array(420 * 3);
      for (var s = 0; s < 420; s++) {
        starPos[s * 3] = (Math.random() - 0.5) * 30;
        starPos[s * 3 + 1] = Math.random() * 11 - 3.2;
        starPos[s * 3 + 2] = -3 - Math.random() * 6;
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff7ed, size: 0.065, transparent: true, opacity: 0.9 })));
      var dustGeo = new THREE.BufferGeometry();
      var dustPos = new Float32Array(240 * 3);
      for (var d = 0; d < 240; d++) {
        dustPos[d * 3] = (Math.random() - 0.5) * 24;
        dustPos[d * 3 + 1] = Math.random() * 9 - 2.6;
        dustPos[d * 3 + 2] = -2 - Math.random() * 5;
      }
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      var dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xf5b942, size: 0.09, transparent: true, opacity: 0.85 }));
      scene.add(dust);
      scene.add(wheel);

      var speechEls = Array.prototype.slice.call(document.querySelectorAll('.speech'));
      speechEls.forEach(function (el) {
        var cabin = parseInt(el.getAttribute('data-cabin'), 10) - 1;
        if (isNaN(cabin) || cabin < 0 || cabin > 11) return;
        bubbles.push({ el: el, cabin: cabin });
      });

      var clock = new THREE.Clock();
      var angle = 0.35;
      var mouseX = 0, mouseY = 0;
      window.addEventListener('pointermove', function (e) {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
      window.addEventListener('resize', function () {
        var nw = window.innerWidth, nh = window.innerHeight;
        renderer.setSize(nw, nh, false);
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
      });

      var v3 = new THREE.Vector3();
      function updateSpeechBubbles(time) {
        var vw = window.innerWidth;
        bubbles.forEach(function (item, idx) {
          var cabin = item.cabin;
          var a = angle + cabin * Math.PI / 6;
          var x = wheelCentre.x + Math.cos(a) * 3.65;
          var y = wheelCentre.y + Math.sin(a) * 3.65;
          var phase = (Math.sin(time * 0.7 + idx * 1.7) + 1) / 2;
          var on = phase > 0.32;
          var scale = on ? 1 : 0.85;
          var opacity = on ? 1 : 0;
          var offsetY = on ? 0 : 8;
          var pos = Math.abs(x - wheelCentre.x);
          var screenX = (x - wheelCentre.x) / 10;
          var screenY = -0.32 + (wheelCentre.y - y) / 8;
          v3.set(wheelCentre.x + screenX * 3.4, wheelCentre.y + screenY * 2.6, 0).project(camera);
          var boxW = vw < 640 ? 150 : 178;
          var px = (v3.x * 0.5 + 0.5) * vw - boxW / 2;
          var py = (-v3.y * 0.5 + 0.5) * window.innerHeight - 66;
          item.el.style.opacity = String(opacity);
          item.el.style.visibility = opacity === 0 ? 'hidden' : 'visible';
          item.el.style.transform = 'translate(' + px + 'px,' + py + 'px) scale(' + scale + ') translateY(' + offsetY + 'px)';
        });
      }

      function frame() {
        var t = clock.getElapsedTime();
        var spin = reduced ? 0.0002 : 0.1;
        angle += spin * 0.016;
        wheel.rotation.z = -angle;
        cabinData.forEach(function (cabin, i) {
          cabin.gondola.rotation.z = angle + i * Math.PI / 6;
          var sway = Math.sin(t * 1.3 + i * 1.1) * 0.03;
          cabin.gondola.rotation.x = sway;
          cabin.gondola.position.y = Math.sin(t * 1.5 + i) * 0.02;
          cabin.body.position.y = cabin.body.userData.baseY + Math.sin(t * 2.2 + i * 0.7) * 0.02;
          cabin.head.position.y = cabin.head.userData.baseY + Math.cos(t * 1.9 + i * 0.9) * 0.018;
        });
        dust.position.y = Math.sin(t * 0.4) * 0.18;
        dust.rotation.z = t * 0.01;
        var targetY = mouseY * 0.5;
        var targetX = mouseX * 0.4;
        camera.position.y += (2.2 - targetY - camera.position.y) * 0.04;
        camera.position.x += (3.2 - targetX - camera.position.x) * 0.04;
        camera.lookAt(wheelCentre.x - 0.4, wheelCentre.y + 0.2, 0);
        renderer.render(scene, camera);
        updateSpeechBubbles(t);
        requestAnimationFrame(frame);
      }
      frame();
      state.scene = scene; state.camera = camera; state.renderer = renderer; state.wheel = wheel; state.bubbles = bubbles;
    } catch (err) {
      showError('The 3D wheel did not load in this browser. You can still explore events, creators and pricing below.');
    }
  }

  if (!window.THREE) {
    showError('The 3D wheel did not load in this browser. You can still explore events, creators and pricing below.');
  } else {
    initWheel();
  }

  /* ---------- Live events ---------- */
  function getDb() {
    try {
      if (typeof firebase === 'undefined' || !firebase.apps || !firebase.apps.length) return null;
      return firebase.firestore();
    } catch (e) { return null; }
  }
  function evCity(v) {
    var s = ((v.name || '') + ' ' + (v.venue || '')).toLowerCase();
    if (/bhopal/.test(s)) return 'Bhopal';
    if (/indore/.test(s)) return 'Indore';
    return 'Other';
  }
  function quotaPct(v) {
    var q = Number(v.quota || v.quotaRange && v.quotaRange.max || 20) || 20;
    var a = Number(v.approvedCount || 0) || 0;
    return Math.max(0, Math.min(100, Math.round(100 * a / q)));
  }
  function quotaRange(v) {
    var q = Number(v.quota || v.quotaRange && v.quotaRange.max || 20) || 20;
    var a = Number(v.approvedCount || 0) || 0;
    return a + '/' + q;
  }
  function evCard(v, artIdx) {
    var id = v.__id;
    var city = evCity(v);
    var pct = quotaPct(v);
    var href = 'event.html?id=' + encodeURIComponent(id);
    var status = (v.status || 'UPCOMING').toUpperCase();
    var pool = v.pool ? '<span>Pool ' + inr(v.pool) + '</span>' : '';
    return '<article class="event-card rm-stagger-in" data-city="' + city + '" style="--fill:' + pct + '%" data-rm-delay="' + Math.min(artIdx, 8) * 70 + '">' +
      '<div class="event-art art-' + ((artIdx % 6) + 1) + '">' +
      '<span class="event-city">' + esc(city === 'Other' ? 'Online / Anywhere' : city) + '</span>' +
      '<span class="event-status">' + esc(status) + '</span></div>' +
      '<div class="event-body"><h3>' + esc(v.name || 'Untitled event') + '</h3>' +
      '<p class="event-meta">' + esc(v.venue || '') + (v.venue && v.date ? ' · ' : '') + esc(v.date || '') + '</p>' +
      '<div class="quota"><div class="quota-row"><span>Spots taken</span><b>' + quotaRange(v) + '</b></div>' +
      '<div class="quota-bar"><div class="quota-fill" style="--fill:' + pct + '%"></div></div></div>' +
      '<div class="event-foot">' + pool + '<a class="apply-link" href="' + href + '">Apply →</a></div>' +
      '</div></article>';
  }

  var eventsGrid = document.getElementById('event-grid');
  var eventsEmpty = document.getElementById('events-empty');
  var currentFilter = 'all';

  function applyFilter() {
    if (!eventsGrid) return;
    var cards = eventsGrid.querySelectorAll('.event-card');
    var shown = 0;
    cards.forEach(function (card) {
      var show = currentFilter === 'all' || card.getAttribute('data-city') === currentFilter;
      card.hidden = !show;
      if (show) shown++;
    });
    if (eventsEmpty) eventsEmpty.hidden = shown > 0;
  }
  document.querySelectorAll('[data-filter]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      document.querySelectorAll('[data-filter]').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
      chip.setAttribute('aria-pressed', 'true');
      currentFilter = chip.getAttribute('data-filter');
      applyFilter();
    });
  });

  function loadHomeEvents() {
    if (!eventsGrid) return;
    var db = getDb();
    if (!db) {
      eventsGrid.innerHTML = '<p class="empty-note">Events could not be loaded right now. We will not display sample events as if they were live. Please check your connection or open <a href="events.html" style="color:var(--gold)">the events page</a>.</p>';
      eventsGrid.setAttribute('aria-busy', 'false');
      return;
    }
    db.collection('events').limit(100).get().then(function (snap) {
      var items = [];
      snap.forEach(function (doc) {
        var v = doc.data() || {};
        if (!v.name) return;
        if (v.status && !/^(UPCOMING|LIVE)$/i.test(v.status)) return;
        if (v.visibility === 'private') return;
        if (window.RMEventDate && RMEventDate.isPastUpcoming && RMEventDate.isPastUpcoming(v)) return;
        v.__id = doc.id;
        items.push(v);
      });
      eventsGrid.setAttribute('aria-busy', 'false');
      if (!items.length) {
        eventsGrid.innerHTML = '<p class="empty-note">No approved public events are open right now. Join the waitlist from the Events page and we will tell you when the next one opens.</p>';
        return;
      }
      eventsGrid.innerHTML = items.map(evCard).join('');
      var cards = eventsGrid.querySelectorAll('.event-card');
      cards.forEach(function (card) {
        var delay = Number(card.getAttribute('data-rm-delay') || 0);
        card.style.animationDelay = delay + 'ms';
      });
      if ('IntersectionObserver' in window && !reduced) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add('inview'); io.unobserve(en.target); }
          });
        }, { threshold: 0.2 });
        cards.forEach(function (card) { io.observe(card); });
      } else {
        cards.forEach(function (card) { card.classList.add('inview'); });
      }
      applyFilter();
    }).catch(function () {
      eventsGrid.innerHTML = '<p class="empty-note">Events could not be loaded right now. We will not display sample events as if they were live. Please check your connection or open <a href="events.html" style="color:var(--gold)">the events page</a>.</p>';
      eventsGrid.setAttribute('aria-busy', 'false');
    });
  }
  loadHomeEvents();

  /* ---------- Creator-pack builder ---------- */
  var budget = document.getElementById('budget');
  var budgetValue = document.getElementById('budget-value');
  var creatorCount = document.getElementById('creator-count');
  var resultHeadline = document.getElementById('result-headline');
  var resultDetail = document.getElementById('result-detail');
  var packCta = document.getElementById('pack-cta');
  var state2 = { city: 'Indore', niche: 'Foodie' };
  var COST_PER_CREATOR = 250;

  function updatePack() {
    if (!budget) return;
    var total = parseInt(budget.value, 10);
    var count = Math.max(4, Math.round(total / COST_PER_CREATOR));
    budgetValue.textContent = inr(total);
    creatorCount.textContent = count;
    var nicheLabel = state2.niche === '' ? 'creators' : state2.niche.toLowerCase() + ' creators';
    resultHeadline.textContent = 'A pack of about ' + count + ' rising creators';
    resultDetail.textContent = (state2.niche === '' ? 'Creators' : state2.niche + ' creators') + ' in ' + state2.city + ', one wave of reels.';
    var body = 'Hello ReelMela,\n\nI want to hire about ' + count + ' rising creators (' + nicheLabel + ') in ' + state2.city + ' for ' + inr(total) + '.\n\nShop / event name: \nMy name: \nContact: \n\nPlease share the creators available and the next step.';
    if (packCta) packCta.href = 'mailto:vibehai414@gmail.com?subject=' + encodeURIComponent('Hire creators — ' + count + ' creators, ' + inr(total)) + '&body=' + encodeURIComponent(body);
  }
  function wireChips(id, key, values) {
    var wrap = document.getElementById(id);
    if (!wrap) return;
    wrap.querySelectorAll('.chip').forEach(function (chip) {
      chip.addEventListener('click', function () {
        wrap.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        chip.setAttribute('aria-pressed', 'true');
        state2[key] = chip.getAttribute(values);
        updatePack();
      });
    });
  }
  wireChips('city-chips', 'city', 'data-city');
  wireChips('niche-chips', 'niche', 'data-niche');
  if (budget) budget.addEventListener('input', updatePack);
  updatePack();

  var sendBtn = document.getElementById('pack-send');
  if (sendBtn) sendBtn.addEventListener('click', function () {
    var ok = document.getElementById('pack-ok');
    var err = document.getElementById('pack-err');
    var name = document.getElementById('packName').value.trim();
    var contact = document.getElementById('packContact').value.trim();
    var place = document.getElementById('packPlace').value.trim();
    var cat = document.getElementById('packCat').value;
    ok.style.display = 'none'; err.style.display = 'none'; err.textContent = '';
    if (!name || !contact || !place) {
      err.textContent = 'Please add your name, an email or WhatsApp number, and your shop / event name.';
      err.style.display = 'block';
      return;
    }
    var db = getDb();
    if (!db) {
      err.textContent = 'Could not reach the service. Please check your connection, or write to vibehai414@gmail.com.';
      err.style.display = 'block';
      return;
    }
    sendBtn.style.opacity = '.55';
    sendBtn.textContent = 'Sending request…';
    var u = null;
    try { u = (window.firebase && firebase.auth && firebase.auth().currentUser) || null; } catch (e) { u = null; }
    var total = parseInt(budget.value, 10);
    var count = Math.max(4, Math.round(total / COST_PER_CREATOR));
    var doc = {
      name: name, contact: contact, place: place,
      group: 'small', workMode: 'onsite',
      creatorTypes: state2.niche ? [state2.niche] : [],
      category: cat, budget: total, city: state2.city,
      estCreators: count, source: 'pack-builder',
      status: 'PENDING', createdAt: new Date().toISOString()
    };
    if (u) { doc.organiserUid = u.uid; if (u.email) doc.organiserEmail = u.email; }
    db.collection('hireRequests').add(doc).then(function () {
      if (window.track) window.track('organiser_lead', { via: 'hire_form' });
      sendBtn.style.opacity = '';
      sendBtn.textContent = 'Send pack request';
      ok.textContent = 'Request sent — we\'ll get back to you on ' + contact + ' with the creators available and the next step.';
      ok.style.display = 'block';
      ['packName', 'packContact', 'packPlace'].forEach(function (id) { document.getElementById(id).value = ''; });
    }).catch(function () {
      sendBtn.style.opacity = '';
      sendBtn.textContent = 'Send pack request';
      err.textContent = 'Something went wrong while saving your request. Please try again, or write to vibehai414@gmail.com.';
      err.style.display = 'block';
    });
  });
})();
