/* Chess4kids — Teen Academy content: lessons, puzzles, tricks & traps. Every line is verified by tests/verify-content.js */
(function (root) {
  'use strict';

  var EX = {
    freeQueen: { fen: 'r1b1kbnr/pppp1ppp/2n5/4p1q1/4P3/3P4/PPP2PPP/RNBQKBNR w KQkq - 1 4', goal: 'solution', solution: ['Bxg5'],
      text: 'Black\'s queen wandered out too early and nobody defends it. Win it!', hint: 'Your dark-squared bishop on c1 has a clear diagonal…', success: 'Free queen (+9). Always ask: "What is undefended?"' },
    backRank: { fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', goal: 'mate',
      text: 'Black\'s king is trapped behind its own pawns. Deliver the back-rank mate.', hint: 'The 8th rank is completely undefended.', success: 'Back-rank mate. Give your king "luft" (an escape square like h3) to avoid this yourself.' },
    kiss: { fen: 'k7/8/1K6/8/8/8/8/7Q w - - 0 1', goal: 'mate',
      text: 'King + Queen teamwork. Checkmate in one.', hint: 'Put the queen right next to the black king where your king protects her.', success: 'The "kiss of death": queen adjacent to the king, protected by your king.' },
    smothered: { fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', goal: 'mate',
      text: 'Black\'s king is surrounded by its own pieces. One knight jump finishes it.', hint: 'Knights attack squares that nothing can block.', success: 'Smothered mate — the king is suffocated by its own army.' },
    ladder: { fen: '8/6k1/R7/8/8/8/8/1R4K1 w - - 0 1', goal: 'solution', solution: ['Rb7+', 'Kg8', 'Ra8#'],
      text: 'Two rooks: mate in 2. One rook cuts off a rank, the other gives check — like climbing a ladder.', hint: 'The a6 rook already guards the 6th rank. Check on the 7th first.', success: 'The ladder (lawnmower) mate. Rooks take turns: one cuts off, one checks.' },
    fork: { fen: 'q3k3/8/8/1N6/8/8/8/4K3 w - - 0 1', goal: 'solution', solution: ['Nc7+', 'Kf7', 'Nxa8'],
      text: 'Find a square where your knight attacks two things at once.', hint: 'Which square attacks both e8 and a8?', success: 'Royal fork! A check plus an attack means the opponent can only save one.' },
    forkRook: { fen: '4k3/1r6/8/8/4N3/8/8/4K3 w - - 0 1', goal: 'solution', solution: ['Nd6+', 'Kd7', 'Nxb7'],
      text: 'Another fork — win the rook.', hint: 'The knight on d6 would see e8 and b7.', success: 'Knights are fork machines. Look for checks that also attack something.' },
    pin: { fen: '4k3/8/8/4q3/8/8/3K4/R7 w - - 0 1', goal: 'solution', solution: ['Re1', 'Qxe1+', 'Kxe1'],
      text: 'The black queen and king are on the same file. Use a pin!', hint: 'Put your rook on that file — it\'s protected by your king.', success: 'Absolute pin: the queen can\'t leave the e-file without exposing her king. You win queen for rook.' },
    skewer: { fen: '8/8/8/3k3q/8/8/8/R5K1 w - - 0 1', goal: 'solution', solution: ['Ra5+', 'Ke4', 'Rxh5'],
      text: 'King and queen on the same rank… Skewer them!', hint: 'Check the king along the 5th rank — the queen is hiding behind him.', success: 'Skewer: attack the valuable piece first; when it moves, take what\'s behind it.' },
    discovered: { fen: '4k3/1q6/8/8/4N3/8/8/4R1K1 w - - 0 1', goal: 'solution', solution: ['Nc5+|Nd6+', 'Kf8', 'Nxb7'],
      text: 'Your knight is blocking your rook\'s line to the king. Move it with a threat!', hint: 'Unleash the rook with check AND attack the queen with the knight.', success: 'Discovered check: the opponent must deal with the check, so your knight\'s threat is free.' },
    scholarFinish: { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', goal: 'mate',
      text: 'Black just played …Nf6?? Punish it.', hint: 'f7 is only defended by the king.', success: 'Scholar\'s Mate. Queen + bishop on f7.' },
    queenSac: { fen: '5r1k/6pp/7N/8/2Q5/8/8/6K1 w - - 0 1', goal: 'solution', solution: ['Qg8+', 'Rxg8', 'Nf7#'],
      text: 'Mate in 2. Sometimes you have to give away your queen!', hint: 'Force the rook onto g8 so it blocks its own king.', success: 'Queen sacrifice into smothered mate — the most beautiful checkmate in chess!' }
  };

  var PUZZLES = [
    { id: 'p1', title: 'Free queen', theme: 'Hanging piece', rating: 400, ex: EX.freeQueen },
    { id: 'p2', title: 'Back-rank mate', theme: 'Mate in 1', rating: 500, ex: EX.backRank },
    { id: 'p3', title: 'Kiss of death', theme: 'Mate in 1', rating: 550, ex: EX.kiss },
    { id: 'p4', title: 'Smothered', theme: 'Mate in 1', rating: 650, ex: EX.smothered },
    { id: 'p5', title: 'Royal fork', theme: 'Fork', rating: 700, ex: EX.fork },
    { id: 'p6', title: 'Rook fork', theme: 'Fork', rating: 750, ex: EX.forkRook },
    { id: 'p7', title: 'Skewer', theme: 'Skewer', rating: 800, ex: EX.skewer },
    { id: 'p8', title: 'Pinned queen', theme: 'Pin', rating: 850, ex: EX.pin },
    { id: 'p9', title: 'Discovered check', theme: 'Discovered attack', rating: 900, ex: EX.discovered },
    { id: 'p10', title: 'Ladder mate', theme: 'Mate in 2', rating: 950, ex: EX.ladder },
    { id: 'p11', title: 'f7 attack', theme: 'Mate in 1', rating: 600, ex: EX.scholarFinish },
    { id: 'p12', title: 'Queen sacrifice', theme: 'Mate in 2', rating: 1200, ex: EX.queenSac }
  ];

  var ITALIAN = {
    title: 'The Italian Game',
    intro: 'Watch a model opening. Every move follows one of the four principles. Use ▶ to step through.',
    moves: [
      { san: 'e4', note: 'Grab the centre with a pawn and open lines for the queen and bishop.', arrows: [['e4', 'd5', '#22D3EE'], ['e4', 'f5', '#22D3EE']] },
      { san: 'e5', note: 'Black stakes a claim in the centre too.' },
      { san: 'Nf3', note: 'Develop a knight toward the centre — and attack e5.', arrows: [['f3', 'e5', '#F43F5E']] },
      { san: 'Nc6', note: 'Develop and defend e5 at the same time.' },
      { san: 'Bc4', note: 'The "Italian" bishop aims at f7 — the weakest square near Black\'s king (only the king defends it).', arrows: [['c4', 'f7', '#F59E0B']] },
      { san: 'Bc5', note: 'Black mirrors: an active bishop eyeing f2.', arrows: [['c5', 'f2', '#F59E0B']] },
      { san: 'c3', note: 'Prepares d4 to build a big pawn centre.', arrows: [['d2', 'd4', '#22D3EE']] },
      { san: 'Nf6', note: 'Develops with a threat: e4 is attacked.' },
      { san: 'd3', note: 'Solid: defends e4 and opens the c1 bishop.' },
      { san: 'd6', note: 'Same idea for Black.' },
      { san: 'O-O', note: 'Castle early! The king is safe and the rook joins the game.' },
      { san: 'O-O', note: 'Both kings are safe.' },
      { san: 'Re1', note: 'The rook supports the centre. Development complete — the middlegame begins.' }
    ],
    outro: 'Principles used: control the centre, develop knights before bishops, castle early, connect your rooks.'
  };

  var SQUARE_A = {
    title: 'Rule of the square — too slow', fen: '8/8/8/1P6/8/5k2/8/K7 b - - 0 1', orientation: 'w',
    intro: 'Can the black king catch the b-pawn? Imagine a square from the pawn to its queening square: b5–b8–e8–e5. If the king can step INTO the square on its move, it catches the pawn. Here it can\'t.',
    introArrows: [['b5', 'b8', '#22D3EE'], ['b8', 'e8', '#22D3EE'], ['e8', 'e5', '#22D3EE'], ['e5', 'b5', '#22D3EE']],
    moves: [
      { san: 'Ke4', note: 'The king rushes over, but e4 is outside the square.' },
      { san: 'b6', note: 'The square shrinks every move.' },
      { san: 'Kd5' }, { san: 'b7', note: 'One step away…' },
      { san: 'Kc6', note: 'Too late!' },
      { san: 'b8=Q', note: 'A new queen — exactly as the square predicted. No calculation needed!' }
    ]
  };
  var SQUARE_B = {
    title: 'Rule of the square — caught!', fen: '8/8/8/1P6/4k3/8/8/K7 b - - 0 1', orientation: 'w',
    intro: 'Same pawn, but now the king is one file closer. Can it step into the square b5–e8?',
    introArrows: [['b5', 'b8', '#22D3EE'], ['b8', 'e8', '#22D3EE'], ['e8', 'e5', '#22D3EE'], ['e5', 'b5', '#22D3EE']],
    moves: [
      { san: 'Kd5', note: 'Yes! d5 is inside the square.' },
      { san: 'b6' }, { san: 'Kc6' }, { san: 'b7' },
      { san: 'Kxb7', note: 'Caught. The rule of the square saves you counting moves in pawn races.' }
    ]
  };

  var LESSONS = [
    {
      id: 'values', icon: '⚖️', title: 'Piece values & smart trades', steps: [
        { type: 'info', html: '<h3>How much is each piece worth?</h3><div class="value-grid">' +
          '<div><span data-p="P"></span><b>1</b>Pawn</div><div><span data-p="N"></span><b>3</b>Knight</div><div><span data-p="B"></span><b>3</b>Bishop</div>' +
          '<div><span data-p="R"></span><b>5</b>Rook</div><div><span data-p="Q"></span><b>9</b>Queen</div><div><span data-p="K"></span><b>∞</b>King</div></div>' +
          '<ul><li><b>Good trade:</b> give less than you get (a knight for a rook = +2).</li><li><b>Hanging piece:</b> attacked and not defended — free material.</li>' +
          '<li>Before every move, scan for <b>checks, captures and threats</b> — for both sides.</li><li>Two bishops together (the "bishop pair") are worth a bit more than 6.</li></ul>' },
        { type: 'exercise', ex: EX.freeQueen }
      ]
    },
    {
      id: 'opening', icon: '🚀', title: 'Opening principles', steps: [
        { type: 'info', html: '<h3>The 4 golden rules of the opening</h3><ol class="big-list">' +
          '<li><b>Control the centre</b> (e4, d4, e5, d5) with pawns and pieces.</li>' +
          '<li><b>Develop</b> knights and bishops quickly — usually knights first.</li>' +
          '<li><b>Castle early</b> to protect your king and activate a rook.</li>' +
          '<li><b>Don\'t</b> move the same piece twice or bring the queen out early without a reason.</li></ol>' },
        { type: 'replay', trick: ITALIAN },
        { type: 'info', html: '<h3>Common opening mistakes</h3><ul><li>Early queen raids (the opponent develops while hitting your queen).</li>' +
          '<li>Pawn-grabbing instead of developing.</li><li>Leaving the king in the centre when the centre opens.</li>' +
          '<li>Pushing the f- and g-pawns in front of your king (see Fool\'s Mate in Tricks).</li></ul>' }
      ]
    },
    {
      id: 'mates', icon: '♚', title: 'Checkmate patterns', steps: [
        { type: 'info', html: '<h3>Learn the patterns, spot them in games</h3><p>Most checkmates are one of a few shapes. Master these four and you\'ll start seeing mates everywhere:</p>' +
          '<ul><li><b>Back-rank mate</b> — king trapped by its own pawns.</li><li><b>Kiss of death</b> — queen next to the king, protected.</li>' +
          '<li><b>Smothered mate</b> — a knight checks a king boxed in by its own pieces.</li><li><b>Ladder mate</b> — two rooks take turns.</li></ul>' },
        { type: 'exercise', ex: EX.backRank }, { type: 'exercise', ex: EX.kiss }, { type: 'exercise', ex: EX.smothered }, { type: 'exercise', ex: EX.ladder }
      ]
    },
    {
      id: 'tactics', icon: '⚔️', title: 'Tactics toolkit', steps: [
        { type: 'info', html: '<h3>Tactics win games</h3><ul><li><b>Fork</b> — one piece attacks two targets.</li><li><b>Pin</b> — a piece can\'t move because something more valuable is behind it.</li>' +
          '<li><b>Skewer</b> — like a pin in reverse: the valuable piece is in front and must move.</li><li><b>Discovered attack</b> — move one piece to unleash another.</li></ul><p>Tip: tactics usually start with a <b>check</b> or a <b>capture</b>.</p>' },
        { type: 'exercise', ex: EX.fork }, { type: 'exercise', ex: EX.pin }, { type: 'exercise', ex: EX.skewer }, { type: 'exercise', ex: EX.discovered }
      ]
    },
    {
      id: 'endgame', icon: '🏁', title: 'Endgame essentials', steps: [
        { type: 'info', html: '<h3>Winning when the board is empty</h3><ul><li>In the endgame the <b>king becomes a fighter</b> — bring it to the centre.</li>' +
          '<li>Passed pawns must be pushed.</li><li><b>Rule of the square:</b> a quick way to know if a king can catch a pawn.</li>' +
          '<li>You must know how to mate with <b>King + Queen</b> and <b>King + Rook</b>. Practise against Coach Byte below.</li></ul>' },
        { type: 'replay', trick: SQUARE_A }, { type: 'replay', trick: SQUARE_B },
        { type: 'drill', title: 'Drill: King + Queen vs King', fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', text: 'Checkmate Coach Byte\'s lone king. Use your queen to shrink the box (a knight\'s move away from the king), then bring your king. Careful — no stalemate!' },
        { type: 'drill', title: 'Drill: King + Rook vs King', fen: '8/8/8/4k3/8/8/8/R3K3 w - - 0 1', text: 'Harder! Cut the king off with the rook, use your king to take away squares (opposition), and push the enemy king to the edge.' }
      ]
    }
  ];

  var TRICKS = [
    {
      id: 'fools', title: 'Fool\'s Mate', level: 'Beginner', side: 'Black wins', trySide: 'b', icon: '🤡',
      intro: 'The fastest checkmate possible — just two moves! White makes two terrible pawn moves that open the king\'s diagonal.',
      moves: [
        { san: 'f3', note: 'Weakens the e1–h4 diagonal next to the king.' },
        { san: 'e5', note: 'Opens a path for the black queen.' },
        { san: 'g4', note: 'Disaster! The diagonal to the king is wide open.', arrows: [['d8', 'h4', '#F43F5E']] },
        { san: 'Qh4#', note: 'Checkmate! The king is boxed in by its own pieces.' }
      ],
      outro: 'Lesson: never push the f- and g-pawns early — they guard your king.'
    },
    {
      id: 'scholar', title: 'Scholar\'s Mate', level: 'Beginner', side: 'White wins', trySide: 'w', icon: '🎓',
      intro: 'The most famous beginner trap. White aims queen and bishop at f7, the square only Black\'s king defends.',
      moves: [
        { san: 'e4', note: 'Opens lines for the queen and bishop.' },
        { san: 'e5' },
        { san: 'Bc4', note: 'The bishop targets f7.', arrows: [['c4', 'f7', '#F59E0B']] },
        { san: 'Nc6', note: 'Natural development…' },
        { san: 'Qh5', note: 'Double attack on f7 (and e5)!', arrows: [['h5', 'f7', '#F43F5E'], ['c4', 'f7', '#F59E0B']] },
        { san: 'Nf6', note: 'Develops and attacks the queen — but ignores the real threat.' },
        { san: 'Qxf7#', note: 'Checkmate! The bishop protects the queen, so the king can\'t capture her.' }
      ],
      outro: 'How to defend: 3…g6 (hitting the queen) or 3…Qe7 guarding f7. Now you know both sides of the trick!'
    },
    {
      id: 'legal', title: 'Légal\'s Trap', level: 'Intermediate', side: 'White wins', trySide: 'w', icon: '🎩',
      intro: 'A 250-year-old trap: White "blunders" the queen — and mates with three minor pieces.',
      moves: [
        { san: 'e4' }, { san: 'e5' }, { san: 'Nf3' }, { san: 'd6' }, { san: 'Bc4' },
        { san: 'Bg4', note: 'Pins the knight to the queen… or does it?', arrows: [['g4', 'd1', '#F59E0B']] },
        { san: 'Nc3' },
        { san: 'g6', note: 'A slow move. Black isn\'t watching f7.' },
        { san: 'Nxe5', note: 'Breaking the "pin" — offering the queen!', arrows: [['g4', 'd1', '#F43F5E'], ['c4', 'f7', '#F59E0B']] },
        { san: 'Bxd1', note: 'Greedy! Black grabs the queen.' },
        { san: 'Bxf7+', note: 'Check! The king has only one square.' },
        { san: 'Ke7' },
        { san: 'Nd5#', note: 'Checkmate with bishop and two knights!' }
      ],
      outro: 'Black should take the knight: 5…dxe5 6.Qxg4 — White is still better, but not mated.'
    },
    {
      id: 'shilling', title: 'Blackburne Shilling Trap', level: 'Intermediate', side: 'Black wins', trySide: 'b', icon: '🪙',
      intro: 'Named after a master who won shilling bets with it. Black "hangs" the e5 pawn and punishes greed.',
      moves: [
        { san: 'e4' }, { san: 'e5' }, { san: 'Nf3' }, { san: 'Nc6' }, { san: 'Bc4' },
        { san: 'Nd4', note: 'A cheeky move that leaves e5 undefended…' },
        { san: 'Nxe5', note: 'White takes the bait.' },
        { san: 'Qg5', note: 'Double attack: the knight on e5 AND g2.', arrows: [['g5', 'e5', '#F43F5E'], ['g5', 'g2', '#F43F5E']] },
        { san: 'Nxf7', note: 'Forking queen and rook — looks great for White…' },
        { san: 'Qxg2', note: 'Attacks the h1 rook.' },
        { san: 'Rf1' },
        { san: 'Qxe4+', note: 'Check — and the e-file opens.' },
        { san: 'Be2', note: 'Forced block, but now the bishop is pinned.' },
        { san: 'Nf3#', note: 'Smothered mate! The pinned bishop can\'t capture.' }
      ],
      outro: 'White should play 4.Nxd4 or 4.O-O instead of grabbing e5.'
    },
    {
      id: 'elephant', title: 'Elephant Trap', level: 'Intermediate', side: 'Black wins', trySide: 'b', icon: '🐘',
      intro: 'In the Queen\'s Gambit Declined, White thinks the f6 knight is pinned. It isn\'t really.',
      moves: [
        { san: 'd4' }, { san: 'd5' }, { san: 'c4' }, { san: 'e6' }, { san: 'Nc3' }, { san: 'Nf6' },
        { san: 'Bg5', note: 'Pins the f6 knight to the queen.' },
        { san: 'Nbd7', note: 'Sets the trap.' },
        { san: 'cxd5' }, { san: 'exd5' },
        { san: 'Nxd5', note: 'White grabs a pawn — "the knight on f6 is pinned".', arrows: [['g5', 'd8', '#F59E0B']] },
        { san: 'Nxd5', note: 'The "pinned" knight moves anyway!' },
        { san: 'Bxd8', note: 'White takes the queen…' },
        { san: 'Bb4+', note: '…but this check is the point.', arrows: [['b4', 'e1', '#F43F5E']] },
        { san: 'Qd2', note: 'The only way to block.' },
        { san: 'Bxd2+' }, { san: 'Kxd2' },
        { san: 'Kxd8', note: 'Black has won a whole piece.' }
      ],
      outro: 'A pin to a queen is only "relative" — the pinned piece can still move if it wins something bigger.'
    },
    {
      id: 'englund', title: 'Englund Gambit Trap', level: 'Intermediate', side: 'Black wins', trySide: 'b', icon: '🪤',
      intro: 'A dubious gambit with a deadly trap if White plays natural moves.',
      moves: [
        { san: 'd4' }, { san: 'e5', note: 'The Englund Gambit.' },
        { san: 'dxe5' }, { san: 'Nc6' }, { san: 'Nf3' },
        { san: 'Qe7', note: 'Planning …Qb4+.' },
        { san: 'Bf4' },
        { san: 'Qb4+', note: 'A double attack: check and b2.' },
        { san: 'Bd2' },
        { san: 'Qxb2', note: 'The queen invades.' },
        { san: 'Bc3', note: 'Natural — but a mistake.' },
        { san: 'Bb4', note: 'Pins the bishop and attacks it again!', arrows: [['b4', 'c3', '#F43F5E']] },
        { san: 'Qd2' }, { san: 'Bxc3' }, { san: 'Qxc3' },
        { san: 'Qc1#', note: 'Checkmate on the back rank!' }
      ],
      outro: 'Against a strong opponent the gambit is risky — but the trap shows how dangerous back-rank weaknesses are.'
    },
    {
      id: 'noah', title: 'Noah\'s Ark Trap', level: 'Advanced', side: 'Black wins', trySide: 'b', icon: '⛵',
      intro: 'A Ruy Lopez trap where a White bishop gets locked in by Black\'s pawns.',
      moves: [
        { san: 'e4' }, { san: 'e5' }, { san: 'Nf3' }, { san: 'Nc6' }, { san: 'Bb5' }, { san: 'a6' }, { san: 'Ba4' }, { san: 'd6' },
        { san: 'd4' }, { san: 'b5' }, { san: 'Bb3' },
        { san: 'Nxd4' }, { san: 'Nxd4' }, { san: 'exd4' },
        { san: 'Qxd4', note: 'Mistake — the queen recaptures, but…' },
        { san: 'c5', note: 'Kicks the queen…' },
        { san: 'Qd5', note: 'Attacking a8.', arrows: [['d5', 'a8', '#F59E0B']] },
        { san: 'Be6' }, { san: 'Qc6+' }, { san: 'Bd7' }, { san: 'Qd5' },
        { san: 'c4', note: 'The bishop on b3 is trapped — it has no squares!', arrows: [['c4', 'b3', '#F43F5E']] }
      ],
      outro: 'Pawn chains can trap pieces. Always check your bishop has an escape square.'
    },
    {
      id: 'carokann', title: 'Caro-Kann Smothered Mate', level: 'Intermediate', side: 'White wins', trySide: 'w', icon: '🐴',
      intro: 'A natural-looking developing move loses instantly because of a pinned pawn.',
      moves: [
        { san: 'e4' }, { san: 'c6' }, { san: 'd4' }, { san: 'd5' }, { san: 'Nc3' }, { san: 'dxe4' }, { san: 'Nxe4' }, { san: 'Nd7' },
        { san: 'Qe2', note: 'A sneaky queen move on the e-file.', arrows: [['e2', 'e8', '#F59E0B']] },
        { san: 'Ngf6', note: 'Looks normal… blunder!' },
        { san: 'Nd6#', note: 'Smothered mate! The e7 pawn is pinned, so it can\'t capture the knight.' }
      ],
      outro: 'Before you develop, check what your pieces are defending and which pawns are pinned.'
    },
    {
      id: 'stalemate', title: 'Stalemate Danger', level: 'Endgame', side: 'Draw!', trySide: null, icon: '😱',
      fen: '7k/8/8/6Q1/8/8/8/6K1 w - - 0 1',
      intro: 'White is a queen up and should win easily. But one careless move throws it all away.',
      moves: [{ san: 'Qg6', note: 'Stalemate! Black is not in check but has no legal move — the game is a draw.', arrows: [['g6', 'g8', '#F43F5E'], ['g6', 'h7', '#F43F5E']] }],
      outro: 'Rule: when the enemy king has few squares, always check it still has a legal move. Correct was Kf2, bringing your king closer, then mate.'
    },
    {
      id: 'square', title: 'Rule of the Square', level: 'Endgame', side: 'Pawn race', trySide: null, icon: '⬛',
      fen: SQUARE_A.fen, orientation: 'w', intro: SQUARE_A.intro, introArrows: SQUARE_A.introArrows, moves: SQUARE_A.moves,
      outro: 'If the king can step inside the square, it catches the pawn. If not, the pawn queens.'
    }
  ];

  root.TeenData = { EX: EX, PUZZLES: PUZZLES, LESSONS: LESSONS, TRICKS: TRICKS, ITALIAN: ITALIAN, SQUARE_A: SQUARE_A, SQUARE_B: SQUARE_B };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TeenData;
})(typeof window !== 'undefined' ? window : globalThis);
