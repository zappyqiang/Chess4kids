# Chess4Kids ♞

A fun, colourful web chess game with two zones: a cartoon **Kids Corner** for young children (about 7–8) and a **Teen Academy** for secondary-school students (about 14).

No install and no build step. Open `index.html` in a browser, or host the folder on GitHub Pages.

## Kids Corner 🌈 (with Professor Hoot the owl)

- **Meet the Pieces:** six cartoon characters (Rocky the Rook, Bella the Bishop, Queen Rosie, King Leo, Neddy the Knight, Pip the Pawn). Each piece has a *Learn* step that shows its moves, then a *Catch the stars* game rated with up to 3 stars.
- **Set up the Board:** pick pieces from a toy box and place them on the right squares. Hoot gives hints, and Black then sets up like a mirror.
- **Special Moves:** check, escaping check, checkmate, castling, pawn promotion and en passant, each as an interactive challenge.
- **Tutor everywhere:** blue dots show where a piece can go, red ⚠ dots warn about unsafe squares, pieces in danger flash, and **Help me!** draws an arrow to a good move and explains why.
- **Play vs Computer:** 🐌 Sleepy Snail, 🐰 Bouncy Bunny or 🦊 Clever Fox, with undo and the helper on or off.
- **Play with a Friend:** two players take turns on the same screen.

## Teen Academy ⚡ (with Coach Byte the robot)

- **Training:** five modules: piece values, opening principles (with a step-through Italian Game), checkmate patterns, a tactics toolkit (fork, pin, skewer, discovered attack) and endgame essentials (rule of the square, plus K+Q and K+R mating drills against the engine).
- **Puzzle Ladder:** 12 puzzles rated 400–1200, with first-try streaks.
- **Tricks & Traps:** Fool's Mate, Scholar's Mate, Légal's Trap, Blackburne Shilling Trap, Elephant Trap, Englund Gambit Trap, Noah's Ark Trap, the Caro-Kann smothered mate, Stalemate Danger and the Rule of the Square. Watch each one step by step, then use **Try it yourself** to play it against an opponent who falls for it.
- **vs Coach Byte:** six levels (Rookie → Master Byte), with hints, undo, resign, move list and an evaluation bar.
- **Two players:** optional blitz clock (3|2, 5|0, 10|5) and auto-flip.

## Fun stuff

The pieces are original hand-drawn SVG cartoons with blinking eyes. Moves hop and slide, captured pieces spin away, and wins set off confetti. Sound effects are generated in the browser, so there are no audio files, and the 🔊 button mutes them. Progress stars are saved in the browser.

## Play it

- **Locally:** download the repo and double-click `index.html`.
- **GitHub Pages:** go to *Settings → Pages*, choose *Deploy from a branch* with `main` and `/ (root)`, and the game will be at `https://<your-username>.github.io/Chess4kids/`.

## Project layout

```
index.html          app shell
css/style.css       all styling and animations
js/chess.js         rules engine (castling, en passant, promotion, mate/stalemate, draws)
js/ai.js            computer opponent (alpha-beta search) and tutor explanations
js/pieces.js        cartoon piece, owl, robot, star and rock artwork (SVG)
js/board.js         interactive board: click/drag, highlights, arrows, animations
js/app.js           router, sounds, confetti, mascots, home page
js/play.js          game screen: vs computer and two players
js/exercises.js     puzzles and step-through trick replays
js/kids.js          Kids Corner
js/teens-data.js    Teen Academy lessons, puzzles and traps (data)
js/teens.js         Teen Academy screens
tests/perft.js      move-generator correctness tests (standard perft positions)
tests/verify-content.js  checks every puzzle, lesson and trap line is legal and correct
```

Run the tests with Node.js:

```
node tests/perft.js
node tests/verify-content.js
```
