/* Chess4kids play mode: vs computer or two players, with tutor help for kids and coach tools for teens. */
(function (root) {
  'use strict';
  var App = root.App, Chess = root.Chess, AI = root.ChessAI, Board = root.Board;
  var NAMES = AI.NAMES;

  var KID_LEVELS = [
    { id: 'snail', emoji: '🐌', name: 'Sleepy Snail', desc: 'Super easy — great for your first game!' },
    { id: 'bunny', emoji: '🐰', name: 'Bouncy Bunny', desc: 'Knows the rules, but makes silly mistakes.' },
    { id: 'fox', emoji: '🦊', name: 'Clever Fox', desc: 'A real challenge. Can you beat the fox?' }
  ];
  var TEEN_LEVELS = [
    { id: 't1', name: 'Rookie', rating: '~400' },
    { id: 't2', name: 'Casual', rating: '~700' },
    { id: 't3', name: 'Club', rating: '~1000' },
    { id: 't4', name: 'Strong', rating: '~1300' },
    { id: 't5', name: 'Expert', rating: '~1500' },
    { id: 't6', name: 'Master Byte', rating: '~1700' }
  ];

  /** Setup screen, then the game. cfg: {audience:'kids'|'teens', mode:'ai'|'friend', fen?, title?, fixedLevel?, fixedColor?} */
  function PlayView(main, cfg) {
    var kids = cfg.audience === 'kids';
    if (cfg.fen) { startGame(main, cfg); return; }
    var wrap = App.h('<div class="setup ' + cfg.audience + '"></div>');
    main.appendChild(wrap);
    var mascot = App.mascot(kids ? 'owl' : 'robot');
    var state = { level: kids ? 'snail' : 't2', color: 'w', tutor: true, legal: true, clock: 0, inc: 0, p1: 'Player 1', p2: 'Player 2' };

    if (cfg.mode === 'ai') {
      mascot.say(kids ? 'Who do you want to play against? Pick a friend!' : 'Choose your opponent level and colour. Ready when you are.');
      var html = '<h2>' + (kids ? 'Play against the computer' : 'Play vs Coach Byte') + '</h2>';
      if (kids) {
        html += '<div class="level-cards">' + KID_LEVELS.map(function (l) {
          return '<button class="level-card" data-level="' + l.id + '"><span class="level-emoji">' + l.emoji + '</span><b>' + l.name + '</b><small>' + l.desc + '</small></button>';
        }).join('') + '</div>';
      } else {
        html += '<div class="teen-levels">' + TEEN_LEVELS.map(function (l, i) {
          return '<button class="tlevel" data-level="' + l.id + '"><b>' + (i + 1) + '</b><span>' + l.name + '</span><small>' + l.rating + '</small></button>';
        }).join('') + '</div>';
      }
      html += '<div class="opt-row"><span class="opt-label">' + (kids ? 'Your colour:' : 'Play as:') + '</span>' +
        '<button class="chip" data-color="w">⚪ White</button><button class="chip" data-color="b">⚫ Black</button><button class="chip" data-color="r">🎲 Random</button></div>';
      if (kids) html += '<div class="opt-row"><label class="toggle"><input type="checkbox" id="tutorOpt" checked> <span>🦉 Hoot helps me (shows moves &amp; warns about danger)</span></label></div>';
      else html += '<div class="opt-row"><label class="toggle"><input type="checkbox" id="legalOpt" checked> <span>Show legal moves</span></label><label class="toggle"><input type="checkbox" id="evalOpt" checked> <span>Show evaluation bar</span></label></div>';
      wrap.innerHTML = html;
    } else {
      mascot.say(kids ? 'Play with a friend or grown-up on the same screen. Take turns!' : 'Local two-player. Optional chess clock for blitz battles.');
      var h2 = '<h2>' + (kids ? 'Play with a friend' : 'Two-player match') + '</h2>' +
        '<div class="names"><label>⚪ White: <input id="p1" maxlength="14" value="' + (kids ? 'Player 1' : 'White') + '"></label>' +
        '<label>⚫ Black: <input id="p2" maxlength="14" value="' + (kids ? 'Player 2' : 'Black') + '"></label></div>';
      if (kids) h2 += '<div class="opt-row"><label class="toggle"><input type="checkbox" id="tutorOpt" checked> <span>🦉 Show where pieces can go</span></label></div>';
      else {
        h2 += '<div class="opt-row"><span class="opt-label">Clock:</span>' +
          '<button class="chip" data-clock="0,0">No clock</button><button class="chip" data-clock="180,2">3 | 2</button>' +
          '<button class="chip" data-clock="300,0">5 | 0</button><button class="chip" data-clock="600,5">10 | 5</button></div>' +
          '<div class="opt-row"><label class="toggle"><input type="checkbox" id="legalOpt" checked> <span>Show legal moves</span></label>' +
          '<label class="toggle"><input type="checkbox" id="flipOpt"> <span>Auto-flip board each turn</span></label></div>';
      }
      wrap.innerHTML = h2;
    }
    wrap.insertBefore(mascot, wrap.firstChild);
    var go = App.h('<button class="btn big ' + (kids ? 'pink' : 'cyan') + ' start-btn">' + (kids ? 'Start the game! ▶' : 'Start ▶') + '</button>');
    wrap.appendChild(go);

    function choose(sel, attr, val) {
      wrap.querySelectorAll(sel).forEach(function (b) { b.classList.toggle('on', b.getAttribute(attr) === val); });
    }
    wrap.querySelectorAll('[data-level]').forEach(function (b) {
      b.addEventListener('click', function () { state.level = b.dataset.level; choose('[data-level]', 'data-level', state.level); App.sfx('click'); });
    });
    wrap.querySelectorAll('[data-color]').forEach(function (b) {
      b.addEventListener('click', function () { state.color = b.dataset.color; choose('[data-color]', 'data-color', state.color); App.sfx('click'); });
    });
    wrap.querySelectorAll('[data-clock]').forEach(function (b) {
      b.addEventListener('click', function () { var v = b.dataset.clock.split(','); state.clock = +v[0]; state.inc = +v[1]; choose('[data-clock]', 'data-clock', b.dataset.clock); App.sfx('click'); });
    });
    choose('[data-level]', 'data-level', state.level);
    choose('[data-color]', 'data-color', state.color);
    choose('[data-clock]', 'data-clock', '0,0');

    go.addEventListener('click', function () {
      var t = wrap.querySelector('#tutorOpt'), lg = wrap.querySelector('#legalOpt'), ev = wrap.querySelector('#evalOpt'), fl = wrap.querySelector('#flipOpt');
      var p1 = wrap.querySelector('#p1'), p2 = wrap.querySelector('#p2');
      var color = state.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : state.color;
      var gcfg = {
        audience: cfg.audience, mode: cfg.mode, level: state.level, color: color,
        tutor: t ? t.checked : false, legal: lg ? lg.checked : true, showEval: ev ? ev.checked : false,
        autoFlip: fl ? fl.checked : false, clock: state.clock, inc: state.inc,
        p1: p1 ? (p1.value || 'White') : '', p2: p2 ? (p2.value || 'Black') : ''
      };
      wrap.remove();
      startGame(main, gcfg);
    });
  }

  function startGame(main, cfg) {
    var kids = cfg.audience === 'kids';
    var vsAI = cfg.mode === 'ai';
    var level = cfg.level || (kids ? 'snail' : 't3');
    var human = cfg.color || 'w';
    var tutor = kids && cfg.tutor !== false;
    var showLegal = kids ? true : cfg.legal !== false;
    var game = new Chess(cfg.fen || undefined);
    var busy = false, over = false, timers = [];
    var levelInfo = kids ? KID_LEVELS.filter(function (l) { return l.id === level; })[0] : TEEN_LEVELS.filter(function (l) { return l.id === level; })[0];
    var oppName = vsAI ? (kids ? (levelInfo ? levelInfo.emoji + ' ' + levelInfo.name : 'Computer') : 'Coach Byte · ' + (levelInfo ? levelInfo.name : '')) : null;

    var page = App.h(
      '<div class="play ' + cfg.audience + '">' +
      (cfg.title ? '<h2 class="play-title">' + cfg.title + '</h2>' : '') +
      '<div class="play-layout">' +
      '<div class="play-board-col">' +
      '<div class="pbar pbar-top"><span class="pname"></span><span class="pcaps"></span><span class="pclock"></span></div>' +
      '<div class="board-row"><div class="evalbar" style="display:none"><div class="evalfill"></div><span class="evaltext"></span></div><div class="board-holder"></div></div>' +
      '<div class="pbar pbar-bottom"><span class="pname"></span><span class="pcaps"></span><span class="pclock"></span></div>' +
      '</div>' +
      '<div class="play-side">' +
      '<div class="mascot-slot"></div>' +
      '<div class="status"></div>' +
      '<div class="side-btns"></div>' +
      (kids ? '' : '<div class="movelist-wrap"><div class="movelist-title">Moves</div><ol class="movelist"></ol></div>') +
      '</div></div></div>');
    main.appendChild(page);

    var mascot = App.mascot(kids ? 'owl' : 'robot');
    page.querySelector('.mascot-slot').appendChild(mascot);
    var statusEl = page.querySelector('.status');
    var holder = page.querySelector('.board-holder');
    var btns = page.querySelector('.side-btns');
    var movelist = page.querySelector('.movelist');
    var evalbar = page.querySelector('.evalbar');
    if (!kids && vsAI && cfg.showEval) evalbar.style.display = '';

    var orientation = vsAI ? human : 'w';
    var board = new Board(holder, {
      theme: cfg.audience, orientation: orientation,
      canSelect: function (sq) {
        if (busy || over) return false;
        var p = game.board[sq];
        if (!p || Chess.colorOf(p) !== game.turn) return false;
        if (vsAI && game.turn !== human) return false;
        return true;
      },
      getTargets: function (sq) {
        var ms = game.moves({ square: sq }), seen = {}, out = [];
        ms.forEach(function (m) {
          if (seen[m.to]) return;
          seen[m.to] = 1;
          var kind = m.captured ? 'capture' : 'move';
          if (tutor && isDangerous(m)) kind += ' danger';
          if (!showLegal) kind = 'hidden';
          out.push({ to: m.to, kind: kind });
        });
        return out;
      },
      onMove: function (from, to) {
        var cands = game.moves({ square: from }).filter(function (m) { return m.to === to; });
        if (!cands.length) return;
        if (cands[0].promo) {
          board.askPromotion(game.turn, function (pc) { play({ from: from, to: to, promotion: pc }); });
        } else play({ from: from, to: to });
      },
      onBadTarget: function () { if (kids) { App.sfx('wrong'); mascot.say('Oops! That piece can\'t go there. Follow the dots! 🔵', 'think'); } }
    });
    board.setPosition(game.board);

    // Danger check for tutor dots: after the move, is the moved piece attacked and badly defended?
    function isDangerous(m) {
      game._make(m);
      var bad = false;
      var low = (m.promo || m.piece).toLowerCase();
      if (low !== 'k') {
        var themW = game.turn === 'w';
        if (game.attacked(m.to, themW)) {
          var defended = game.attacked(m.to, !themW);
          var attackers = game.attackers(m.to, themW);
          var cheapest = Math.min.apply(null, attackers.map(function (s) { return AI.VAL[game.board[s].toLowerCase()] || 1000; }));
          var myVal = AI.VAL[low];
          var gain = m.captured ? AI.VAL[m.captured.toLowerCase()] : 0;
          if ((!defended && myVal > gain) || (cheapest < myVal && myVal - cheapest > gain)) bad = true;
        }
      }
      game._unmake(m);
      return bad;
    }

    // ---- buttons ----
    function addBtn(label, cls, fn) {
      var b = App.h('<button class="btn ' + cls + '">' + label + '</button>');
      b.addEventListener('click', function () { App.sfx('click'); fn(); });
      btns.appendChild(b);
      return b;
    }
    var hintBtn = addBtn(kids ? '🦉 Help me!' : '💡 Hint', kids ? 'yellow' : 'cyan', hint);
    addBtn(kids ? '↩️ Oops, undo' : '↩ Undo', '', undo);
    if (!vsAI || !kids) addBtn('🔄 Flip board', '', function () { board.flip(); renderBars(); });
    if (!kids) addBtn('🏳 Resign', 'ghost', function () { if (!over) finish({ over: true, reason: 'resign', winner: vsAI ? (human === 'w' ? 'b' : 'w') : (game.turn === 'w' ? 'b' : 'w') }); });
    if (kids) {
      var tb = addBtn(tutor ? '🦉 Helper: ON' : '🦉 Helper: OFF', 'ghost', function () {
        tutor = !tutor; tb.textContent = tutor ? '🦉 Helper: ON' : '🦉 Helper: OFF';
        board.mark('danger', []);
        if (tutor) warnHanging();
      });
    }
    addBtn(kids ? '🆕 New game' : '＋ New game', 'ghost', function () { App.render(); });

    // ---- clocks ----
    var clock = cfg.clock ? { w: cfg.clock * 1000, b: cfg.clock * 1000, inc: (cfg.inc || 0) * 1000, last: Date.now(), on: false } : null;
    if (clock) {
      var iv = setInterval(function () {
        if (!clock.on || over) return;
        var now = Date.now();
        clock[game.turn] -= now - clock.last;
        clock.last = now;
        if (clock[game.turn] <= 0) { clock[game.turn] = 0; finish({ over: true, reason: 'time', winner: game.turn === 'w' ? 'b' : 'w' }); }
        renderBars();
      }, 100);
      App.onCleanup(function () { clearInterval(iv); });
    }
    App.onCleanup(function () { over = true; timers.forEach(clearTimeout); });
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function fmt(ms) { var s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }

    function nameOf(color) {
      if (vsAI) return color === human ? (kids ? '⭐ You' : 'You') : oppName;
      return (color === 'w' ? '⚪ ' : '⚫ ') + (color === 'w' ? cfg.p1 || 'White' : cfg.p2 || 'Black');
    }
    function capturedBy(color) {
      return game.hist.filter(function (m) { return m.captured && m.color === color; }).map(function (m) { return m.captured; });
    }
    function material(list) { return list.reduce(function (a, p) { return a + ({ p: 1, n: 3, b: 3, r: 5, q: 9 })[p.toLowerCase()]; }, 0); }
    function renderBars() {
      var bottom = board.orientation, top = bottom === 'w' ? 'b' : 'w';
      [['.pbar-top', top], ['.pbar-bottom', bottom]].forEach(function (x) {
        var bar = page.querySelector(x[0]), color = x[1];
        bar.classList.toggle('active', game.turn === color && !over);
        bar.querySelector('.pname').innerHTML = App.esc(nameOf(color));
        var caps = capturedBy(color);
        var diff = material(caps) - material(capturedBy(color === 'w' ? 'b' : 'w'));
        bar.querySelector('.pcaps').innerHTML = caps.map(function (p) { return '<span class="cap">' + root.Art.pieceSVG(p, cfg.audience) + '</span>'; }).join('') +
          (!kids && diff > 0 ? ' <b class="adv">+' + diff + '</b>' : '');
        bar.querySelector('.pclock').textContent = clock ? fmt(clock[color]) : '';
        bar.querySelector('.pclock').classList.toggle('low', !!clock && clock[color] < 20000);
      });
    }

    function renderMoves() {
      if (!movelist) return;
      var h = game.hist, html = '';
      var startBlack = game.startFen.split(' ')[1] === 'b';
      var offset = startBlack ? 1 : 0;
      for (var i = 0; i < h.length + offset; i += 2) {
        var w = i - offset >= 0 ? h[i - offset] : null, b = h[i + 1 - offset];
        html += '<li><span class="mw">' + (w ? w.san : '…') + '</span><span class="mb">' + (b ? b.san : '') + '</span></li>';
      }
      movelist.innerHTML = html;
      movelist.scrollTop = movelist.scrollHeight;
    }

    function markState() {
      var last = game.lastMove();
      board.mark('last', last ? [last.from, last.to] : [], 'last');
      board.mark('check', game.inCheck() ? [game.kings[game.turn]] : [], 'check');
      board.clearArrows();
      board.mark('hint', []);
    }

    function updateEval() {
      if (evalbar.style.display === 'none') return;
      var r = AI.bestMove(game, { maxDepth: 2, timeMs: 120 });
      var cp = r ? r.score * (game.turn === 'w' ? 1 : -1) : 0;
      var res = game.result();
      if (res.over) cp = res.winner === 'w' ? 99999 : res.winner === 'b' ? -99999 : 0;
      var pct = 50 + 50 * (2 / (1 + Math.exp(-cp / 400)) - 1);
      evalbar.querySelector('.evalfill').style.height = pct + '%';
      evalbar.querySelector('.evaltext').textContent = Math.abs(cp) > 90000 ? '#' : (cp > 0 ? '+' : '') + (cp / 100).toFixed(1);
    }

    function setStatus() {
      if (over) return;
      var t = game.turn;
      var check = game.inCheck();
      if (vsAI) {
        if (t === human) statusEl.innerHTML = kids ? '<b>Your turn!</b> You are ' + (human === 'w' ? '⚪ White' : '⚫ Black') + '.' : '<b>Your move</b>' + (check ? ' — you are in check!' : '');
        else statusEl.innerHTML = '<span class="thinking">' + (kids ? oppName + ' is thinking' : 'Coach Byte is calculating') + '<i>.</i><i>.</i><i>.</i></span>';
      } else {
        statusEl.innerHTML = '<b>' + App.esc(nameOf(t)) + '</b> to move' + (check ? ' — <b class="red">CHECK!</b>' : '');
      }
    }

    function warnHanging() {
      if (!tutor || over) { board.mark('danger', []); return; }
      var me = vsAI ? human : game.turn;
      if (game.turn !== me) return;
      var hang = AI.hangingPieces(game, me);
      board.mark('danger', hang, 'danger');
      if (game.inCheck()) {
        mascot.say('Your king is in <b>CHECK</b>! 😱 Move him to a safe square, block the attack, or capture the attacker!', 'wow');
      } else if (hang.length) {
        var p = game.board[hang[0]];
        mascot.say('Watch out! Your <b>' + NAMES[p.toLowerCase()] + '</b> on ' + Chess.sqName(hang[0]) + ' is in danger! 🚨 Can you save it?', 'think');
      }
    }

    function play(arg) {
      var rec = game.move(arg);
      if (!rec) return;
      afterMove(rec);
    }

    function afterMove(rec) {
      if (clock) {
        if (clock.on) clock[rec.color] += clock.inc;
        clock.on = true; clock.last = Date.now();
      }
      board.sync(game.board);
      markState();
      var res = game.result();
      if (game.inCheck() && !res.over) { App.sfx('check'); board.banner(kids ? 'CHECK! 👑' : 'Check', 'check-banner', 900); }
      else App.sfx(rec.captured ? 'capture' : 'move');
      if (rec.promo) { App.sfx('magic'); board.bounce(rec.to); }
      renderBars(); renderMoves(); setStatus();
      later(updateEval, 50);
      if (res.over) { finish(res); return; }
      if (!vsAI && cfg.autoFlip) later(function () { board.flip(game.turn); renderBars(); }, 450);
      if (vsAI && game.turn !== human) { aiTurn(rec); return; }
      // human's turn
      if (kids) {
        if (vsAI && rec.captured && rec.color !== human) {
          mascot.say('Oh no! ' + oppName + ' took your ' + NAMES[rec.captured.toLowerCase()] + '. 😮 Let\'s get it back!', 'sad');
        } else if (!vsAI) {
          mascot.say(App.esc(nameOf(game.turn)) + ', it\'s your turn! 🎲', 'happy');
        } else {
          var cheers = ['Your turn! What will you do? 🤔', 'Nice! Your move now. ✨', 'Think carefully… then move! 🧠', 'Tap a piece to see where it can go! 👆'];
          mascot.say(cheers[Math.floor(Math.random() * cheers.length)]);
        }
        warnHanging();
      } else if (vsAI) {
        mascot.say(game.inCheck() ? 'Check. Find a safe way out.' : 'Your move. Look for checks, captures and threats first.');
      }
    }

    function aiTurn() {
      busy = true;
      hintBtn.disabled = true;
      setStatus();
      later(function () {
        var r = AI.bestMove(game, AI.LEVELS[level]);
        busy = false;
        hintBtn.disabled = false;
        if (!r || over) return;
        var rec = game.move({ from: r.move.from, to: r.move.to, promotion: r.move.promo });
        if (!kids && rec) {
          var lines = rec.captured ? 'I take your ' + NAMES[rec.captured.toLowerCase()] + ' — ' + rec.san + '.' : 'I play ' + rec.san + '.';
          mascot.say(lines + (game.inCheck() ? ' Check!' : ''));
        }
        afterMove(rec);
      }, kids ? 700 : 400);
    }

    function hint() {
      if (over || busy) return;
      if (vsAI && game.turn !== human) return;
      busy = true;
      mascot.say(kids ? 'Hmm, let me think… 🤔' : 'Analysing…', 'think');
      later(function () {
        var r = AI.bestMove(game, kids ? { maxDepth: 3, timeMs: 700 } : AI.LEVELS.hint);
        busy = false;
        if (!r) return;
        var m = r.move;
        board.drawArrows([{ from: m.from, to: m.to, color: kids ? '#FF6FA8' : '#22D3EE' }]);
        board.mark('hint', [m.from, m.to], 'hint');
        board.bounce(m.from);
        mascot.say(AI.explain(game, m, cfg.audience), 'happy');
      }, 60);
    }

    function undo() {
      if (busy) return;
      if (!game.hist.length) return;
      if (over) { over = false; }
      if (vsAI) {
        game.undo();
        if (game.turn !== human && game.hist.length) game.undo();
        if (game.turn !== human) { // human was black and only AI's first move remains
          board.sync(game.board); markState(); renderBars(); renderMoves();
          aiTurn(); return;
        }
      } else game.undo();
      board.sync(game.board);
      markState(); renderBars(); renderMoves(); setStatus(); updateEval();
      if (kids) { mascot.say('No problem — let\'s try that again! 🔁'); warnHanging(); }
    }

    function finish(res) {
      over = true;
      if (clock) clock.on = false;
      board.mark('danger', []);
      renderBars();
      var reasonText = {
        checkmate: kids ? 'CHECKMATE!' : 'Checkmate', stalemate: kids ? 'Stalemate — it\'s a draw!' : 'Stalemate — draw',
        insufficient: 'Draw — not enough pieces to checkmate', fifty: 'Draw — 50 moves without a capture or pawn move',
        repetition: 'Draw — the same position happened three times', resign: 'Resignation', time: 'Out of time!'
      }[res.reason];
      var title, mood, sound, confetti = false;
      if (!res.winner) { title = kids ? 'It\'s a draw! 🤝' : '½–½ Draw'; mood = 'happy'; sound = 'star'; confetti = kids; }
      else if (vsAI) {
        if (res.winner === human) { title = kids ? 'YOU WON! 🏆' : 'Victory! 🏆'; mood = 'happy'; sound = 'win'; confetti = true; App.award((kids ? 'kids-beat-' : 'teens-beat-') + level, 3); }
        else { title = kids ? (oppName + ' won this time') : 'Coach Byte wins'; mood = 'sad'; sound = 'lose'; }
      } else { title = App.esc(nameOf(res.winner)) + ' wins! 🏆'; mood = 'happy'; sound = 'win'; confetti = true; }
      App.sfx(sound);
      if (confetti) App.confetti(kids ? 160 : 110, kids ? ['⭐', '🎉', '🦉', '💖'] : ['♛', '⚡', '🏆']);
      statusEl.innerHTML = '<b>' + title + '</b><br><small>' + reasonText + '</small>';
      board.banner(res.reason === 'checkmate' ? (kids ? 'CHECKMATE! 🎉' : 'Checkmate') : (res.winner ? title : 'Draw'), 'end-banner', 1800);
      var msg = kids
        ? (res.winner && vsAI && res.winner !== human ? 'Good try! Every chess champion loses lots of games while learning. Want to play again? 💪' : 'Amazing playing! Hoot is so proud of you! 🌟')
        : !vsAI ? 'Good game! Shake hands and swap colours for the rematch.'
        : (res.winner && res.winner !== human ? 'GG. Review the moves — where did the advantage change? Try the hint button next game.' : 'Well played. Try the next level up!');
      mascot.say(msg, mood);
      later(function () {
        App.modal('<h2>' + title + '</h2><p>' + reasonText + '</p><p>' + msg + '</p>', [
          { label: kids ? 'Play again! 🔁' : 'Rematch', cls: kids ? 'pink' : 'cyan', action: function () { App.render(); } },
          { label: 'Look at the board', cls: 'ghost' }
        ]);
      }, 1900);
    }

    // ---- start ----
    renderBars(); renderMoves(); markState(); setStatus(); updateEval();
    if (kids) mascot.say(vsAI ? 'Let\'s play! Tap one of your pieces to see where it can go. I\'ll help you! 🦉' : 'Have fun! ' + App.esc(nameOf('w')) + ' goes first. ⚪', 'happy');
    else mascot.say(vsAI ? 'Good luck. Hint shows my suggested move; Undo takes back your last move.' : 'Game on. White moves first.');
    if (vsAI && game.turn !== human) aiTurn();
    else if (kids) warnHanging();
    return { game: game, board: board };
  }

  root.PlayView = PlayView;
  root.PlayView.start = startGame;
})(window);
