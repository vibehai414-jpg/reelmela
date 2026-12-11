/* ReelMela homepage — Midnight Mela.
   3D wheel (Three.js, ported from Template A), live events from Firestore,
   creator-pack builder that writes a real hire request, GSAP reveals.
   Everything degrades honestly: no WebGL -> an error note is shown;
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

  /* ---------- 3D wheel (ported from Template A) ----------
     Faithful port of the template's wheel, using its own constants:
     R=5, FOV 46, 0.07 rad/s clockwise, 60+60 rim bulbs, box cabins
     with lit windows + phone silhouette, A-frame legs + ground glow,
     ACES 1.12 + FogExp2, 340 particles + 420 stars, lerped parallax.
     Two deliberate adaptations, not omissions:
     - The SAMPLE quote overlays are NOT ported (DOM, not 3D; they
       covered the headline and are not real creator quotes).
     - Framing keeps the live hero's 580px left column + 20% canvas
       shift, so the desktop rig sits left of the template's (3.6) to
       land the wheel at the same place on screen.
     Also fixed while porting: the live cabins' counter-rotation had
     the wrong sign (angle + i*PI/6), which tilted every cabin except
     the top and bottom ones; upright is angle - i*PI/6. The legs and
     floor also used to rotate with the wheel; they now sit on the
     static rig, as in the template. */
  var canvas = document.getElementById('scene');
  var errEl = document.getElementById('scene-error');
  var state = { scene: null, camera: null, renderer: null, wheel: null };

  function showError(msg) {
    if (errEl) { errEl.style.display = 'block'; errEl.textContent = msg; }
  }

  function initWheel() {
    if (!canvas) return;
    try {
      var w = canvas.clientWidth || window.innerWidth;
      var h = canvas.clientHeight || window.innerHeight;
      var scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x12081f, 0.016);
      var camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 1000);
      camera.position.set(0, 0.4, 17.5);
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.outputColorSpace = THREE.SRGBColorSpace;

      /* Template A lighting */
      scene.add(new THREE.AmbientLight(0x8b7bb8, 1.15));
      var key = new THREE.DirectionalLight(0xfff1d6, 2.0);
      key.position.set(6, 9, 8); scene.add(key);
      var goldPt = new THREE.PointLight(0xf5b942, 60, 40);
      goldPt.position.set(4, 2, 6); scene.add(goldPt);
      var magPt = new THREE.PointLight(0xe879f9, 42, 38);
      magPt.position.set(-7, -2, 5); scene.add(magPt);

      /* Rig (static) + wheel (rotating) */
      var rig = new THREE.Group();
      scene.add(rig);
      var wheel = new THREE.Group();
      rig.add(wheel);

      var goldMat = new THREE.MeshStandardMaterial({ color: 0xf5b942, metalness: 0.65, roughness: 0.3, emissive: 0x6b4d00, emissiveIntensity: 0.8 });
      var goldHubMat = new THREE.MeshStandardMaterial({ color: 0xf5b942, metalness: 0.9, roughness: 0.3, emissive: 0xa86e0a, emissiveIntensity: 0.7 });
      var purpleMat = new THREE.MeshStandardMaterial({ color: 0x7c3aed, metalness: 0.5, roughness: 0.4, emissive: 0x2c0a5e, emissiveIntensity: 0.8 });
      var spokeMat = new THREE.MeshStandardMaterial({ color: 0xc9b8f5, metalness: 0.6, roughness: 0.35, emissive: 0x2a1a5e, emissiveIntensity: 0.4 });
      var legMat = new THREE.MeshStandardMaterial({ color: 0x2a1650, metalness: 0.4, roughness: 0.55 });
      var magentaMat = new THREE.MeshStandardMaterial({ color: 0xe879f9, metalness: 0.5, roughness: 0.4, emissive: 0x7a1e6e, emissiveIntensity: 0.6 });

      /* Rims: gold outer, purple inner, purple back rim */
      wheel.add(new THREE.Mesh(new THREE.TorusGeometry(5, 0.07, 20, 140), goldMat));
      wheel.add(new THREE.Mesh(new THREE.TorusGeometry(4.15, 0.045, 16, 120), purpleMat));
      var backRim = new THREE.Mesh(new THREE.TorusGeometry(5, 0.05, 10, 110), purpleMat);
      backRim.position.z = -0.9; wheel.add(backRim);

      /* 12 lavender spokes + cross-braces tying front rim to back rim */
      for (var i = 0; i < 12; i++) {
        var a = (i / 12) * Math.PI * 2;
        var spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 5, 8), spokeMat);
        spoke.position.set(Math.cos(a) * 2.5, Math.sin(a) * 2.5, 0);
        spoke.rotation.z = a + Math.PI / 2;
        wheel.add(spoke);
        var brace = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), spokeMat);
        brace.position.set(Math.cos(a) * 5, Math.sin(a) * 5, -0.45);
        brace.rotation.x = Math.PI / 2;
        wheel.add(brace);
      }

      /* Hub: gold ball + magenta ring (counter-rotates, on the rig) */
      var hubBall = new THREE.Mesh(new THREE.SphereGeometry(0.52, 24, 18), goldHubMat);
      hubBall.position.z = -0.45; wheel.add(hubBall);
      var hubRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 10, 48), magentaMat);
      hubRing.position.z = -0.45; rig.add(hubRing);

      /* Rim bulbs: 60 outer + 60 inner, colours cycling gold/magenta/warm/lavender */
      var bulbCols = [0xffd98a, 0xe879f9, 0xfff7ed, 0xa78bfa];
      var bulbMats = bulbCols.map(function (c) { return new THREE.MeshBasicMaterial({ color: c }); });
      var bulbGeo = new THREE.SphereGeometry(0.09, 10, 8);
      for (var b = 0; b < 60; b++) {
        var ba = (b / 60) * Math.PI * 2;
        var ob = new THREE.Mesh(bulbGeo, bulbMats[b % 4]);
        ob.position.set(Math.cos(ba) * 5, Math.sin(ba) * 5, 0.14);
        wheel.add(ob);
        var ib = new THREE.Mesh(bulbGeo, bulbMats[b % 4]);
        ib.scale.setScalar(0.7);
        ib.position.set(Math.cos(ba) * 4.15, Math.sin(ba) * 4.15, 0.1);
        wheel.add(ib);
      }

      /* Cabins: box gondolas, 6 colours cycling, gold pyramid roof,
         lit window front + back, gold base, and the template's
         head-and-shoulders silhouette holding a tilted phone. */
      var cabinCols = [0x7c3aed, 0xe879f9, 0xb45309, 0x6d28d9, 0xc026d3, 0xd97706];
      var windowMat = new THREE.MeshBasicMaterial({ color: 0xffd98a });
      var figureMat = new THREE.MeshStandardMaterial({ color: 0x2a1450, roughness: 0.9 });
      var phoneMat = new THREE.MeshStandardMaterial({ color: 0x12081f, roughness: 0.9 });
      var cabinData = [];
      for (var c = 0; c < 12; c++) {
        var ang = (c / 12) * Math.PI * 2;
        var pivot = new THREE.Group();
        pivot.rotation.z = ang;
        var holder = new THREE.Group();
        holder.position.set(0, 5, -0.45);
        var gondola = new THREE.Group();
        var hanger = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.55, 0.07), legMat);
        hanger.position.y = -0.275; gondola.add(hanger);
        var roof = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.42, 4), goldMat);
        roof.rotation.y = Math.PI / 4;
        roof.position.y = -0.76; gondola.add(roof);
        var col = cabinCols[c % 6];
        var bodyMat = new THREE.MeshStandardMaterial({ color: col, metalness: 0.3, roughness: 0.5, emissive: col, emissiveIntensity: 0.18 });
        var body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.78, 0.85), bodyMat);
        body.position.y = -1.36; gondola.add(body);
        var winF = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.4), windowMat);
        winF.position.set(0, -1.36, 0.43); gondola.add(winF);
        var winB = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.4), windowMat);
        winB.position.set(0, -1.36, -0.43); winB.rotation.y = Math.PI; gondola.add(winB);
        var base = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.92), goldMat);
        base.position.y = -1.8; gondola.add(base);
        var head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 14, 12), figureMat);
        head.scale.z = 0.45; head.position.set(-0.06, -1.24, 0.46); gondola.add(head);
        var shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), figureMat);
        shoulders.scale.set(1.15, 0.72, 0.4); shoulders.position.set(-0.06, -1.51, 0.46); gondola.add(shoulders);
        var phone = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.2, 0.03), phoneMat);
        phone.position.set(0.2, -1.33, 0.47); phone.rotation.z = -0.18; gondola.add(phone);
        holder.add(gondola);
        pivot.add(holder);
        wheel.add(pivot);
        cabinData.push({ pivot: pivot, gondola: gondola });
      }

      /* Supports — static on the rig, never rotating with the wheel */
      [-1, 1].forEach(function (s) {
        var leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 10), legMat);
        leg.position.set(s * 1.85, -3.35, 0);
        leg.rotation.z = s * 0.265;
        rig.add(leg);
        var foot = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 1.3), goldMat);
        foot.position.set(s * 2.85, -7.02, 0);
        rig.add(foot);
      });
      var crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 8), legMat);
      crossbar.rotation.z = Math.PI / 2;
      crossbar.position.set(0, -4.6, 0);
      rig.add(crossbar);
      var glowCanvas = document.createElement('canvas');
      glowCanvas.width = glowCanvas.height = 256;
      var gctx = glowCanvas.getContext('2d');
      var grad = gctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, 'rgba(245,185,66,0.5)');
      grad.addColorStop(0.45, 'rgba(124,58,237,0.28)');
      grad.addColorStop(1, 'rgba(124,58,237,0)');
      gctx.fillStyle = grad; gctx.fillRect(0, 0, 256, 256);
      var glowTex = new THREE.CanvasTexture(glowCanvas);
      var glow = new THREE.Mesh(new THREE.CircleGeometry(9.5, 48),
        new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false }));
      glow.rotation.x = -Math.PI / 2;
      glow.position.y = -7.05;
      rig.add(glow);

      /* Moon (kept from the live wheel) */
      var moon = new THREE.Mesh(new THREE.CircleGeometry(0.55, 40),
        new THREE.MeshBasicMaterial({ color: 0xffe066 }));
      moon.position.set(-3.4, 3.4, -3.8); scene.add(moon);

      /* Stars — 420, two colours, far plane z=-14 */
      var starGeo = new THREE.BufferGeometry();
      var starPos = new Float32Array(420 * 3);
      var starCol = new Float32Array(420 * 3);
      var starA = new THREE.Color(0xfff7ed), starB = new THREE.Color(0xcdbcf7);
      for (var s = 0; s < 420; s++) {
        starPos[s * 3] = (Math.random() - 0.5) * 70;
        starPos[s * 3 + 1] = (Math.random() - 0.5) * 36;
        starPos[s * 3 + 2] = -14 + (Math.random() - 0.5) * 10;
        var sc = (s % 2 === 0) ? starA : starB;
        starCol[s * 3] = sc.r; starCol[s * 3 + 1] = sc.g; starCol[s * 3 + 2] = sc.b;
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
      scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 0.07, vertexColors: true, transparent: true, opacity: 0.6 })));

      /* Floating particles — 340 soft sprites, four colours, additive */
      var spriteCanvas = document.createElement('canvas');
      spriteCanvas.width = spriteCanvas.height = 64;
      var sctx = spriteCanvas.getContext('2d');
      var sgrad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      sgrad.addColorStop(0, 'rgba(255,255,255,1)');
      sgrad.addColorStop(0.4, 'rgba(255,255,255,0.5)');
      sgrad.addColorStop(1, 'rgba(255,255,255,0)');
      sctx.fillStyle = sgrad; sctx.fillRect(0, 0, 64, 64);
      var spriteTex = new THREE.CanvasTexture(spriteCanvas);
      var dustGeo = new THREE.BufferGeometry();
      var dustPos = new Float32Array(340 * 3);
      var dustCol = new Float32Array(340 * 3);
      var dustCols = [new THREE.Color(0xf5b942), new THREE.Color(0xe879f9), new THREE.Color(0xa78bfa), new THREE.Color(0xfff7ed)];
      for (var d = 0; d < 340; d++) {
        dustPos[d * 3] = (Math.random() - 0.5) * 34;
        dustPos[d * 3 + 1] = (Math.random() - 0.5) * 20;
        dustPos[d * 3 + 2] = (Math.random() - 0.5) * 14;
        var dc = dustCols[d % 4];
        dustCol[d * 3] = dc.r; dustCol[d * 3 + 1] = dc.g; dustCol[d * 3 + 2] = dc.b;
      }
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCol, 3));
      var dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 0.16, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, map: spriteTex, depthWrite: false }));
      scene.add(dust);

      /* Framing — Template A layout(): on desktop the lookAt sits
         LEFT of the rig, so the wheel lands at ~2/3 across the
         screen, clear of the 580px headline column on the left.
         (The 20% canvas shift is gone — it was removed — so the
         camera alone must place the wheel right. lookAt right of
         the rig pulls the wheel to the centre, behind the headline.) */
      var lookTarget = new THREE.Vector3(-2.7, 0.2, 0);
      function layout() {
        var vw = window.innerWidth;
        if (vw >= 860) {
          rig.position.set(2.4, 0.55, 0);
          camera.position.z = 17.5;
          lookTarget.set(-2.7, 0.2, 0);
        } else if (vw >= 600) {
          rig.position.set(1.6, 1.4, 0);
          camera.position.z = 19.5;
          lookTarget.set(0.88, 0.2, 0);
        } else {
          rig.position.set(0, 3.1, 0);
          camera.position.z = 22.5;
          lookTarget.set(0, 0.2, 0);
        }
        camera.aspect = (canvas.clientWidth || vw) / (canvas.clientHeight || window.innerHeight);
        camera.updateProjectionMatrix();
      }
      layout();

      var clock = new THREE.Clock();
      var t = 0;
      var angle = 0.35;
      var mouseX = 0, mouseY = 0, parX = 0, parY = 0;
      window.addEventListener('pointermove', function (e) {
        mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
      window.addEventListener('resize', function () {
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        layout();
      });

      function frame() {
        var dt = Math.min(clock.getDelta(), 0.05);
        t += dt;
        if (!reduced) angle += 0.07 * dt;
        wheel.rotation.z = -angle;
        hubRing.rotation.z = -angle * 0.6;
        cabinData.forEach(function (cabin, i) {
          /* Upright: counter the wheel (-angle) and the pivot (+i*PI/6) */
          cabin.gondola.rotation.z = angle - i * Math.PI / 6;
          if (!reduced) {
            cabin.gondola.rotation.x = Math.sin(t * 1.3 + i * 1.1) * 0.03;
            cabin.gondola.position.y = Math.sin(t * 1.5 + i) * 0.02;
          }
        });
        if (!reduced) {
          dust.rotation.y = t * 0.012;
          dust.position.y = Math.sin(t * 0.35) * 0.25;
          parX += (mouseX - parX) * 0.045;
          parY += (mouseY - parY) * 0.045;
          camera.position.x = parX * 1.1;
          camera.position.y = 0.4 - parY * 0.7;
          rig.rotation.y = parX * 0.06;
        } else {
          camera.position.x = 0;
          camera.position.y = 0.4;
          rig.rotation.y = 0;
        }
        camera.lookAt(lookTarget);
        renderer.render(scene, camera);
        requestAnimationFrame(frame);
      }
      frame();
      state.scene = scene; state.camera = camera; state.renderer = renderer; state.wheel = wheel;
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
