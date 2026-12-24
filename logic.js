// 말랑동물 매치 가든 — 순수 게임 로직 (화면과 분리, node에서 테스트 가능)
// 보드: g[r][c] = 동물 타일 또는 null, ob[r][c] = 장애물 또는 null
// 장애물 종류: void(빈 칸, 보드 아님) / crate(hp1~2) / ice(hp1~2) / stone(특수 효과로만) / slime / chest(hp2) / chain(타일 위에 씌움)
//   balloon(kind와 같은 동물이 옆에서 터져야 터짐) / cloud(차례마다 옆 칸으로 떠다님, 옆에서 한 번)
(function (root) {
  const W = 8, H = 8, K = 6;
  const RAINBOW = -1;
  const BLOCKERS = ['crate', 'ice', 'stone', 'slime', 'chest', 'balloon', 'cloud'];

  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  let nextId = 1;
  function tile(kind, sp) { return { id: nextId++, kind, sp: sp || null }; }
  const inb = (r, c) => r >= 0 && r < H && c >= 0 && c < W;
  const isVoid = (ob, r, c) => !inb(r, c) || (ob[r][c] && ob[r][c].type === 'void');
  const isBlock = (ob, r, c) => inb(r, c) && ob[r][c] && BLOCKERS.includes(ob[r][c].type);
  const isChain = (ob, r, c) => inb(r, c) && ob[r][c] && ob[r][c].type === 'chain';
  const kindAt = (g, r, c) => (inb(r, c) && g[r][c] && g[r][c].kind >= 0 ? g[r][c].kind : -9);
  const emptyOb = () => Array.from({ length: H }, () => Array(W).fill(null));

  // 매칭 그룹 찾기: 가로·세로 3+ 연결과 2x2 정사각형
  function findGroups(g) {
    const mk = () => Array.from({ length: H }, () => Array(W).fill(0));
    const mark = mk(), hRun = mk(), vRun = mk(), sqr = mk();
    for (let r = 0; r < H; r++) {
      let c = 0;
      while (c < W) {
        const k = kindAt(g, r, c); let e = c + 1;
        if (k >= 0) while (e < W && kindAt(g, r, e) === k) e++;
        if (k >= 0 && e - c >= 3) for (let i = c; i < e; i++) { mark[r][i] = 1; hRun[r][i] = e - c; }
        c = e;
      }
    }
    for (let c = 0; c < W; c++) {
      let r = 0;
      while (r < H) {
        const k = kindAt(g, r, c); let e = r + 1;
        if (k >= 0) while (e < H && kindAt(g, e, c) === k) e++;
        if (k >= 0 && e - r >= 3) for (let i = r; i < e; i++) { mark[i][c] = 1; vRun[i][c] = e - r; }
        r = e;
      }
    }
    for (let r = 0; r < H - 1; r++) for (let c = 0; c < W - 1; c++) {
      const k = kindAt(g, r, c);
      if (k >= 0 && kindAt(g, r, c + 1) === k && kindAt(g, r + 1, c) === k && kindAt(g, r + 1, c + 1) === k)
        for (const [a, b] of [[r, c], [r, c + 1], [r + 1, c], [r + 1, c + 1]]) { mark[a][b] = 1; sqr[a][b] = 1; }
    }
    const seen = mk(), groups = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (!mark[r][c] || seen[r][c]) continue;
      const k = kindAt(g, r, c), cells = [], st = [[r, c]]; seen[r][c] = 1;
      while (st.length) {
        const [a, b] = st.pop(); cells.push([a, b]);
        for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const x = a + da, y = b + db;
          if (inb(x, y) && mark[x][y] && !seen[x][y] && kindAt(g, x, y) === k) { seen[x][y] = 1; st.push([x, y]); }
        }
      }
      let mh = 0, mv = 0, sq = false;
      for (const [a, b] of cells) { mh = Math.max(mh, hRun[a][b]); mv = Math.max(mv, vRun[a][b]); sq = sq || !!sqr[a][b]; }
      let special = null;
      if (mh >= 5 || mv >= 5) special = 'rainbow';
      else if (mh >= 3 && mv >= 3) special = 'bomb';
      else if (mh === 4) special = 'h';
      else if (mv === 4) special = 'v';
      else if (sq) special = 'hammer';
      groups.push({ kind: k, cells, special });
    }
    return groups;
  }

  const isSpecialCombo = (a, b) => !!(a && b && (a.kind === RAINBOW || b.kind === RAINBOW || (a.sp && b.sp)));
  function swap(g, a, b) { const t = g[a[0]][a[1]]; g[a[0]][a[1]] = g[b[0]][b[1]]; g[b[0]][b[1]] = t; }
  const canSwap = (g, ob, a, b) => g[a[0]][a[1]] && g[b[0]][b[1]] && !isChain(ob, a[0], a[1]) && !isChain(ob, b[0], b[1]);

  function moveMakesMatch(g, ob, a, b) {
    if (!canSwap(g, ob, a, b)) return false;
    if (isSpecialCombo(g[a[0]][a[1]], g[b[0]][b[1]])) return true;
    swap(g, a, b); const ok = findGroups(g).length > 0; swap(g, a, b);
    return ok;
  }
  function findMove(g, ob) {
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (c + 1 < W && moveMakesMatch(g, ob, [r, c], [r, c + 1])) return [[r, c], [r, c + 1]];
      if (r + 1 < H && moveMakesMatch(g, ob, [r, c], [r + 1, c])) return [[r, c], [r + 1, c]];
    }
    return null;
  }

  // 장애물 배치를 받아 빈자리를 동물로 채운 시작 보드 만들기
  function fillBoard(ob, rand, kinds) {
    const KK = kinds || K;
    for (let tries = 0; tries < 400; tries++) {
      const g = Array.from({ length: H }, () => Array(W).fill(null));
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        if (isVoid(ob, r, c) || isBlock(ob, r, c)) continue;
        let k, n = 0;
        do { k = Math.floor(rand() * KK); n++; } while (n < 30 && (
          (kindAt(g, r, c - 1) === k && kindAt(g, r, c - 2) === k) ||
          (kindAt(g, r - 1, c) === k && kindAt(g, r - 2, c) === k) ||
          (kindAt(g, r - 1, c) === k && kindAt(g, r, c - 1) === k && kindAt(g, r - 1, c - 1) === k)));
        g[r][c] = tile(k);
      }
      if (!findGroups(g).length && findMove(g, ob)) return g;
    }
    // 마지막 수단: 섞기로 맞춤
    const g = fillBoard(emptyOb(), rand, KK);
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (isVoid(ob, r, c) || isBlock(ob, r, c)) g[r][c] = null;
    shuffle(g, ob, rand, KK);
    return g;
  }
  const newBoard = (rand) => fillBoard(emptyOb(), rand);

  // 종류만 다시 섞기 (특수 블록·사슬 칸은 그대로)
  function shuffle(g, ob, rand, kinds) {
    const KK = kinds || K;
    const cells = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (g[r][c] && !g[r][c].sp && g[r][c].kind >= 0 && !isChain(ob, r, c)) cells.push([r, c]);
    const tiles = cells.map(([r, c]) => g[r][c]);
    for (let t = 0; t < 300; t++) {
      for (let i = tiles.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [tiles[i], tiles[j]] = [tiles[j], tiles[i]]; }
      cells.forEach(([r, c], i) => { g[r][c] = tiles[i]; });
      if (!findGroups(g).length && findMove(g, ob)) return true;
    }
    for (let t = 0; t < 600; t++) {
      cells.forEach(([r, c]) => { g[r][c].kind = Math.floor(rand() * KK); });
      if (!findGroups(g).length && findMove(g, ob)) return true;
    }
    return false;
  }

  function mostCommonKind(g) {
    const cnt = Array(K).fill(0);
    for (const row of g) for (const t of row) if (t && t.kind >= 0) cnt[t.kind]++;
    let best = 0; for (let k = 0; k < K; k++) if (cnt[k] > cnt[best]) best = k;
    return best;
  }

  // 망치 블록이 내리칠 칸 고르기 (게임에서 목표 우선으로 바꿔 끼움). taken: 이미 지워질 칸 key 집합
  let hammerPick = (g, ob, taken) => {
    const cand = [], tiles = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      if (isVoid(ob, r, c) || taken.has(r * W + c)) continue;
      if (ob[r][c]) cand.push([r, c]); else if (g[r][c]) tiles.push([r, c]);
    }
    const L = cand.length ? cand : tiles; return L.length ? L[Math.floor(Math.random() * L.length)] : null;
  };
  // 지울 칸 집합을 특수 블록 연쇄까지 펼치기. 장애물 칸도 포함(직접 맞음)
  function expandClear(g, ob, seeds, effects, protect) {
    const key = (r, c) => r * W + c;
    const out = new Set(), fired = new Set(), q = [];
    const add = (r, c) => {
      if (!inb(r, c) || isVoid(ob, r, c)) return;
      if (!g[r][c] && !ob[r][c]) return;
      const k = key(r, c); if (protect && protect.has(k)) return;
      if (!out.has(k)) { out.add(k); q.push([r, c]); }
    };
    for (const [r, c] of seeds) add(r, c);
    while (q.length) {
      const [r, c] = q.shift(); const t = g[r][c];
      if (!t || fired.has(t.id) || isChain(ob, r, c)) continue; // 사슬에 묶인 특수 블록은 사슬만 풀림
      if (t.kind === RAINBOW) {
        fired.add(t.id); const k = mostCommonKind(g);
        effects.push({ type: 'rainbow', r, c, kind: k });
        for (let a = 0; a < H; a++) for (let b = 0; b < W; b++) if (g[a][b] && g[a][b].kind === k) add(a, b);
      } else if (t.sp === 'h') { fired.add(t.id); effects.push({ type: 'h', r, c }); for (let b = 0; b < W; b++) add(r, b); }
      else if (t.sp === 'v') { fired.add(t.id); effects.push({ type: 'v', r, c }); for (let a = 0; a < H; a++) add(a, c); }
      else if (t.sp === 'bomb') { fired.add(t.id); effects.push({ type: 'bomb', r, c, rad: 1 }); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) add(r + a, c + b); }
      else if (t.sp === 'hammer') {
        fired.add(t.id);
        for (const [da, db] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) add(r + da, c + db);
        const tg = hammerPick(g, ob, out);
        effects.push({ type: 'hammer', r, c, tr: tg ? tg[0] : null, tc: tg ? tg[1] : null });
        if (tg) add(tg[0], tg[1]);
      }
    }
    return [...out].map(k => [Math.floor(k / W), k % W]);
  }

  // 특수+특수 조합
  function comboSeeds(g, ob, a, b, effects) {
    const ta = g[a[0]][a[1]], tb = g[b[0]][b[1]];
    const [r, c] = b; const seeds = [];
    const all = (fn) => { for (let x = 0; x < H; x++) for (let y = 0; y < W; y++) if (!isVoid(ob, x, y) && fn(x, y)) seeds.push([x, y]); };
    if (ta.kind === RAINBOW && tb.kind === RAINBOW) {
      effects.push({ type: 'rainbow2', r, c }); ta.kind = tb.kind = 0; all(() => true); return seeds;
    }
    if (ta.kind === RAINBOW || tb.kind === RAINBOW) {
      const rb = ta.kind === RAINBOW ? ta : tb, other = rb === ta ? tb : ta;
      const k = other.kind; effects.push({ type: 'rainbow', r, c, kind: k });
      rb.kind = 0;
      if (other.sp) {
        for (let x = 0; x < H; x++) for (let y = 0; y < W; y++) {
          const t = g[x][y]; if (t && t.kind === k) { if (!t.sp) t.sp = other.sp === 'bomb' || other.sp === 'hammer' ? other.sp : ((x + y) % 2 ? 'h' : 'v'); seeds.push([x, y]); }
        }
      } else all((x, y) => g[x][y] && g[x][y].kind === k);
      seeds.push(a, b); return seeds;
    }
    const s1 = ta.sp, s2 = tb.sp; ta.sp = tb.sp = null;
    const line = (s) => s === 'h' || s === 'v';
    if (s1 === 'hammer' || s2 === 'hammer') {
      // 망치 + 망치: 망치 3개 / 망치 + 다른 특수: 날아간 자리에서 그 특수 효과
      const taken = new Set([r * W + c, a[0] * W + a[1]]);
      for (const [da, db] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (inb(r + da, c + db)) { seeds.push([r + da, c + db]); taken.add((r + da) * W + c + db); }
      const other = s1 === 'hammer' ? s2 : s1;
      const n = other === 'hammer' ? 3 : 1;
      for (let i = 0; i < n; i++) {
        const tg = hammerPick(g, ob, taken); if (!tg) break; taken.add(tg[0] * W + tg[1]);
        effects.push({ type: 'hammer', r, c, tr: tg[0], tc: tg[1], carry: other === 'hammer' ? null : other });
        seeds.push(tg);
        if (other === 'bomb') for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) { if (inb(tg[0] + x, tg[1] + y)) seeds.push([tg[0] + x, tg[1] + y]); }
        else if (other === 'h') { for (let y = 0; y < W; y++) seeds.push([tg[0], y]); }
        else if (other === 'v') { for (let x = 0; x < H; x++) seeds.push([x, tg[1]]); }
      }
      seeds.push(a, b); return seeds;
    }
    if (s1 === 'bomb' && s2 === 'bomb') {
      effects.push({ type: 'bomb', r, c, rad: 2 });
      for (let x = -2; x <= 2; x++) for (let y = -2; y <= 2; y++) if (inb(r + x, c + y)) seeds.push([r + x, c + y]);
    } else if (line(s1) && line(s2)) {
      effects.push({ type: 'h', r, c }, { type: 'v', r, c }); all((x, y) => x === r || y === c);
    } else {
      for (const d of [-1, 0, 1]) effects.push({ type: 'h', r: r + d, c }, { type: 'v', r, c: c + d });
      all((x, y) => Math.abs(x - r) <= 1 || Math.abs(y - c) <= 1);
    }
    seeds.push(a, b); return seeds;
  }

  // 장애물 피해 적용. cleared: 이번에 지워진 타일 칸, hits: 효과가 직접 닿은 칸
  // 반환: { broken:[{r,c,type}], damaged:[{r,c,type}], unchained:[{r,c}] }
  function applyDamage(g, ob, cleared, hits) {
    const done = new Set(), res = { broken: [], damaged: [], unchained: [] };
    const hit = (r, c, direct, kind) => {
      if (!inb(r, c)) return; const o = ob[r][c]; if (!o || o.type === 'void' || o.type === 'chain') return;
      const k = r * W + c; if (done.has(k)) return;
      if (o.type === 'stone' && !direct) return;
      if (o.type === 'balloon' && !direct && kind !== o.kind) return;   // 풍선은 그려진 동물이 옆에서 터질 때만
      done.add(k);
      o.hp = (o.hp || 1) - 1;
      if (o.hp <= 0) { ob[r][c] = null; res.broken.push({ r, c, type: o.type, kind: o.kind }); }
      else res.damaged.push({ r, c, type: o.type });
    };
    for (const [r, c] of hits) hit(r, c, true);
    for (const [r, c, kind] of cleared) for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) hit(r + dr, c + dc, false, kind);
    return res;
  }


  // 한 번의 지우기 파동: 지울 칸 펼치기 → 사슬 풀기 → 타일 제거 → 장애물 피해 → 특수 블록 생성
  // conv: [[r,c], special] (그 칸 타일은 지우지 않고 특수 블록으로 바꿈)
  function wave(g, ob, seeds, eff, protect, conv) {
    const cl = expandClear(g, ob, seeds, eff, protect);
    const ev = { cells: cl, tiles: [], chains: [], dmg: null, conv: [] };
    const cleared = [], hits = [];
    for (const [r, c] of cl) {
      if (isChain(ob, r, c)) { ob[r][c] = null; ev.chains.push({ r, c }); continue; }
      if (g[r][c]) { ev.tiles.push({ t: g[r][c], r, c }); cleared.push([r, c, g[r][c].kind]); }
      else if (ob[r][c]) hits.push([r, c]);
    }
    for (const { r, c } of ev.tiles) g[r][c] = null;
    ev.dmg = applyDamage(g, ob, cleared, hits);
    for (const [[r, c], sp] of (conv || [])) {
      const t = g[r][c]; if (!t) continue;
      if (sp === 'rainbow') { t.kind = RAINBOW; t.sp = null; } else t.sp = sp;
      ev.conv.push({ t, r, c, sp });
    }
    return ev;
  }
  // 매칭 그룹에서 지울 칸과 특수 블록 생성 위치 계산
  function groupSeeds(g, ob, groups, swapped) {
    const seeds = [], protect = new Set(), conv = [];
    for (const gr of groups) {
      for (const c of gr.cells) seeds.push(c);
      if (gr.special) {
        const ok = ([r, c]) => !g[r][c].sp && g[r][c].kind >= 0 && !isChain(ob, r, c);
        const spot = gr.cells.find(([r, c]) => swapped && swapped.some(s => s[0] === r && s[1] === c) && ok([r, c]))
          || gr.cells.find(ok);
        if (spot) { protect.add(spot[0] * W + spot[1]); conv.push([spot, gr.special, gr.cells]); }
      }
    }
    return { seeds, protect, conv };
  }

  // 중력: 세로로 떨어짐 → 더 내려올 게 없으면 대각선 위에서 미끄러져 옴
  // 각 타일이 지나간 칸 목록을 돌려줌
  function gravity(g, ob, rand, kinds) {
    const KK = kinds || K;
    const paths = new Map(), spawnN = Array(W).fill(0);
    const open = (r, c) => inb(r, c) && !isVoid(ob, r, c) && !isBlock(ob, r, c);       // 타일이 들어갈 수 있는 칸
    const movable = (r, c) => inb(r, c) && g[r][c] && !isChain(ob, r, c) && !isBlock(ob, r, c);
    const entry = (r, c) => { for (let x = r - 1; x >= 0; x--) if (!isVoid(ob, x, c)) return false; return true; };
    const step = (t, fr, fc, r, c) => { if (!paths.has(t)) paths.set(t, [[fr, fc]]); paths.get(t).push([r, c]); };
    const mv = (fr, fc, r, c) => { g[r][c] = g[fr][fc]; g[fr][fc] = null; step(g[r][c], fr, fc, r, c); };
    // 세로 낙하 + 생성만으로 더 바뀌지 않을 때까지
    const vertical = () => {
      let any = false, ch = true;
      while (ch) {
        ch = false;
        for (let r = H - 1; r >= 0; r--) for (let c = 0; c < W; c++) {
          if (g[r][c] || !open(r, c)) continue;
          if (r > 0 && movable(r - 1, c)) { mv(r - 1, c, r, c); ch = any = true; }
          else if (entry(r, c)) {
            const t = tile(Math.floor(rand() * KK)); g[r][c] = t; spawnN[c]++;
            paths.set(t, [[r - spawnN[c], c], [r, c]]); t.spawned = true; ch = any = true;
          }
        }
      }
      return any;
    };
    // 위에서 영영 내려올 수 없는 빈칸인지 (위쪽 칸들이 전부 막혔거나 비었는데 공급이 끊긴 경우)
    const starved = (r, c) => { for (let x = r - 1; x >= 0; x--) { if (!open(x, c)) return true; if (g[x][c]) return !movable(x, c); if (entry(x, c)) return false; } return !entry(r, c); };
    for (let guard = 0; guard < 400; guard++) {
      vertical();
      let moved = false;
      // 대각선: 아래쪽 빈칸부터
      for (let r = H - 1; r > 0 && !moved; r--) for (let c = 0; c < W && !moved; c++) {
        if (g[r][c] || !open(r, c) || !starved(r, c)) continue;
        for (const d of (r + c) % 2 ? [-1, 1] : [1, -1]) {
          const cc = c + d;
          if (!movable(r - 1, cc)) continue;
          if (open(r, cc) && !g[r][cc]) continue; // 그 타일은 자기 아래로 떨어지는 게 먼저
          mv(r - 1, cc, r, c); moved = true; break;
        }
      }
      if (!moved) break;
    }
    // 그래도 막혀서 못 채운 칸은 그 자리에 새 블록이 뿅 생김
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (!g[r][c] && open(r, c)) {
      const t = tile(Math.floor(rand() * KK)); g[r][c] = t; t.spawned = true; t.popin = true; paths.set(t, [[r, c], [r, c]]);
    }
    return paths;
  }
  // 위에서 새 블록이 닿을 수 없는 칸(주머니) 찾기: 단계 만들 때 이런 칸은 장애물로 채움
  function pockets(ob) {
    const pass = (r, c) => inb(r, c) && !isVoid(ob, r, c) && !isBlock(ob, r, c) && !isChain(ob, r, c);
    const seen = Array.from({ length: H }, () => Array(W).fill(false)), q = [];
    for (let c = 0; c < W; c++) for (let r = 0; r < H; r++) { if (isVoid(ob, r, c)) continue; if (pass(r, c)) { seen[r][c] = true; q.push([r, c]); } break; }
    while (q.length) {
      const [r, c] = q.shift();
      for (const dc of [0, -1, 1]) { const x = r + 1, y = c + dc; if (pass(x, y) && !seen[x][y]) { seen[x][y] = true; q.push([x, y]); } }
    }
    const out = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (pass(r, c) && !seen[r][c]) out.push([r, c]);
    return out;
  }
  function holes(g, ob) { let n = 0; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (!g[r][c] && !isVoid(ob, r, c) && !isBlock(ob, r, c)) n++; return n; }

  // 슬라임 번지기: 근처 타일 하나를 슬라임으로
  function spreadSlime(g, ob, rand) {
    const cand = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (ob[r][c] && ob[r][c].type === 'slime')
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = r + dr, y = c + dc;
        if (inb(x, y) && g[x][y] && !ob[x][y] && !g[x][y].sp && g[x][y].kind >= 0) cand.push([x, y]);
      }
    if (!cand.length) return null;
    const [r, c] = cand[Math.floor(rand() * cand.length)];
    const t = g[r][c]; g[r][c] = null; ob[r][c] = { type: 'slime', hp: 1 };
    return { r, c, t };
  }

  // 구름 떠다니기: 구름마다 옆 칸의 평범한 블록과 자리를 바꿈 (특수 블록·다른 방해물 쪽으로는 안 감)
  function driftClouds(g, ob, rand) {
    const cl = [], used = new Set(), out = [];
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (ob[r][c] && ob[r][c].type === 'cloud') cl.push([r, c]);
    for (const [r, c] of cl) {
      const cand = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [r + a, c + b]).filter(([x, y]) => inb(x, y) && !used.has(x * W + y) && g[x][y] && !ob[x][y] && !g[x][y].sp && g[x][y].kind >= 0);
      if (!cand.length) continue;
      const [x, y] = cand[Math.floor(rand() * cand.length)], t = g[x][y];
      ob[x][y] = ob[r][c]; ob[r][c] = null; g[r][c] = t; g[x][y] = null; used.add(x * W + y); used.add(r * W + c);
      out.push({ from: [r, c], to: [x, y], t });
    }
    return out;
  }

  // 보스 공격: 보통 동물 칸 몇 개를 장애물로 바꿈
  function bossAttack(g, ob, rand, boss, n) {
    const type = ['slime', 'crate', 'crate', 'stone', 'ice', 'chain'][boss % 6];
    const cand = [];
    for (let r = 2; r < H; r++) for (let c = 0; c < W; c++) if (g[r][c] && !ob[r][c] && !g[r][c].sp && g[r][c].kind >= 0) cand.push([r, c]);
    const out = [];
    for (let i = 0; i < n && cand.length; i++) {
      const [r, c] = cand.splice(Math.floor(rand() * cand.length), 1)[0];
      if (type === 'chain') ob[r][c] = { type: 'chain', hp: 1 };
      else { out.push({ r, c, t: g[r][c] }); g[r][c] = null; ob[r][c] = type === 'ice' ? { type: 'ice', hp: 1 } : { type, hp: 1 }; }
      if (type === 'chain') out.push({ r, c, t: null });
    }
    return { type, cells: out };
  }
  // 보스 한 번 공격으로 바뀌는 칸 수: 단계가 올라도 천천히, 돌·사슬은 깨기 어려워 더 적게 (못 깰 만큼 쌓이지 않게)
  function bossAtkN(stage, boss) { const cap = [4, 4, 4, 3, 4, 3][boss % 6]; return Math.min(cap, 2 + Math.floor(stage / 60)); }
  function countOb(ob, type) { let n = 0; for (const row of ob) for (const o of row) if (o && o.type === type) n++; return n; }

  const api = { W, H, K, RAINBOW, BLOCKERS, rng, tile, inb, isVoid, isBlock, isChain, emptyOb, canSwap, findGroups, findMove, fillBoard, newBoard, shuffle, swap, isSpecialCombo, expandClear, comboSeeds, applyDamage, wave, groupSeeds, gravity, holes, pockets, bossAttack, bossAtkN, spreadSlime, driftClouds, countOb, mostCommonKind };
  api.setHammerPick = (fn) => { hammerPick = fn; };
  if (typeof module !== 'undefined') module.exports = api; else root.MG = api;
})(this);
