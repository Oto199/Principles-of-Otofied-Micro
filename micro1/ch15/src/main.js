// Micro 1, Chapter 15: ten theory slides from Lecture 12 (theory.js), then Problem set 12, Problems 1–8 part by part (problems.js).
import { startDeck } from '../../../ch12/src/engine.js?v=4';
import { THEORY } from './theory.js?v=1';
import { PROBLEMS } from './problems.js?v=1';

startDeck([...THEORY, ...PROBLEMS], ['Theory', 'Problem set 12']);
