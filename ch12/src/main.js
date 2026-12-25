import { startDeck } from './engine.js?v=3';
import { FINALE, T } from './slides/theory.js?v=5';
import { QUIZ } from './slides/quiz.js?v=5';
import { PROBLEMS } from './slides/problems.js?v=5';

startDeck([...T, ...QUIZ, ...PROBLEMS, FINALE], ['Theory', 'Multiple choice', 'Problems', 'Summary']);
