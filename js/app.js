/* Chess4kids app shell: router, storage, sounds, confetti, mascots, home page. */
(function (root) {
  'use strict';

  var App = { routes: {}, cleanups: [], muted: false };

  App.h = function (html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };
  App.esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  };

  // ---------- storage (progress stars) ----------
  App.store = {
    get: function (k, d) { try { var v = localStorage.getItem('c4k:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('c4k:' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  App.stars = function (id) { return (App.store.get('progress', {})[id]) || 0; };
  App.award = function (id, n) {
    var p = App.store.get('progress', {});
    if (!p[id] || p[id] < n) { p[id] = n; App.store.set('progress', p); }
  };
  App.starRow = function (n, max) {
    var s = '';
    for (var i = 0; i < (max || 3); i++) s += '<span class="mini-star ' + (i < n ? 'on' : '') + '">★</span>';
    return '<span class="star-row">' + s + '</span>';
  };

  // ---------- sound effects (Web Audio, no files needed) ----------
  var ctx = null;
  function audio() {
    if (App.muted) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { return null; }
    return ctx;
  }
  function tone(freq, dur, type, vol, delay, slideTo) {
    var a = audio();
    if (!a) return;
    var t0 = a.currentTime + (delay || 0);
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  App.sfx = function (name) {
    switch (name) {
      case 'move': tone(600, 0.07, 'triangle', 0.18); tone(420, 0.09, 'triangle', 0.12, 0.05); break;
      case 'capture': tone(300, 0.12, 'square', 0.08, 0, 120); tone(900, 0.08, 'triangle', 0.12, 0.06); break;
      case 'check': tone(880, 0.12, 'sawtooth', 0.07); tone(660, 0.18, 'sawtooth', 0.07, 0.12); break;
      case 'star': [660, 880, 1320].forEach(function (f, i) { tone(f, 0.14, 'triangle', 0.16, i * 0.08); }); break;
      case 'win': [523, 659, 784, 1046, 784, 1046].forEach(function (f, i) { tone(f, 0.18, 'triangle', 0.16, i * 0.12); }); break;
      case 'lose': [392, 349, 311, 262].forEach(function (f, i) { tone(f, 0.25, 'sine', 0.14, i * 0.18); }); break;
      case 'wrong': tone(260, 0.22, 'sawtooth', 0.06, 0, 160); break;
      case 'pop': tone(500, 0.08, 'sine', 0.18, 0, 900); break;
      case 'click': tone(1200, 0.03, 'square', 0.04); break;
      case 'magic': [784, 988, 1175, 1568, 1976].forEach(function (f, i) { tone(f, 0.12, 'sine', 0.12, i * 0.06); }); break;
    }
  };

  // ---------- confetti ----------
  App.confetti = function (count, emojis) {
    var layer = document.createElement('div');
    layer.className = 'confetti-layer';
    var colors = ['#FF6B9A', '#FFD54A', '#4FC3F7', '#81C784', '#BA68C8', '#FF8A65', '#22D3EE'];
    count = count || 120;
    for (var i = 0; i < count; i++) {
      var p = document.createElement('i');
      var useEmoji = emojis && Math.random() < 0.35;
      p.className = 'confetti' + (useEmoji ? ' emoji' : '');
      if (useEmoji) p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      else p.style.background = colors[i % colors.length];
      p.style.left = (Math.random() * 100) + 'vw';
      p.style.setProperty('--dx', ((Math.random() - 0.5) * 40) + 'vw');
      p.style.setProperty('--rot', (Math.random() * 1080 - 540) + 'deg');
      p.style.animationDelay = (Math.random() * 0.6) + 's';
      p.style.animationDuration = (2.2 + Math.random() * 1.8) + 's';
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
    setTimeout(function () { layer.remove(); }, 4800);
  };

  // ---------- mascots ----------
  /** kind: 'owl' (kids) | 'robot' (teens). Returns element with .say(text, mood) */
  App.mascot = function (kind, text) {
    var m = App.h('<div class="mascot mascot-' + kind + '"><div class="bubble"><div class="bubble-text"></div></div><div class="mascot-art">' +
      (kind === 'owl' ? root.Art.owlSVG() : root.Art.robotSVG()) + '</div></div>');
    var bubble = m.querySelector('.bubble'), bt = m.querySelector('.bubble-text');
    m.say = function (t, mood) {
      bt.innerHTML = t;
      bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
      m.classList.remove('happy', 'think', 'sad', 'wow');
      if (mood) { void m.offsetWidth; m.classList.add(mood); }
    };
    if (text) m.say(text);
    return m;
  };

  // ---------- modal ----------
  App.modal = function (html, buttons) {
    var wrap = App.h('<div class="modal-wrap"><div class="modal">' + html + '<div class="modal-btns"></div></div></div>');
    var row = wrap.querySelector('.modal-btns');
    (buttons || [{ label: 'OK' }]).forEach(function (b) {
      var btn = App.h('<button class="btn ' + (b.cls || '') + '">' + b.label + '</button>');
      btn.addEventListener('click', function () { wrap.remove(); if (b.action) b.action(); });
      row.appendChild(btn);
    });
    document.body.appendChild(wrap);
    App.onCleanup(function () { wrap.remove(); });
    return wrap;
  };

  // ---------- router ----------
  App.route = function (path, fn) { App.routes[path] = fn; };
  App.onCleanup = function (fn) { App.cleanups.push(fn); };
  App.go = function (hash) { location.hash = hash; };

  App.render = function () {
    App.cleanups.forEach(function (f) { try { f(); } catch (e) { /* ignore */ } });
    App.cleanups = [];
    document.querySelectorAll('.confetti-layer, .modal-wrap').forEach(function (n) { n.remove(); });
    var path = location.hash.replace(/^#\/?/, '').replace(/\/$/, '');
    var parts = path ? path.split('/') : [];
    var main = document.getElementById('app');
    main.innerHTML = '';
    var section = parts[0] === 'kids' ? 'kids' : parts[0] === 'teens' ? 'teens' : 'home';
    document.body.dataset.section = section;
    App.updateHeader(section, parts);
    for (var n = parts.length; n >= 0; n--) {
      var key = parts.slice(0, n).join('/');
      if (App.routes[key]) {
        App.routes[key](main, parts.slice(n));
        window.scrollTo(0, 0);
        return;
      }
    }
    App.routes[''](main, []);
  };

  App.updateHeader = function (section, parts) {
    var crumb = document.getElementById('crumb');
    var back = document.getElementById('backBtn');
    if (!crumb) return;
    var label = section === 'kids' ? '🌈 Kids Corner' : section === 'teens' ? '⚡ Teen Academy' : '';
    crumb.textContent = label;
    var up = parts.length > 1 ? '#/' + parts[0] : (parts.length === 1 ? '#/' : '');
    var parent = { piece: 'pieces', lesson: 'training', trick: 'tricks' }[parts[1]];
    if (!parent && parts.length > 2 && (parts[1] === 'special' || parts[1] === 'puzzles')) parent = parts[1];
    if (parent) up = '#/' + parts[0] + '/' + parent;
    back.style.visibility = up ? 'visible' : 'hidden';
    back.onclick = function () { App.go(up); };
  };

  // ---------- home page ----------
  App.route('', function (main) {
    var floaters = '';
    ['K', 'q', 'N', 'b', 'R', 'p', 'Q', 'n'].forEach(function (p, i) {
      floaters += '<div class="floater f' + i + '">' + root.Art.pieceSVG(p, 'kids') + '</div>';
    });
    var page = App.h(
      '<div class="home">' +
      '<div class="floaters">' + floaters + '</div>' +
      '<div class="hero"><h1 class="logo-big"><span>Chess</span><span class="four">4</span><span>Kids</span></h1>' +
      '<p class="tagline">Learn chess, play games and become a champion! Pick your zone:</p></div>' +
      '<div class="zone-cards">' +
      '<a class="zone-card kids-card" href="#/kids"><div class="zone-art">' + root.Art.owlSVG() + '</div>' +
      '<h2>Kids Corner</h2><p>Ages 6–9 · Meet the pieces, catch the stars, and play with Professor Hoot!</p><span class="btn big pink">Let\'s go! 🌈</span></a>' +
      '<a class="zone-card teens-card" href="#/teens"><div class="zone-art">' + root.Art.robotSVG() + '</div>' +
      '<h2>Teen Academy</h2><p>Secondary school · Training, tactics puzzles, sneaky traps, and battles against Coach Byte.</p><span class="btn big cyan">Enter ⚡</span></a>' +
      '</div></div>');
    main.appendChild(page);
  });

  // ---------- header wiring ----------
  App.init = function () {
    App.muted = App.store.get('muted', false);
    var snd = document.getElementById('soundBtn');
    function upd() { snd.textContent = App.muted ? '🔇' : '🔊'; snd.title = App.muted ? 'Sound off' : 'Sound on'; }
    upd();
    snd.addEventListener('click', function () { App.muted = !App.muted; App.store.set('muted', App.muted); upd(); if (!App.muted) App.sfx('pop'); });
    window.addEventListener('hashchange', App.render);
    App.render();
  };

  root.App = App;
})(window);
