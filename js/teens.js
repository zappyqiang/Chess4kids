/* Chess4kids — Teen Academy: training lessons, puzzle ladder, tricks & traps, play. */
(function (root) {
  'use strict';
  var App = root.App, Art = root.Art, D = root.TeenData;

  function robot(text, mood) { var m = App.mascot('robot'); if (text) m.say(text, mood); return m; }
  function fillPieces(node) {
    node.querySelectorAll('[data-p]').forEach(function (s) { s.innerHTML = Art.pieceSVG(s.dataset.p, 'teens'); });
  }

  // ---------------- home ----------------
  function teensHome(main) {
    var solved = D.PUZZLES.filter(function (p) { return App.stars('teens-puzzle-' + p.id); }).length;
    var tricks = D.TRICKS.filter(function (t) { return App.stars('teens-trick-' + t.id); }).length;
    var lessons = D.LESSONS.filter(function (l) { return App.stars('teens-lesson-' + l.id); }).length;
    var page = App.h('<div class="teens-home">' +
      '<div class="th-top"><div class="mascot-slot"></div><div class="stats">' +
      '<div class="stat"><b>' + lessons + '/' + D.LESSONS.length + '</b><span>lessons</span></div>' +
      '<div class="stat"><b>' + solved + '/' + D.PUZZLES.length + '</b><span>puzzles</span></div>' +
      '<div class="stat"><b>' + tricks + '/' + D.TRICKS.length + '</b><span>tricks</span></div></div></div>' +
      '<div class="tgrid">' +
      '<a class="tcard" href="#/teens/training"><div class="tc-icon">🎯</div><h3>Training</h3><p>Piece values, opening principles, mating patterns, tactics and endgames.</p></a>' +
      '<a class="tcard" href="#/teens/puzzles"><div class="tc-icon">🧩</div><h3>Puzzle Ladder</h3><p>12 puzzles from 400 to 1200. Build a streak.</p></a>' +
      '<a class="tcard hot" href="#/teens/tricks"><div class="tc-icon">🃏</div><h3>Tricks &amp; Traps</h3><p>Fool\'s Mate, Légal\'s Trap, Blackburne Shilling, Elephant Trap and more. Learn them, then play them.</p></a>' +
      '<a class="tcard" href="#/teens/play/ai"><div class="tc-icon">🤖</div><h3>vs Coach Byte</h3><p>6 levels from Rookie to Master. Hints, undo and an evaluation bar.</p></a>' +
      '<a class="tcard" href="#/teens/play/friend"><div class="tc-icon">⚔️</div><h3>Two Players</h3><p>Same screen, optional blitz clock.</p></a>' +
      '</div></div>');
    main.appendChild(page);
    page.querySelector('.mascot-slot').appendChild(robot('Welcome to the Academy. I\'m <b>Coach Byte</b>. Train, solve, learn a few dirty tricks — then come and beat me. ⚡'));
  }

  // ---------------- training ----------------
  function trainingList(main) {
    var page = App.h('<div class="tlist"><h2>🎯 Training</h2><p class="sub">Work through the modules in order — each takes about 5 minutes.</p><div class="lesson-list"></div></div>');
    var list = page.querySelector('.lesson-list');
    D.LESSONS.forEach(function (L, i) {
      var done = App.stars('teens-lesson-' + L.id);
      list.appendChild(App.h('<a class="lesson-row ' + (done ? 'done' : '') + '" href="#/teens/lesson/' + L.id + '"><span class="lr-num">' + (i + 1) + '</span><span class="lr-icon">' + L.icon + '</span>' +
        '<span class="lr-title">' + L.title + '<small>' + L.steps.length + ' steps</small></span><span class="lr-state">' + (done ? '✓ Done' : 'Start →') + '</span></a>'));
    });
    main.appendChild(page);
  }

  function lessonView(main, params) {
    var L = D.LESSONS.filter(function (l) { return l.id === params[0]; })[0] || D.LESSONS[0];
    var step = Math.max(0, Math.min(L.steps.length - 1, parseInt(params[1], 10) || 0));
    var S = L.steps[step];
    var page = App.h('<div class="teen-lesson"><div class="tl-head"><h2>' + L.icon + ' ' + L.title + '</h2><div class="dots"></div></div>' +
      '<div class="tl-body"></div><div class="tl-nav"></div></div>');
    main.appendChild(page);
    var dots = page.querySelector('.dots');
    L.steps.forEach(function (s, i) {
      var d = App.h('<a class="dot ' + (i === step ? 'on' : '') + (i < step ? ' past' : '') + '" href="#/teens/lesson/' + L.id + '/' + i + '" title="Step ' + (i + 1) + '">' + (i + 1) + '</a>');
      dots.appendChild(d);
    });
    var body = page.querySelector('.tl-body'), nav = page.querySelector('.tl-nav');
    var nextBtn = App.h('<button class="btn cyan">' + (step === L.steps.length - 1 ? 'Finish module ✓' : 'Next →') + '</button>');
    var prevBtn = App.h('<button class="btn ghost">← Back</button>');
    if (step > 0) nav.appendChild(prevBtn);
    nav.appendChild(nextBtn);
    prevBtn.addEventListener('click', function () { App.go('#/teens/lesson/' + L.id + '/' + (step - 1)); });
    nextBtn.addEventListener('click', function () {
      if (step < L.steps.length - 1) App.go('#/teens/lesson/' + L.id + '/' + (step + 1));
      else {
        App.award('teens-lesson-' + L.id, 3);
        App.sfx('win'); App.confetti(100, ['⚡', '♛', '🏆']);
        var idx = D.LESSONS.indexOf(L), next = D.LESSONS[idx + 1];
        App.modal('<h2>Module complete! 🏆</h2><p>' + L.title + ' — done.</p>', [
          next ? { label: 'Next: ' + next.title + ' →', cls: 'cyan', action: function () { App.go('#/teens/lesson/' + next.id); } } : { label: 'Try the Puzzle Ladder →', cls: 'cyan', action: function () { App.go('#/teens/puzzles'); } },
          { label: 'Back to Training', cls: 'ghost', action: function () { App.go('#/teens/training'); } }
        ]);
      }
    });

    if (S.type === 'info') {
      var card = App.h('<div class="info-card"><div class="info-text">' + S.html + '</div><div class="mascot-slot"></div></div>');
      fillPieces(card);
      card.querySelector('.mascot-slot').appendChild(robot(['Read this, then hit Next. Short and useful — promise.', 'Knowledge first, then practice.', 'Remember these — they come up in every game.'][step % 3]));
      body.appendChild(card);
    } else if (S.type === 'exercise') {
      var lay = App.h('<div class="split"><div class="split-board"></div><div class="split-side"><div class="mascot-slot"></div><div class="ex-status">Find the best move.</div></div></div>');
      body.appendChild(lay);
      var m = robot();
      lay.querySelector('.mascot-slot').appendChild(m);
      nextBtn.classList.add('dim');
      root.Exercise(lay.querySelector('.split-board'), S.ex, {
        audience: 'teens', mascot: m,
        onSolved: function () { nextBtn.classList.remove('dim'); nextBtn.classList.add('pulse'); lay.querySelector('.ex-status').innerHTML = '<b class="green">✓ Solved</b> — hit Next.'; }
      });
    } else if (S.type === 'replay') {
      var lay2 = App.h('<div class="split"><div class="split-board"></div><div class="split-side"><h3>' + (S.trick.title || '') + '</h3><div class="mascot-slot"></div></div></div>');
      body.appendChild(lay2);
      var m2 = robot('Step through with ▶ or press Auto-play.');
      lay2.querySelector('.mascot-slot').appendChild(m2);
      var rp = root.Replay(lay2.querySelector('.split-board'), S.trick, { audience: 'teens', mascot: m2 });
      // move commentary next to the board on wide screens
      var noteEl = lay2.querySelector('.rp-note');
      if (noteEl) lay2.querySelector('.split-side').appendChild(noteEl);
      void rp;
    } else if (S.type === 'drill') {
      var holder = App.h('<div class="drill"><p class="drill-text">' + S.text + '</p></div>');
      body.appendChild(holder);
      root.PlayView.start(holder, { audience: 'teens', mode: 'ai', level: 't4', color: 'w', fen: S.fen, title: S.title, legal: true, showEval: false });
    }
  }

  // ---------------- puzzles ----------------
  function puzzleList(main) {
    var streak = App.store.get('streak', 0);
    var page = App.h('<div class="tlist"><h2>🧩 Puzzle Ladder</h2><p class="sub">Solve them in order or jump around. First-try solves keep your streak alive 🔥 (current streak: <b>' + streak + '</b>)</p><div class="pgrid"></div></div>');
    var grid = page.querySelector('.pgrid');
    D.PUZZLES.forEach(function (p, i) {
      var st = App.stars('teens-puzzle-' + p.id);
      grid.appendChild(App.h('<a class="pcard ' + (st ? 'done' : '') + '" href="#/teens/puzzles/' + i + '"><span class="pc-num">#' + (i + 1) + '</span><b>' + p.title + '</b><small>' + p.theme + ' · ' + p.rating + '</small>' + (st ? App.starRow(st) : '<span class="pc-go">Solve →</span>') + '</a>'));
    });
    main.appendChild(page);
  }
  function puzzleView(main, params) {
    var i = Math.max(0, Math.min(D.PUZZLES.length - 1, parseInt(params[0], 10) || 0));
    var P = D.PUZZLES[i];
    var page = App.h('<div class="teen-lesson"><div class="tl-head"><h2>🧩 #' + (i + 1) + ' · ' + P.title + '</h2><span class="tag">' + P.theme + '</span><span class="tag">Rating ' + P.rating + '</span><span class="tag streak">🔥 ' + App.store.get('streak', 0) + '</span></div>' +
      '<div class="split"><div class="split-board"></div><div class="split-side"><div class="mascot-slot"></div><div class="ex-status"></div><div class="side-btns"></div></div></div></div>');
    main.appendChild(page);
    var m = robot();
    page.querySelector('.mascot-slot').appendChild(m);
    var game = new root.Chess(P.ex.fen);
    page.querySelector('.ex-status').innerHTML = '<b>' + (game.turn === 'w' ? 'White' : 'Black') + ' to move.</b>';
    var btns = page.querySelector('.side-btns');
    root.Exercise(page.querySelector('.split-board'), P.ex, {
      audience: 'teens', mascot: m,
      onSolved: function (stars) {
        App.award('teens-puzzle-' + P.id, stars);
        var streak = stars === 3 ? App.store.get('streak', 0) + 1 : 0;
        App.store.set('streak', streak);
        page.querySelector('.streak').textContent = '🔥 ' + streak;
        page.querySelector('.ex-status').innerHTML = '<b class="green">✓ Solved</b> ' + App.starRow(stars) + (stars === 3 ? ' First try!' : '');
        btns.innerHTML = '';
        if (D.PUZZLES[i + 1]) {
          var b = App.h('<button class="btn cyan pulse">Next puzzle →</button>');
          b.addEventListener('click', function () { App.go('#/teens/puzzles/' + (i + 1)); });
          btns.appendChild(b);
        } else {
          var c = App.h('<button class="btn cyan">Ladder complete! Back to list</button>');
          c.addEventListener('click', function () { App.go('#/teens/puzzles'); });
          btns.appendChild(c);
        }
      }
    });
  }

  // ---------------- tricks ----------------
  function trickList(main) {
    var page = App.h('<div class="tlist"><h2>🃏 Tricks &amp; Traps</h2><p class="sub">Watch each trap step by step, then press <b>Try it yourself</b> to play it against a victim who falls for it every time.</p><div class="trick-grid"></div></div>');
    var grid = page.querySelector('.trick-grid');
    D.TRICKS.forEach(function (t) {
      var st = App.stars('teens-trick-' + t.id);
      grid.appendChild(App.h('<a class="trick-card ' + (st ? 'done' : '') + '" href="#/teens/trick/' + t.id + '"><div class="tk-icon">' + t.icon + '</div><b>' + t.title + '</b>' +
        '<div class="tk-tags"><span class="tag">' + t.level + '</span><span class="tag">' + t.side + '</span></div>' + (st ? '<span class="tk-done">✓ Mastered</span>' : '') + '</a>'));
    });
    main.appendChild(page);
  }
  function trickView(main, params) {
    var T = D.TRICKS.filter(function (t) { return t.id === params[0]; })[0] || D.TRICKS[0];
    var page = App.h('<div class="teen-lesson"><div class="tl-head"><h2>' + T.icon + ' ' + T.title + '</h2><span class="tag">' + T.level + '</span><span class="tag">' + T.side + '</span></div>' +
      '<div class="split"><div class="split-board"></div><div class="split-side"><div class="mascot-slot"></div></div></div><div class="tl-nav"></div></div>');
    main.appendChild(page);
    var m = robot(T.trySide ? 'Watch the trap first, then try it yourself. Your opponent will walk right into it.' : 'Step through this one carefully — it decides real games.');
    page.querySelector('.mascot-slot').appendChild(m);
    root.Replay(page.querySelector('.split-board'), T, {
      audience: 'teens', mascot: m,
      onDone: function (stars) { App.award('teens-trick-' + T.id, stars); m.say('Trick mastered. Use it wisely 😎', 'happy'); }
    });
    var note = page.querySelector('.rp-note');
    if (note) page.querySelector('.split-side').appendChild(note);
    if (!T.trySide) App.award('teens-trick-' + T.id, 1);
    var idx = D.TRICKS.indexOf(T), next = D.TRICKS[idx + 1], nav = page.querySelector('.tl-nav');
    if (next) {
      var b = App.h('<button class="btn ghost">Next trick: ' + next.title + ' →</button>');
      b.addEventListener('click', function () { App.go('#/teens/trick/' + next.id); });
      nav.appendChild(b);
    }
  }

  App.route('teens', teensHome);
  App.route('teens/training', trainingList);
  App.route('teens/lesson', lessonView);
  App.route('teens/puzzles', function (main, params) { if (params.length) puzzleView(main, params); else puzzleList(main); });
  App.route('teens/tricks', trickList);
  App.route('teens/trick', trickView);
  App.route('teens/play', function (main, params) { root.PlayView(main, { audience: 'teens', mode: params[0] === 'friend' ? 'friend' : 'ai' }); });
})(window);
