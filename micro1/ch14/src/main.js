// Micro 1, Chapter 14: 9 theory slides (theory.js), then Problem set 11, Problems 1–6 part by part (problems.js, steps.js). The earlier 3D version is 3d.html.
import { startDeck } from '../../../ch12/src/engine.js?v=4';
import { setup } from '../../shared/ps.js?v=2';
import { THEORY, S, M } from './theory.js?v=1';
import { PROBLEMS } from './problems.js?v=1';
import { STEPS } from './steps.js?v=1';

setup({ STEPS, S, M });
startDeck([...THEORY, ...PROBLEMS], ['Theory', 'Problem set 11']);
