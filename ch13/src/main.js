// Chapter 13, Game Theory, on a hand-drawn notepad (2D on purpose: the last office hour looks different from the other chapters).
// theory.js, recitation.js, problems.js, quizdata.js = content; deck.js = the notepad; game.js = the drawings; end.js = cover, AISET, goodbye. Raise ?v= in every file together.
import { startDeck } from './deck.js?v=2';
import { THEORY } from './theory.js?v=2';
import { RECITATION } from './recitation.js?v=2';
import { PROBLEMS } from './problems.js?v=2';
import { QUIZ_SLIDES } from './quiz.js?v=2';
import { COVER, END } from './end.js?v=2';
startDeck([COVER, ...THEORY, ...RECITATION, ...PROBLEMS, ...QUIZ_SLIDES, ...END], ['Theory', 'Recitation', 'Problem set', 'Quiz', 'Goodbye']);
