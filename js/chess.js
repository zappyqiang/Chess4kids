/* Chess4kids rules engine — full legal chess, no dependencies.
 * Squares are numbered 0..63 in FEN order: 0 = a8, 7 = h8, 56 = a1, 63 = h1.
 * Pieces are FEN letters: uppercase = White, lowercase = Black.
 */
(function (root) {
  'use strict';

  var FILES = 'abcdefgh';
  var START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  function sqName(i) { return FILES[i & 7] + (8 - (i >> 3)); }
  function sqIndex(n) {
    if (typeof n === 'number') return n;
    return (8 - (n.charCodeAt(1) - 48)) * 8 + (n.charCodeAt(0) - 97);
  }
  function colorOf(p) { return p < 'a' ? 'w' : 'b'; }

  // ---- precomputed attack tables ----
  var KN = [], KG = [], RAYS = [];
  var DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]]; // 0-3 straight, 4-7 diagonal
  (function () {
    var jumps = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
    for (var s = 0; s < 64; s++) {
      var r = s >> 3, c = s & 7, rr, cc, i;
      KN[s] = []; KG[s] = []; RAYS[s] = [];
      for (i = 0; i < 8; i++) {
        rr = r + jumps[i][0]; cc = c + jumps[i][1];
        if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) KN[s].push(rr * 8 + cc);
      }
      for (var d = 0; d < 8; d++) {
        var dr = DIRS[d][0], dc = DIRS[d][1], ray = [];
        rr = r + dr; cc = c + dc;
        if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) KG[s].push(rr * 8 + cc);
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { ray.push(rr * 8 + cc); rr += dr; cc += dc; }
        RAYS[s].push(ray);
      }
    }
  })();

  function mk(from, to, piece, captured) {
    return { from: from, to: to, piece: piece, captured: captured, promo: null, flag: 0 };
  }

  function Chess(fen) { this.load(fen || START_FEN); }
  Chess.START_FEN = START_FEN;
  Chess.sqName = sqName;
  Chess.sqIndex = sqIndex;
  Chess.colorOf = colorOf;
  Chess.KN = KN; Chess.KG = KG; Chess.RAYS = RAYS;

  var P = Chess.prototype;

  P.load = function (fen) {
    var parts = String(fen).trim().split(/\s+/);
    var rows = parts[0].split('/');
    if (rows.length !== 8) throw new Error('Bad FEN: ' + fen);
    var b = new Array(64);
    for (var i = 0; i < 64; i++) b[i] = null;
    for (var r = 0; r < 8; r++) {
      var c = 0;
      for (var k = 0; k < rows[r].length; k++) {
        var ch = rows[r][k];
        if (ch >= '1' && ch <= '8') c += +ch;
        else { b[r * 8 + c] = ch; c++; }
      }
    }
    this.board = b;
    this.turn = parts[1] === 'b' ? 'b' : 'w';
    var cs = parts[2] || '-';
    this.castling = (cs.indexOf('K') >= 0 ? 1 : 0) | (cs.indexOf('Q') >= 0 ? 2 : 0) |
                    (cs.indexOf('k') >= 0 ? 4 : 0) | (cs.indexOf('q') >= 0 ? 8 : 0);
    this.ep = (parts[3] && parts[3] !== '-') ? sqIndex(parts[3]) : -1;
    this.half = parseInt(parts[4] || '0', 10) || 0;
    this.full = parseInt(parts[5] || '1', 10) || 1;
    this.kings = { w: b.indexOf('K'), b: b.indexOf('k') };
    this.stack = [];
    this.hist = [];
    this.startFen = this.fen();
    this.keys = [this.key()];
    return this;
  };

  P.reset = function () { return this.load(START_FEN); };
  P.clone = function () {
    var g = new Chess(this.startFen);
    for (var i = 0; i < this.hist.length; i++) g.move({ from: this.hist[i].from, to: this.hist[i].to, promotion: this.hist[i].promo });
    return g;
  };

  P.get = function (sq) { return this.board[sqIndex(sq)]; };

  /** Is square `sq` attacked by side byW (true = White)? */
  P.attacked = function (sq, byW) {
    var b = this.board, r = sq >> 3, c = sq & 7, i, p;
    if (byW) {
      if (r < 7) { if (c > 0 && b[sq + 7] === 'P') return true; if (c < 7 && b[sq + 9] === 'P') return true; }
    } else {
      if (r > 0) { if (c > 0 && b[sq - 9] === 'p') return true; if (c < 7 && b[sq - 7] === 'p') return true; }
    }
    var N = byW ? 'N' : 'n', K = byW ? 'K' : 'k', Q = byW ? 'Q' : 'q', R = byW ? 'R' : 'r', B = byW ? 'B' : 'b';
    var t = KN[sq];
    for (i = 0; i < t.length; i++) if (b[t[i]] === N) return true;
    t = KG[sq];
    for (i = 0; i < t.length; i++) if (b[t[i]] === K) return true;
    var rays = RAYS[sq];
    for (var d = 0; d < 8; d++) {
      var ray = rays[d];
      for (i = 0; i < ray.length; i++) {
        p = b[ray[i]];
        if (p) { if (p === Q || (d < 4 ? p === R : p === B)) return true; break; }
      }
    }
    return false;
  };

  /** All squares holding pieces of side byW that attack `sq`. */
  P.attackers = function (sq, byW) {
    var out = [], b = this.board, saved = b[sq];
    for (var s = 0; s < 64; s++) {
      var p = b[s];
      if (!p || (p < 'a') !== byW || s === sq) continue;
      if (this.pieceAttacks(s, sq)) out.push(s);
    }
    b[sq] = saved;
    return out;
  };

  /** Does the piece on `from` attack square `to` (ignores whose turn it is)? */
  P.pieceAttacks = function (from, to) {
    var b = this.board, p = b[from];
    if (!p) return false;
    var low = p.toLowerCase(), w = p < 'a', i;
    if (low === 'p') {
      var dr = (to >> 3) - (from >> 3), dc = Math.abs((to & 7) - (from & 7));
      return dc === 1 && dr === (w ? -1 : 1);
    }
    if (low === 'n') return KN[from].indexOf(to) >= 0;
    if (low === 'k') return KG[from].indexOf(to) >= 0;
    var d0 = low === 'b' ? 4 : 0, d1 = low === 'r' ? 4 : 8;
    for (var d = d0; d < d1; d++) {
      var ray = RAYS[from][d];
      for (i = 0; i < ray.length; i++) {
        if (ray[i] === to) return true;
        if (b[ray[i]]) break;
      }
    }
    return false;
  };

  P._promo = function (moves, s, t, p, q) {
    var ps = ['q', 'r', 'b', 'n'];
    for (var i = 0; i < 4; i++) moves.push({ from: s, to: t, piece: p, captured: q, promo: ps[i], flag: 0 });
  };

  P._castles = function (moves, s, w) {
    var b = this.board, cr = this.castling;
    if (w) {
      if (s !== 60) return;
      if ((cr & 1) && b[61] === null && b[62] === null && b[63] === 'R' &&
          !this.attacked(60, false) && !this.attacked(61, false) && !this.attacked(62, false))
        moves.push({ from: 60, to: 62, piece: 'K', captured: null, promo: null, flag: 3 });
      if ((cr & 2) && b[59] === null && b[58] === null && b[57] === null && b[56] === 'R' &&
          !this.attacked(60, false) && !this.attacked(59, false) && !this.attacked(58, false))
        moves.push({ from: 60, to: 58, piece: 'K', captured: null, promo: null, flag: 4 });
    } else {
      if (s !== 4) return;
      if ((cr & 4) && b[5] === null && b[6] === null && b[7] === 'r' &&
          !this.attacked(4, true) && !this.attacked(5, true) && !this.attacked(6, true))
        moves.push({ from: 4, to: 6, piece: 'k', captured: null, promo: null, flag: 3 });
      if ((cr & 8) && b[3] === null && b[2] === null && b[1] === null && b[0] === 'r' &&
          !this.attacked(4, true) && !this.attacked(3, true) && !this.attacked(2, true))
        moves.push({ from: 4, to: 2, piece: 'k', captured: null, promo: null, flag: 4 });
    }
  };

  /** Pseudo-legal moves for the side to move. */
  P._gen = function (capturesOnly) {
    var b = this.board, w = this.turn === 'w', moves = [], s, p, i, t, q;
    for (s = 0; s < 64; s++) {
      p = b[s];
      if (!p || (p < 'a') !== w) continue;
      var low = p.toLowerCase();
      if (low === 'p') {
        var dir = w ? -8 : 8, r = s >> 3, c = s & 7, startRow = w ? 6 : 1, promoRow = w ? 1 : 6;
        t = s + dir;
        if ((!capturesOnly || r === promoRow) && b[t] === null) {
          if (r === promoRow) this._promo(moves, s, t, p, null);
          else {
            moves.push(mk(s, t, p, null));
            if (!capturesOnly && r === startRow && b[t + dir] === null) {
              var dm = mk(s, t + dir, p, null); dm.flag = 1; moves.push(dm);
            }
          }
        }
        for (var dc = -1; dc <= 1; dc += 2) {
          if (c + dc < 0 || c + dc > 7) continue;
          t = s + dir + dc; q = b[t];
          if (q && (q < 'a') !== w) {
            if (r === promoRow) this._promo(moves, s, t, p, q);
            else moves.push(mk(s, t, p, q));
          } else if (t === this.ep && q === null) {
            var em = mk(s, t, p, w ? 'p' : 'P'); em.flag = 2; moves.push(em);
          }
        }
      } else if (low === 'n' || low === 'k') {
        var tbl = low === 'n' ? KN[s] : KG[s];
        for (i = 0; i < tbl.length; i++) {
          t = tbl[i]; q = b[t];
          if (q === null) { if (!capturesOnly) moves.push(mk(s, t, p, null)); }
          else if ((q < 'a') !== w) moves.push(mk(s, t, p, q));
        }
        if (low === 'k' && !capturesOnly) this._castles(moves, s, w);
      } else {
        var d0 = low === 'b' ? 4 : 0, d1 = low === 'r' ? 4 : 8;
        for (var d = d0; d < d1; d++) {
          var ray = RAYS[s][d];
          for (i = 0; i < ray.length; i++) {
            t = ray[i]; q = b[t];
            if (q === null) { if (!capturesOnly) moves.push(mk(s, t, p, null)); }
            else { if ((q < 'a') !== w) moves.push(mk(s, t, p, q)); break; }
          }
        }
      }
    }
    return moves;
  };

  P._make = function (m) {
    var b = this.board, w = this.turn === 'w';
    this.stack.push([this.castling, this.ep, this.half, this.full, this.kings.w, this.kings.b]);
    b[m.from] = null;
    b[m.to] = m.promo ? (w ? m.promo.toUpperCase() : m.promo.toLowerCase()) : m.piece;
    if (m.flag === 2) b[w ? m.to + 8 : m.to - 8] = null;
    else if (m.flag === 3) { if (w) { b[63] = null; b[61] = 'R'; } else { b[7] = null; b[5] = 'r'; } }
    else if (m.flag === 4) { if (w) { b[56] = null; b[59] = 'R'; } else { b[0] = null; b[3] = 'r'; } }
    if (m.piece === 'K') this.kings.w = m.to; else if (m.piece === 'k') this.kings.b = m.to;
    var cr = this.castling;
    if (m.piece === 'K') cr &= ~3; else if (m.piece === 'k') cr &= ~12;
    if (m.from === 63 || m.to === 63) cr &= ~1;
    if (m.from === 56 || m.to === 56) cr &= ~2;
    if (m.from === 7 || m.to === 7) cr &= ~4;
    if (m.from === 0 || m.to === 0) cr &= ~8;
    this.castling = cr;
    this.ep = m.flag === 1 ? (m.from + m.to) >> 1 : -1;
    this.half = (m.piece === 'P' || m.piece === 'p' || m.captured) ? 0 : this.half + 1;
    if (!w) this.full++;
    this.turn = w ? 'b' : 'w';
  };

  P._unmake = function (m) {
    var b = this.board, st = this.stack.pop();
    this.castling = st[0]; this.ep = st[1]; this.half = st[2]; this.full = st[3];
    this.kings.w = st[4]; this.kings.b = st[5];
    this.turn = this.turn === 'w' ? 'b' : 'w';
    var w = this.turn === 'w';
    b[m.from] = m.piece;
    if (m.flag === 2) { b[m.to] = null; b[w ? m.to + 8 : m.to - 8] = m.captured; }
    else b[m.to] = m.captured;
    if (m.flag === 3) { if (w) { b[61] = null; b[63] = 'R'; } else { b[5] = null; b[7] = 'r'; } }
    else if (m.flag === 4) { if (w) { b[59] = null; b[56] = 'R'; } else { b[3] = null; b[0] = 'r'; } }
  };

  /** Is the side that just moved leaving its own king in check? (call after _make) */
  P._leftInCheck = function () {
    var mover = this.turn === 'w' ? 'b' : 'w';
    var k = this.kings[mover];
    return k >= 0 && this.attacked(k, mover === 'b');
  };

  P._legal = function (capturesOnly) {
    var ms = this._gen(capturesOnly), out = [];
    for (var i = 0; i < ms.length; i++) {
      this._make(ms[i]);
      if (!this._leftInCheck()) out.push(ms[i]);
      this._unmake(ms[i]);
    }
    return out;
  };

  P.inCheck = function () {
    var k = this.kings[this.turn];
    return k >= 0 && this.attacked(k, this.turn === 'b');
  };

  /** Legal moves. opts.square limits to one square. Each move gets .san, .fromName, .toName. */
  P.moves = function (opts) {
    var ms = this._legal(false);
    if (opts && opts.square != null) {
      var s = sqIndex(opts.square);
      ms = ms.filter(function (m) { return m.from === s; });
    }
    if (opts && opts.san) {
      var all = this._legal(false), self = this;
      ms.forEach(function (m) { m.san = self._san(m, all, true); });
    }
    ms.forEach(function (m) { m.fromName = sqName(m.from); m.toName = sqName(m.to); });
    return ms;
  };

  P._san = function (m, legal, withCheck) {
    var s;
    if (m.flag === 3) s = 'O-O';
    else if (m.flag === 4) s = 'O-O-O';
    else {
      var up = m.piece.toUpperCase(), to = sqName(m.to);
      if (up === 'P') {
        s = m.captured ? FILES[m.from & 7] + 'x' + to : to;
        if (m.promo) s += '=' + m.promo.toUpperCase();
      } else {
        var amb = legal.filter(function (l) { return l.piece === m.piece && l.to === m.to && l.from !== m.from; });
        var dis = '';
        if (amb.length) {
          var sameFile = amb.some(function (l) { return (l.from & 7) === (m.from & 7); });
          var sameRank = amb.some(function (l) { return (l.from >> 3) === (m.from >> 3); });
          if (!sameFile) dis = FILES[m.from & 7];
          else if (!sameRank) dis = String(8 - (m.from >> 3));
          else dis = sqName(m.from);
        }
        s = up + dis + (m.captured ? 'x' : '') + to;
      }
    }
    if (withCheck) {
      this._make(m);
      if (this.inCheck()) s += this._legal(false).length === 0 ? '#' : '+';
      this._unmake(m);
    }
    return s;
  };

  function cleanSan(s) {
    return String(s).replace(/[+#!?]/g, '').replace(/^0-0-0$/, 'O-O-O').replace(/^0-0$/, 'O-O').replace(/e\.p\.$/, '').trim();
  }

  /** Find (without playing) the legal move matching a SAN string or {from,to,promotion}. */
  P.findMove = function (arg) {
    var legal = this._legal(false), i;
    if (typeof arg === 'string') {
      var want = cleanSan(arg);
      for (i = 0; i < legal.length; i++) if (this._san(legal[i], legal, false) === want) return legal[i];
      // tolerate missing promotion piece, e.g. "e8" meaning "e8=Q"
      for (i = 0; i < legal.length; i++) if (legal[i].promo === 'q' && this._san(legal[i], legal, false) === want + '=Q') return legal[i];
      return null;
    }
    var f = sqIndex(arg.from), t = sqIndex(arg.to), pr = arg.promotion || arg.promo || 'q';
    for (i = 0; i < legal.length; i++) {
      var l = legal[i];
      if (l.from === f && l.to === t && (!l.promo || l.promo === pr)) return l;
    }
    return null;
  };

  /** Play a move (SAN string or {from,to,promotion}). Returns a move record or null if illegal. */
  P.move = function (arg) {
    var m = this.findMove(arg);
    if (!m) return null;
    var legal = this._legal(false);
    var san = this._san(m, legal, true);
    var rec = {
      from: m.from, to: m.to, piece: m.piece, captured: m.captured, promo: m.promo, flag: m.flag,
      san: san, fromName: sqName(m.from), toName: sqName(m.to), color: colorOf(m.piece)
    };
    this._make(rec);
    this.hist.push(rec);
    this.keys.push(this.key());
    return rec;
  };

  P.undo = function () {
    var rec = this.hist.pop();
    if (!rec) return null;
    this.keys.pop();
    this._unmake(rec);
    return rec;
  };

  P.history = function () { return this.hist.slice(); };
  P.lastMove = function () { return this.hist.length ? this.hist[this.hist.length - 1] : null; };

  P._epCapturable = function () {
    if (this.ep < 0) return false;
    var w = this.turn === 'w', b = this.board, c = this.ep & 7;
    var row = w ? 3 : 4, pawn = w ? 'P' : 'p';
    return (c > 0 && b[row * 8 + c - 1] === pawn) || (c < 7 && b[row * 8 + c + 1] === pawn);
  };

  P.fen = function () {
    var rows = [], b = this.board;
    for (var r = 0; r < 8; r++) {
      var row = '', e = 0;
      for (var c = 0; c < 8; c++) {
        var p = b[r * 8 + c];
        if (p) { if (e) { row += e; e = 0; } row += p; } else e++;
      }
      if (e) row += e;
      rows.push(row);
    }
    var cs = (this.castling & 1 ? 'K' : '') + (this.castling & 2 ? 'Q' : '') + (this.castling & 4 ? 'k' : '') + (this.castling & 8 ? 'q' : '');
    return rows.join('/') + ' ' + this.turn + ' ' + (cs || '-') + ' ' +
      (this._epCapturable() ? sqName(this.ep) : '-') + ' ' + this.half + ' ' + this.full;
  };

  P.key = function () { return this.fen().split(' ').slice(0, 4).join(' '); };

  P.isCheckmate = function () { return this.inCheck() && this._legal(false).length === 0; };
  P.isStalemate = function () { return !this.inCheck() && this._legal(false).length === 0; };

  P.insufficientMaterial = function () {
    var minors = [], b = this.board;
    for (var s = 0; s < 64; s++) {
      var p = b[s];
      if (!p || p === 'K' || p === 'k') continue;
      var low = p.toLowerCase();
      if (low === 'p' || low === 'r' || low === 'q') return false;
      minors.push({ p: low, sq: s });
    }
    if (minors.length <= 1) return true;
    // only bishops, all on the same square colour
    var col = -1;
    for (var i = 0; i < minors.length; i++) {
      if (minors[i].p !== 'b') return false;
      var sc = ((minors[i].sq >> 3) + (minors[i].sq & 7)) % 2;
      if (col === -1) col = sc; else if (col !== sc) return false;
    }
    return true;
  };

  P.isThreefold = function () {
    var cur = this.keys[this.keys.length - 1], n = 0;
    for (var i = 0; i < this.keys.length; i++) if (this.keys[i] === cur) n++;
    return n >= 3;
  };

  /** Returns {over, reason, winner} */
  P.result = function () {
    var n = this._legal(false).length;
    if (n === 0) {
      if (this.inCheck()) return { over: true, reason: 'checkmate', winner: this.turn === 'w' ? 'b' : 'w' };
      return { over: true, reason: 'stalemate', winner: null };
    }
    if (this.insufficientMaterial()) return { over: true, reason: 'insufficient', winner: null };
    if (this.half >= 100) return { over: true, reason: 'fifty', winner: null };
    if (this.isThreefold()) return { over: true, reason: 'repetition', winner: null };
    return { over: false, reason: null, winner: null };
  };

  P.isGameOver = function () { return this.result().over; };

  /** Perft — counts leaf nodes, used for testing the move generator. */
  P.perft = function (depth) {
    if (depth === 0) return 1;
    var ms = this._gen(false), n = 0;
    for (var i = 0; i < ms.length; i++) {
      this._make(ms[i]);
      if (!this._leftInCheck()) n += depth === 1 ? 1 : this.perft(depth - 1);
      this._unmake(ms[i]);
    }
    return n;
  };

  root.Chess = Chess;
  if (typeof module !== 'undefined' && module.exports) module.exports = Chess;
})(typeof window !== 'undefined' ? window : globalThis);
