import { startDeck } from './engine.js?v=3';
import { FINALE, T } from './slides/theory.js?v=4';
import { QUIZ } from './slides/quiz.js';
import { PROBLEMS } from './slides/problems.js';

startDeck([...T, ...QUIZ, ...PROBLEMS, FINALE], ['Theory', 'Multiple choice', 'Problems', 'Summary']);
