// Validates every lesson exercise and puzzle with chess.js: legal FENs, legal accepted moves, provable mates.
import { Chess } from 'chess.js';
import { LESSONS } from '../src/data/lessons';
import PUZZLES from '../src/data/puzzles.json';

let errors = 0;
const fail = (m: string) => { errors++; console.error('✗ ' + m); };
const mates = (c: Chess) => c.moves({ verbose: true }).filter((m) => { c.move(m); const k = c.isCheckmate(); c.undo(); return k; });

for (const l of LESSONS) {
  l.practice.forEach((p, i) => {
    let c: Chess;
    try { c = new Chess(p.fen); } catch (e) { return fail(`L${l.id} P${i + 1}: invalid FEN ${p.fen}: ${(e as Error).message}`); }
    if (p.goal === 'mate') {
      const ms = mates(c);
      if (!ms.length) fail(`L${l.id} P${i + 1}: no mate in one`);
      else console.log(`  L${l.id} P${i + 1} mates: ${ms.map((m) => m.san).join(', ')}`);
    } else {
      const legal = c.moves({ verbose: true }).map((m) => m.from + m.to);
      for (const a of p.accept || []) if (!legal.includes(a)) fail(`L${l.id} P${i + 1}: accepted move ${a} is illegal`);
    }
  });
  l.quiz.forEach((q, i) => { if (q.correct < 0 || q.correct >= q.options.length) fail(`L${l.id} Q${i + 1}: bad index`); });
}
for (const p of PUZZLES as { id: string; fen: string; accept?: string[]; goal?: string; answer?: string }[]) {
  let c: Chess;
  try { c = new Chess(p.fen); } catch { fail(`${p.id}: invalid FEN`); continue; }
  const legal = c.moves({ verbose: true }).map((m) => m.from + m.to + (m.promotion || ''));
  for (const a of p.accept || []) if (!legal.includes(a) && !legal.includes(a + 'q')) fail(`${p.id}: illegal ${a}`);
  if (p.goal === 'mate') for (const a of p.accept || []) { c.move({ from: a.slice(0, 2), to: a.slice(2, 4), promotion: 'q' }); if (!c.isCheckmate()) fail(`${p.id}: ${a} not mate`); c.undo(); }
  if (p.answer && !legal.includes(p.answer)) fail(`${p.id}: illegal answer`);
}
console.log(errors ? `\n${errors} problem(s)` : `\nAll ${LESSONS.length} lessons and ${(PUZZLES as unknown[]).length} puzzles are valid ✓`);
process.exit(errors ? 1 : 0);
