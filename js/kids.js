/* Chess4kids — Kids Corner (ages 6–9): meet the pieces, set up the board, special moves, play. */
(function (root) {
  'use strict';
  var App = root.App, Chess = root.Chess, Board = root.Board, Art = root.Art;
  var sqI = Chess.sqIndex, sqN = Chess.sqName;

  // ---------------- piece lessons ----------------
  var PIECES = [
    {
      type: 'r', name: 'Rocky the Rook', worth: 5, demo: 'd4', start: 'a1', stars: ['a5', 'e5', 'e8', 'h8'], rocks: ['c3', 'g6'], par: 4,
      intro: 'Hi, I\'m <b>Rocky the Rook</b>! 🏰 I look like a castle tower. I zoom in <b>straight lines</b> — up, down, left and right — as far as I like, just like a train on its tracks! 🚂',
      tip: 'Rocky can\'t jump over things. Rocks 🪨 block his way!',
      star: 'Catch all the stars! Rocky slides in straight lines. 🚂'
    },
    {
      type: 'b', name: 'Bella the Bishop', worth: 3, demo: 'd4', start: 'c1', stars: ['e3', 'g5', 'd8', 'a5'], rocks: ['b2', 'g3'], par: 4,
      intro: 'Hello! I\'m <b>Bella the Bishop</b>! ⛪ I slide on the <b>slanty lines</b> called diagonals ↗↘. I can go as far as I like!',
      tip: 'Magic fact: Bella stays on the SAME colour square her whole life! 🎨',
      star: 'Bella only moves on the slants. Catch the stars! ✨'
    },
    {
      type: 'q', name: 'Queen Rosie', worth: 9, demo: 'd4', start: 'd1', stars: ['d5', 'h5', 'e8', 'a4'], rocks: ['b3', 'g2'], par: 4,
      intro: 'I\'m <b>Queen Rosie</b>, the most POWERFUL piece! 👸 I can move like Rocky (straight lines) AND like Bella (slants) — any direction, as far as I like!',
      tip: 'The Queen is super precious — she\'s worth 9 points. Don\'t let her get caught!',
      star: 'Queen Rosie can fly in 8 directions. Catch the stars quickly! 👑'
    },
    {
      type: 'k', name: 'King Leo', worth: '∞', demo: 'e4', start: 'e1', stars: ['d2', 'd3', 'e4', 'f4'], rocks: [], par: 4,
      intro: 'I\'m <b>King Leo</b>, the most IMPORTANT piece! 🤴 I walk slowly — just <b>one step</b> in any direction. My team must keep me safe!',
      tip: 'If the king is trapped and can\'t escape, that\'s CHECKMATE and the game is over.',
      star: 'King Leo takes tiny steps. Collect the stars one step at a time! 👣'
    },
    {
      type: 'n', name: 'Neddy the Knight', worth: 3, demo: 'd4', start: 'b1', stars: ['c3', 'd5', 'f6', 'h7'], friends: { a2: 'P', b2: 'P', c2: 'P', d2: 'P' }, rocks: ['e4', 'g5'], par: 4,
      intro: 'Neigh! I\'m <b>Neddy the Knight</b> 🐴. I hop in an <b>L shape</b>: two squares one way, then one square to the side. I\'m the ONLY piece that can <b>jump over</b> others!',
      tip: 'Say it with Neddy: "One, two… and turn!" 🐴',
      star: 'Neddy jumps in L shapes — over rocks and friends! Catch the stars! 🌟'
    },
    {
      type: 'p', name: 'Pip the Pawn', worth: 1, demo: 'e2', start: 'e2', stars: ['e4', 'f6', 'f7', 'f8'], enemies: { f5: 'p' }, rocks: [], par: 5,
      intro: 'I\'m <b>Pip the Pawn</b>! 🧒 I\'m small but brave. I march <b>forward one step</b> at a time. On my very first move I can take a <b>giant step of two</b>!',
      tip: 'Pawns catch enemies on the <b>slant</b> ↗ (diagonally forward). And if a pawn reaches the other side… it turns into a QUEEN! 👑',
      star: 'Walk Pip forward, catch the sneaky black pawn on the slant, and reach the end to become a Queen! 👑'
    }
  ];

  function pieceTargets(type, sq, pos, rocks) {
    var out = [], i, t, d;
    function blocked(s) { return rocks[s] || (pos[s] && pos[s] < 'a'); }
    function enemy(s) { return pos[s] && pos[s] >= 'a'; }
    if (type === 'n' || type === 'k') {
      var tbl = type === 'n' ? Chess.KN[sq] : Chess.KG[sq];
      tbl.forEach(function (s) { if (!blocked(s)) out.push(s); });
    } else if (type === 'p') {
      var r = sq >> 3, c = sq & 7;
      if (r > 0 && !pos[sq - 8] && !rocks[sq - 8]) {
        out.push(sq - 8);
        if (r === 6 && !pos[sq - 16] && !rocks[sq - 16]) out.push(sq - 16);
      }
      if (r > 0 && c > 0 && enemy(sq - 9)) out.push(sq - 9);
      if (r > 0 && c < 7 && enemy(sq - 7)) out.push(sq - 7);
    } else {
      var d0 = type === 'b' ? 4 : 0, d1 = type === 'r' ? 4 : 8;
      for (d = d0; d < d1; d++) {
        var ray = Chess.RAYS[sq][d];
        for (i = 0; i < ray.length; i++) {
          t = ray[i];
          if (blocked(t)) break;
          out.push(t);
          if (enemy(t)) break;
        }
      }
    }
    return out;
  }

  function pieceLesson(main, params) {
    var idx = Math.max(0, PIECES.map(function (p) { return p.type; }).indexOf(params[0]));
    var L = PIECES[idx];
    var page = App.h('<div class="lesson kids-lesson">' +
      '<div class="lesson-head"><div class="big-piece">' + Art.pieceSVG(L.type.toUpperCase(), 'kids') + '</div>' +
      '<div><h2>' + L.name + '</h2><div class="worth">Worth: <b>' + L.worth + '</b> point' + (L.worth === 1 ? '' : 's') + ' ⭐</div>' +
      '<div class="phase-tabs"><span class="ptab on" data-ph="learn">1. Learn</span><span class="ptab" data-ph="stars">2. Catch the stars</span></div></div></div>' +
      '<div class="lesson-body"><div class="lesson-board"></div><div class="lesson-side">' +
      '<div class="mascot-slot"></div><div class="counter"></div><div class="side-btns"></div></div></div></div>');
    main.appendChild(page);
    var mascot = App.mascot('owl');
    page.querySelector('.mascot-slot').appendChild(mascot);
    var counter = page.querySelector('.counter'), btns = page.querySelector('.side-btns');
    var phase = 'learn', pos, heroSq, heroType, rocks = {}, stars = {}, moves = 0, explored = 0, done = false, timers = [];
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    App.onCleanup(function () { timers.forEach(clearTimeout); });

    var board = new Board(page.querySelector('.lesson-board'), {
      theme: 'kids',
      canSelect: function (sq) { return !done && sq === heroSq; },
      getTargets: function (sq) {
        return pieceTargets(heroType, sq, pos, rocks).map(function (t) { return { to: t, kind: pos[t] ? 'capture' : 'move' }; });
      },
      onMove: function (from, to) { moveHero(from, to); },
      onBadTarget: function () { App.sfx('wrong'); mascot.say('Oops! ' + L.name.split(' ')[0] + ' can\'t go there. Follow the blue dots! 🔵', 'think'); }
    });

    function setup(ph) {
      phase = ph; done = false; moves = 0; explored = 0;
      page.querySelectorAll('.ptab').forEach(function (t) { t.classList.toggle('on', t.dataset.ph === ph); });
      pos = new Array(64).fill(null); rocks = {}; stars = {};
      board.clearDecor(); board.clearArrows(); board.clearMarks();
      heroType = L.type;
      if (ph === 'learn') {
        heroSq = sqI(L.demo);
        pos[heroSq] = L.type.toUpperCase();
        if (L.type === 'p') pos[sqI('d3')] = 'p';
        board.setPosition(pos);
        mascot.say(L.intro, 'happy');
        counter.innerHTML = '<div class="tip">💡 ' + L.tip + '</div>';
        btns.innerHTML = '';
        addBtn('👀 Show me how!', 'yellow', demo);
        addBtn('⭐ Catch the stars!', 'pink', function () { setup('stars'); });
        later(function () { board.bounce(heroSq); }, 400);
      } else {
        heroSq = sqI(L.start);
        pos[heroSq] = L.type.toUpperCase();
        Object.keys(L.friends || {}).forEach(function (s) { pos[sqI(s)] = L.friends[s]; });
        Object.keys(L.enemies || {}).forEach(function (s) { pos[sqI(s)] = L.enemies[s]; });
        (L.rocks || []).forEach(function (s) { rocks[sqI(s)] = true; board.setDecor(sqI(s), Art.rockSVG(), 'rock'); });
        L.stars.forEach(function (s) { stars[sqI(s)] = true; board.setDecor(sqI(s), Art.starSVG(), 'star'); });
        board.setPosition(pos);
        mascot.say(L.star, 'happy');
        btns.innerHTML = '';
        addBtn('🦉 Help me!', 'yellow', help);
        addBtn('🔁 Try again', 'ghost', function () { setup('stars'); });
        addBtn('📖 Learn again', 'ghost', function () { setup('learn'); });
        updateCounter();
        later(function () { board.bounce(heroSq); }, 400);
      }
    }
    function addBtn(label, cls, fn) {
      var b = App.h('<button class="btn ' + cls + '">' + label + '</button>');
      b.addEventListener('click', function () { App.sfx('click'); fn(); });
      btns.appendChild(b);
    }
    function starsLeft() { return Object.keys(stars).length; }
    function updateCounter() {
      if (phase !== 'stars') return;
      counter.innerHTML = '<div class="count-pill">⭐ Stars left: <b>' + starsLeft() + '</b></div><div class="count-pill">👣 Moves: <b>' + moves + '</b></div>';
    }

    function demo() {
      board.select(heroSq);
      mascot.say('See the dots? Those are all the squares ' + L.name.split(' ')[0] + ' can go to! Tap ' + L.name.split(' ')[0] + ', then tap a dot to move. Try it! 👆', 'happy');
      var ts = pieceTargets(heroType, heroSq, pos, rocks);
      board.drawArrows(ts.slice(0, 8).filter(function (t, i) { return i % 2 === 0; }).map(function (t) { return { from: heroSq, to: t, color: '#FF6FA8' }; }));
      later(function () { board.clearArrows(); }, 2600);
    }

    function moveHero(from, to) {
      var captured = pos[to];
      pos[to] = pos[from]; pos[from] = null; heroSq = to;
      var promoted = false;
      if (heroType === 'p' && (to >> 3) === 0) { pos[to] = 'Q'; heroType = 'q'; promoted = true; }
      board.sync(pos);
      board.clearArrows(); board.mark('hint', []);
      App.sfx(captured ? 'capture' : 'move');
      if (phase === 'learn') {
        explored++;
        var msgs = ['Wheee! 🎉 Try another move!', 'Great moving! Look at all those dots! 🔵', 'You\'ve got it! Ready to catch some stars? ⭐'];
        mascot.say(captured ? 'Yum! Pip caught the black pawn on the slant! 😋' : msgs[Math.min(explored - 1, 2)], 'happy');
        if (L.type === 'p' && !pos[sqI('d3')] && !captured) { /* pawn moved past; nothing */ }
        return;
      }
      moves++;
      if (stars[to]) {
        delete stars[to];
        board.removeDecor(to);
        App.sfx('star');
        board.bounce(to);
      }
      if (promoted) {
        later(function () { App.sfx('magic'); board.banner('👑 QUEEN! 👑', 'end-banner', 1200); }, 300);
        mascot.say('WOW! Pip reached the end and turned into a QUEEN! 👑✨', 'wow');
      } else if (captured) {
        mascot.say('Yum! You caught the black pawn on the slant! 😋 Keep going!', 'happy');
      } else if (stars[to] === undefined && starsLeft()) {
        var left = starsLeft();
        mascot.say(left === 1 ? 'Just ONE star left! 🌟' : 'Nice! ' + left + ' stars to go! ⭐', 'happy');
      }
      updateCounter();
      if (!starsLeft()) { finish(); return; }
      if (nextStep() < 0) mascot.say('Uh-oh, no more stars can be reached from here! 😮 Press <b>Try again</b> and look for a different path.', 'sad');
    }

    function nextStep() {
      // BFS over hero moves to the nearest remaining star; returns first step square or -1
      var start = heroSq, prev = {}, q = [start], seen = {};
      seen[start] = true;
      var tmp = pos.slice();
      while (q.length) {
        var s = q.shift();
        if (s !== start && stars[s]) {
          var cur = s;
          while (prev[cur] !== start) cur = prev[cur];
          return cur;
        }
        tmp = pos.slice(); tmp[start] = null; tmp[s] = heroType.toUpperCase();
        var ts = pieceTargets(heroType, s, tmp, rocks);
        for (var i = 0; i < ts.length; i++) if (!seen[ts[i]]) { seen[ts[i]] = true; prev[ts[i]] = s; q.push(ts[i]); }
      }
      return -1;
    }
    function help() {
      if (done) return;
      if (phase === 'learn') { demo(); return; }
      var step = nextStep();
      if (step < 0) { mascot.say('We\'re stuck! Press <b>Try again</b> 🔁', 'sad'); return; }
      board.drawArrows([{ from: heroSq, to: step, color: '#FF6FA8' }]);
      board.mark('hint', [step], 'hint');
      board.bounce(heroSq);
      mascot.say('Follow my pink arrow! Move ' + L.name.split(' ')[0] + ' to <b>' + sqN(step) + '</b>. 🦉', 'happy');
    }
    function finish() {
      done = true;
      var rating = moves <= L.par ? 3 : moves <= L.par + 2 ? 2 : 1;
      App.award('kids-piece-' + L.type, rating);
      App.sfx('win');
      App.confetti(160, ['⭐', '🎉', '💖']);
      board.banner('All stars! ⭐', 'end-banner', 1500);
      var next = PIECES[idx + 1];
      counter.innerHTML = '<div class="result-card"><div class="big-stars">' + App.starRow(rating) + '</div>' +
        '<p>You used <b>' + moves + '</b> moves' + (rating === 3 ? ' — PERFECT! 🏆' : '. Can you do it in ' + L.par + '?') + '</p></div>';
      mascot.say(rating === 3 ? 'Hoot hoot! You are a superstar! 🌟' : 'Well done! Try again for 3 stars? ⭐⭐⭐', 'happy');
      btns.innerHTML = '';
      if (next) addBtn('Next: ' + next.name + ' →', 'pink', function () { App.go('#/kids/piece/' + next.type); });
      else addBtn('Set up the board →', 'pink', function () { App.go('#/kids/setup'); });
      addBtn('🔁 Play again', 'ghost', function () { setup('stars'); });
    }
    page.querySelectorAll('.ptab').forEach(function (t) { t.addEventListener('click', function () { setup(t.dataset.ph); }); });
    setup('learn');
  }

  // ---------------- board setup game ----------------
  var SETUP = {
    P: { n: 8, sq: [48, 49, 50, 51, 52, 53, 54, 55], hint: 'Pawns stand in a line at the front — on row 2! 🧒🧒🧒' },
    R: { n: 2, sq: [56, 63], hint: 'Rooks are castle towers — they go in the <b>corners</b>! 🏰' },
    N: { n: 2, sq: [57, 62], hint: 'Knights stand right next to the rooks. 🐴' },
    B: { n: 2, sq: [58, 61], hint: 'Bishops stand next to the knights. ⛪' },
    Q: { n: 1, sq: [59], hint: 'The Queen loves to match! The white queen goes on the <b>light</b> square in the middle (d1). 👸' },
    K: { n: 1, sq: [60], hint: 'The King goes on the last middle square, right next to his Queen (e1). 🤴' }
  };
  function setupGame(main) {
    var page = App.h('<div class="lesson kids-lesson setup-game"><h2 class="center">🏰 Set up the board!</h2>' +
      '<div class="lesson-body"><div class="lesson-board"></div><div class="lesson-side"><div class="mascot-slot"></div>' +
      '<div class="toybox"><div class="toybox-title">🧸 Toy box — pick a piece:</div><div class="tray"></div></div><div class="side-btns"></div></div></div></div>');
    main.appendChild(page);
    var mascot = App.mascot('owl');
    page.querySelector('.mascot-slot').appendChild(mascot);
    var tray = page.querySelector('.tray'), btns = page.querySelector('.side-btns');
    var pos = new Array(64).fill(null), left = {}, pick = null, mistakes = 0, done = false;
    Object.keys(SETUP).forEach(function (k) { left[k] = SETUP[k].n; });
    var board = new Board(page.querySelector('.lesson-board'), {
      theme: 'kids', canSelect: function () { return false; },
      onSquareClick: function (sq) { place(sq); }
    });
    board.setPosition(pos);
    function renderTray() {
      tray.innerHTML = '';
      Object.keys(SETUP).forEach(function (k) {
        var b = App.h('<button class="tray-btn ' + (pick === k ? 'on' : '') + (left[k] ? '' : ' empty') + '">' + Art.pieceSVG(k, 'kids') + '<span class="badge">' + left[k] + '</span></button>');
        b.addEventListener('click', function () {
          if (!left[k]) return;
          pick = k; App.sfx('pop'); renderTray(); board.mark('hint', []);
          mascot.say('Now tap the square where the <b>' + root.ChessAI.NAMES[k.toLowerCase()] + '</b> lives! 👆');
        });
        tray.appendChild(b);
      });
    }
    function place(sq) {
      if (done) return;
      if (!pick) { mascot.say('First pick a piece from the toy box! 🧸', 'think'); return; }
      var info = SETUP[pick];
      if (info.sq.indexOf(sq) >= 0 && !pos[sq]) {
        pos[sq] = pick; left[pick]--;
        board.sync(pos); App.sfx('star'); board.bounce(sq);
        board.mark('hint', []);
        if (!left[pick]) pick = null;
        renderTray();
        var total = Object.keys(left).reduce(function (a, k) { return a + left[k]; }, 0);
        if (!total) { finish(); return; }
        mascot.say(['Perfect! ⭐', 'Yes! That\'s right! 🎉', 'Super! 🌟', 'You\'re so good at this! 💖'][Math.floor(Math.random() * 4)], 'happy');
      } else {
        mistakes++;
        App.sfx('wrong'); board.shake(sq);
        mascot.say('Hmm, not there. ' + info.hint, 'think');
        if (mistakes % 2 === 0) showHint();
      }
    }
    function showHint() {
      if (!pick) { mascot.say('Pick a piece from the toy box and I\'ll show you where it goes! 🦉'); return; }
      board.mark('hint', SETUP[pick].sq.filter(function (s) { return !pos[s]; }), 'hint');
      mascot.say(SETUP[pick].hint, 'happy');
    }
    function finish() {
      done = true;
      var black = { 0: 'r', 1: 'n', 2: 'b', 3: 'q', 4: 'k', 5: 'b', 6: 'n', 7: 'r' };
      mascot.say('You did it! Now watch — the black army sets up like a <b>mirror</b>! 🪞', 'wow');
      setTimeout(function () {
        for (var c = 0; c < 8; c++) { pos[c] = black[c]; pos[8 + c] = 'p'; }
        board.sync(pos); App.sfx('magic');
        setTimeout(function () {
          var stars = mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1;
          App.award('kids-setup', stars);
          App.sfx('win'); App.confetti(170, ['⭐', '🏰', '🎉']);
          board.banner('Ready to play! 🎉', 'end-banner', 1600);
          mascot.say('The board is ready! Remember: <b>queen on her own colour</b>, and the <b>light square</b> is always in the bottom-right corner! ' + App.starRow(stars), 'happy');
          btns.innerHTML = '';
          var a = App.h('<button class="btn pink">✨ Learn special moves →</button>');
          a.addEventListener('click', function () { App.go('#/kids/special'); });
          var b = App.h('<button class="btn ghost">🔁 Do it again</button>');
          b.addEventListener('click', function () { App.render(); });
          btns.appendChild(a); btns.appendChild(b);
        }, 900);
      }, 1200);
    }
    var hb = App.h('<button class="btn yellow">🦉 Help me!</button>');
    hb.addEventListener('click', function () { App.sfx('click'); showHint(); });
    btns.appendChild(hb);
    var auto = App.h('<button class="btn ghost">✨ Do it for me</button>');
    auto.addEventListener('click', function () {
      Object.keys(SETUP).forEach(function (k) { SETUP[k].sq.forEach(function (s) { pos[s] = k; }); left[k] = 0; });
      board.sync(pos); renderTray(); mistakes = 9; finish();
    });
    btns.appendChild(auto);
    renderTray();
    mascot.say('Let\'s set up the white army! 🏰 Pick a piece from the toy box, then tap where it belongs. Tip: the light square goes in the bottom-right corner — "light on the right"! 💡', 'happy');
  }

  // ---------------- special moves ----------------
  var SPECIAL = [
    { id: 'check', icon: '👑', title: 'Check!', fen: '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', goal: 'check',
      text: 'When a piece attacks the King, we say <b>CHECK!</b> 👑 Can you move your rook to attack the black king?',
      hint: 'Rooks zoom in straight lines. Slide Rocky all the way to the top row! ⬆️', success: 'CHECK! 👑 The black king is being attacked. He MUST escape now!' },
    { id: 'escape', icon: '🏃', title: 'Escape from check', fen: '4r1k1/8/8/8/8/8/8/4K3 w - - 0 1', goal: 'any',
      text: 'Uh-oh! Your king is in <b>CHECK</b> from the black rook! 😱 A king in check must get safe. Move your king off the rook\'s line!',
      hint: 'Step King Leo to the side — away from the rook\'s straight line. ↔️', success: 'Phew! King Leo is safe! 😅 You can escape check by moving, blocking or capturing.' },
    { id: 'mate', icon: '🏆', title: 'Checkmate!', fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', goal: 'mate',
      text: '<b>Checkmate</b> means the king is in check and can\'t escape — you win! 🏆 The black king is stuck behind his own pawns. Can you trap him?',
      hint: 'Zoom your rook to the top row! The pawns block the king\'s escape. 🚀', success: 'CHECKMATE! 🎉 The king has nowhere to go. You win the game!' },
    { id: 'castle', icon: '🏰', title: 'Castling', fen: '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', goal: 'castle',
      text: '<b>Castling</b> is a special move to keep your king safe! The king jumps <b>two squares</b> toward the rook, and the rook hops over to his other side. Tap the king and move him two squares right! 🏰',
      hint: 'Tap King Leo and move him two squares to the right, next to the rook. ➡️➡️', success: 'You castled! 🏰 Now King Leo is cozy and safe behind his pawns.' },
    { id: 'promote', icon: '✨', title: 'Pawn becomes a Queen', fen: '4k3/1P6/8/8/8/8/8/4K3 w - - 0 1', goal: 'promote',
      text: 'When a pawn reaches the very last row, it can turn into a <b>Queen</b> (or a rook, bishop or knight)! ✨ Walk Pip to the end!',
      hint: 'Pip only needs ONE more step forward! ⬆️', success: 'MAGIC! ✨ Pip became a Queen! 👑' },
    { id: 'ep', icon: '🕵️', title: 'Sneaky pawn trick', fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', goal: 'ep',
      text: 'Sneaky trick! The black pawn just jumped <b>two squares</b> to sit next to your pawn. For <b>this turn only</b>, your pawn can catch it by moving diagonally behind it! It\'s called <i>en passant</i> 🇫🇷',
      hint: 'Move your pawn on the slant to the square right behind the black pawn (d6). ↖️', success: 'You did the secret pawn trick! 🕵️ Most grown-ups don\'t even know that one!' }
  ];
  function specialList(main) {
    var page = App.h('<div class="kids-list"><h2 class="center">✨ Special Moves</h2><p class="center sub">Learn the secret rules of chess!</p><div class="cards"></div></div>');
    var cards = page.querySelector('.cards');
    SPECIAL.forEach(function (s, i) {
      cards.appendChild(App.h('<a class="kcard" href="#/kids/special/' + i + '"><div class="kicon">' + s.icon + '</div><b>' + s.title + '</b>' + App.starRow(App.stars('kids-special-' + s.id)) + '</a>'));
    });
    main.appendChild(page);
  }
  function specialLesson(main, params) {
    var i = Math.max(0, Math.min(SPECIAL.length - 1, parseInt(params[0], 10) || 0));
    var S = SPECIAL[i];
    var page = App.h('<div class="lesson kids-lesson"><h2 class="center">' + S.icon + ' ' + S.title + '</h2>' +
      '<div class="lesson-body"><div class="lesson-board"></div><div class="lesson-side"><div class="mascot-slot"></div><div class="side-btns"></div></div></div></div>');
    main.appendChild(page);
    var mascot = App.mascot('owl');
    page.querySelector('.mascot-slot').appendChild(mascot);
    var btns = page.querySelector('.side-btns');
    root.Exercise(page.querySelector('.lesson-board'), S, {
      audience: 'kids', mascot: mascot,
      onSolved: function (stars) {
        App.award('kids-special-' + S.id, stars);
        btns.innerHTML = '<div class="result-card"><div class="big-stars">' + App.starRow(stars) + '</div></div>';
        var next = SPECIAL[i + 1];
        var b = App.h('<button class="btn pink">' + (next ? 'Next: ' + next.title + ' →' : 'Let\'s play a real game! →') + '</button>');
        b.addEventListener('click', function () { App.go(next ? '#/kids/special/' + (i + 1) : '#/kids/play/ai'); });
        btns.appendChild(b);
      }
    });
  }

  // ---------------- kids home & pieces list ----------------
  function totalStars() {
    var p = App.store.get('progress', {});
    return Object.keys(p).filter(function (k) { return k.indexOf('kids-') === 0; }).reduce(function (a, k) { return a + p[k]; }, 0);
  }
  function kidsHome(main) {
    var pieceStars = PIECES.reduce(function (a, p) { return a + App.stars('kids-piece-' + p.type); }, 0);
    var specialStars = SPECIAL.reduce(function (a, s) { return a + App.stars('kids-special-' + s.id); }, 0);
    var page = App.h('<div class="kids-home">' +
      '<div class="kh-top"><div class="mascot-slot"></div><div class="star-total">⭐ <b>' + totalStars() + '</b><small>stars</small></div></div>' +
      '<div class="trail">' +
      '<a class="trail-card c1" href="#/kids/pieces"><span class="step">1</span><div class="tc-art">' + Art.pieceSVG('N', 'kids') + '</div><b>Meet the Pieces</b><small>' + pieceStars + ' / 18 ⭐</small></a>' +
      '<a class="trail-card c2" href="#/kids/setup"><span class="step">2</span><div class="tc-art">' + Art.pieceSVG('R', 'kids') + '</div><b>Set up the Board</b><small>' + App.starRow(App.stars('kids-setup')) + '</small></a>' +
      '<a class="trail-card c3" href="#/kids/special"><span class="step">3</span><div class="tc-art">' + Art.pieceSVG('Q', 'kids') + '</div><b>Special Moves</b><small>' + specialStars + ' / 18 ⭐</small></a>' +
      '<a class="trail-card c4" href="#/kids/play/ai"><span class="step">4</span><div class="tc-art">' + Art.pieceSVG('k', 'kids') + '</div><b>Play vs Computer</b><small>🐌 🐰 🦊</small></a>' +
      '<a class="trail-card c5" href="#/kids/play/friend"><span class="step">5</span><div class="tc-art two">' + Art.pieceSVG('K', 'kids') + Art.pieceSVG('k', 'kids') + '</div><b>Play with a Friend</b><small>2 players</small></a>' +
      '</div></div>');
    main.appendChild(page);
    var m = App.mascot('owl');
    page.querySelector('.mascot-slot').appendChild(m);
    m.say('Hoot hoot! I\'m <b>Professor Hoot</b> 🦉 Let\'s learn chess together! Start with step 1 and collect as many stars as you can! ⭐', 'happy');
  }
  function piecesList(main) {
    var page = App.h('<div class="kids-list"><h2 class="center">🧸 Meet the Pieces</h2><p class="center sub">Each piece moves in its own special way. Tap one to meet it!</p><div class="cards pieces-cards"></div></div>');
    var cards = page.querySelector('.cards');
    PIECES.forEach(function (p) {
      cards.appendChild(App.h('<a class="kcard piece-card" href="#/kids/piece/' + p.type + '"><div class="pc-art">' + Art.pieceSVG(p.type.toUpperCase(), 'kids') + '</div><b>' + p.name + '</b>' + App.starRow(App.stars('kids-piece-' + p.type)) + '</a>'));
    });
    main.appendChild(page);
  }

  App.route('kids', kidsHome);
  App.route('kids/pieces', piecesList);
  App.route('kids/piece', pieceLesson);
  App.route('kids/setup', setupGame);
  App.route('kids/special', function (main, params) { if (params.length) specialLesson(main, params); else specialList(main); });
  App.route('kids/play', function (main, params) { root.PlayView(main, { audience: 'kids', mode: params[0] === 'friend' ? 'friend' : 'ai' }); });

  root.KidsData = { PIECES: PIECES, SPECIAL: SPECIAL, pieceTargets: pieceTargets };
})(window);
