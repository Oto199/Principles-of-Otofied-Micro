import { startDeck } from './engine.js?v=4';
import { FINALE, T } from './slides/theory.js?v=7';
import { QUIZ } from './slides/quiz.js?v=6';
import { PROBLEMS } from './slides/problems.js?v=6';

startDeck([...T, ...QUIZ, ...PROBLEMS, FINALE], ['Theory', 'Multiple choice', 'Problems', 'Summary']);
