// 단계 만들기: 단계 번호만으로 항상 같은 판이 나옴 (무한 진행)
// 장애물은 구간마다 하나씩 소개되고, 31단계부터는 섞어서 나옴
(function (root) {
  const M = root.MG || (typeof require !== 'undefined' ? require('./logic.js') : null);
  const LV = root.LEVELS || (typeof require !== 'undefined' ? require('./levels.js') : null);
  const TUNE = root.TUNE || (typeof require !== 'undefined' ? (() => { try { return require('./tuned.js'); } catch (e) { return null; } })() : null);
  const W = M.W, H = M.H;
  const INTRO = [
    { from: 1, types: [] },                // 기본 매칭
    { from: 3, types: ['crate1'] },        // 나무 상자
    { from: 6, types: ['crate2'] },        // 단단한 상자
    { from: 9, types: ['ice'] },           // 얼음
    { from: 13, types: ['chain'] },        // 사슬
    { from: 17, types: ['stone'] },        // 돌
    { from: 21, types: ['slime'] },        // 슬라임
    { from: 26, types: ['chest'] },        // 보물상자
  ];
  const NEW_AT = { 3: 'crate1', 6: 'crate2', 9: 'ice', 13: 'chain', 17: 'stone', 21: 'slime', 26: 'chest', 41: 'balloon', 71: 'cloud' };
  const TYPES = ['crate', 'ice', 'chain', 'stone', 'slime', 'chest', 'balloon', 'cloud'];
  const SHAPES = ['full', 'full', 'cornersBottom', 'cornersTop', 'notch', 'diamond'];

  function shapeVoid(shape, r, c) {
    if (shape === 'cornersBottom') return r === H - 1 && (c === 0 || c === W - 1);
    if (shape === 'cornersTop') return r === 0 && (c === 0 || c === W - 1);
    if (shape === 'notch') return r >= H - 2 && (c === 3 || c === 4);
    if (shape === 'diamond') return (r === 0 || r === H - 1) && (c <= 1 || c >= W - 2);
    return false;
  }

  // 직접 설계한 단계 읽기
  // 전체적으로 이동 횟수를 더 줌 (초반일수록 넉넉하게)
  const ENV = typeof process !== 'undefined' && process.env || {};
  const BASE61 = ENV.BASE61 != null ? +ENV.BASE61 : 1, HARD = ENV.HARD != null ? +ENV.HARD : .6;
  const EXTRA = { 21: 2, 46: 3, 51: 1, 52: 1, 54: 1, 60: 2 };   // 출시 점검: 초보 봇이 절반도 못 깨던 판만 더
  function EASE(n) { return (n <= 20 ? 5 : n <= 40 ? 4 : 5) + (EXTRA[n] || 0); }

  function fromDesign(n) {
    const d = LV.L[n - 1], ob = M.emptyOb();
    const mk = { c: { type: 'crate', hp: 1 }, C: { type: 'crate', hp: 2 }, i: { type: 'ice', hp: 2 }, L: { type: 'chain', hp: 1 }, s: { type: 'stone', hp: 1 }, m: { type: 'slime', hp: 1 }, t: { type: 'chest', hp: 2 }, _: { type: 'void' }, o: { type: 'cloud', hp: 1 } };
    for (let k = 0; k < 6; k++) mk[k] = { type: 'balloon', hp: 1, kind: k };
    d.map.forEach((row, r) => { for (let c = 0; c < W; c++) { const o = mk[row[c]]; if (o) ob[r][c] = { ...o }; } });
    const goals = [];
    if (d.boss) goals.push({ type: 'boss', n: d.boss, boss: Math.floor((n - 1) / 10) % 6 });
    const cnt = (type) => { let k = 0; for (const row of ob) for (const o of row) if (o && o.type === type) k++; return k; };
    for (const t of TYPES) { const k = cnt(t); if (k && !d.boss) goals.push({ type: t, n: k }); }
    for (const [kind, k] of (d.a || [])) goals.push({ type: 'animal', kind, n: k });
    let moves = (TUNE && TUNE.M[n]) || d.moves || 25;
    moves += EASE(n); // 2026-12: 전체 난이도 낮춤 — 1~20단계는 거의 다 깨지게
    return { n, ob, goals, moves, seed: n * 31 + 7, newType: NEW_AT[n] || null, shape: 'design', boss: d.boss ? goals[0].boss : null };
  }

  function make(n) {
    if (LV && n <= LV.L.length) return fromDesign(n);
    const rand = M.rng(n * 2654435761 + 97);
    const ob = M.emptyOb();
    // 보드 모양 (10단계부터 가끔 바뀜)
    const shape = n < 10 ? 'full' : SHAPES[Math.floor(rand() * SHAPES.length)];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (shapeVoid(shape, r, c)) ob[r][c] = { type: 'void' };

    // 이번 단계에 쓸 장애물
    let types;
    if (n <= 30) {
      const cur = INTRO.filter(x => x.from <= n).pop().types[0];
      const prev = INTRO.filter(x => x.from <= n && x.types.length).map(x => x.types[0]);
      types = cur ? [cur] : [];
      if (cur && n > (Object.keys(NEW_AT).map(Number).filter(k => k <= n).pop() || 0) + 1 && prev.length > 1 && rand() < .5)
        types.push(prev[Math.floor(rand() * (prev.length - 1))]);
    } else {
      const pool = ['crate1', 'crate2', 'ice', 'chain', 'stone', 'slime', 'chest', 'balloon']; if (n > 71) pool.push('cloud');
      const k = 2 + (rand() < .35 ? 1 : 0); types = [];
      while (types.length < k) { const t = pool[Math.floor(rand() * pool.length)]; if (!types.includes(t)) types.push(t); }
      if (types.includes('slime') && types.includes('stone') && rand() < .5) types.splice(types.indexOf('stone'), 1);
    }

    if (n > 30 && NEW_AT[n]) types = [NEW_AT[n]];   // 새 방해물을 처음 배우는 판은 그것만

    // 난이도: 10단계마다 조금씩 오르고, 5단계마다 한 번 쉬어감
    // 61단계부터는 천천히 계속 어려워지다가 일정 수준(HARD)에서 멈춤 — 못 깰 정도로는 안 올라감
    const p = n <= 60 ? 0 : 1 - Math.exp(-(n - 60) / 150);
    const tier = n <= 60 ? (n - 1) / 60 : BASE61 + HARD * p;
    // 쉬어가는 판: 5단계마다 + 보스판 바로 앞·뒤
    const breather = (n % 5 === 0 && n > 5) || (n > 60 && (n % 10 === 9 || n % 10 === 1));
    const amount = Math.round((10 + tier * 14) * (breather ? .7 : 1));

    // 좌우 대칭으로 아래쪽부터 배치
    const bk = [Math.floor(rand() * M.K)]; bk.push((bk[0] + 1 + Math.floor(rand() * (M.K - 1))) % M.K); let bq = 0;   // 풍선은 한 판에 두 가지 동물만
    const place = (type, count) => {
      let placed = 0, tries = 0;
      while (placed < count && tries++ < 400) {
        const r = H - 1 - Math.floor(Math.pow(rand(), .8) * (type === 'stone' ? 4 : 6));
        const c = Math.floor(rand() * (W / 2));
        for (const cc of [c, W - 1 - c]) {
          if (ob[r][cc]) continue;
          if (type === 'stone' && ob[r].filter(o => o && o.type === 'stone').length >= 3) continue;
          ob[r][cc] = mkOb(type); placed++; if (type === 'balloon') ob[r][cc].kind = bk[(bq++ >> 1) % 2];
        }
      }
    };
    const mkOb = (type) => {
      if (type === 'crate1') return { type: 'crate', hp: 1 };
      if (type === 'crate2') return { type: 'crate', hp: 2 };
      if (type === 'ice') return { type: 'ice', hp: 2 };
      if (type === 'stone') return { type: 'stone', hp: 1 };
      if (type === 'slime') return { type: 'slime', hp: 1 };
      if (type === 'chest') return { type: 'chest', hp: 2 };
      if (type === 'chain') return { type: 'chain', hp: 1 };
      if (type === 'balloon') return { type: 'balloon', hp: 1, kind: 0 };
      if (type === 'cloud') return { type: 'cloud', hp: 1 };
    };
    const per = { crate1: 1, crate2: .7, ice: .7, chain: .6, stone: .35, slime: .25, chest: .2, balloon: .5, cloud: .4 };
    for (const t of types) place(t, Math.max(2, Math.round(amount * per[t] / Math.max(1, types.length * .7))));

    // 새 블록이 닿지 못하는 주머니 칸은 위쪽 장애물과 같은 것으로 채움 (빈칸이 영영 안 차는 문제 방지)
    for (let k = 0; k < 6; k++) {
      const pk = M.pockets(ob); if (!pk.length) break;
      for (const [r, c] of pk) {
        let src = null; for (let x = r - 1; x >= 0 && !src; x--) if (ob[x][c] && ob[x][c].type !== 'void' && ob[x][c].type !== 'chain') src = ob[x][c];
        ob[r][c] = src ? { ...src } : { type: 'crate', hp: 1 };
      }
    }
    // 목표 만들기
    const goals = [];
    const cnt = (type) => { let k = 0; for (const row of ob) for (const o of row) if (o && o.type === type) k++; return k; };
    for (const t of TYPES) { const k = cnt(t); if (k) goals.push({ type: t, n: k }); }
    // 장애물이 없거나 적으면 동물 모으기 목표를 붙임
    if (!goals.length || (goals.length === 1 && rand() < .4)) {
      const a = Math.floor(rand() * M.K);
      goals.push({ type: 'animal', kind: a, n: (n <= 2 ? 10 : 14) + Math.round(tier * 16) });
      if (!types.length) { let b = (a + 1 + Math.floor(rand() * (M.K - 1))) % M.K; goals.push({ type: 'animal', kind: b, n: (n <= 2 ? 10 : 14) + Math.round(tier * 16) }); }
    }

    // 이동 횟수: 치워야 할 양에 맞춰 잡고, 단계가 오를수록 빠듯하게
    let work = 0;
    for (const g of goals) {
      const w = n > 60 ? { crate: 1, ice: 1.6, chain: 1, stone: 2.3, slime: 2.6, chest: 2.9, balloon: 1.9, cloud: 1.4, animal: .45 }[g.type] : { crate: 1, ice: 1.6, chain: .8, stone: 2.2, slime: 2, chest: 2.4, animal: .45 }[g.type];
      work += g.n * w;
    }
    const slack = 1.9 - tier * .55;
    let moves = Math.round(10 + work * slack * .55);
    if (breather) moves += 3;
    if (NEW_AT[n]) moves += 4; // 새 장애물을 처음 배우는 판은 넉넉하게
    moves = Math.max(n <= 5 ? 25 : 15, Math.min(40, moves));

    if (n % 10 === 0) {   // 보스판
      const hp = 300 + Math.round(p * 10) * 10; // 보스 체력도 300~400 사이에서 멈춤
      return { n, ob, goals: [{ type: 'boss', n: hp, boss: Math.floor((n - 1) / 10) % 6 }], moves: Math.max(moves, 30 + Math.round(p * 4)) + ([3, 5].includes(Math.floor((n - 1) / 10) % 6) ? 6 : 3) + (n > 60 ? 3 : 0), seed: n * 31 + 7, newType: null, shape, boss: Math.floor((n - 1) / 10) % 6 };
    }
    if (n > 100) moves += 2;   // 2026-12: 후반 판이 너무 어렵다는 의견 — 이동 횟수를 조금 더 줌
    return { n, ob, goals, moves, seed: n * 31 + 7, newType: NEW_AT[n] || null, shape };
  }

  // 오늘의 도전: 날짜(일 수)로 정해지는 섞인 장애물 판
  function daily(day) {
    let n = 61 + (day % 37); if (n % 10 === 0) n++;
    const d = make(n); d.n = 0; d.daily = true; d.newType = null; d.boss = null;
    d.goals = d.goals.filter(g => g.type !== 'boss');
    if (!d.goals.length) d.goals.push({ type: 'animal', kind: day % 6, n: 30 });
    d.moves = Math.max(22, d.moves);
    return d;
  }
  // 보너스 판: 보스를 이기면 한 번. 목표·실패 없이 12번 움직이며 코인을 모음
  const BONUS = [
    ['_......_', '........', '........', '.t....t.', '........', '........', '.t....t.', '_......_'],
    ['...__...', '........', '........', '........', '.t.tt.t.', '........', '........', '___..___'],
    ['_..__.._', '........', '........', '...tt...', '..t..t..', '_......_', '__....__', '___..___'],
    ['........', '........', 't......t', '........', '........', 't......t', '........', '........'],
  ];
  function bonus(n) {
    const ob = M.emptyOb(), mp = BONUS[Math.floor(n / 10) % BONUS.length];
    mp.forEach((row, r) => { for (let c = 0; c < W; c++) { if (row[c] === '_') ob[r][c] = { type: 'void' }; else if (row[c] === 't') ob[r][c] = { type: 'chest', hp: 2 }; } });
    return { n, ob, goals: [], moves: 12, seed: n * 31 + 5, newType: null, shape: 'bonus', bonus: true };
  }
  const api = { make, daily, bonus, NEW_AT };
  if (typeof module !== 'undefined') module.exports = api; else root.STAGES = api;
})(this);
