// Optional, earned refinements. Keeping the values here makes the tool,
// cooldown display and save validation use the same rules.
export const REFINEMENTS={
 staff:{name:'깊은 등불',effect:'지팡이 사거리 +25% · 등불 범위 +25%'},
 bow:{name:'탄력 있는 고무줄',effect:'돌진 재사용 0.48초 → 0.36초'},
 sword:{name:'이프리트의 불꽃',effect:'내려찍기로 전방의 적과 풀을 넓게 벤다'},
 rope:{name:'긴 매듭',effect:'발판을 잡고 유지하는 거리 +1칸 · 우로스 갈래를 더 멀리서 붙든다'},
 shroud:{name:'가벼운 안감',effect:'수의를 여민 채로도 평소 속도로 걷는다'},
 crown:{name:'맑은 보석',effect:'우로스에게 되돌리는 금빛 탄환의 피해 1 → 2'}
};
export const refinements=(raw,owned)=>new Set(Array.isArray(raw)?raw.filter(id=>Object.hasOwn(REFINEMENTS,id)&&owned.includes(id)):[]);
export const refined=(s,id)=>s.upgrades?.has(id)===true;
export const dashRecovery=s=>refined(s,'bow') ? .36 : .48;
export const staffScale=s=>refined(s,'staff')?1.25:1;
export const cloakPace=s=>s.worn&&!refined(s,'shroud')?1.32:1;
export const ropeRange=s=>refined(s,'rope')?3:2;
