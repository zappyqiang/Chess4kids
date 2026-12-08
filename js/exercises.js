/* Chess4kids exercises: interactive puzzles (find the move) and step-through replays of tricks & traps. */
(function (root) {
  'use strict';
  var App = root.App, Chess = root.Chess, AI = root.ChessAI, Board = root.Board;

  function clean(s) { return String(s).replace(/[+#!?]/g, ''); }
  function matches(rec, want) {
    return String(want).split('|').some(function (w) { return clean(w) === clean(rec.san); });
  }

  /**
   * Interactive puzzle.
   * ex: {fen, goal:'solution'|'mate'|'check'|'castle'|'promote'|'ep'|'any', solution:[san...], text, hint, success}
   * opts: {audience, mascot, onSolved(stars)}
   */
  function Exercise(container, ex, opts) {
    opts = opts || {};
    var kids = opts.audience === 'kids';
    var mascot = opts.mascot;
    var game = new Chess(ex.fen);
    var player = game.turn;
    var idx = 0, wrong = 0, solved = false, busy = false, timers = [];
    var wrap = App.h('<div class="exercise"><div class="ex-board"></div><div class="ex-controls"></div></div>');
    container.appendChild(wrap);
    var board = new Board(wrap.querySelector('.ex-board'), {
      theme: opts.audience, orientation: ex.orientation || player,
      canSelect: function (sq) {
        if (solved || busy) return false;
        var p = game.board[sq];
        return !!p && Chess.colorOf(p) === game.turn && game.turn === player;
      },
      getTargets: function (sq) {
        var seen = {}, out = [];
        game.moves({ square: sq }).forEach(function (m) {
          if (seen[m.to]) return; seen[m.to] = 1;
          out.push({ to: m.to, kind: (opts.hideDots ? 'hidden' : (m.captured ? 'capture' : 'move')) });
        });
        return out;
      },
      onMove: function (from, to) {
        var c = game.moves({ square: from }).filter(function (m) { return m.to === to; });
        if (!c.length) return;
        if (c[0].promo && !kids) board.askPromotion(game.turn, function (pc) { tryMove({ from: from, to: to, promotion: pc }); });
        else tryMove({ from: from, to: to, promotion: 'q' });
      },
      onBadTarget: function () { if (kids) App.sfx('wrong'); }
    });
    board.setPosition(game.board);
    if (game.inCheck()) board.mark('check', [game.kings[game.turn]], 'check');
    var lm = null;

    var ctrl = wrap.querySelector('.ex-controls');
    var hintBtn = App.h('<button class="btn ' + (kids ? 'yellow' : 'cyan') + '">' + (kids ? '🦉 Help me!' : '💡 Hint') + '</button>');
    var resetBtn = App.h('<button class="btn ghost">↺ ' + (kids ? 'Start again' : 'Reset') + '</button>');
    ctrl.appendChild(hintBtn); ctrl.appendChild(resetBtn);
    hintBtn.addEventListener('click', function () { App.sfx('click'); showHint(true); });
    resetBtn.addEventListener('click', function () { App.sfx('click'); reset(); });

    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function say(t, mood) { if (mascot) mascot.say(t, mood); }

    function goalMet(rec) {
      switch (ex.goal) {
        case 'mate': return game.isCheckmate();
        case 'check': return game.inCheck();
        case 'castle': return rec.flag === 3 || rec.flag === 4;
        case 'promote': return !!rec.promo;
        case 'ep': return rec.flag === 2;
        case 'any': return true;
      }
      return false;
    }

    function expectedMove() {
      if (ex.goal === 'solution') return game.findMove(String(ex.solution[idx]).split('|')[0]);
      var legal = game.moves(), i;
      for (i = 0; i < legal.length; i++) {
        var m = legal[i];
        var rec = game.move({ from: m.from, to: m.to, promotion: m.promo || 'q' });
        var ok = goalMet(rec);
        game.undo();
        if (ok) return m;
      }
      return null;
    }

    function showHint(full) {
      if (solved) return;
      var m = expectedMove();
      if (!m) return;
      board.mark('hint', full ? [m.from, m.to] : [m.from], 'hint');
      board.bounce(m.from);
      if (full) board.drawArrows([{ from: m.from, to: m.to, color: kids ? '#FF6FA8' : '#22D3EE' }]);
      say(ex.hint || (kids ? 'Try moving the piece that is jumping! 👀' : 'Look at the highlighted piece.'), 'think');
    }

    function show(rec) {
      board.sync(game.board);
      lm = rec;
      board.mark('last', rec ? [rec.from, rec.to] : [], 'last');
      board.mark('check', game.inCheck() ? [game.kings[game.turn]] : [], 'check');
      if (rec) App.sfx(game.inCheck() ? 'check' : rec.captured ? 'capture' : 'move');
    }

    function tryMove(arg) {
      var rec = game.move(arg);
      if (!rec) return;
      board.clearArrows(); board.mark('hint', []);
      var ok = ex.goal === 'solution'
        ? (matches(rec, ex.solution[idx]) || (idx === ex.solution.length - 1 && game.isCheckmate()))
        : goalMet(rec);
      show(rec);
      if (!ok) {
        wrong++;
        busy = true;
        App.sfx('wrong');
        var msg = ex.goal === 'mate' && game.inCheck() ? (kids ? 'That\'s check, but the king can still escape! Try again. 🙂' : 'Check, but not mate — the king escapes. Try again.')
          : (kids ? 'Not quite! Let\'s try again. You can do it! 💪' : 'Not the best move here. Try again.');
        say(msg, 'think');
        later(function () {
          game.undo(); show(null); busy = false;
          board.mark('last', []);
          if (wrong >= 2) showHint(wrong >= 3);
        }, 900);
        return;
      }
      idx++;
      if (ex.goal === 'solution' && idx < ex.solution.length && !game.isGameOver()) {
        say(kids ? 'Yes! Great move! ⭐ Now watch…' : 'Correct. Opponent replies…', 'happy');
        busy = true;
        later(function () {
          var reply = game.move(String(ex.solution[idx]).split('|')[0]);
          idx++;
          show(reply);
          busy = false;
          if (idx >= ex.solution.length) done();
          else say(kids ? 'Your turn again! What\'s next? 🤔' : 'Your move — finish it.', '');
        }, 750);
        return;
      }
      done();
    }

    function done() {
      solved = true;
      var stars = wrong === 0 ? 3 : wrong <= 2 ? 2 : 1;
      App.sfx('star');
      if (game.isCheckmate()) board.banner(kids ? 'CHECKMATE! 🎉' : 'Checkmate', 'end-banner', 1400);
      else board.banner(kids ? 'Super! ⭐' : 'Solved ✓', 'end-banner', 1100);
      App.confetti(kids ? 90 : 50, kids ? ['⭐', '🎉'] : null);
      say(ex.success || (kids ? 'You did it! 🎉' : 'Solved!'), 'happy');
      if (opts.onSolved) opts.onSolved(stars);
    }

    function reset() {
      timers.forEach(clearTimeout); timers = [];
      game = new Chess(ex.fen); idx = 0; solved = false; busy = false;
      board.setPosition(game.board);
      board.clearArrows(); board.mark('hint', []); board.mark('last', []);
      board.mark('check', game.inCheck() ? [game.kings[game.turn]] : [], 'check');
      if (ex.text) say(ex.text);
    }

    App.onCleanup(function () { timers.forEach(clearTimeout); });
    if (ex.text) say(ex.text);
    return { board: board, reset: reset, destroy: function () { timers.forEach(clearTimeout); wrap.remove(); } };
  }

  /**
   * Step-through replay of a move sequence with commentary, plus "Try it yourself" mode.
   * trick: {fen?, moves:[{san, note, arrows:[['e4','f7','#color']]}], intro, outro, trySide:'w'|'b'|null, orientation}
   */
  function Replay(container, trick, opts) {
    opts = opts || {};
    var kids = opts.audience === 'kids';
    var mascot = opts.mascot;
    var startFen = trick.fen || Chess.START_FEN;
    var g = new Chess(startFen), positions = [g.board.slice()], recs = [null], checks = [g.inCheck() ? g.kings[g.turn] : -1];
    trick.moves.forEach(function (m) {
      var r = g.move(m.san);
      if (!r) throw new Error('Illegal move in trick ' + trick.title + ': ' + m.san);
      positions.push(g.board.slice()); recs.push(r); checks.push(g.inCheck() ? g.kings[g.turn] : -1);
    });
    var i = 0, auto = null, tryMode = false, tryGame = null, tryIdx = 0, timers = [];
    var wrap = App.h('<div class="replay"><div class="rp-board"></div>' +
      '<div class="rp-note"></div>' +
      '<div class="rp-controls">' +
      '<button class="btn ghost" data-a="first" title="Start">⏮</button><button class="btn" data-a="prev" title="Back">◀</button>' +
      '<span class="rp-count"></span>' +
      '<button class="btn" data-a="next" title="Forward">▶</button><button class="btn ghost" data-a="last" title="End">⏭</button>' +
      '<button class="btn cyan" data-a="auto">▶ Auto-play</button>' +
      (trick.trySide ? '<button class="btn pink" data-a="try">🎯 Try it yourself</button>' : '') +
      '</div></div>');
    container.appendChild(wrap);
    var note = wrap.querySelector('.rp-note'), count = wrap.querySelector('.rp-count');
    var board = new Board(wrap.querySelector('.rp-board'), {
      theme: opts.audience || 'teens',
      orientation: trick.orientation || trick.trySide || 'w',
      canSelect: function (sq) {
        if (!tryMode || !tryGame) return false;
        var p = tryGame.board[sq];
        return !!p && Chess.colorOf(p) === tryGame.turn && tryGame.turn === trick.trySide;
      },
      getTargets: function (sq) {
        var seen = {}, out = [];
        tryGame.moves({ square: sq }).forEach(function (m) { if (!seen[m.to]) { seen[m.to] = 1; out.push({ to: m.to, kind: m.captured ? 'capture' : 'move' }); } });
        return out;
      },
      onMove: function (from, to) { tryMoveFn({ from: from, to: to, promotion: 'q' }); }
    });
    board.setPosition(positions[0]);

    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function arrowsFor(k) {
      var m = k === 0 ? { arrows: trick.introArrows } : trick.moves[k - 1];
      if (!m || !m.arrows) return [];
      return m.arrows.map(function (a) { return { from: Chess.sqIndex(a[0]), to: Chess.sqIndex(a[1]), color: a[2] || '#F59E0B' }; });
    }
    function go(k, animate) {
      i = Math.max(0, Math.min(positions.length - 1, k));
      if (animate) board.sync(positions[i]); else board.setPosition(positions[i]);
      var r = recs[i];
      board.mark('last', r ? [r.from, r.to] : [], 'last');
      board.mark('check', checks[i] >= 0 ? [checks[i]] : [], 'check');
      board.drawArrows(arrowsFor(i));
      if (animate && r) App.sfx(checks[i] >= 0 ? 'check' : r.captured ? 'capture' : 'move');
      var moveNo = r ? Math.ceil(i / 2) : 0;
      var startBlack = startFen.split(' ')[1] === 'b';
      var label = r ? ((startBlack ? Math.floor(i / 2) + 1 : moveNo) + (r.color === 'w' ? '. ' : '… ') + r.san) : '';
      var text = i === 0 ? (trick.intro || '') : (trick.moves[i - 1].note || '');
      if (i === positions.length - 1 && trick.outro) text += '<div class="rp-outro">' + trick.outro + '</div>';
      note.innerHTML = (label ? '<span class="rp-move">' + label + '</span> ' : '') + text;
      count.textContent = i + ' / ' + (positions.length - 1);
      if (mascot && i === positions.length - 1) mascot.say(kids ? 'Ta-da! 🎉' : 'That\'s the trick. Now try it yourself!', 'happy');
    }
    function stopAuto() { if (auto) { clearInterval(auto); auto = null; wrap.querySelector('[data-a="auto"]').textContent = '▶ Auto-play'; } }
    wrap.querySelectorAll('.rp-controls [data-a]').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.dataset.a;
        if (a !== 'try' && tryMode) exitTry();
        if (a !== 'auto') stopAuto();
        if (a === 'first') go(0, false);
        else if (a === 'prev') go(i - 1, true);
        else if (a === 'next') go(i + 1, true);
        else if (a === 'last') go(positions.length - 1, false);
        else if (a === 'auto') {
          if (auto) { stopAuto(); return; }
          if (i >= positions.length - 1) go(0, false);
          b.textContent = '⏸ Pause';
          auto = setInterval(function () { if (i >= positions.length - 1) { stopAuto(); return; } go(i + 1, true); }, 1700);
        } else if (a === 'try') startTry();
      });
    });

    function startTry() {
      tryMode = true; tryGame = new Chess(startFen); tryIdx = 0; tryWrong = 0;
      board.flip(trick.trySide);
      board.setPosition(tryGame.board); board.clearArrows(); board.mark('last', []); board.mark('check', []);
      note.innerHTML = '<b>🎯 Your turn!</b> You play ' + (trick.trySide === 'w' ? 'White' : 'Black') + '. Play the trick moves — the opponent will fall for it. Stuck? The arrow shows the way after a wrong try.';
      count.textContent = '';
      if (mascot) mascot.say(kids ? 'Your turn! Play the trick! 🎯' : 'Your turn. Play the trap line from memory.', 'happy');
      autoOpp();
    }
    function exitTry() { tryMode = false; tryGame = null; go(i, false); }
    function autoOpp() {
      if (!tryMode) return;
      if (tryIdx >= trick.moves.length) { finishTry(); return; }
      if (tryGame.turn !== trick.trySide) {
        later(function () {
          if (!tryMode) return;
          var r = tryGame.move(trick.moves[tryIdx].san); tryIdx++;
          board.sync(tryGame.board); board.mark('last', [r.from, r.to], 'last');
          board.mark('check', tryGame.inCheck() ? [tryGame.kings[tryGame.turn]] : [], 'check');
          App.sfx(tryGame.inCheck() ? 'check' : r.captured ? 'capture' : 'move');
          autoOpp();
        }, 650);
      }
    }
    var tryWrong = 0;
    function tryMoveFn(arg) {
      var r = tryGame.move(arg);
      if (!r) return;
      var want = trick.moves[tryIdx].san;
      board.sync(tryGame.board);
      if (clean(r.san) !== clean(want)) {
        App.sfx('wrong'); tryWrong++;
        note.innerHTML = '<b>Not that one!</b> ' + (tryWrong >= 2 ? 'Follow the arrow 👉' : 'Think about the trick… try again.');
        later(function () {
          tryGame.undo(); board.sync(tryGame.board);
          if (tryWrong >= 2) { var m = tryGame.findMove(want); board.drawArrows([{ from: m.from, to: m.to, color: '#FF6FA8' }]); }
        }, 700);
        return;
      }
      board.clearArrows();
      tryIdx++;
      board.mark('last', [r.from, r.to], 'last');
      board.mark('check', tryGame.inCheck() ? [tryGame.kings[tryGame.turn]] : [], 'check');
      App.sfx(tryGame.inCheck() ? 'check' : r.captured ? 'capture' : 'move');
      note.innerHTML = '<b>✓ ' + r.san + '</b> ' + (trick.moves[tryIdx - 1].note || '');
      autoOpp();
    }
    function finishTry() {
      App.sfx('win');
      App.confetti(90, kids ? ['⭐', '🎉'] : ['⚡', '♛']);
      board.banner(tryGame.isCheckmate() ? 'Checkmate! 🎉' : 'Trick complete! ✓', 'end-banner', 1500);
      note.innerHTML = '<b>Brilliant — you played the whole trick!</b> ' + (trick.outro || '');
      if (opts.onDone) opts.onDone(tryWrong === 0 ? 3 : tryWrong <= 2 ? 2 : 1);
      tryMode = false;
    }

    App.onCleanup(function () { stopAuto(); timers.forEach(clearTimeout); });
    go(0, false);
    return { board: board };
  }

  root.Exercise = Exercise;
  root.Replay = Replay;
})(window);
