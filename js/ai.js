/* Chess4kids computer opponent: alpha-beta search with quiescence and piece-square tables. */
(function (root) {
  'use strict';
  var Chess = root.Chess || (typeof require !== 'undefined' ? require('./chess.js') : null);

  var VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var MATE = 100000;

  // Piece-square tables, White's point of view, index 0 = a8.
  var PST = {
    p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5,
      0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30,
      -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10,
      -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5,
      -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5,
      0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30,
      -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
    ke: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30,
      -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
  };

  function centerDist(sq) {
    var r = sq >> 3, c = sq & 7;
    return Math.max(3 - r, r - 4) + Math.max(3 - c, c - 4);
  }

  /** Static evaluation in centipawns from White's point of view. */
  function evaluate(g) {
    var b = g.board, mat = { w: 0, b: 0 }, pos = 0, nonPawn = 0, s, p, low;
    for (s = 0; s < 64; s++) {
      p = b[s];
      if (!p) continue;
      low = p.toLowerCase();
      if (low !== 'p' && low !== 'k') nonPawn += VAL[low];
    }
    var endgame = nonPawn <= 1300;
    var bishops = { w: 0, b: 0 };
    for (s = 0; s < 64; s++) {
      p = b[s];
      if (!p) continue;
      var w = p < 'a';
      low = p.toLowerCase();
      var idx = w ? s : (s ^ 56);
      var tbl = low === 'k' ? (endgame ? PST.ke : PST.k) : PST[low];
      var v = VAL[low] + tbl[idx];
      if (low === 'b') bishops[w ? 'w' : 'b']++;
      if (w) { mat.w += VAL[low]; pos += v; } else { mat.b += VAL[low]; pos -= v; }
    }
    if (bishops.w >= 2) pos += 30;
    if (bishops.b >= 2) pos -= 30;
    // Mop-up: when clearly winning in an endgame, push the losing king to the edge and bring ours closer.
    var diff = mat.w - mat.b;
    if (endgame && Math.abs(diff) >= 400 && g.kings.w >= 0 && g.kings.b >= 0) {
      var winW = diff > 0;
      var loser = winW ? g.kings.b : g.kings.w, winner = winW ? g.kings.w : g.kings.b;
      var kd = Math.abs((loser >> 3) - (winner >> 3)) + Math.abs((loser & 7) - (winner & 7));
      var bonus = centerDist(loser) * 12 + (14 - kd) * 5;
      pos += winW ? bonus : -bonus;
    }
    return pos;
  }

  function orderScore(m, best) {
    if (best && m.from === best.from && m.to === best.to && m.promo === best.promo) return 1e6;
    var s = 0;
    if (m.captured) s += 10 * VAL[m.captured.toLowerCase()] - VAL[m.piece.toLowerCase()] + 1000;
    if (m.promo) s += VAL[m.promo] + 900;
    return s;
  }
  function sortMoves(ms, best) {
    for (var i = 0; i < ms.length; i++) ms[i]._o = orderScore(ms[i], best);
    ms.sort(function (a, b) { return b._o - a._o; });
    return ms;
  }

  function Searcher(g, deadline) {
    this.g = g; this.deadline = deadline; this.nodes = 0; this.aborted = false;
  }
  Searcher.prototype.timeUp = function () {
    if ((++this.nodes & 1023) === 0 && Date.now() > this.deadline) this.aborted = true;
    return this.aborted;
  };
  Searcher.prototype.quiesce = function (alpha, beta, qd) {
    var g = this.g;
    if (this.timeUp()) return 0;
    var stand = evaluate(g) * (g.turn === 'w' ? 1 : -1);
    if (stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    if (qd > 6) return stand;
    var ms = sortMoves(g._gen(true), null);
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i];
      g._make(m);
      if (g._leftInCheck()) { g._unmake(m); continue; }
      var sc = -this.quiesce(-beta, -alpha, qd + 1);
      g._unmake(m);
      if (this.aborted) return 0;
      if (sc >= beta) return sc;
      if (sc > alpha) alpha = sc;
    }
    return alpha;
  };
  Searcher.prototype.negamax = function (depth, alpha, beta, ply) {
    var g = this.g;
    if (this.timeUp()) return 0;
    var inCheck = g.inCheck();
    if (inCheck) depth++;
    if (depth <= 0) return this.quiesce(alpha, beta, 0);
    if (g.half >= 100) return 0;
    var ms = sortMoves(g._gen(false), null), legal = 0, best = -Infinity;
    for (var i = 0; i < ms.length; i++) {
      var m = ms[i];
      g._make(m);
      if (g._leftInCheck()) { g._unmake(m); continue; }
      legal++;
      var sc = -this.negamax(depth - 1, -beta, -alpha, ply + 1);
      g._unmake(m);
      if (this.aborted) return 0;
      if (sc > best) best = sc;
      if (sc > alpha) alpha = sc;
      if (alpha >= beta) break;
    }
    if (legal === 0) return inCheck ? -MATE + ply : 0;
    return best;
  };

  /**
   * Find a move. opts: {maxDepth, timeMs, randomness (centipawns), randomMove (0..1 chance of a random move)}
   * Returns {move, score (from side-to-move view), depth}
   */
  function bestMove(game, opts) {
    opts = opts || {};
    var g = new Chess(game.fen());
    var legal = g._legal(false);
    if (!legal.length) return null;
    if (opts.randomMove && Math.random() < opts.randomMove) {
      var caps = legal.filter(function (m) { return m.captured; });
      var pick = (caps.length && Math.random() < 0.5) ? caps : legal;
      return { move: pick[Math.floor(Math.random() * pick.length)], score: 0, depth: 0 };
    }
    var maxDepth = opts.maxDepth || 3, timeMs = opts.timeMs || 1500, rnd = opts.randomness || 0;
    var s = new Searcher(g, Date.now() + timeMs);
    var best = null, bestScore = 0, doneDepth = 0, scores = null;
    for (var depth = 1; depth <= maxDepth; depth++) {
      sortMoves(legal, best);
      var alpha = -Infinity, curBest = null, curScores = [];
      for (var i = 0; i < legal.length; i++) {
        var m = legal[i];
        g._make(m);
        // full window when we want scores for every move (randomised levels)
        var sc = rnd > 0 ? -s.negamax(depth - 1, -Infinity, Infinity, 1) : -s.negamax(depth - 1, -Infinity, -alpha, 1);
        g._unmake(m);
        if (s.aborted) break;
        curScores.push({ m: m, sc: sc });
        if (sc > alpha) { alpha = sc; curBest = m; }
      }
      if (s.aborted && depth > 1) break;
      if (curBest) { best = curBest; bestScore = alpha; doneDepth = depth; scores = curScores; }
      if (bestScore > MATE - 100) break; // found a mate
      if (s.aborted) break;
    }
    if (!best) best = legal[0];
    if (rnd > 0 && scores && scores.length) {
      var pool = scores.filter(function (x) { return x.sc >= bestScore - rnd; });
      var choice = pool[Math.floor(Math.random() * pool.length)];
      return { move: choice.m, score: choice.sc, depth: doneDepth, best: best, bestScore: bestScore };
    }
    return { move: best, score: bestScore, depth: doneDepth };
  }

  var LEVELS = {
    // Kids
    snail: { randomMove: 0.85, maxDepth: 1, timeMs: 300 },
    bunny: { maxDepth: 1, randomness: 160, timeMs: 500 },
    fox: { maxDepth: 2, randomness: 50, timeMs: 900 },
    // Teens 1..6
    t1: { maxDepth: 1, randomness: 120, timeMs: 400 },
    t2: { maxDepth: 2, randomness: 45, timeMs: 800 },
    t3: { maxDepth: 3, randomness: 15, timeMs: 1200 },
    t4: { maxDepth: 4, timeMs: 1500 },
    t5: { maxDepth: 6, timeMs: 2500 },
    t6: { maxDepth: 10, timeMs: 4000 },
    hint: { maxDepth: 5, timeMs: 1200 }
  };

  var NAMES = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };

  /** Friendly explanation of why a move is good (for the tutor). */
  function explain(game, m, audience) {
    var kids = audience === 'kids';
    var g = new Chess(game.fen());
    var piece = NAMES[m.piece.toLowerCase()];
    var rec = g.move({ from: m.from, to: m.to, promotion: m.promo || 'q' });
    if (!rec) return '';
    var to = Chess.sqName(m.to), from = Chess.sqName(m.from);
    if (g.isCheckmate()) return kids ? 'Move your ' + piece + ' to ' + to + ' — that\'s CHECKMATE! You win! 🎉' : piece + ' to ' + to + ' is checkmate.';
    var parts = [];
    if (m.promo) parts.push(kids ? 'Your pawn reaches the end and turns into a ' + NAMES[m.promo] + '!' : 'Promote to a ' + NAMES[m.promo] + '.');
    if (m.captured) parts.push(kids ? 'Gobble up the ' + NAMES[m.captured.toLowerCase()] + ' on ' + to + '! 😋' : 'Win material: capture the ' + NAMES[m.captured.toLowerCase()] + ' on ' + to + '.');
    if (rec.flag === 3 || rec.flag === 4) parts.push(kids ? 'Castle! Your king hides in his safe castle. 🏰' : 'Castle — king safety and connect the rooks.');
    if (g.inCheck()) parts.push(kids ? 'It says CHECK to the king! 👑' : 'It gives check.');
    // was this piece under attack before?
    var before = new Chess(game.fen());
    var wasAttacked = before.attacked(m.from, before.turn === 'b');
    if (!m.captured && wasAttacked && m.piece.toLowerCase() !== 'p') parts.push(kids ? 'Your ' + piece + ' was in danger — this moves it to safety! 🛡️' : 'Rescues the attacked ' + piece + '.');
    // does the moved piece now attack something valuable?
    if (!g.inCheck()) {
      var targets = [];
      for (var s = 0; s < 64; s++) {
        var q = g.board[s];
        if (!q || (q < 'a') === (m.piece < 'a') || q.toLowerCase() === 'k' || q.toLowerCase() === 'p') continue;
        if (g.pieceAttacks(m.to, s)) targets.push(NAMES[q.toLowerCase()] + ' on ' + Chess.sqName(s));
      }
      if (targets.length >= 2) parts.push(kids ? 'It attacks TWO pieces at once — the ' + targets[0] + ' and the ' + targets[1] + '! 🍴' : 'Double attack: ' + targets.join(' and ') + '.');
      else if (targets.length === 1) parts.push(kids ? 'It chases the ' + targets[0] + '! 🏃' : 'Attacks the ' + targets[0] + '.');
    }
    if (!parts.length) {
      var center = [27, 28, 35, 36].indexOf(m.to) >= 0;
      var low = m.piece.toLowerCase();
      if (center) parts.push(kids ? 'The middle of the board is the best spot — the ' + piece + ' can see lots from there! ⭐' : 'Controls the centre.');
      else if ((low === 'n' || low === 'b') && g.full <= 12) parts.push(kids ? 'Wake up your ' + piece + ' and bring it into the game! 🌞' : 'Develops a minor piece.');
      else parts.push(kids ? 'This is a nice, safe move for your ' + piece + '. 👍' : 'Improves the ' + piece + ' (' + from + '→' + to + ').');
    }
    return (kids ? 'Try ' + piece + ' from ' + from + ' to ' + to + '. ' : 'Suggestion: <b>' + rec.san + '</b> — ') + parts.join(' ');
  }

  /** Squares where the side-to-move's pieces are attacked and not safely defended. */
  function hangingPieces(game, color) {
    var g = game, out = [], b = g.board;
    var byW = color === 'b'; // attacker side
    for (var s = 0; s < 64; s++) {
      var p = b[s];
      if (!p || (p < 'a' ? 'w' : 'b') !== color) continue;
      var low = p.toLowerCase();
      if (low === 'k') continue;
      if (!g.attacked(s, byW)) continue;
      var defended = g.attacked(s, !byW);
      var attackers = g.attackers(s, byW);
      var cheapest = Math.min.apply(null, attackers.map(function (a) { return VAL[b[a].toLowerCase()] || 1000; }));
      if (!defended || cheapest < VAL[low]) out.push(s);
    }
    return out;
  }

  root.ChessAI = { bestMove: bestMove, evaluate: evaluate, LEVELS: LEVELS, explain: explain, hangingPieces: hangingPieces, VAL: VAL, MATE: MATE, NAMES: NAMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.ChessAI;
})(typeof window !== 'undefined' ? window : globalThis);
