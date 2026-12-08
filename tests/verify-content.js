/* Checks every puzzle, lesson and trap line with the engine.  Run:  node tests/verify-content.js */
const path = require('path');
globalThis.Chess = require(path.join(__dirname, '../js/chess.js'));
const AI = require(path.join(__dirname, '../js/ai.js'));
const D = require(path.join(__dirname, '../js/teens-data.js'));
const Chess = globalThis.Chess;
let fails = 0;
const fail = (...a) => { fails++; console.log('FAIL', ...a); };

function goalMet(g, rec, goal) {
  return { mate: g.isCheckmate(), check: g.inCheck(), castle: rec.flag === 3 || rec.flag === 4, promote: !!rec.promo, ep: rec.flag === 2, any: true }[goal];
}
function checkExercise(name, ex) {
  const g = new Chess(ex.fen);
  if (g.fen() !== ex.fen) fail(name, 'FEN round trip', g.fen());
  if (ex.goal === 'solution') {
    ex.solution.forEach((s, i) => {
      const alts = String(s).split('|');
      alts.forEach(a => { const t = new Chess(g.fen()); if (!t.move(a)) fail(name, 'illegal alt', a, 'at', i); });
      if (!g.move(alts[0])) fail(name, 'illegal', s, 'at step', i);
    });
    const last = ex.solution[ex.solution.length - 1];
    if (/#/.test(last) && !g.isCheckmate()) fail(name, 'expected mate at end');
    // engine sanity: first move should be among engine's best
    const g0 = new Chess(ex.fen);
    const r = AI.bestMove(g0, { maxDepth: 5, timeMs: 3000 });
    const first = String(ex.solution[0]).split('|').map(s => s.replace(/[+#]/g, ''));
    const t = new Chess(ex.fen); const rec = t.move({ from: r.move.from, to: r.move.to, promotion: r.move.promo });
    if (!first.includes(rec.san.replace(/[+#]/g, ''))) console.log('  note:', name, 'engine prefers', rec.san, 'score', r.score, 'vs solution', ex.solution[0]);
  } else {
    const winners = g.moves().filter(m => { const t = new Chess(ex.fen); const rec = t.move({ from: m.from, to: m.to, promotion: m.promo }); return goalMet(t, rec, ex.goal); });
    if (!winners.length) fail(name, 'no move satisfies goal', ex.goal);
    else console.log('  ok', name, ex.goal, '→', winners.map(m => { const t = new Chess(ex.fen); return t.move({ from: m.from, to: m.to, promotion: m.promo }).san; }).join(', '));
  }
}
function checkLine(name, t) {
  const g = new Chess(t.fen || Chess.START_FEN);
  for (const m of t.moves) { if (!g.move(m.san)) { fail(name, 'illegal move', m.san, 'in', g.fen()); return; } }
  const lastSan = t.moves[t.moves.length - 1].san;
  if (/#/.test(lastSan) && !g.isCheckmate()) fail(name, 'claims mate but not mate');
  const sans = g.history().map(h => h.san);
  t.moves.forEach((m, i) => { if (m.san.replace(/[+#]/g, '') !== sans[i].replace(/[+#]/g, '')) fail(name, 'san mismatch', m.san, sans[i]); if (/[+#]/.test(sans[i]) && !/[+#]/.test(m.san)) console.log('  note:', name, m.san, 'is actually', sans[i]); });
  console.log('  ok', name, '→', sans.join(' '), g.isCheckmate() ? '(mate)' : g.isStalemate() ? '(stalemate)' : '');
  return g;
}

console.log('Puzzles');
D.PUZZLES.forEach(p => checkExercise(p.id + ' ' + p.title, p.ex));
console.log('Lessons');
D.LESSONS.forEach(L => L.steps.forEach((s, i) => {
  if (s.type === 'exercise') checkExercise(L.id + '#' + i, s.ex);
  if (s.type === 'replay') checkLine(L.id + '#' + i, s.trick);
  if (s.type === 'drill') { const g = new Chess(s.fen); if (g.fen() !== s.fen) fail('drill fen', s.fen); }
}));
console.log('Tricks');
D.TRICKS.forEach(t => { const g = checkLine(t.id, t); if (t.id === 'stalemate' && g && !g.isStalemate()) fail('stalemate trick is not stalemate'); });

console.log('Kids special moves');
[['check', '4k3/8/8/8/8/8/8/R3K3 w - - 0 1', 'check'], ['escape', '4r1k1/8/8/8/8/8/8/4K3 w - - 0 1', 'any'],
 ['mate', '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', 'mate'], ['castle', '4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1', 'castle'],
 ['promote', '4k3/1P6/8/8/8/8/8/4K3 w - - 0 1', 'promote'], ['ep', '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', 'ep']]
  .forEach(([n, fen, goal]) => checkExercise('kids-' + n, { fen, goal }));
const esc = new Chess('4r1k1/8/8/8/8/8/8/4K3 w - - 0 1'); if (!esc.inCheck()) fail('escape position not in check');

console.log(fails ? fails + ' FAILURES' : 'ALL CONTENT VERIFIED');
process.exit(fails ? 1 : 0);
