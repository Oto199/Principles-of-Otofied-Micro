// Chapter 11: eleven theory slides (theory.js), then the whole Problem set 11: questions 1–40 grouped by figure and problems 41–44 (problems.js), and one extra example in four parts (extra.js).
// Uses the Ch. 12 engine, chart kit and style sheet; keep the ?v= numbers equal to the ones in ch12/.
import { startDeck } from '../../ch12/src/engine.js?v=4';
import { THEORY } from './theory.js?v=17';
import { PROBLEMS } from './problems.js?v=17';

startDeck([...THEORY, ...PROBLEMS], ['Theory', 'Multiple choice', 'Problems']);
