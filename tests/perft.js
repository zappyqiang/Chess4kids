const Chess = require(require('path').join(__dirname, '../js/chess.js'));
const cases = [
  ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', [20, 400, 8902, 197281]],
  ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', [48, 2039, 97862]],
  ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', [14, 191, 2812, 43238]],
  ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', [6, 264, 9467]],
  ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', [44, 1486, 62379]],
];
let ok = true;
for (const [fen, exp] of cases) {
  const g = new Chess(fen);
  exp.forEach((n, i) => {
    const got = g.perft(i + 1);
    if (got !== n) { ok = false; console.log('FAIL', fen, 'depth', i + 1, 'got', got, 'want', n); }
  });
  if (g.fen() !== fen) { ok = false; console.log('FEN changed', g.fen()); }
}
// SAN round-trip
const g = new Chess();
['e4','e5','Nf3','Nc6','Bb5','a6','Ba4','Nf6','O-O','Be7'].forEach(s => { if (!g.move(s)) { ok = false; console.log('bad san', s); } });
console.log(g.history().map(m => m.san).join(' '));
const fm = new Chess(); ['f3','e5','g4','Qh4#'].forEach(s => fm.move(s));
console.log('fools mate', fm.result());
console.log(ok ? 'ALL PERFT OK' : 'PERFT FAILURES');
