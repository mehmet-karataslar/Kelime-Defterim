export type { RehearsalChoice, RehearsalRound, RehearsalCase } from './debateRehearsalTypes';
import { REHEARSAL_CASES_A } from './debateRehearsalsA';
import { REHEARSAL_CASES_B } from './debateRehearsalsB';

export const REHEARSAL_CASES = [...REHEARSAL_CASES_A, ...REHEARSAL_CASES_B];
