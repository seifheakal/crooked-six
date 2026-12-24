---
name: play
description: Play today's Crooked Six, a small daily 6x6 sudoku with crooked boxes. Use when the user asks to play Crooked Six, wants a quick puzzle break, or gives moves such as "B3 5" while a game is open.
---

# Play Crooked Six

The script holds the board and saves progress. It needs Node and does not use the internet. `scripts/play.mjs` is in this skill's folder, so use its full path:

- Show the board: `node scripts/play.mjs`
- Make moves: `node scripts/play.mjs B3=5 C1=2` (column letter, row number, then 1 to 6)
- Clear a square: `node scripts/play.mjs B3=0`
- Look for clashes: `node scripts/play.mjs check`

After each run, copy the script's output into a code block in your reply, exactly as printed. Turn whatever the user types ("b3 is 5") into moves.

The user is the one playing. Do not solve the puzzle, suggest numbers or point out mistakes unless they ask. If they ask for a hint, explain one square that can be worked out from the board, and why.

When the puzzle is solved, the script prints a result to share. Show it and stop. Do not post it anywhere.
