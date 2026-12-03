import {SENTRY} from './worldtree-sentry.js?v=foundry68';
export const BASE_HP=5;
export const maxHealth=s=>BASE_HP+(s.cleared?.has(SENTRY)?1:0);
