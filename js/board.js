/* Chess4kids interactive board: click or drag to move, animated pieces, highlights, arrows, stars. */
(function (root) {
  'use strict';

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  var FILES = 'abcdefgh';

  /**
   * new Board(container, {
   *   theme: 'kids'|'teens', orientation: 'w'|'b',
   *   canSelect(sq) -> bool, getTargets(sq) -> [{to, kind}], onMove(from, to), onSquareClick(sq)
   * })
   */
  function Board(container, opts) {
    this.opts = opts || {};
    this.theme = this.opts.theme || 'kids';
    this.orientation = this.opts.orientation || 'w';
    this.root = el('div', 'cb-wrap theme-' + this.theme);
    this.boardEl = el('div', 'cb-board');
    this.sqLayer = el('div', 'cb-layer cb-squares');
    this.decorLayer = el('div', 'cb-layer cb-decor');
    this.pieceLayer = el('div', 'cb-layer cb-pieces');
    this.arrowLayer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.arrowLayer.setAttribute('class', 'cb-layer cb-arrows');
    this.arrowLayer.setAttribute('viewBox', '0 0 8 8');
    this.overlay = el('div', 'cb-overlay');
    this.boardEl.appendChild(this.sqLayer);
    this.boardEl.appendChild(this.decorLayer);
    this.boardEl.appendChild(this.pieceLayer);
    this.boardEl.appendChild(this.arrowLayer);
    this.boardEl.appendChild(this.overlay);
    this.root.appendChild(this.boardEl);
    container.appendChild(this.root);

    this.squares = [];
    for (var s = 0; s < 64; s++) {
      var sq = el('div', 'cb-sq ' + ((((s >> 3) + (s & 7)) % 2) ? 'dark' : 'light'));
      sq.dataset.sq = s;
      this.squares.push(sq);
      this.sqLayer.appendChild(sq);
    }
    this.items = [];
    this.position = new Array(64).fill(null);
    this.selected = -1;
    this.targets = [];
    this.markSets = {};
    this.decor = {};
    this.arrowList = [];
    this.enabled = true;
    this.layoutSquares();
    this._bind();
  }

  var B = Board.prototype;

  B.disp = function (sq) {
    var r = sq >> 3, c = sq & 7;
    if (this.orientation === 'b') { r = 7 - r; c = 7 - c; }
    return [r, c];
  };
  B.place = function (node, sq) {
    var rc = this.disp(sq);
    node.style.left = (rc[1] * 12.5) + '%';
    node.style.top = (rc[0] * 12.5) + '%';
  };

  B.layoutSquares = function () {
    for (var s = 0; s < 64; s++) {
      var node = this.squares[s], rc = this.disp(s);
      this.place(node, s);
      node.innerHTML = '';
      if (rc[0] === 7) node.appendChild(el('span', 'cb-file', FILES[s & 7]));
      if (rc[1] === 0) node.appendChild(el('span', 'cb-rank', String(8 - (s >> 3))));
    }
    this.renderMarks();
  };

  B.flip = function (orientation) {
    this.orientation = orientation || (this.orientation === 'w' ? 'b' : 'w');
    this.layoutSquares();
    var self = this;
    this.items.forEach(function (it) { self.place(it.el, it.sq); });
    Object.keys(this.decor).forEach(function (k) { self.place(self.decor[k], +k); });
    this.clearSelection();
    this.drawArrows(this.arrowList);
  };

  B.makePiece = function (p) {
    var node = el('div', 'cb-piece', root.Art.pieceSVG(p, this.theme));
    node.dataset.p = p;
    // stagger blinking so pieces don't all blink together
    node.style.setProperty('--blink-delay', (Math.random() * 6).toFixed(2) + 's');
    return node;
  };

  /** Show a position (array of 64 FEN letters/null). Pieces that moved slide; captured ones pop away. */
  B.sync = function (pos, instant) {
    var self = this, bySq = {}, keep = [], vacated = [], needed = [];
    this.items.forEach(function (it) { bySq[it.sq] = it; });
    for (var s = 0; s < 64; s++) {
      var it = bySq[s], np = pos[s] || null;
      if (it && it.p === np) keep.push(it);
      else { if (it) vacated.push(it); if (np) needed.push(s); }
    }
    var items = keep.slice();
    needed.forEach(function (s) {
      var p = pos[s], bi = -1, bd = 99;
      vacated.forEach(function (v, i) {
        if (v && v.p === p) {
          var d = Math.max(Math.abs((v.sq >> 3) - (s >> 3)), Math.abs((v.sq & 7) - (s & 7)));
          if (d < bd) { bd = d; bi = i; }
        }
      });
      if (bi >= 0) {
        var v = vacated[bi]; vacated[bi] = null;
        v.sq = s;
        if (instant) v.el.classList.add('no-anim');
        v.el.classList.add('moving');
        self.place(v.el, s);
        setTimeout(function () { v.el.classList.remove('moving', 'no-anim'); }, 380);
        items.push(v);
      } else {
        var node = self.makePiece(p);
        self.place(node, s);
        if (!instant) node.classList.add('appear');
        self.pieceLayer.appendChild(node);
        items.push({ sq: s, p: p, el: node });
      }
    });
    vacated.forEach(function (v) {
      if (!v) return;
      if (instant) { v.el.remove(); return; }
      v.el.classList.add('captured');
      setTimeout(function () { v.el.remove(); }, 520);
    });
    this.items = items;
    this.position = pos.slice();
  };

  B.setPosition = function (pos) { this.sync(pos, true); };

  B.pieceEl = function (sq) {
    for (var i = 0; i < this.items.length; i++) if (this.items[i].sq === sq) return this.items[i].el;
    return null;
  };

  B.shake = function (sq) {
    var e = this.pieceEl(sq) || this.squares[sq];
    e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake');
    setTimeout(function () { e.classList.remove('shake'); }, 600);
  };
  B.bounce = function (sq) {
    var e = this.pieceEl(sq);
    if (!e) return;
    e.classList.remove('bounce'); void e.offsetWidth; e.classList.add('bounce');
    setTimeout(function () { e.classList.remove('bounce'); }, 900);
  };

  // ---- marks (square highlights by category) ----
  B.mark = function (key, squares, cls) {
    if (!squares || !squares.length) delete this.markSets[key];
    else this.markSets[key] = { cls: cls || key, sqs: squares.slice() };
    this.renderMarks();
  };
  B.clearMarks = function () { this.markSets = {}; this.renderMarks(); };
  B.renderMarks = function () {
    var all = ['m-last', 'm-check', 'm-hint', 'm-sel', 'm-good', 'm-bad', 'm-danger', 'm-target', 'm-glow'];
    var self = this;
    this.squares.forEach(function (n) { all.forEach(function (c) { n.classList.remove(c); }); });
    Object.keys(this.markSets).forEach(function (k) {
      var m = self.markSets[k];
      m.sqs.forEach(function (s) { self.squares[s].classList.add('m-' + m.cls); });
    });
  };

  // ---- selection & dots ----
  B.select = function (sq) {
    this.clearSelection();
    this.selected = sq;
    this.targets = (this.opts.getTargets && this.opts.getTargets(sq)) || [];
    this.mark('sel', [sq], 'sel');
    var self = this;
    this.targets.forEach(function (t) {
      var dot = el('div', 'cb-dot ' + (t.kind || 'move'));
      self.squares[t.to].appendChild(dot);
    });
    var pe = this.pieceEl(sq);
    if (pe) pe.classList.add('lifted');
    if (this.opts.onSelect) this.opts.onSelect(sq, this.targets);
  };
  B.clearSelection = function () {
    var pe = this.selected >= 0 ? this.pieceEl(this.selected) : null;
    if (pe) pe.classList.remove('lifted');
    this.selected = -1;
    this.targets = [];
    this.boardEl.querySelectorAll('.cb-dot').forEach(function (d) { d.remove(); });
    this.mark('sel', []);
  };
  B.isTarget = function (sq) {
    for (var i = 0; i < this.targets.length; i++) if (this.targets[i].to === sq) return true;
    return false;
  };

  B.sqFromPoint = function (x, y) {
    var r = this.boardEl.getBoundingClientRect();
    var c = Math.floor((x - r.left) / r.width * 8), rr = Math.floor((y - r.top) / r.height * 8);
    if (c < 0 || c > 7 || rr < 0 || rr > 7) return -1;
    if (this.orientation === 'b') { c = 7 - c; rr = 7 - rr; }
    return rr * 8 + c;
  };

  B._doMove = function (from, to) {
    this.clearSelection();
    if (this.opts.onMove) this.opts.onMove(from, to);
  };

  B._bind = function () {
    var self = this, drag = null;
    this.boardEl.addEventListener('pointerdown', function (e) {
      if (!self.enabled || e.button > 0) return;
      var sq = self.sqFromPoint(e.clientX, e.clientY);
      if (sq < 0) return;
      e.preventDefault();
      if (self.selected >= 0 && sq !== self.selected && self.isTarget(sq)) { self._doMove(self.selected, sq); return; }
      if (self.opts.canSelect && self.opts.canSelect(sq)) {
        var wasSelected = self.selected === sq;
        if (!wasSelected) self.select(sq);
        var pe = self.pieceEl(sq);
        drag = { sq: sq, el: pe, x: e.clientX, y: e.clientY, moved: false, wasSelected: wasSelected };
        try { self.boardEl.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      } else {
        if (self.selected >= 0 && self.opts.onBadTarget) self.opts.onBadTarget(self.selected, sq);
        self.clearSelection();
        if (self.opts.onSquareClick) self.opts.onSquareClick(sq);
      }
    });
    this.boardEl.addEventListener('pointermove', function (e) {
      if (!drag || !drag.el) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
      drag.moved = true;
      var r = self.boardEl.getBoundingClientRect();
      drag.el.classList.add('dragging');
      drag.el.style.left = ((e.clientX - r.left) / r.width * 100 - 6.25) + '%';
      drag.el.style.top = ((e.clientY - r.top) / r.height * 100 - 8) + '%';
      var over = self.sqFromPoint(e.clientX, e.clientY);
      self.mark('hover', over >= 0 && self.isTarget(over) ? [over] : [], 'target');
    });
    function end(e) {
      if (!drag) return;
      var d = drag; drag = null;
      self.mark('hover', []);
      if (d.moved && d.el) {
        d.el.classList.remove('dragging');
        var to = self.sqFromPoint(e.clientX, e.clientY);
        if (to >= 0 && to !== d.sq && self.isTarget(to)) { self._doMove(d.sq, to); return; }
        if (to >= 0 && to !== d.sq && self.opts.onBadTarget) self.opts.onBadTarget(d.sq, to);
        self.place(d.el, d.sq);
      } else if (d.wasSelected) {
        self.clearSelection();
      }
    }
    this.boardEl.addEventListener('pointerup', end);
    this.boardEl.addEventListener('pointercancel', end);
  };

  // ---- decorations: stars, rocks, labels on squares ----
  B.setDecor = function (sq, html, cls) {
    this.removeDecor(sq, true);
    var d = el('div', 'cb-deco ' + (cls || ''), html);
    this.place(d, sq);
    this.decorLayer.appendChild(d);
    this.decor[sq] = d;
  };
  B.removeDecor = function (sq, instant) {
    var d = this.decor[sq];
    if (!d) return;
    delete this.decor[sq];
    if (instant) { d.remove(); return; }
    d.classList.add('collected');
    setTimeout(function () { d.remove(); }, 700);
  };
  B.clearDecor = function () {
    var self = this;
    Object.keys(this.decor).forEach(function (k) { self.removeDecor(+k, true); });
  };

  // ---- arrows ----
  B.drawArrows = function (list) {
    this.arrowList = list || [];
    var svg = this.arrowLayer, self = this;
    var ns = 'http://www.w3.org/2000/svg';
    svg.innerHTML = '';
    var defs = document.createElementNS(ns, 'defs');
    svg.appendChild(defs);
    this.arrowList.forEach(function (a, i) {
      var color = a.color || '#22C55E';
      var id = 'ah' + i + Math.floor(Math.random() * 1e6);
      var marker = document.createElementNS(ns, 'marker');
      marker.setAttribute('id', id);
      marker.setAttribute('viewBox', '0 0 10 10');
      marker.setAttribute('refX', '5'); marker.setAttribute('refY', '5');
      marker.setAttribute('markerWidth', '3.2'); marker.setAttribute('markerHeight', '3.2');
      marker.setAttribute('orient', 'auto-start-reverse');
      var mp = document.createElementNS(ns, 'path');
      mp.setAttribute('d', 'M0 0 L10 5 L0 10 z'); mp.setAttribute('fill', color);
      marker.appendChild(mp); defs.appendChild(marker);
      var f = self.disp(a.from), t = self.disp(a.to);
      var x1 = f[1] + 0.5, y1 = f[0] + 0.5, x2 = t[1] + 0.5, y2 = t[0] + 0.5;
      var len = Math.hypot(x2 - x1, y2 - y1), shrink = 0.32;
      x2 -= (x2 - x1) / len * shrink; y2 -= (y2 - y1) / len * shrink;
      var line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', x1); line.setAttribute('y1', y1); line.setAttribute('x2', x2); line.setAttribute('y2', y2);
      line.setAttribute('stroke', color); line.setAttribute('stroke-width', '0.17');
      line.setAttribute('stroke-linecap', 'round'); line.setAttribute('opacity', '0.85');
      line.setAttribute('marker-end', 'url(#' + id + ')');
      line.setAttribute('class', 'cb-arrow');
      svg.appendChild(line);
    });
  };
  B.clearArrows = function () { this.drawArrows([]); };

  // ---- overlays ----
  B.banner = function (text, cls, ms) {
    var b = el('div', 'cb-banner ' + (cls || ''), text);
    this.overlay.appendChild(b);
    setTimeout(function () { b.classList.add('out'); }, ms || 1300);
    setTimeout(function () { b.remove(); }, (ms || 1300) + 500);
  };

  B.askPromotion = function (color, cb) {
    var self = this;
    var box = el('div', 'cb-promo');
    box.appendChild(el('div', 'cb-promo-title', self.theme === 'kids' ? 'Your pawn made it! Pick a new piece:' : 'Promote to:'));
    var row = el('div', 'cb-promo-row');
    ['q', 'r', 'b', 'n'].forEach(function (t) {
      var btn = el('button', 'cb-promo-btn', root.Art.pieceSVG(color === 'w' ? t.toUpperCase() : t, self.theme));
      btn.type = 'button';
      btn.addEventListener('click', function (e) { e.stopPropagation(); box.remove(); self.enabled = true; cb(t); });
      row.appendChild(btn);
    });
    box.appendChild(row);
    this.enabled = false;
    this.overlay.appendChild(box);
  };

  B.destroy = function () { this.root.remove(); };

  root.Board = Board;
})(window);
