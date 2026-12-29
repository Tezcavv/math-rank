import type { Generatore } from '../tipi';
import { GENERATORI_A05 } from './A05';
import { GENERATORI_N01 } from './N01';
import { GENERATORI_N02 } from './N02';
import { GENERATORI_N03 } from './N03';
import { GENERATORI_N04 } from './N04';
import { GENERATORI_N05 } from './N05';
import { GENERATORI_N06 } from './N06';
import { GENERATORI_N07 } from './N07';
import { GENERATORI_N08 } from './N08';
import { GENERATORI_N09 } from './N09';
import { GENERATORI_N10 } from './N10';
import { GENERATORI_N11 } from './N11';
import { GENERATORI_N12 } from './N12';

export const GENERATORI: readonly Generatore[] = [
  ...GENERATORI_N01,
  ...GENERATORI_N02,
  ...GENERATORI_N03,
  ...GENERATORI_N04,
  ...GENERATORI_N05,
  ...GENERATORI_N06,
  ...GENERATORI_N07,
  ...GENERATORI_N08,
  ...GENERATORI_N09,
  ...GENERATORI_N10,
  ...GENERATORI_N11,
  ...GENERATORI_N12,
  ...GENERATORI_A05,
];
