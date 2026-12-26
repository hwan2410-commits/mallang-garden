{
const M = window.MG, ST = window.STAGES, W = M.W, H = M.H;
const KINDS = ['rabbit', 'chick', 'cat', 'frog', 'bear', 'owl'];
const KNAME = ['토끼', '병아리', '고양이', '개구리', '곰', '부엉이'];
const KCOL = ['#ff8fb8', '#ffd84a', '#6cc6ff', '#6ddc8a', '#f0a070', '#b993f2'];
const SKFX = ['sk_carrot', 'sk_feather', 'sk_claw', 'sk_tongue', 'sk_paw', 'sk_moon'];
const GMAX = 16, LV_CUT = [0, 2, 3, 4, 5], LV_COST = [300, 600, 1000, 1500];
const GM = (i) => GMAX - LV_CUT[Math.min(4, ((typeof SAVE !== 'undefined' && SAVE.lv && SAVE.lv[i]) || 1) - 1)];   // 친구 레벨이 오를수록 스킬 게이지가 짧아져요
let SKIN = [null, null, null, null, null, null];   // 도감에서 고른 같은 색 동물 (없으면 기본)
const DEX = [
  { id: 'piglet', slot: 0, name: '아기 돼지', need: 15, skill: '진흙 구르기', desc: '가로 두 줄을 지워요' },
  { id: 'hamster', slot: 1, name: '햄스터', need: 30, skill: '해바라기씨 폭탄', desc: '폭탄 블록 3개를 만들어요' },
  { id: 'penguin', slot: 2, name: '아기 펭귄', need: 50, skill: '얼음 미끄럼', desc: '세로 두 줄을 지워요' },
  { id: 'turtle', slot: 3, name: '거북이', need: 75, skill: '등껍질 굴리기', desc: '십자 모양으로 지워요' },
  { id: 'fox', slot: 4, name: '여우', need: 100, skill: '여우불', desc: '블록 10개를 지워요' },
  { id: 'koala', slot: 5, name: '코알라', need: 130, skill: '낮잠 구름', desc: '이동 횟수 +3' },
];
const tileImg = (k) => SKIN[k] || KINDS[k];
const animalName = (k) => { const d = SKIN[k] && DEX.find(x => x.id === SKIN[k]); return d ? d.name : KNAME[k]; };
const skillName = (k) => { const d = SKIN[k] && DEX.find(x => x.id === SKIN[k]); return d ? d.skill : SKILL_INFO[k]; };
const OBI = { crate: 'crate1', ice: 'ice1', chain: 'chain', stone: 'stone', slime: 'slime', chest: 'chest', balloon: 'balloon', cloud: 'cloud' };
const OBN = { crate: '상자', ice: '얼음', chain: '사슬', stone: '돌', slime: '슬라임', chest: '보물상자', balloon: '풍선', cloud: '구름' };
const INTRO = {
  crate1: ['crate1', '나무 상자', '옆에서 동물을 맞추면 부서져요.'],
  crate2: ['crate2', '단단한 상자', '두 번 맞아야 부서져요. 한 번 맞으면 평범한 상자가 돼요.'],
  ice: ['ice1', '얼음', '옆에서 두 번 맞추면 녹아요.'],
  chain: ['chain', '사슬', '사슬에 묶인 동물은 옮길 수 없어요. 그 동물을 맞추면 사슬이 풀려요.'],
  stone: ['stone', '돌', '보통 매칭으로는 안 깨져요. 특수 블록, 스킬, 아이템으로 부숴요.'],
  slime: ['slime', '슬라임', '내 차례에 슬라임을 하나도 못 건드리면 옆으로 번져요.'],
  chest: ['chest', '보물상자', '옆에서 두 번 맞추면 열려요.'],
  balloon: ['balloon', '동물 풍선', '풍선에 그려진 동물을 바로 옆에서 맞춰야 터져요. 특수 블록과 스킬로도 터뜨릴 수 있어요.'],
  cloud: ['cloud', '졸린 구름', '내가 움직일 때마다 옆 칸으로 둥실 떠다녀요. 옆에서 한 번 맞추면 사라져요.'],
};
const VERSION = '1.1.1', HURRY = 5;   // HURRY: 남은 이동이 이만큼 이하이면 음악이 빨라짐
const CONTINUE_PRICE = [300, 600, 900], MOVE_COIN = 5;
const BOSS_NAMES = ['장난꾸러기 슬라임 대장', '투덜 까마귀', '너구리 도둑', '선글라스 두더지', '심술 말벌', '졸린 구름 유령'];
// 보스마다 고유 규칙 1개 (61단계부터 2회차는 강화판: 규칙 하나 더 + 색 바뀜 + 이름 앞에 '강화')
const BOSS_RULE = ['anger', 'weak', 'steal', 'hide', 'pierce', 'row'];
const RULE_NAME = { anger: '분노', weak: '약점', steal: '도둑', hide: '숨기', pierce: '특수만', row: '줄 사슬' };
const RULE_TXT = {
  anger: '체력이 절반 아래로 떨어지면 화가 나서 2번 움직일 때마다 공격해요.',
  weak: '약점 색 동물을 터뜨리면 피해가 2배! 약점은 공격할 때마다 바뀌어요.',
  steal: '공격할 때 판의 특수 블록 하나를 훔쳐 평범한 블록으로 만들어요.',
  hide: '공격한 뒤 다음 한 번은 숨어서 피해가 절반이에요.',
  pierce: '특수 블록이 낀 폭발은 1.5배, 일반 블록만 터뜨리면 피해가 70%예요.',
  row: '공격할 때 가로 4칸을 사슬로 묶어요.',
};
let bossRules = [], bossRound = 0, bossWeak = 0;
const bossNm = (b) => ['', '강화 ', '초강화 '][Math.min(2, bossRound)] + BOSS_NAMES[b];
const josaGa = (s) => { const c = s.charCodeAt(s.length - 1) - 0xAC00; return c >= 0 && c % 28 ? '이' : '가'; };
const BOSS_ATK = ['슬라임을 뿌렸어요', '상자를 떨어뜨렸어요', '상자를 숨겼어요', '돌을 굴렸어요', '얼음을 쏘았어요', '사슬로 묶었어요'];
const BOSS_ATK2 = ['슬라임을 뿌려요.', '상자를 떨어뜨려요.', '상자를 숨겨 놔요.', '돌을 굴려요.', '얼음을 쏴요.', '사슬로 묶어요.'];
const VILLAGES = [['토끼네 당근밭', '당근 바구니'], ['병아리네 해바라기 언덕', '해바라기 씨앗 주머니'], ['고양이네 나무 집', '털실 선물 상자'],
  ['개구리네 연못', '연꽃 선물 상자'], ['곰네 꿀벌 숲', '꿀단지'], ['부엉이네 달빛 숲', '별빛 등불']];
const vIdx = (n) => Math.max(0, Math.floor((n - 1) / 10)) % VILLAGES.length;   // 10단계마다 마을이 바뀜
const STAR_GOAL = 20;                                                 // 마을(10단계)마다 별 20개 모으면 보상

// ---------- 이미지 ----------
const IMG = {};
const names = [...KINDS, ...DEX.map(d => d.id), ...DEX.flatMap(d => ['h_' + d.id, 'v_' + d.id, 'pose_' + d.id]), 'boss_0', 'boss_1', 'boss_2', 'boss_3', 'boss_4', 'boss_5', 'bg_0', 'bg_1', 'bg_2', 'bg_3', 'bg_4', 'bg_5', 'ui_hand', ...[0, 1, 2, 3, 4, 5].flatMap(i => ['h_' + i, 'v_' + i]), 'pose_0', 'pose_1', 'pose_2', 'pose_3', 'pose_4', 'pose_5', 'vgift_0', 'vgift_1', 'vgift_2', 'vgift_3', 'vgift_4', 'vgift_5', 'rainbow', 'badge_h', 'badge_v', 'badge_bomb', 'star', 'star_empty', 'skill_ring',
  'fx_star', 'fx_drop', 'fx_petal', 'fx_wood', 'fx_ice', 'fx_stone', ...SKFX, 'item_hammer', 'item_missile',
  'crate1', 'crate2', 'ice1', 'ice2', 'chain', 'stone', 'slime', 'slime_small', 'chest', 'chest_open', 'balloon', 'balloon_0', 'balloon_1', 'balloon_2', 'balloon_3', 'balloon_4', 'balloon_5', 'cloud', 'cloud_pop', 'gold',
  'rockets_h', 'bomb', 'gift_chest', 'vfx_boom', 'vfx_smoke', 'vfx_sparks', 'vfx_ring', 'vfx_moonbeam', 'vfx_pow'];
let loadFail = 0;
const loads = names.map(n => new Promise(res => {
  const im = new Image(), src = 'a/' + n + '.webp'; let tries = 0; IMG[n] = im;
  im.onload = res; im.onerror = () => { if (++tries < 3) setTimeout(() => { im.src = src + '?r=' + tries; }, 600 * tries); else { loadFail++; res(); } };
  im.src = src;
}));

// ---------- 플랫폼 (웹 / 토스) ----------
// 지금은 웹(브라우저 저장소). 토스 출시 때 이 객체만 토스 SDK로 바꾸면 저장·광고가 연결됨
const Platform = {
  name: 'web',
  get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
  set(key, v) { try { localStorage.setItem(key, v); } catch (e) {} },
  adsReady: false,                                  // 토스 리워드 광고 연결 전에는 광고 버튼을 숨김
  async showRewardAd() { return false; },
};

// ---------- 소리 (임시: 코드로 만든 효과음) ----------
let AC = null, muted = false;
// 설정: 배경음·효과음 따로 켜고 끄기 (예전 '소리' 버튼 값이 있으면 이어받음)
const oldSnd = Platform.get('mg_sound');
let bgmOn = Platform.get('mg_bgm') != null ? Platform.get('mg_bgm') === '1' : (oldSnd == null || oldSnd === '2');
let sfxOn = Platform.get('mg_sfx') != null ? Platform.get('mg_sfx') === '1' : (oldSnd == null || oldSnd !== '0');
muted = !sfxOn;
// 소리를 내면 안 되는 때(앱이 뒤로 감·광고·전화·무음 모드)에는 소리 장치를 통째로 쉬게 함
const Hush = { pause: false, silent: false };
function applyAudio() {
  if (!AC) return; const off = document.hidden || Hush.pause || Hush.silent;
  try { if (off) { if (AC.state === 'running') AC.suspend(); } else if (AC.state !== 'running') AC.resume(); } catch (e) {}
}
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } applyAudio(); loadSfx(); bgm.start(); }
document.addEventListener('visibilitychange', applyAudio);
// 진동 (안드로이드만 지원, 아이폰은 브라우저가 막아 둠)
let vibOn = Platform.get('mg_vib') !== '0';
const buzz = (p) => { if (vibOn && navigator.vibrate && !document.hidden) try { navigator.vibrate(p); } catch (e) {} };
function tone(f, dur, type, vol, slide) {
  if (!AC || muted) return;
  const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + dur);
  g.gain.setValueAtTime(vol || .18, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, vol, hp) {
  if (!AC || muted) return;
  const n = AC.sampleRate * dur | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = hp || 1200; g.gain.value = vol || .25;
  s.connect(f).connect(g).connect(AC.destination); s.start();
}
// 배경음악: 밝은 5음계 멜로디 + 베이스를 코드로 연주 (나중에 음악 파일로 교체 가능)
const bgm = (() => {
  let timer = null, step = 0, theme = 0;
  const SC = [0, 2, 4, 7, 9, 12, 14, 16];
  const PROG = [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]];
  const BASE = [262, 247, 294, 233, 277, 220]; // 마을마다 조금 다른 음높이
  function note(f, t, dur, type, vol) {
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + .05);
  }
  let mode = 'lobby', hurry = false, want = false;
  // 평소엔 느긋하게, 이동이 얼마 안 남았을 때(hurry)만 빠르게
  const TEMPO = { lobby: 210, play: 205, boss: 185, bonus: 165 }, FAST = { play: 150, boss: 125 };
  const gap = () => (hurry && FAST[mode]) || TEMPO[mode];
  // 게임 중 느긋한 멜로디 (8마디, -1은 쉼)
  const MEL = [[16, -1, -1, 19, -1, 16, -1, -1], [14, -1, -1, 19, -1, 14, -1, -1], [12, -1, -1, 16, -1, 21, -1, -1], [21, -1, 19, -1, 17, -1, -1, -1],
    [19, -1, -1, 16, -1, 24, -1, -1], [23, -1, -1, 19, -1, 14, -1, -1], [16, -1, -1, 21, -1, 19, -1, 16], [17, -1, 16, -1, 14, -1, 12, -1]];
  // 게임 중 음악: 같은 동물 마을 음높이를 쓰되 다른 코드 진행 + 통통 튀는 아르페지오 + 박자 베이스
  const PPROG = [[0, 4, 7, 12], [7, 11, 14, 19], [9, 12, 16, 21], [5, 9, 12, 17]];
  const BPROG = [[0, 3, 7, 12], [0, 3, 7, 10], [-2, 2, 5, 9], [-4, 0, 3, 7]];   // 보스: 단조의 긴장감
  const ARP = [0, 1, 2, 3, 2, 1, 2, 3];
  function tick() {
    if (!AC || !bgmOn || window.__comicQuiet || document.hidden) return;
    if (hurry !== want && step % 8 === 0) { hurry = want; restart(); }   // 마디가 바뀔 때 자연스럽게 빨라지고 느려짐
    const t = AC.currentTime + .05, base = BASE[((theme % BASE.length) + BASE.length) % BASE.length], bar = Math.floor(step / 8) % 4;
    const hz = (semi) => base * Math.pow(2, semi / 12);
    if (mode === 'lobby') {
      const ch = PROG[bar];
      if (step % 8 === 0) note(hz(ch[0] - 12), t, 1.1, 'sine', .05);
      if (step % 2 === 0) { const r = Math.sin(step * 12.9898 + theme) * 43758.5453; const pick = SC[Math.floor((r - Math.floor(r)) * SC.length)]; note(hz(pick), t, .32, 'triangle', .035); }
      if (step % 4 === 2) note(hz(ch[1]), t, .2, 'sine', .018);
    } else if (mode === 'bonus' || (mode === 'play' && !hurry)) {
      const ch = PPROG[bar], m = MEL[Math.floor(step / 8) % 8][step % 8];
      if (step % 8 === 0) note(hz(ch[0] - 12), t, 1.4, 'sine', .055);
      if (step % 8 === 4) note(hz(ch[2] - 12), t, .7, 'sine', .028);
      if (step % 4 === 2) { note(hz(ch[1]), t, .22, 'sine', .014); note(hz(ch[2]), t, .22, 'sine', .012); }
      if (m >= 0) note(hz(m), t, .5, 'triangle', .034);
      if (mode === 'bonus' && step % 8 === 6) note(hz(ch[3] + 12), t, .3, 'sine', .022);
    } else if (mode === 'boss' && !hurry) {
      const ch = BPROG[bar];
      if (step % 4 === 0) note(hz(ch[0] - 12), t, .5, 'triangle', .06);
      if (step % 2 === 0) note(hz(ch[ARP[step % 8]]), t, .26, 'triangle', .03);
      if (step % 8 === 7) note(hz(ch[0] - 5), t, .14, 'sine', .03);
    } else {
      const boss = mode === 'boss', ch = (boss ? BPROG : PPROG)[bar], dur = boss ? .16 : .2;
      if (step % 4 === 0) note(hz(ch[0] - 12), t, boss ? .3 : .38, boss ? 'triangle' : 'sine', boss ? .07 : .06);          // 박자 베이스
      if (step % 4 === 2) note(hz(ch[0] - 5), t, .16, 'sine', .035);
      note(hz(ch[ARP[step % 8]] + (boss ? 0 : 12)), t, dur, boss ? 'square' : 'triangle', boss ? .018 : .03);               // 아르페지오
      if (!boss && step % 8 === 6) note(hz(ch[3] + 12), t, .3, 'sine', .028);                                                  // 반짝 포인트
    }
    step++;
  }
  function restart() { if (timer) { clearInterval(timer); timer = setInterval(tick, gap()); } }
  return {
    start() { if (timer || !AC) return; timer = setInterval(tick, gap()); },
    setTheme(k) { theme = k; },
    setMode(m) { want = false; if (m === mode && !hurry) return; hurry = false; mode = m; step = 0; restart(); },
    setHurry(v) { want = !!v; },
    get info() { return { mode, hurry, gap: gap() }; },
  };
})();
// ---------- 효과음: 일레븐랩스로 만든 귀여운 효과음(WAV, 앞쪽 무음 제거) — 못 불러오면 코드로 만든 소리 ----------
const SFX_PICK = { swap: '3', pop: 'c2', bad: '1', crate: 'c2', ice: 'c2', stone: 'c4', slime: 'c1', chain: 'c2', chest: 'c1', line: 'c3', bomb: 'c1', rainbow: 'c3', hammer: 'c4', skill: '3', coin: 'c4', bonus: '1', win: '1', lose: '2', bossdown: '4' };
const SFX_VOL = { pop: .55, swap: .5, coin: .45, line: .65, bomb: .7, hammer: .4, land: .3 };
// 예전에 만든 소리는 음을 살짝 올려 더 가볍고 귀엽게
const SFX_RATE = { swap: 1.1, bad: 1.15, skill: 1.15, bonus: 1.15, win: 1.05, lose: 1.08, bossdown: 1.1 };
const SBUF = {}; let sfxLoading = false;
function loadSfx() {
  if (sfxLoading || !AC) return; sfxLoading = true;
  for (const [k, v] of Object.entries(SFX_PICK)) {
    fetch(`s/${k}_${v}.wav`).then(r => r.ok ? r.arrayBuffer() : null).then(b => b && new Promise((res, rej) => AC.decodeAudioData(b, res, rej))).then(buf => { if (buf) SBUF[k] = buf; }).catch(() => {});
  }
}
const sLast = {};
function play(k, vol, rate, gap) {
  if (!AC || muted) return false;
  const buf = SBUF[k]; if (!buf) return false;
  const t = AC.currentTime; if (gap && sLast[k] && t - sLast[k] < gap) return true; sLast[k] = t;
  const src = AC.createBufferSource(), g = AC.createGain();
  src.buffer = buf; src.playbackRate.value = (rate || 1) * (SFX_RATE[k] || 1); g.gain.value = (vol == null ? 1 : vol) * (SFX_VOL[k] || .8);
  src.connect(g).connect(AC.destination); src.start(t);
  return true;
}
const OB_SFX = { crate: 'crate', ice: 'ice', stone: 'stone', slime: 'slime', chest: 'chest', chain: 'chain', balloon: 'pop', cloud: 'pop' }, OB_RATE = { balloon: 1.5, cloud: .72 };
const sfx = {
  swap: () => play('swap', 1, 1, .05) || tone(520, .08, 'triangle', .12, 1.4),
  bad: () => play('bad') || tone(260, .14, 'triangle', .14, .7),
  pop: (combo) => play('pop', 1, 1 + Math.min(combo || 1, 8) * .05, .045) || (() => { const f = 600 * Math.pow(1.12, Math.min(combo, 10)); tone(f, .12, 'sine', .2, 1.6); })(),
  line: () => play('line', 1, 1, .08) || (noise(.35, .3, 900), tone(300, .3, 'sawtooth', .06, 3)),
  rainbow: () => play('rainbow', 1, 1, .1) || tone(880, .3, 'triangle', .1, 1.5),
  special: () => play('line', 1, 1, .08) || (noise(.35, .3, 900), tone(300, .3, 'sawtooth', .06, 3)),
  bomb: () => play('bomb', 1, 1, .07) || (noise(.7, .6, 180), tone(90, .5, 'sine', .45, .35)),
  hammer: () => play('hammer', 1, 1, .06) || tone(500, .1, 'square', .08, .5),
  ob: (type, soft) => play(OB_SFX[type] || 'crate', soft ? .55 : 1, OB_RATE[type] || (soft ? 1.15 : 1), .05) || (noise(.12, .35, 2200), tone(900, .06, 'square', .04, .5)),
  crack: () => play('crate', .8, 1, .05) || (noise(.12, .35, 2200), tone(900, .06, 'square', .04, .5)),
  land: () => tone(180 + Math.random() * 40, .05, 'sine', .05, .8),
  coin: () => play('coin', 1, 1, .06) || (tone(1320, .08, 'square', .05), setTimeout(() => tone(1760, .12, 'square', .05), 70)),
  skill: () => play('skill') || (tone(660, .12, 'triangle', .15, 1.5), setTimeout(() => tone(990, .18, 'triangle', .15, 1.3), 90)),
  bonus: () => play('bonus', .8, 1, .05) || tone(700, .1, 'triangle', .1, 1.8),
  bossdown: () => play('bossdown') || sfx.bomb(),
  win: () => play('win') || [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, .25, 'triangle', .18), i * 120)),
  lose: () => play('lose') || [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, .3, 'triangle', .15), i * 160)),
};
{ const add = (k, p) => { const f = sfx[k]; sfx[k] = (...a) => { f(...a); buzz(p); }; }; add('bomb', 25); add('hammer', 20); add('line', 12); add('rainbow', 30); add('bossdown', [40, 60, 80]); add('win', [20, 50, 20]); add('bad', 15); }

// ---------- 저장 ----------
const ITEMS = [
  { id: 'hammer', name: '뿅망치', aim: true },
  { id: 'missile', name: '미사일', aim: true },
  { id: 'shuffle', name: '섞기', aim: false },
  { id: 'moves', name: '이동 +5', aim: false },
];
// 시작 부스터: 판을 시작할 때 특수 블록을 미리 깔고 시작
const BOOSTS = [
  { id: 'line', name: '줄 블록', img: 'rockets_h', price: 120 },
  { id: 'bomb', name: '폭탄 블록', img: 'bomb', price: 180 },
  { id: 'rainbow', name: '무지개 구슬', img: 'rainbow', price: 300 },
];
const QUESTS = [
  { id: 'clear', name: '단계 클리어하기', stat: 'clears', base: 3, step: 2, reward: 'hammer', n: 1 },
  { id: 'obst', name: '장애물 부수기', stat: 'obstacles', base: 40, step: 30, reward: 'missile', n: 1 },
  { id: 'special', name: '특수 블록 만들기', stat: 'specials', base: 15, step: 10, reward: 'missile', n: 1 },
  { id: 'skill', name: '동물 스킬 쓰기', stat: 'skills', base: 5, step: 3, reward: 'shuffle', n: 1 },
  { id: 'star3', name: '별 3개로 클리어하기', stat: 'star3', base: 1, step: 1, reward: 'moves', n: 1 },
  { id: 'pop', name: '블록 터뜨리기', stat: 'popped', base: 300, step: 200, reward: 'hammer', n: 2 },
];
let lastT = 0;   // 이 창이 마지막으로 읽거나 쓴 저장의 시각 (다른 창이 그 뒤에 저장했는지 알아내는 데 씀)
const starSum = (o) => Object.values(o.stars || {}).reduce((a, b) => a + (+b || 0), 0);
// 두 저장 중 a가 더 앞선 진행인지: 처음부터 다시 하기·진행 옮기기를 한 시각 → 단계 → 별 → 저장 시각 순서로 비교
function ahead(a, b) { for (const d of [(+a.rst || 0) - (+b.rst || 0), (+a.max || 1) - (+b.max || 1), starSum(a) - starSum(b), (+a._t || 0) - (+b._t || 0)]) if (d) return d > 0; return false; }
let SAVE = { v: 2, items: { hammer: 1, missile: 1, shuffle: 1, moves: 1 }, q: {}, stars: {}, max: 1, coins: 100 };
const readSave = (k) => { try { const o = JSON.parse(Platform.get(k) || 'null'); return o && o.items && typeof o.items === 'object' ? o : null; } catch (e) { return null; } };
try {
  const s0 = readSave('mg_save') || readSave('mg_save2');   // 저장이 깨졌으면 한 단계 전 백업에서 복구
  if (s0 && s0.items) Object.assign(SAVE, s0);
  lastT = SAVE._t || 0;
  if (!s0 || !s0.v) { SAVE.v = 2; SAVE.stars = SAVE.stars || {}; SAVE.max = SAVE.max || 1; SAVE.coins = SAVE.coins == null ? 100 : SAVE.coins; }
} catch (e) {}
function normSave() {
  SAVE.q = SAVE.q || {};
  QUESTS.forEach(q => { if (!SAVE.q[q.id]) SAVE.q[q.id] = { lv: 0, p: 0 }; });
  SAVE.stars = SAVE.stars || {};
  SAVE.gifts = SAVE.gifts || {}; SAVE.starClaim = SAVE.starClaim || {}; SAVE.skin = SAVE.skin || [null, null, null, null, null, null]; SAVE.tut = SAVE.tut || {}; SAVE.daily = SAVE.daily || {}; SAVE.seen = SAVE.seen || {}; SAVE.met = SAVE.met || {}; SAVE.bonus = SAVE.bonus || {}; if (!Array.isArray(SAVE.lv) || SAVE.lv.length !== 6) SAVE.lv = [1, 1, 1, 1, 1, 1];
  const num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d);
  SAVE.coins = Math.max(0, Math.floor(num(SAVE.coins, 100))); SAVE.max = Math.max(1, Math.floor(num(SAVE.max, 1)));
  ITEMS.forEach(it => { SAVE.items[it.id] = Math.max(0, Math.floor(num(SAVE.items[it.id], 0))); });
  SAVE.garden = SAVE.garden || {}; SAVE.fails = SAVE.fails || {};
  SAVE.boost = SAVE.boost || { line: 1, bomb: 1, rainbow: 1 }; BOOSTS.forEach(b => { SAVE.boost[b.id] = Math.max(0, Math.floor(num(SAVE.boost[b.id], 0))); });
  SAVE.streak = Math.max(0, Math.floor(num(SAVE.streak, 0))); SAVE.att = SAVE.att || { n: 0, k: '' };
  SKIN = SAVE.skin.slice();
  if (SAVE.hearts == null) { SAVE.hearts = 5; SAVE.heartT = Date.now(); }
}
normSave();
const HMAX = 5, HREFILL = 30 * 60 * 1000, HEART_PRICE = 300;
if (SAVE.hearts == null) { SAVE.hearts = HMAX; SAVE.heartT = Date.now(); }
function heartsTick() {
  const t = Date.now();
  if (!(SAVE.heartT <= t)) SAVE.heartT = t;   // 기기 시계를 뒤로 돌려도 하트 충전이 멈추지 않게
  if (SAVE.hearts >= HMAX) { SAVE.heartT = t; return; }
  while (SAVE.hearts < HMAX && t - SAVE.heartT >= HREFILL) { SAVE.hearts++; SAVE.heartT += HREFILL; }
  if (SAVE.hearts >= HMAX) SAVE.heartT = t;
}
function loseHeart() { heartsTick(); if (SAVE.hearts >= HMAX) SAVE.heartT = Date.now(); SAVE.hearts = Math.max(0, SAVE.hearts - 1); save(); heartBreakFx(); }
// 하트가 줄 때: 하트 칸에서 하트가 깨지며 떨어짐
function heartBreakFx() {
  const el = [...document.querySelectorAll('.hearts')].find(e => e.offsetParent); if (!el) return;
  const r = el.querySelector('.heart').getBoundingClientRect();
  for (const sg of [-1, 1]) { const h = document.createElement('img'); h.src = 'a/ui_heart.webp'; h.className = 'flyer'; h.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;clip-path:inset(0 ${sg < 0 ? 50 : 0}% 0 ${sg < 0 ? 0 : 50}%)`; document.body.appendChild(h);
    h.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${sg * 14}px,30px) rotate(${sg * 35}deg)`, opacity: 0 }], { duration: 700, easing: 'ease-in' }).onfinish = () => h.remove(); }
  el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2)', offset: .3 }, { transform: 'scale(1)' }], { duration: 400 });
  renderHearts(); tone(300, .2, 'triangle', .06, .6);
}
function heartLeft() { const ms = Math.max(0, HREFILL - (Date.now() - SAVE.heartT)); const m = Math.floor(ms / 60000), sec = Math.floor(ms / 1000) % 60; return m + ':' + String(sec).padStart(2, '0'); }
// 저장: 기기 + (가능하면) 클로드 계정에도 같이 저장 → 홈 화면 앱이 초기화돼도 이어짐
const Cloud = { ok: false, ready: false, ref: null, timer: 0, state: '확인 중' };
Cloud.init = async () => {
  try {
    if (!window.claude || !claude.use) { Cloud.state = '기기에만 저장'; return; }
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) { Cloud.state = '기기에만 저장 (로그인 필요)'; return; }
    const id = await user.id();
    Cloud.ref = db.doc('data/users/' + id + '/save'); Cloud.ok = true; Cloud.state = '계정에도 저장 중';
  } catch (e) { Cloud.state = '기기에만 저장'; }
};
Cloud.load = async () => {
  try {
    await Cloud.init(); if (!Cloud.ok) return;
    const snap = await Cloud.ref.get();
    if (snap.exists) {
      const d = snap.data(); const r = JSON.parse(d.json);
      const pristine = !SAVE.rst && !Object.keys(SAVE.stars || {}).length && (SAVE.max || 1) <= 1;
      if (r && r.items && (pristine || ahead(r, SAVE))) { adopt(r); Cloud.state = '계정에서 불러옴'; }
      else if (r && ahead(SAVE, r)) { Cloud.ready = true; Cloud.push(); }
    } else if (SAVE._t) { Cloud.ready = true; Cloud.push(); }
  } catch (e) { Cloud.state = '기기에만 저장'; }
  Cloud.ready = true;
};
// 앱을 다시 켰을 때: 그사이 다른 기기에서 더 진행했으면 그 진행을 가져오고, 옛 진행으로 덮어쓰지 않음
Cloud.check = async () => {
  const snap = await Cloud.ref.get(); if (!snap.exists) return false;
  const r = JSON.parse(snap.data().json); if (!r || !r.items || !ahead(r, SAVE)) return false;
  adopt(r); return true;
};
Cloud.write = async () => {
  Cloud.timer = 0;
  try { if (Cloud.stale) { const got = await Cloud.check(); Cloud.stale = false; if (got) return; } await Cloud.ref.set({ json: JSON.stringify(SAVE), t: SAVE._t }); } catch (e) {}
};
Cloud.push = () => {
  if (!Cloud.ok || !Cloud.ready) return; clearTimeout(Cloud.timer);
  Cloud.timer = setTimeout(Cloud.write, 1200);
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (Cloud.ok && Cloud.timer) { clearTimeout(Cloud.timer); Cloud.write(); } return; }
  syncTabs(); if (Cloud.ok) { Cloud.stale = true; if (!inGame) Cloud.check().then(() => { Cloud.stale = false; }).catch(() => {}); }
});
// 다른 창·기기의 더 앞선 진행을 이 창으로 가져옴
function adopt(o) {
  for (const k of Object.keys(SAVE)) delete SAVE[k];
  Object.assign(SAVE, o); normSave(); lastT = SAVE._t || Date.now(); SAVE._t = lastT; lastBody = '';
  Platform.set('mg_save', JSON.stringify(SAVE)); Platform.set('mg_t', String(lastT));
  if (booted) { renderItems(); renderQuestDot(); if (!inGame) { renderHome(true); toast('다른 곳에서 한 진행을 가져왔어요', 1600); } }
}
// 다른 창이 저장했으면 비교해서 앞선 쪽을 남김. 가져왔으면 true
function syncTabs() {
  const mk = Platform.get('mg_t'); if (!mk || mk === String(lastT)) return false;
  const o = readSave('mg_save'); if (!o || !ahead(o, SAVE)) return false;
  adopt(o); return true;
}
let bakT = 0, lastBody = '';
function save() {
  if (syncTabs()) return;
  // 바뀐 게 없으면 저장 시각도 그대로 둠 (가만히 있던 창이 더 새 저장인 것처럼 보이지 않게)
  const body = JSON.stringify({ ...SAVE, _t: 0, heartT: SAVE.hearts >= HMAX ? 0 : SAVE.heartT }); if (body === lastBody) return;
  SAVE._t = Math.max(Date.now(), lastT + 1); const s = JSON.stringify(SAVE);
  if (Math.abs(SAVE._t - bakT) > 60000) { bakT = SAVE._t; const old = Platform.get('mg_save'); if (old && old.length > 20) Platform.set('mg_save2', old); }
  Platform.set('mg_save', s); lastT = SAVE._t; lastBody = body; Platform.set('mg_t', String(lastT)); Cloud.push();
}
const qTarget = (q) => q.base + q.step * SAVE.q[q.id].lv;
function stat(name, v) {
  let ready = false;
  QUESTS.forEach(q => { if (q.stat === name) { const s = SAVE.q[q.id]; const was = s.p >= qTarget(q); s.p = Math.min(qTarget(q), s.p + (v || 1)); if (!was && s.p >= qTarget(q)) ready = true; } });
  save(); renderQuestDot();
  if (ready) toast('퀘스트 완료! 보상을 받으세요', 1100);
}

// ---------- 상태 ----------
const $ = (id) => document.getElementById(id);
const cv = $('cv'); let ctx = cv.getContext('2d');
let DPR = 1, cs = 60, pad = 10, BW = 0;
let rand = M.rng(Date.now() & 0xffffffff);
let rest = new Set(), grid = null, ob = null, obv = null, busy = false, sel = null, moves = 0, total = 0, stage = 1, goals = [], gauge = Array(6).fill(0), over = false;
let obGhost = [], freeze = 0, turns = 0, coinHold = 0;
const obHold = new Map(); // 효과가 닿기 전까지 장애물을 원래 모습으로 보여 줌: key -> { o, until }
let fx = [], parts = [], tweens = [], dying = [], shake = 0, now = 0, aim = null, slimeHit = false, contN = 0, inGame = false;

let compactOn = false;
function layout(force) {
  // 주소창·툴바 때문에 높이가 조금씩 흔들려도 판 크기가 들쭉날쭉하지 않게: 경계에 여유를 둠(690 이하면 켜고 720 이상이면 끔)
  const ih = window.innerHeight; compactOn = compactOn ? ih < 720 : ih < 690;
  document.body.classList.toggle('tiny', ih < 590); document.body.classList.toggle('compact', compactOn);   // 화면이 짧으면(예: 앱 안 브라우저) 위아래 버튼을 줄여 판을 키움
  const wrap = $('wrap');
  const s = Math.min(wrap.clientWidth, wrap.clientHeight, 520);
  const ndpr = Math.min(window.devicePixelRatio || 1, 2);   // 3배율 화면도 2배로 그려서 그리는 양을 절반 이하로
  if (!force && BW && ndpr === DPR && Math.abs(Math.floor(s) - BW) < 8) return;   // 8px 미만 변화는 무시
  DPR = ndpr;
  BW = Math.floor(s); pad = Math.round(BW * 0.025); cs = (BW - pad * 2) / W;
  cv.style.width = cv.style.height = BW + 'px';
  cv.width = cv.height = Math.round(BW * DPR);
}
let rlT = 0; function relayoutSoon() { clearTimeout(rlT); rlT = setTimeout(() => { if (inGame) layout(); }, 250); }
window.addEventListener('resize', () => { if (inGame) relayoutSoon(); });
// 위쪽·아래쪽 패널 높이가 나중에 바뀌어도(보스 패널, 글꼴·그림 로딩, 주소창 변화) 판이 겹치지 않게 다시 맞춤
(() => { let raf = 0, lw = 0, lh = 0; const w = $('wrap'); if (!w || !window.ResizeObserver) return;
  new ResizeObserver(() => { if (!inGame) return; const W = w.clientWidth, Hh = w.clientHeight; if (W === lw && Hh === lh) return; lw = W; lh = Hh; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (inGame) relayoutSoon(); }); }).observe(w); })();

function initTile(t, r, c) {
  t.x = c; t.y = r; t.v = 0; t.path = null;
  t.sq = 0; t.sqv = 0; t.s = 1; t.a = 1; t.ox = 0; t.oy = 0; t.press = 0; t.dragSq = 0;
  return t;
}
function forTiles(fn) { for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (grid[r][c]) fn(grid[r][c], r, c); }
function tween(dur, fn) { return new Promise(res => tweens.push({ t: 0, dur, fn, res })); }
// 판 번호표: 나가거나 새 판을 시작하면 번호가 바뀌고, 이전 판에서 기다리던 연출은 더 이어지지 않음
let runId = 0;
const wait = (ms) => new Promise(r => { const id = runId; setTimeout(() => { if (id === runId) r(); }, ms); });
const gt = (fn, ms) => { const id = runId; return setTimeout(() => { if (id === runId) fn(); }, ms); };
// 진행 중 오류가 나도 화면이 멈춰 버리지 않게: 판을 정리하고 이어서 할 수 있게 함
const guard = (fn) => async (...a) => { const id = runId; try { return await fn(...a); } catch (e) { if (id === runId) recover(e); } };
function recover(e) {
  try { console.warn('[mg] 복구', e); } catch (x) {}
  if (!inGame || !grid || over) return;
  tweens = []; dying = []; drag = null; sel = null; aim = null; obHold.clear();
  try { M.gravity(grid, ob, rand); } catch (x) {}
  forTiles((t, r, c) => { initTile(t, r, c); t.spawned = t.popin = false; t.charge = 0; t.spHidden = t.fakeRainbow = false; });
  goals.forEach(g => { if (g.type !== 'boss' && g.type !== 'animal') g.n = Math.min(g.n, M.countOb(ob, g.type)); g.shown = g.n; });
  $('cutin').style.display = 'none'; renderHud(); renderSkills(); renderItems(); busy = true;
  afterTurn();
}
const ease = (k) => 1 - Math.pow(1 - k, 3);
const back = (k) => { const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };

// 장애물 화면값 (흔들림 등)
function obVis(r, c) { if (!obv[r][c]) obv[r][c] = { sq: 0, sqv: 0, s: 1 }; return obv[r][c]; }

// ---------- 하던 판 저장: 앱이 꺼지거나 새로고침돼도 그 판을 이어서 함 ----------
const RUN_KEY = 'mg_run';
function saveRun() {
  if (!inGame || !grid || over) return;
  Platform.set(RUN_KEY, JSON.stringify({ v: 1, n: stage, mode, day: dayKey, dn: dayN, bst: usedBoost, g: grid.map(r => r.map(t => t ? (t.gold ? [t.kind, t.sp || 0, 1] : [t.kind, t.sp || 0]) : 0)), bg: bonusGot, ob, goals: goals.map(({ type, kind, n, max, boss }) => ({ type, kind, n, max, boss })), moves, total, gauge, rest: [...rest], contN, turns, la: bossLastAtk, bw: bossWeak }));
}
function clearRun() { Platform.set(RUN_KEY, ''); }
function loadRun() {
  try {
    const r = JSON.parse(Platform.get(RUN_KEY) || 'null'); if (!r || r.v !== 1) return null;
    const grid8 = (x) => Array.isArray(x) && x.length === H && x.every(q => Array.isArray(q) && q.length === W);
    if (!grid8(r.g) || !grid8(r.ob) || !Array.isArray(r.goals) || (!r.goals.length && r.mode !== 'bonus') || !(r.moves >= 0) || !(r.total > 0) || !Array.isArray(r.gauge) || r.gauge.length !== 6) return null;
    if (r.mode === 'bonus' && !bonusReady(r.n)) return null;
    if (r.mode === 'daily' ? (r.day !== todayKey() || SAVE.daily[todayKey()]) : !(r.n >= 1 && r.n <= SAVE.max)) return null;
    return r;
  } catch (e) { return null; }
}
// ---------- 단계 시작 ----------
let mode = 'normal', skillMsg = false, dayKey = '', dayN = 0, usedBoost = [];
function startStage(n, opt) {
  opt = opt || {};
  mode = opt.daily ? 'daily' : opt.bonus ? 'bonus' : 'normal'; bonusGot = bonusShown = (opt.bonus && opt.run && opt.run.bg) || 0; bonusMute = false; dayN = opt.daily || 0; dayKey = opt.daily ? (opt.run && opt.run.day) || todayKey() : '';
  usedBoost = ((opt.run ? opt.run.bst : opt.boost) || []).filter(id => BOOSTS.some(b => b.id === id));
  showView('game');
  const def = opt.daily ? ST.daily(opt.daily) : opt.bonus ? ST.bonus(n) : ST.make(n);
  document.body.classList.toggle('bonus', mode === 'bonus');
  setTheme(def.boss != null ? def.boss : opt.daily ? opt.daily % 6 : vIdx(n));
  bgm.setMode(def.boss != null ? 'boss' : opt.bonus ? 'bonus' : 'play');
  stage = n; $('home').scrollTop = 0; over = false; busy = true; sel = null; aim = null; drag = null; fx = []; parts = []; dying = []; tweens = []; contN = 0; turns = 0; shake = 0; freeze = 0; obGhost = [];
  ob = def.ob.map(row => row.map(o => o && { ...o })); obHold.clear();
  obv = M.emptyOb();
  goals = def.goals.map(g => ({ ...g, shown: g.n, max: g.n }));
  // 같은 판에서 막히면 이동을 몰래 더 줌: 2번 실패 +4, 3번 +7, 5번 +11 (티 내지 않고)
  const fl = (!opt.daily && !opt.bonus && SAVE.fails && SAVE.fails[n]) || 0;
  moves = total = def.moves + (fl >= 5 ? 11 : fl >= 3 ? 7 : fl >= 2 ? 4 : 0); gauge = Array(6).fill(0);
  // 한 판마다 랜덤으로 4마리만 스킬을 쓸 수 있고, 나머지 2마리는 쉬어요
  { const ids = [0, 1, 2, 3, 4, 5]; for (let q = 5; q > 0; q--) { const j = Math.floor(Math.random() * (q + 1)); [ids[q], ids[j]] = [ids[j], ids[q]]; } rest = new Set(window.__noRest || opt.bonus ? [] : ids.slice(4)); if (opt.bonus) gauge = gauge.map((_, i) => Math.floor(GM(i) / 2)); }
  grid = M.fillBoard(ob, rand);
  forTiles((t, r, c) => { initTile(t, r, c); t.path = [[r - H - 1 - (W - c) * .15, c], [r, c]]; t.y = t.path[0][0]; t.pi = 0; });
  bossLastAtk = 0; coinHold = 0; resetHint();
  { const b0 = goals.find(x => x.type === 'boss'); bossRound = b0 ? Math.floor((n - 1) / 60) : 0;
    bossRules = b0 ? [BOSS_RULE[b0.boss]].concat(bossRound >= 1 ? [BOSS_RULE[(b0.boss + 3) % 6]] : []) : []; bossWeak = Math.floor(Math.random() * 6); }
  if (opt.run) {   // 하던 판 이어하기
    const r = opt.run; ob = r.ob.map(row => row.map(o => o && { ...o }));
    grid = r.g.map((row, y) => row.map((c, x) => c ? Object.assign(initTile(M.tile(c[0], c[1] || null), y, x), c[2] ? { gold: true } : null) : null));
    goals = r.goals.map(q => ({ ...q, shown: q.n })); moves = r.moves; total = r.total; gauge = r.gauge.slice(); rest = new Set(r.rest); contN = r.contN || 0; turns = r.turns || 0; bossLastAtk = r.la || 0; bossWeak = r.bw || 0;
  }
  const isBoss = goals.some(g => g.type === 'boss');
  $('arena').classList.toggle('on', isBoss); $('arena').classList.remove('warn', 'angry');
  $('bimg').getAnimations().forEach(a => a.cancel());
  layout(true);
  renderHud(); renderSkills(); renderItems();
  if (opt.bonus && !opt.run) { const L = []; forTiles(t => L.push(t)); for (let q = 0; q < 14 && L.length; q++) L.splice(Math.floor(rand() * L.length), 1)[0].gold = true; }
  skillMsg = !opt.run && !opt.bonus && (n > 3 || !!opt.daily);
  const gifts = opt.run || opt.daily ? [] : opt.bonus ? ['line', 'line', 'bomb', 'bomb', 'rainbow'] : [...(opt.boost || []), ...(n === SAVE.max ? streakGift(SAVE.streak) : [])];
  waitSettle().then(async () => {
    if (opt.run) { if (moves <= 0) { if (mode === 'bonus') bonusEnd(); else lose(); return; } if (!M.findMove(grid, ob)) { await afterTurn(); return; } idle(); return; }
    for (const id of gifts) { placeBoost(id); await wait(opt.bonus ? 130 : 260); }
    if (opt.bonus) { if (SAVE.tut.bonus) { toast('블록을 터뜨려 코인을 모아요!', 1300); idle(); } else showBonusIntro(); return; }
    if (def.boss != null) showBossIntro(def.boss);
    else if (metNew(def)) showIntro(metNew(def));
    else { idle(); startTips(); }
  });
}
// ---------- 튜토리얼 말풍선·손가락 ----------
let guideEl = null;
function clearGuide() { if (guideEl) { guideEl.remove(); guideEl = null; } const t = $('tipbox'); if (t) t.remove(); }
function tip(key, text, anchor, place) {
  if (SAVE.tut[key]) return false;
  SAVE.tut[key] = 1; save();
  const old = $('tipbox'); if (old) old.remove();
  const el = document.createElement('div'); el.id = 'tipbox'; el.className = 'tip ' + (place || 'up'); el.innerHTML = `<span></span><small>눌러서 닫기</small>`;
  el.querySelector('span').textContent = text;
  document.body.appendChild(el);
  const r = anchor ? anchor.getBoundingClientRect() : cv.getBoundingClientRect();
  const w = Math.min(300, innerWidth - 24); el.style.width = w + 'px';
  el.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + 'px';
  if (place === 'down') el.style.top = (r.bottom + 12) + 'px'; else el.style.bottom = (innerHeight - r.top + 12) + 'px';
  el.addEventListener('click', () => el.remove());
  setTimeout(() => { if (el.isConnected) el.remove(); }, 7000);
  return true;
}
function handGuide(a, b) {
  clearGuide();
  const bx = cv.getBoundingClientRect(), p = (q) => [bx.left + pad + (q[1] + .5) * cs, bx.top + pad + (q[0] + .5) * cs];
  const [x0, y0] = p(a), [x1, y1] = p(b);
  guideEl = document.createElement('img'); guideEl.src = 'a/ui_hand.webp'; guideEl.className = 'hand';
  guideEl.style.cssText = `left:${x0 - cs * .2}px;top:${y0 - cs * .1}px;width:${cs * 1.4}px`;
  document.body.appendChild(guideEl);
  guideEl.animate([{ transform: 'translate(0,0)', opacity: 0 }, { transform: 'translate(0,0)', opacity: 1, offset: .2 }, { transform: `translate(${x1 - x0}px,${y1 - y0}px)`, opacity: 1, offset: .7 }, { transform: `translate(${x1 - x0}px,${y1 - y0}px)`, opacity: 0 }], { duration: 1500, iterations: Infinity });
}
function startTips() {
  if (skillMsg) { skillMsg = false; toast('이번 판 스킬: ' + [0, 1, 2, 3, 4, 5].filter(k => !rest.has(k)).map(animalName).join(', '), 1900); }
  if (mode === 'daily') return;
  if (stage === 1 && !SAVE.tut.swap) {
    const m = M.findMove(grid, ob);
    if (m) { handGuide(m[0], m[1]); tip('swap', '블록을 옆으로 밀어서 같은 동물 3개를 맞춰요!', cv, 'down'); }
  } else if (stage >= 4) tip('items', '막히면 위쪽 아이템을 써 보세요. 퀘스트를 깨면 더 받을 수 있어요.', $('items'), 'down');
}
function setTheme(k) {
  const im = IMG['bg_' + k];
  document.body.style.backgroundImage = `url(a/${im && im.naturalWidth ? 'bg_' + k : 'bg'}.webp)`;
  bgm.setTheme(k);
}
// ---------- 보너스 판: 보스를 처음 이기면 한 번. 목표도 실패도 없이 12번 움직이며 코인을 모음 ----------
let bonusGot = 0, bonusShown = 0, bonusMute = false;
const GOLD_COIN = 5, BONUS_CHEST = 20, BONUS_SP = 8;
const bonusReady = (n) => n % 10 === 0 && !!SAVE.stars[n] && !SAVE.bonus[n];
function openBonus(n) {
  if (!bonusReady(n)) return;
  overlay('보너스 판', n + '단계 보스를 이긴 선물이에요. 12번 움직이는 동안 터뜨린 만큼 코인을 받아요. 하트를 쓰지 않아요.', null, [['시작!', '', () => startStage(n, { bonus: true })], ['나중에 할게요', 'gray', () => {}]]);
  $('stars').innerHTML = '<img src="a/gold.webp" alt="">';
}
function showBonusIntro() {
  SAVE.tut.bonus = 1; save();
  overlay('보너스 판!', '실패가 없는 판이에요. 12번 움직이는 동안 블록을 터뜨리면 코인이 쏟아져요. 금화가 붙은 블록은 코인 5개!', null, [['시작!', '', () => idle()]]);
  $('stars').innerHTML = '<img src="a/gold.webp" alt="">';
}
// 코인은 터지는 즉시 저장하고, 화면 숫자는 그 블록이 터지는 순간에 올림
function bonusAdd(list) {   // list: [{ v: 코인, d: 터지는 시각(ms), r, c, fly }]
  if (mode !== 'bonus' || bonusMute || !list.length) return;
  const by = new Map(); let sum = 0;
  for (const x of list) { sum += x.v; const k = Math.round(x.d / 80) * 80; by.set(k, (by.get(k) || 0) + x.v); }
  bonusGot += sum; SAVE.coins += sum; coinHold += sum;
  for (const [d, v] of by) gt(() => { bonusShown = Math.min(bonusGot, bonusShown + v); coinHold = Math.max(0, coinHold - v); renderHud(); bumpGoal(0); }, d + 380);
  list.filter(x => x.fly).slice(0, 9).forEach(x => gt(() => flyCoin(x.r, x.c), x.d));
}
function flyCoin(r, c) {
  const tgt = $('goal0'); if (!tgt || !inGame) return;
  const b = cv.getBoundingClientRect(), tr = tgt.getBoundingClientRect(), sz = cs * .55, x0 = b.left + pad + (c + .5) * cs, y0 = b.top + pad + (r + .5) * cs;
  const el = document.createElement('img'); el.src = 'a/gold.webp'; el.className = 'flyer'; el.style.cssText = `left:${x0 - sz / 2}px;top:${y0 - sz / 2}px;width:${sz}px;height:${sz}px`; document.body.appendChild(el);
  const dx = tr.left + 20 - x0, dy = tr.top + tr.height / 2 - y0;
  el.animate([{ transform: 'translate(0,0) scale(.6)' }, { transform: `translate(${dx * .2 + (Math.random() - .5) * 60}px,${dy * .12 + 24}px) scale(1.25)`, offset: .35 }, { transform: `translate(${dx}px,${dy}px) scale(.7)` }], { duration: 560, easing: 'cubic-bezier(.4,0,.6,1)' }).onfinish = () => { el.remove(); sfx.coin(); };
}
async function bonusEnd() {
  if (over) return; over = true; clearRun(); SAVE.bonus[stage] = 1; save();
  const spN = () => { const L = []; forTiles((t, r, c) => { if (t.sp || t.kind === M.RAINBOW) L.push([r, c]); }); return L; };
  if (spN().length) {   // 남은 특수 블록을 마저 터뜨려 줌 (건너뛰면 하나에 코인 8개로 바로 계산)
    let skipped = false; const sb = $('skipFin'); sb.classList.add('on');
    const skipP = new Promise(r => { sb.onclick = () => { if (skipped) return; skipped = true; r(); }; });
    const fin = (async () => { toast('남은 특수 블록도 펑펑!', 1000); await wait(500); for (let q = 0; q < 4 && !skipped; q++) { const L = spN(); if (!L.length) break; await doWave(L, [], new Set(), [], 1); await cascade(null); } })().catch(() => {});
    await Promise.race([fin, skipP]); sb.classList.remove('on'); sb.onclick = null;
    if (skipped) { const v = spN().length * BONUS_SP; bonusMute = true; bonusGot += v; SAVE.coins += v; }
  }
  await wait(450); bonusMute = true; save(); coinHold = 0; bonusShown = bonusGot; renderHud(); sfx.win(); sfx.coin();
  overlay('보너스 판 끝!', '', null, [[SAVE.max + '단계 하기', '', () => goNext(SAVE.max)], ['홈으로', 'pink', () => showView('home')]]);
  $('stars').innerHTML = '<img src="a/gold.webp" alt="">';
  $('ovP').innerHTML = `<span class="rwd"><span><i class="coin"></i>코인 +${bonusGot.toLocaleString('ko-KR')}</span></span><small class="rwdsub">다음 보스를 이기면 또 열려요</small>`;
}
// 다음 단계로: 하트가 없으면 시작 창을 열어 줌
function goNext(n) { heartsTick(); if (SAVE.hearts > 0) startStage(n); else { showView('home'); openStage(n); } }
function showBossIntro(b) {
  $('ovT').textContent = '보스 등장!';
  $('stars').innerHTML = `<img src="a/boss_${b}.webp" alt="" class="bimgI${bossRound ? ' r' + Math.min(2, bossRound) : ''}">`;
  $('ovP').innerHTML = `<b class="bnm">${bossNm(b)}</b>블록을 터뜨려 체력을 0으로! 방해물을 부수면 3배로 아파해요.<br>3번 움직일 때마다 ${BOSS_ATK2[b]}` + bossRules.map(r => `<span class="brl"><i>${RULE_NAME[r]}</i>${RULE_TXT[r]}</span>`).join('');
  const box = $('ovB'); box.innerHTML = '';
  const bt = document.createElement('button'); bt.className = 'btn'; bt.textContent = '덤벼라!';
  bt.onclick = () => { $('ov').classList.remove('on'); idle(); startTips(); }; box.appendChild(bt);
  $('ov').classList.add('on');
}
const metNew = (def) => (def.newType && INTRO[def.newType] ? def.newType : ['balloon', 'cloud'].find(t => !SAVE.met[t] && def.ob.some(row => row.some(o => o && o.type === t)))) || null;
function showIntro(type) {
  if (type === 'balloon' || type === 'cloud') { SAVE.met[type] = 1; save(); }
  const [img, name, desc] = INTRO[type];
  $('ovT').textContent = '새 장애물: ' + name;
  $('stars').innerHTML = `<img src="a/${img}.webp" alt="" style="width:96px;height:96px">`;
  $('ovP').textContent = desc;
  const box = $('ovB'); box.innerHTML = '';
  const b = document.createElement('button'); b.className = 'btn'; b.textContent = '알겠어요';
  b.onclick = () => { $('ov').classList.remove('on'); idle(); startTips(); }; box.appendChild(b);
  $('ov').classList.add('on');
}

function goalImg(g) { return g.type === 'boss' ? 'boss_' + g.boss : g.type === 'animal' ? tileImg(g.kind) : OBI[g.type]; }
function goalName(g) { return g.type === 'boss' ? BOSS_NAMES[g.boss] : g.type === 'animal' ? animalName(g.kind) : OBN[g.type]; }
function renderHud() {
  bgm.setHurry(inGame && !over && mode !== 'bonus' && moves > 0 && moves <= HURRY && !allDone());
  $('stageN').textContent = stage;
  $('movesN').textContent = moves;
  { const cn = Math.max(0, SAVE.coins - coinHold); $('coinN').textContent = cn >= 100000 ? (Math.floor(cn / 1000) / 10) + '만' : cn.toLocaleString('ko-KR'); }
  const box = $('goals');
  $('stageN').textContent = mode === 'daily' ? '오늘' : mode === 'bonus' ? '보너스' : stage;
  if (mode === 'bonus') {
    if (box.dataset.boss !== 'b' || !$('goal0')) { box.innerHTML = '<div class="goal" id="goal0"><img src="a/gold.webp" alt="모은 코인"><span></span></div>'; box.dataset.boss = 'b'; box.classList.remove('many'); }
    $('goal0').querySelector('span').textContent = bonusShown.toLocaleString('ko-KR'); return;
  }
  if (goals[0] && goals[0].type === 'boss') {
    const g = goals[0], v = Math.max(0, g.shown), pct = Math.round(v / g.max * 100);
    if (!$('goal0') || box.dataset.boss !== '1') { box.innerHTML = `<div class="goal" id="goal0" style="font-size:17px"><img src="a/ui_crown.webp" alt="">보스전</div>`; box.dataset.boss = '1'; }
    renderBoss(); box.classList.remove('many'); return;
  }
  box.dataset.boss = '';
  box.innerHTML = goals.map((g, i) => { const v = Math.max(0, g.shown); return `<div class="goal${v <= 0 ? ' done' : ''}" id="goal${i}"><img src="a/${goalImg(g)}.webp" alt="${goalName(g)}"><span>${v <= 0 ? '✓' : v}</span></div>`; }).join('');
  box.classList.toggle('many', goals.length > 2);
}
// ---------- 보스 무대: 보드 위 큰 보스 + 굵은 체력바 + 공격까지 남은 차례 ----------
let bossLastAtk = 0;
const bossEvery = () => { const g = goals.find(x => x.type === 'boss'); return bossRules.includes('anger') && g && g.n <= g.max / 2 ? 2 : 3; };
const bossHidden = () => bossRules.includes('hide') && bossLastAtk > 0 && turns === bossLastAtk;
function bossTurnsLeft() { const ev = bossEvery(), u = turns; if (busy && u > 0 && u % ev === 0 && bossLastAtk !== u) return 0; return ev - (u % ev); }
function renderBoss() {
  const g = goals.find(x => x.type === 'boss'), ar = $('arena'); if (!g) return;
  const v = Math.max(0, g.shown), pct = v / g.max * 100;
  const img = $('bossImg'); if (!img.src.endsWith('boss_' + g.boss + '.webp')) img.src = 'a/boss_' + g.boss + '.webp';
  $('bossName').textContent = bossNm(g.boss);
  ar.classList.toggle('r1', bossRound === 1); ar.classList.toggle('r2', bossRound >= 2);
  const hp = $('bossHp'); hp.querySelector('i').style.width = pct + '%'; hp.querySelector('em').style.width = pct + '%'; hp.querySelector('b').textContent = v + ' / ' + g.max;
  const left = bossTurnsLeft();
  const chip = (r) => r === 'weak' ? `<u class="rc">약점<img src="a/${tileImg(bossWeak)}.webp" alt=""></u>` : r === 'hide' ? `<u class="rc${bossHidden() ? ' on' : ''}">${bossHidden() ? '숨었어요' : '숨기'}</u>` : r === 'anger' ? `<u class="rc${g.n <= g.max / 2 ? ' on' : ''}">${g.n <= g.max / 2 ? '분노!' : '분노'}</u>` : `<u class="rc">${RULE_NAME[r]}</u>`;
  $('bossAtk').innerHTML = bossRules.map(chip).join('') + (left === 0 ? '공격!' : left === 1 ? '다음 차례 공격!' : '공격까지') + [0, 1, 2].map(i => `<s class="${i < left ? 'on' : ''}"></s>`).join('');
  ar.classList.toggle('warn', left <= 1 && g.n > 0);
  ar.classList.toggle('angry', (pct <= 30 || (bossRules.includes('anger') && pct <= 50)) && g.n > 0);
}
function bumpGoal(i) { const e = $('goal' + i); if (!e) return; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
// 목표 맞추기: 실제 개수는 바로 줄이고, 화면 숫자는 날아간 아이콘이 도착할 때 줄임
// 망치 블록이 내리칠 곳: 목표 장애물 → 목표 동물 → (보스전·그 외) 아무 장애물 → 아무 블록
M.setHammerPick((g, o, taken) => {
  const free = (r, c) => !M.isVoid(o, r, c) && !taken.has(r * W + c);
  const pick = (fn) => { const L = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (free(r, c) && fn(r, c)) L.push([r, c]); return L.length ? L[Math.floor(Math.random() * L.length)] : null; };
  const obGoals = new Set(goals.filter(x => x.n > 0 && x.type !== 'animal' && x.type !== 'boss').map(x => x.type));
  const anGoals = new Set(goals.filter(x => x.n > 0 && x.type === 'animal').map(x => x.kind));
  // 특수 블록·스킬로만 깨지는 장애물(돌)을 가장 먼저, 그다음 일반 블록으로도 깨지는 목표 장애물
  return (obGoals.size && obGoals.has('stone') && pick((r, c) => o[r][c] && o[r][c].type === 'stone'))
    || (obGoals.size && pick((r, c) => o[r][c] && obGoals.has(o[r][c].type)))
    || (anGoals.size && pick((r, c) => !o[r][c] && g[r][c] && anGoals.has(g[r][c].kind)))
    || pick((r, c) => o[r][c] && o[r][c].type === 'stone')
    || pick((r, c) => o[r][c] && o[r][c].type !== 'void')
    || pick((r, c) => g[r][c]);
});
let flyLeft = 99;
function goalHit(type, kind, from, imgName, delay) {
  const i = goals.findIndex(g => g.type === type && (type !== 'animal' || g.kind === kind) && g.n > 0);
  if (i < 0) return false;
  goals[i].n--;
  if (from && flyLeft > 0) { flyLeft--; gt(() => flyToGoal(i, from, imgName), (delay || 0) * 1000); }
  else if (from) gt(() => goalArrive(i), ((delay || 0) + .5) * 1000);
  else { goals[i].shown--; renderHud(); bumpGoal(i); }
  return true;
}
function flyToGoal(i, from, imgName) {
  const tgt = $('goal' + i); if (!tgt || !inGame) { goalArrive(i); return; }
  const b = cv.getBoundingClientRect(), tr = tgt.querySelector('img').getBoundingClientRect();
  const x0 = b.left + pad + (from[1] + .5) * cs, y0 = b.top + pad + (from[0] + .5) * cs;
  const x1 = tr.left + tr.width / 2, y1 = tr.top + tr.height / 2, sz = cs * .8;
  const el = document.createElement('img'); el.src = 'a/' + imgName + '.webp'; el.className = 'flyer';
  el.style.cssText = `left:${x0 - sz / 2}px;top:${y0 - sz / 2}px;width:${sz}px;height:${sz}px`;
  document.body.appendChild(el);
  const dx = x1 - x0, dy = y1 - y0, side = (x0 < x1 ? -1 : 1) * 40;
  const an = el.animate([
    { transform: 'translate(0,0) scale(1)', offset: 0 },
    { transform: `translate(${dx * .25 + side}px,${dy * .15 - 30}px) scale(1.25)`, offset: .3 },
    { transform: `translate(${dx}px,${dy}px) scale(.45)`, offset: 1 },
  ], { duration: 650, easing: 'cubic-bezier(.5,0,.6,1)' });
  const id = runId; an.onfinish = () => { el.remove(); if (id === runId) goalArrive(i); };
}
function flyToBoss(from) {
  const tgt = $('bossImg'); if (!tgt || !inGame) return;
  const b = cv.getBoundingClientRect(), tr = tgt.getBoundingClientRect();
  const x0 = b.left + pad + (from[1] + .5) * cs, y0 = b.top + pad + (from[0] + .5) * cs, sz = cs * .6;
  const el = document.createElement('img'); el.src = 'a/fx_star.webp'; el.className = 'flyer';
  el.style.cssText = `left:${x0 - sz / 2}px;top:${y0 - sz / 2}px;width:${sz}px;height:${sz}px`; document.body.appendChild(el);
  el.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${tr.left + tr.width / 2 - x0}px,${tr.top + tr.height / 2 - y0}px) scale(.5) rotate(360deg)` }], { duration: 420, easing: 'ease-in' }).onfinish = () => el.remove();
}
function bossHurt(dmg) {
  const b = $('bimg'); if (!b) return;
  b.animate([{ transform: 'translateX(0) scale(1)', filter: 'brightness(2.2) saturate(.3)' }, { transform: 'translateX(-10px) scale(.9,1.06)', filter: 'brightness(1.3) sepia(.6) hue-rotate(-40deg) saturate(3)', offset: .25 }, { transform: 'translateX(8px) scale(1.06,.95)', offset: .55 }, { transform: 'translateX(-3px)', offset: .8 }, { transform: 'translateX(0) scale(1)', filter: 'none' }], { duration: 480 });
  const t = document.createElement('b'); t.className = 'dmgBig'; t.textContent = '-' + dmg; b.appendChild(t);
  const big = dmg >= 15; if (big) t.style.fontSize = '40px';
  t.animate([{ transform: 'translate(-50%,10px) scale(.4)', opacity: 0 }, { transform: 'translate(-50%,-14px) scale(1.25)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-22px) scale(1)', opacity: 1, offset: .6 }, { transform: 'translate(-50%,-40px) scale(.9)', opacity: 0 }], { duration: 900 }).onfinish = () => t.remove();
  tone(big ? 160 : 220, .12, 'square', .06);
}
async function bossDefeat() {
  const b = $('bimg'), g = goals.find(x => x.type === 'boss'); if (!b || !g) return;
  $('arena').classList.remove('warn', 'angry'); sfx.bossdown();
  // ① 마구 흔들리며 연타 맞는 듯 번쩍
  const pow = (dx, dy, d) => setTimeout(() => { const e = document.createElement('img'); e.src = 'a/vfx_pow.webp'; e.className = 'flyer'; const r = b.getBoundingClientRect(), sz = r.width * .7; e.style.cssText = `left:${r.left + r.width / 2 + dx * r.width - sz / 2}px;top:${r.top + r.height / 2 + dy * r.height - sz / 2}px;width:${sz}px;height:${sz}px`; document.body.appendChild(e); e.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.2)', opacity: 1, offset: .4 }, { transform: 'scale(1.4)', opacity: 0 }], { duration: 380 }).onfinish = () => e.remove(); }, d);
  [[-.25, -.2, 0], [.25, .1, 130], [-.1, .25, 260], [.2, -.25, 390], [0, 0, 520]].forEach(([x, y, d]) => pow(x, y, d));
  await b.animate([0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ transform: `translate(${(i % 2 ? 1 : -1) * (6 + i)}px,${(i % 3 - 1) * 4}px) scale(${1 + i * .03})`, filter: `brightness(${i % 2 ? 2.6 : 1.2}) saturate(${i % 2 ? .3 : 1})` })), { duration: 700, fill: 'forwards' }).finished;
  // ② 하얗게 번쩍 + 펑! 보스가 별가루로 흩어짐
  const fl = document.createElement('div'); fl.className = 'bflash'; document.body.appendChild(fl);
  fl.animate([{ opacity: .95 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' }).onfinish = () => fl.remove();
  const r0 = b.getBoundingClientRect(), cxp = r0.left + r0.width / 2, cyp = r0.top + r0.height / 2;
  b.animate([{ transform: 'scale(1.25)', opacity: 1 }, { transform: 'scale(1.6)', opacity: 0 }], { duration: 260, fill: 'forwards' });
  const ring = document.createElement('img'); ring.src = 'a/vfx_ring.webp'; ring.className = 'flyer'; ring.style.cssText = `left:${cxp - 60}px;top:${cyp - 60}px;width:120px;height:120px`; document.body.appendChild(ring);
  ring.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(4)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = () => ring.remove();
  for (let i = 0; i < 22; i++) {
    const e = document.createElement('img'); e.src = i % 3 ? 'a/fx_star.webp' : 'a/star.webp'; e.className = 'flyer';
    const sz = 18 + Math.random() * 26, an = Math.random() * Math.PI * 2, d = 90 + Math.random() * 170;
    e.style.cssText = `left:${cxp - sz / 2}px;top:${cyp - sz / 2}px;width:${sz}px;height:${sz}px`; document.body.appendChild(e);
    e.animate([{ transform: 'translate(0,0) scale(.3) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(an) * d}px,${Math.sin(an) * d + 40}px) scale(1) rotate(${360 * (Math.random() - .5)}deg)`, opacity: 1, offset: .7 }, { transform: `translate(${Math.cos(an) * d}px,${Math.sin(an) * d + 120}px) scale(.6)`, opacity: 0 }], { duration: 1100 + Math.random() * 400, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => e.remove();
  }
  shake = 16; freeze = .1;
  // ③ 색종이가 화면 가득 + "보스 처치!" 큰 글씨
  const cols = ['#ff8fb5', '#ffd23f', '#8fd8ff', '#9be58f', '#c9a2ff', '#ffb86b'];
  for (let i = 0; i < 46; i++) {
    const e = document.createElement('i'); e.className = 'confetti'; const w = 7 + Math.random() * 7;
    e.style.cssText = `left:${Math.random() * 100}vw;top:-20px;width:${w}px;height:${w * 1.6}px;background:${cols[i % cols.length]}`; document.body.appendChild(e);
    e.animate([{ transform: `translate(0,0) rotate(0)` }, { transform: `translate(${(Math.random() - .5) * 120}px,${window.innerHeight + 40}px) rotate(${720 * (Math.random() - .5)}deg)` }], { duration: 1600 + Math.random() * 1200, delay: Math.random() * 400, easing: 'cubic-bezier(.3,.1,.6,1)' }).onfinish = () => e.remove();
  }
  const bn = document.createElement('div'); bn.className = 'bossBanner'; bn.innerHTML = `<small>${bossNm(g.boss)}</small><b>보스 처치!</b>`; document.body.appendChild(bn);
  bn.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(-8deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.15) rotate(2deg)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1, offset: .4 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .85 }, { transform: 'translate(-50%,-80%) scale(.9)', opacity: 0 }], { duration: 2000, easing: 'cubic-bezier(.3,1.4,.5,1)' }).onfinish = () => bn.remove();
  const bx = cv.getBoundingClientRect();
  const x = (cxp - bx.left - pad) / cs, y = (cyp - bx.top - pad) / cs;
  for (let i = 0; i < 18; i++) parts.push(coinPart(x, y));
  setTimeout(() => sfx.coin(), 300);
  await wait(1500);
}
function bossDamage(ev, hasSp) {
  let dmg = ev.tiles.length + ev.chains.length + ev.dmg.broken.length * 3;
  if (bossRules.includes('weak')) dmg += ev.tiles.filter(x => x.t.kind === bossWeak).length;   // 약점 색은 2배
  if (bossRules.includes('pierce')) dmg = Math.round(dmg * (hasSp ? 1.5 : .7));
  if (bossHidden() || (bossRules.includes('hide') && bossLastAtk > 0 && turns === bossLastAtk + 1)) dmg = Math.ceil(dmg / 2);
  return Math.max(1, dmg);
}
async function bossTurn() {
  const bg = goals.find(g => g.type === 'boss');
  if (!bg || bg.n <= 0 || !turns || turns % bossEvery() !== 0 || moves <= 0) return;
  const e = $('bimg');
  toast(bossNm(bg.boss) + josaGa(bossNm(bg.boss)) + ' ' + BOSS_ATK[bg.boss] + '!', 1000);
  if (e) {
    await e.animate([{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(8px) scale(1.1,.85)', offset: .4 }, { transform: 'translateY(-14px) scale(.95,1.1)', offset: .7 }, { transform: 'translateY(0) scale(1)' }], { duration: 420, easing: 'ease-out' }).finished;
    e.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(30px,60px) scale(1.45)', offset: .4 }, { transform: 'translate(0,0) scale(1)' }], { duration: 520, easing: 'cubic-bezier(.3,0,.3,1)' });
    await wait(200);
    const w = $('wrap'); w.classList.remove('hit'); void w.offsetWidth; w.classList.add('hit'); tone(110, .25, 'sawtooth', .07);
  } else await wait(450);
  if (bossRules.includes('steal')) {   // 도둑: 특수 블록 하나를 훔쳐 평범하게
    const sp = []; forTiles((t, r, c) => { if (t.sp || t.kind === M.RAINBOW) sp.push([t, r, c]); });
    if (sp.length) { const [t, r, c] = sp[Math.floor(rand() * sp.length)]; t.sp = null; if (t.kind === M.RAINBOW) t.kind = Math.floor(rand() * 6); t.sqv += 10; t.s = 1.4; burst(c + .5, r + .5, -2, 8); toast('특수 블록을 훔쳐 갔어요!', 1100); }
  }
  const res = M.bossAttack(grid, ob, rand, bg.boss, bossRules.includes('row') ? 1 : M.bossAtkN(stage, bg.boss));
  if (bossRules.includes('row')) {   // 줄 사슬: 가로로 5칸을 묶음
    const rr = 2 + Math.floor(rand() * (H - 2)), c0 = Math.floor(rand() * (W - 3));
    for (let c = c0; c < c0 + 4; c++) if (grid[rr][c] && !ob[rr][c] && !grid[rr][c].sp && grid[rr][c].kind >= 0) { ob[rr][c] = { type: 'chain', hp: 1 }; res.cells.push({ r: rr, c, t: null }); }
  }
  if (bossRules.includes('weak')) bossWeak = (bossWeak + 1 + Math.floor(rand() * 5)) % 6;
  for (const { r, c, t } of res.cells) {
    if (t) { t.dieAt = now; t.suck = [r - 3, c]; dying.push(t); }
    const v = obVis(r, c); v.s = 0; tween(380, k => { v.s = back(k); }); burst(c + .5, r + .5, -2, 5);
  }
  sfx.ob('crate'); shake = 6; bossLastAtk = turns; renderHud();
  await wait(450); dying = [];
  if (!M.findMove(grid, ob)) await shuffleNotice();
}
function goalArrive(i) { const g = goals[i]; if (!g) return; g.shown = Math.max(g.n, g.shown - 1); renderHud(); bumpGoal(i); }
function goalPos(i) {
  const e = $('goal' + i), b = cv.getBoundingClientRect();
  if (!e) return [W / 2, -2];
  const r = e.querySelector('img').getBoundingClientRect();
  return [(r.left + r.width / 2 - b.left - pad) / cs, (r.top + r.height / 2 - b.top - pad) / cs];
}
function syncSlime(final) { goals.forEach(g => { if (g.type === 'slime') { g.n = M.countOb(ob, 'slime'); if (final || g.shown < g.n) g.shown = g.n; } }); }   // 줄어드는 건 슬라임이 부서지는 순간에 맞춰 내려감(번질 때는 바로 올라감)

function renderSkills() {
  const box = $('skills');
  const skKey = SKIN.join() + '|' + (SAVE.lv || []).join();
  if (box.dataset.sk !== skKey) { box.innerHTML = ''; box.dataset.sk = skKey; }
  if (!box.children.length) {
    box.innerHTML = KINDS.map((k, i) => `<button class="sk" id="sk${i}" style="--c:${KCOL[i]};--p:0" aria-label="${animalName(i)} 스킬"><span class="ic"><img class="a" src="a/${tileImg(i)}.webp" alt=""><img class="r" src="a/skill_ring.webp" alt=""></span><span class="bar"><i></i></span><span class="n">0/${GM(i)}</span></button>`).join('');
    KINDS.forEach((k, i) => $('sk' + i).addEventListener('click', () => { audio(); useSkill(i); }));
  }
  gauge.forEach((v, i) => {
    const b = $('sk' + i);
    if (b._v != null && v > b._v && v < GM(i)) { b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    b._v = v; b.style.setProperty('--p', Math.round(v / GM(i) * 100));
    const wasFull = b.classList.contains('full');
    b.classList.toggle('rest', rest.has(i));
    b.classList.toggle('full', !rest.has(i) && v >= GM(i));
    if (!rest.has(i) && v >= GM(i) && !wasFull && inGame) skillReady(i, b);
    if (!rest.has(i) && v >= GM(i) && inGame) gt(() => tip('skill', animalName(i) + ' 게이지가 다 찼어요! 눌러서 스킬을 써 보세요.', $('skills'), 'up'), 300);
    b.querySelector('.n').textContent = rest.has(i) ? '쉬어요' : v >= GM(i) ? '누르기!' : v + '/' + GM(i);
  });
}
// 게이지가 가득 찬 순간: 아이콘이 크게 통통 + "○○ 스킬 준비!" 말풍선 + 소리
function skillReady(i, b) {
  b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-8deg)', offset: .3 }, { transform: 'scale(.92) rotate(5deg)', offset: .6 }, { transform: 'scale(1)' }], { duration: 600, easing: 'ease-out' });
  play('skill', .55, 1.25) || sfx.coin();
  const r = b.getBoundingClientRect(), t = document.createElement('div');
  const up = document.querySelectorAll('.skReady').length * 34;   // 여러 마리가 한꺼번에 차면 위로 쌓음
  t.className = 'skReady'; t.textContent = animalName(i) + ' 스킬 준비!'; document.body.appendChild(t);
  const w = t.offsetWidth; let x = r.left + r.width / 2 - w / 2; x = Math.max(6, Math.min(window.innerWidth - w - 6, x));
  t.style.left = x + 'px'; t.style.top = (r.top - 44 - up) + 'px';
  t.animate([{ transform: 'translateY(12px) scale(.5)', opacity: 0 }, { transform: 'translateY(0) scale(1.1)', opacity: 1, offset: .15 }, { transform: 'translateY(0) scale(1)', opacity: 1, offset: .25 }, { transform: 'translateY(0)', opacity: 1, offset: .85 }, { transform: 'translateY(-10px)', opacity: 0 }], { duration: 1800 }).onfinish = () => t.remove();
  for (let q = 0; q < 6; q++) { const s2 = document.createElement('img'); s2.src = 'a/fx_star.webp'; s2.className = 'flyer'; s2.style.cssText = `left:${r.left + r.width / 2 - 10}px;top:${r.top + r.height * .35 - 10}px;width:20px;height:20px`; document.body.appendChild(s2); const a = q / 6 * Math.PI * 2; s2.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(a) * 34}px,${Math.sin(a) * 34}px) scale(1)`, opacity: 0 }], { duration: 600, easing: 'ease-out' }).onfinish = () => s2.remove(); }
}
function toast(txt, ms) {
  const e = $('toast'); e.textContent = txt; e.classList.toggle('home', !inGame || txt.length > 14); if (inGame) { const r = $('wrap').getBoundingClientRect(); e.style.top = (r.top + r.height / 2) + 'px'; } else e.style.top = ''; if (document.querySelector('.modal.on')) { e.classList.add('home'); e.style.top = 'calc(var(--sat) + 60px)'; } e.classList.add('on');
  clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), ms || 700);
}

// ---------- 입력 ----------
let drag = null;
function cellAt(e) {
  const b = cv.getBoundingClientRect();
  const x = (e.clientX - b.left - pad) / cs, y = (e.clientY - b.top - pad) / cs;
  return { r: Math.floor(y), c: Math.floor(x), x, y };
}
cv.addEventListener('pointerdown', e => {
  audio(); e.preventDefault(); resetHint();
  if (e.isPrimary === false) return;
  if (drag) dropDrag();   // 전화·알림 등으로 '손 뗌' 신호를 놓친 채 남은 끌기를 정리 (안 하면 판이 계속 안 눌림)
  if (busy || over) return;
  const p = cellAt(e); if (!M.inb(p.r, p.c) || M.isVoid(ob, p.r, p.c)) return;
  if (aim) { useAimItem(aim, p.r, p.c); return; }
  const t = grid[p.r][p.c];
  if (!t) { const o = ob[p.r][p.c]; if (o) { const v = obVis(p.r, p.c); v.sqv += 6; } return; }
  if (M.isChain(ob, p.r, p.c)) { t.sqv += 4; toast('사슬에 묶여 있어요', 600); return; }
  try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  drag = { id: e.pointerId, r: p.r, c: p.c, x0: p.x, y0: p.y, moved: false, t };
  t.press = 1; t.sqv += 5;
});
cv.addEventListener('pointermove', e => {
  if (!drag || busy || e.pointerId !== drag.id) return;
  const p = cellAt(e), dx = p.x - drag.x0, dy = p.y - drag.y0;
  const t = drag.t, horiz = Math.abs(dx) > Math.abs(dy), d = horiz ? dx : dy;
  const rub = Math.sign(d) * .55 * (1 - Math.exp(-Math.abs(d) * 2.2));
  t.ox = horiz ? rub : 0; t.oy = horiz ? 0 : rub;
  const st = Math.min(.24, Math.abs(rub) * .5);
  t.dragSq = horiz ? st : -st;
  const dir = horiz ? [0, Math.sign(dx)] : [Math.sign(dy), 0];
  const nr = drag.r + dir[0], nc = drag.c + dir[1];
  const nb = M.inb(nr, nc) && !M.isChain(ob, nr, nc) ? grid[nr][nc] : null;
  if (drag.nb && drag.nb !== nb) { drag.nb.ox = drag.nb.oy = 0; drag.nb.dragSq = 0; }
  drag.nb = nb;
  if (nb && Math.abs(d) > .05) { nb.ox = horiz ? -rub * .28 : 0; nb.oy = horiz ? 0 : -rub * .28; nb.dragSq = horiz ? -st * .7 : st * .7; }
  if (Math.abs(d) > .5) {
    t.x += t.ox; t.y += t.oy; t.ox = t.oy = 0; t.press = 0; t.dragSq = 0;
    if (nb) { nb.x += nb.ox; nb.y += nb.oy; nb.ox = nb.oy = 0; nb.dragSq = 0; }
    drag.moved = true;
    const from = [drag.r, drag.c]; drag = null; sel = null;
    if (nb) trySwap(from, [nr, nc]);
    else { t.sqv += horiz ? -6 : 6; settleBack(t); }
  }
});
function settleBack(t) {
  const sx = t.x, sy = t.y, tx = Math.round(sx), ty = Math.round(sy);
  tween(260, k => { if (busy) return; const e = 1 - Math.pow(1 - k, 3) * Math.cos(k * 7); t.x = sx + (tx - sx) * e; t.y = sy + (ty - sy) * e; });
}
function dropDrag() {
  const d = drag; drag = null; if (!d) return;
  for (const t of [d.t, d.nb]) if (t) { t.press = 0; t.dragSq = 0; t.ox = t.oy = 0; }
}
function endDrag() {
  if (!drag) return;
  const d = drag; drag = null; d.t.press = 0; d.t.dragSq = 0;
  const t = d.t, ox = t.ox, oy = t.oy; t.ox = t.oy = 0; t.x += ox; t.y += oy;
  const hx = Math.abs(ox) > Math.abs(oy);
  t.sqv += (hx ? -1 : 1) * Math.min(6, 2 + Math.hypot(ox, oy) * 12);
  if (d.nb) { d.nb.ox = d.nb.oy = 0; d.nb.dragSq = 0; d.nb.sqv += hx ? 4 : -4; }
  settleBack(t);
  if (d.moved || busy) return;
  if (sel && Math.abs(sel[0] - d.r) + Math.abs(sel[1] - d.c) === 1) { const a = sel; sel = null; if (M.canSwap(grid, ob, a, [d.r, d.c])) trySwap(a, [d.r, d.c]); }
  else if (sel && sel[0] === d.r && sel[1] === d.c) sel = null;
  else sel = [d.r, d.c];
}
cv.addEventListener('pointerup', e => { if (drag && e.pointerId === drag.id) endDrag(); });
cv.addEventListener('pointercancel', e => { if (drag && e.pointerId === drag.id) endDrag(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) dropDrag(); });
document.addEventListener('touchmove', e => { if (!e.target.closest('.scrollable, .modal .card')) e.preventDefault(); }, { passive: false });
// ---------- 설정 화면 ----------
function renderSettings() {
  const set = (id, on) => { const b = $(id); b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); b.querySelector('b').textContent = on ? '켬' : '끔'; };
  set('setBgm', bgmOn); set('setSfx', sfxOn); set('setVib', vibOn); $('setVib').style.display = navigator.vibrate ? '' : 'none'; $('musBtn').classList.toggle('off', !bgmOn);
  const cs0 = $('setCloud'); if (cs0) cs0.textContent = '저장: ' + Cloud.state;
}
function openSettings() { audio(); renderSettings(); $('setStory').style.display = inGame ? 'none' : ''; $('setMove').style.display = $('setReset').style.display = inGame ? 'none' : ''; $('setv').classList.add('on'); }
document.querySelectorAll('.setBtn').forEach(b => b.addEventListener('click', openSettings));
$('setBgm').addEventListener('click', () => { bgmOn = !bgmOn; Platform.set('mg_bgm', bgmOn ? '1' : '0'); renderSettings(); });
$('musBtn').addEventListener('click', () => { audio(); bgmOn = !bgmOn; Platform.set('mg_bgm', bgmOn ? '1' : '0'); renderSettings(); });
$('setSfx').addEventListener('click', () => { sfxOn = !sfxOn; muted = !sfxOn; Platform.set('mg_sfx', sfxOn ? '1' : '0'); renderSettings(); if (sfxOn) sfx.swap(); });
renderSettings();
$('setStory').addEventListener('click', () => { $('setv').classList.remove('on'); openComic(); });
$('setClose').addEventListener('click', () => $('setv').classList.remove('on'));
$('setVib').addEventListener('click', () => { vibOn = !vibOn; Platform.set('mg_vib', vibOn ? '1' : '0'); renderSettings(); buzz(30); });
$('setHelp').addEventListener('click', () => { $('setv').classList.remove('on'); openHelp(); });
$('setPriv').addEventListener('click', () => { $('setv').classList.remove('on'); $('pvv').classList.add('on'); });
$('pvClose').addEventListener('click', () => $('pvv').classList.remove('on'));
$('hpClose').addEventListener('click', () => $('hpv').classList.remove('on'));
$('setVer').textContent = '버전 ' + VERSION;
$('setReset').addEventListener('click', () => {
  $('setv').classList.remove('on');
  overlay('처음부터 다시 할까요?', `지금까지의 진행(${Move.desc(SAVE)})이 모두 지워지고 되돌릴 수 없어요.`, null, [['그대로 둘게요', '', () => {}], ['지우기', 'gray', () =>
    overlay('정말 지울까요?', '단계, 별, 코인, 아이템, 정원이 모두 사라져요.', null, [['아니요', '', () => {}], ['네, 모두 지울게요', 'gray', resetAll]])]]);
});
function resetAll() {
  for (const k of Object.keys(SAVE)) delete SAVE[k];
  Object.assign(SAVE, { v: 2, items: { hammer: 1, missile: 1, shuffle: 1, moves: 1 }, q: {}, stars: {}, max: 1, coins: 100, rst: Date.now() });
  Platform.set('mg_save_before', ''); normSave(); save(); Platform.set('mg_save2', ''); clearRun(); renderItems(); renderQuestDot(); renderHome(true); toast('처음부터 새로 시작해요!', 1600);
}
// ---------- 게임 방법 ----------
const HELP = [
  ['rabbit', '같은 동물 3마리', '옆 칸으로 밀어 같은 동물 3마리를 나란히 놓으면 터져요. 이동 횟수 안에 위쪽 목표를 모두 없애면 클리어!'],
  ['h_0', '4마리 한 줄 → 줄 블록', '터지면 가로나 세로 한 줄을 모두 지워요.'],
  ['item_hammer', '네모 4마리 → 망치 블록', '주변을 부수고 망치가 날아가 목표를 하나 더 부숴요.'],
  ['bomb', 'ㄱ·T·십자 모양 → 폭탄 블록', '주변 3×3칸을 터뜨려요.'],
  ['rainbow', '5마리 한 줄 → 무지개 구슬', '바꾼 동물과 같은 동물을 전부 없애요.'],
  ['vfx_boom', '특수 블록끼리 바꾸기', '두 효과가 합쳐져 훨씬 크게 터져요.'],
  ['sk_carrot', '동물 스킬', '같은 동물을 터뜨리면 아래 게이지가 차요. 다 차면 눌러서 써요. 매 판 4마리만 쓸 수 있어요.'],
  ['slime', '방해물', '상자·얼음·보물상자는 옆에서 맞추고, 사슬은 묶인 동물을 맞춰요. 돌은 특수 블록이나 스킬로만 깨져요. 슬라임은 건드리지 않으면 번져요.'],
  ['balloon', '풍선과 구름', '풍선은 그려진 동물을 바로 옆에서 맞춰야 터져요. 구름은 움직일 때마다 옆 칸으로 떠다니고, 옆에서 한 번 맞추면 사라져요.'],
  ['ui_crown', '보스', '10단계마다 나와요. 블록을 터뜨려 체력을 0으로 만들고, 방해물을 부수면 3배로 아파해요.'],
  ['gold', '보너스 판', '보스를 처음 이기면 한 번 열려요. 실패 없이 12번 움직이며 코인을 모아요. 금화가 붙은 블록은 코인 5개!'],
  ['ui_heart', '하트', '실패하거나 도중에 나가면 1개 줄고, 30분마다 1개씩 차요.'],
  ['gift_chest', '연승 선물', '새 단계를 연달아 깨면 2연승부터 특수 블록을 들고 시작해요.'],
];
function openHelp() {
  $('hpList').innerHTML = HELP.map(([im, t, d]) => `<div class="hp1"><img src="a/${im}.webp" alt=""><div><b>${t}</b><small>${d}</small></div></div>`).join('');
  $('hpv').classList.add('on'); $('hpv').querySelector('.card').scrollTop = 0;
}
// ---------- 진행 옮기기: 저장 내용을 코드로 바꿔 다른 주소·다른 폰에 붙여 넣기 ----------
// 코드 모양: MG1.확인값.내용(그대로) / MG2.확인값.내용(압축) — 확인값으로 잘리거나 바뀐 코드를 걸러냄
const Move = {
  hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); },
  b64(u) { let s = ''; for (const b of u) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
  un64(s) { s = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, c => c.charCodeAt(0)); },
  async pipe(u, S) { return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new S('deflate-raw'))).arrayBuffer()); },
  async encode(o) {
    const raw = new TextEncoder().encode(JSON.stringify(o)); let ver = 'MG1', u = raw;
    try { u = await Move.pipe(raw, CompressionStream); ver = 'MG2'; } catch (e) { u = raw; ver = 'MG1'; }
    const b = Move.b64(u); return ver + '.' + Move.hash(b) + '.' + b;
  },
  // 숫자·짧은 이름만 통과시켜 이상한 내용이 게임에 들어오지 않게 함
  clean(v, d) {
    if (v === null || typeof v === 'boolean') return v;
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (typeof v === 'string') return /^[\w.:\- ]{0,40}$/.test(v) ? v : null;
    if (d > 4 || typeof v !== 'object') return null;
    if (Array.isArray(v)) return v.slice(0, 200).map(x => Move.clean(x, d + 1));
    const o = {}; for (const k of Object.keys(v)) if (/^[\w\-]{1,40}$/.test(k) && k !== '__proto__' && k !== 'constructor') o[k] = Move.clean(v[k], d + 1); return o;
  },
  async decode(txt) {
    const m = String(txt).replace(/\s+/g, '').match(/MG([12])\.([0-9a-z]+)\.([\w\-]+)/);
    if (!m) throw new Error('코드가 아니에요. MG로 시작하는 코드를 전부 복사해 주세요.');
    if (Move.hash(m[3]) !== m[2]) throw new Error('코드가 중간에 잘렸어요. 처음부터 끝까지 다시 복사해 주세요.');
    let o;
    try { let u = Move.un64(m[3]); if (m[1] === '2') u = await Move.pipe(u, DecompressionStream); o = JSON.parse(new TextDecoder().decode(u)); }
    catch (e) { throw new Error('이 브라우저에서는 코드를 읽지 못했어요. 크롬이나 사파리로 열어 주세요.'); }
    o = Move.clean(o, 0);
    const obj = (x) => x && typeof x === 'object' && !Array.isArray(x);
    if (!obj(o) || !obj(o.items) || !obj(o.stars) || !(o.max >= 1) || typeof o.coins !== 'number') throw new Error('진행 정보가 들어 있지 않은 코드예요.');
    return o;
  },
  desc(o) { return `${o.max}단계 · 별 ${Object.values(o.stars || {}).reduce((a, b) => a + (+b || 0), 0)}개 · 코인 ${o.coins}`; },
};
let mvPend = null;
function mvMsg(t, bad) { const e = $('mvMsg'); e.textContent = t; e.classList.toggle('bad', !!bad); }
function mvReset() { mvPend = null; $('mvOk').textContent = '불러오기'; }
async function openMove() {
  $('setv').classList.remove('on'); mvReset(); mvMsg(''); $('mvIn').value = ''; $('mvOut').value = '코드를 만드는 중…';
  $('mvNow').textContent = '지금 이 화면의 진행: ' + Move.desc(SAVE); $('mvv').classList.add('on');
  $('mvOut').value = await Move.encode(SAVE);
}
$('setMove').addEventListener('click', openMove);
$('mvClose').addEventListener('click', () => { $('mvIn').blur(); $('mvv').classList.remove('on'); });
$('mvCopy').addEventListener('click', async () => {
  const t = $('mvOut'); let ok = false;
  try { await navigator.clipboard.writeText(t.value); ok = true; } catch (e) {}
  if (!ok) { t.focus(); t.setSelectionRange(0, t.value.length); try { ok = document.execCommand('copy'); } catch (e) {} }
  mvMsg(ok ? '복사했어요! 새 주소의 설정 → 진행 옮기기에 붙여 넣으세요.' : '자동 복사가 막혀 있어요. 위 코드를 길게 눌러 전체 선택 후 복사해 주세요.', !ok);
});
$('mvIn').addEventListener('input', () => { mvReset(); mvMsg(''); });
$('mvOk').addEventListener('click', async () => {
  if (!mvPend) {   // 첫 번째 누름: 내용을 보여 주고 확인받기
    try { mvPend = await Move.decode($('mvIn').value); } catch (e) { mvMsg(e.message, true); return; }
    $('mvIn').blur(); $('mvOk').textContent = '네, 바꿀게요';
    mvMsg(`불러올 진행: ${Move.desc(mvPend)}\n지금 진행(${Move.desc(SAVE)})은 지워져요. 바꿀까요?`); return;
  }
  const o = mvPend; mvReset();
  Platform.set('mg_save_before', JSON.stringify(SAVE));   // 만약을 위해 바꾸기 전 진행을 기기에 남겨 둠
  for (const k of Object.keys(SAVE)) delete SAVE[k];
  Object.assign(SAVE, o); SAVE.rst = Date.now(); normSave(); heartsTick(); save(); clearRun();
  $('mvv').classList.remove('on'); renderItems(); renderQuestDot(); renderHome(true); sfx.win(); toast('진행을 옮겼어요! ' + SAVE.max + '단계부터 이어서 해요', 2600);
});

// ---------- 교환 ----------
async function animSwap(a, b) {
  const ta = grid[a[0]][a[1]], tb = grid[b[0]][b[1]];
  const ax = ta.x, ay = ta.y, bx = Math.round(tb.x), by = Math.round(tb.y), ax0 = Math.round(ax), ay0 = Math.round(ay);
  const tbx = tb.x, tby = tb.y, sgn = a[0] === b[0] ? 1 : -1;
  await tween(200, k => {
    const e = back(k);
    ta.x = ax + (bx - ax) * e; ta.y = ay + (by - ay) * e;
    tb.x = tbx + (ax0 - tbx) * e; tb.y = tby + (ay0 - tby) * e;
    const w = Math.sin(Math.min(1, k * 1.15) * Math.PI);
    ta.sq = sgn * .26 * w; tb.sq = -sgn * .18 * w; ta.s = 1 + .1 * w; tb.s = 1 - .06 * w;
  });
  ta.s = tb.s = 1; ta.sqv = -sgn * 7; tb.sqv = sgn * 5;
}
const trySwap = guard(trySwap0);
async function trySwap0(a, b) {
  if (busy || over || !M.canSwap(grid, ob, a, b)) return;
  if (guideEl) clearGuide();
  busy = true; slimeHit = false;
  const ta = grid[a[0]][a[1]], tb = grid[b[0]][b[1]];
  sfx.swap();
  await animSwap(a, b);
  if (M.isSpecialCombo(ta, tb)) {
    M.swap(grid, a, b); moves--; turns++; renderHud();
    const oneRainbow = (ta.kind === M.RAINBOW) !== (tb.kind === M.RAINBOW);
    if (oneRainbow) await rainbowCombo(a, b);
    else {
      // 두 특수 블록이 끌어다 놓은 칸(b)으로 쏙 합쳐진 뒤, 그 자리에서 터짐
      const other = grid[a[0]][a[1]], mine = grid[b[0]][b[1]];
      sfx.skill();
      await tween(180, k => { const e = ease(k); other.x = a[1] + (b[1] - a[1]) * e; other.y = a[0] + (b[0] - a[0]) * e; other.s = 1 - .25 * e; mine.s = 1 + .3 * e; });
      mine.charge = other.charge = 1; burst(b[1] + .5, b[0] + .5, -2, 6);
      const eff = [];
      if (other.kind === M.RAINBOW) other.wasRb = mine.wasRb = true;
      const seeds = M.comboSeeds(grid, ob, a, b, eff);
      await doWave(seeds, eff, new Set(), [], 1, { origins: new Set([a[0] * W + a[1], b[0] * W + b[1]]) });
    }
    await cascade(null);
  } else {
    M.swap(grid, a, b);
    if (!M.findGroups(grid).length) {
      sfx.bad(); M.swap(grid, a, b);
      await animSwap(b, a); ta.sqv += 8; tb.sqv -= 8;
      busy = false; return;
    }
    moves--; turns++; renderHud();
    await cascade([a, b]);
  }
  await bossTurn();
  // 슬라임: 이번 차례에 하나도 못 건드렸으면 번짐
  if (!slimeHit && M.countOb(ob, 'slime')) {
    const sp = M.spreadSlime(grid, ob, rand);
    if (sp) { const v = obVis(sp.r, sp.c); v.s = .2; tween(320, k => { v.s = .2 + .8 * back(k); }); toast('슬라임이 번졌어요', 700); syncSlime(); renderHud(); }
  }
  if (moves > 0 && !allDone()) await cloudTurn();
  await afterTurn();
}
// 구름이 옆 블록과 자리를 바꾸며 둥실 떠감 (자리가 바뀌어 맞춰지면 afterTurn에서 터짐)
async function cloudTurn() {
  if (!M.countOb(ob, 'cloud')) return;
  const mv = M.driftClouds(grid, ob, rand); if (!mv.length) return;
  for (const { from, to } of mv) { const v = obVis(from[0], from[1]); obv[from[0]][from[1]] = null; obv[to[0]][to[1]] = v; v.ox = from[1] - to[1]; v.oy = from[0] - to[0]; }
  await tween(300, k => {
    const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    for (const { from, to, t } of mv) { const v = obVis(to[0], to[1]); v.ox = (from[1] - to[1]) * (1 - e); v.oy = (from[0] - to[0]) * (1 - e); t.x = to[1] + (from[1] - to[1]) * e; t.y = to[0] + (from[0] - to[0]) * e; }
  });
  for (const { from, to, t } of mv) { const v = obVis(to[0], to[1]); v.ox = v.oy = 0; v.sqv += 3; t.x = from[1]; t.y = from[0]; }
}

// 무지개 구슬 + 다른 블록: ① 같은 동물에게 줄이 하나씩 뻗고 ② 닿은 블록이 바뀌는 걸 보여 준 뒤 ③ 터짐
async function rainbowCombo(a, b) {
  const rbPos = grid[a[0]][a[1]].kind === M.RAINBOW ? a : b, otPos = rbPos === a ? b : a;
  const rb = grid[rbPos[0]][rbPos[1]], other = grid[otPos[0]][otPos[1]];
  const k = other.kind, withSp = !!other.sp;
  const before = new Map(); forTiles(t => before.set(t, t.sp));
  rb.fakeRainbow = true; rb.charge = 1;
  const eff = [];
  const seeds = M.comboSeeds(grid, ob, otPos, rbPos, eff);
  const targets = []; forTiles((t, r, c) => { if (t.kind === k && t !== rb) targets.push([t, r, c]); });
  targets.sort((p, q) => Math.hypot(p[1] - rbPos[0], p[2] - rbPos[1]) - Math.hypot(q[1] - rbPos[0], q[2] - rbPos[1]));
  for (const [t] of targets) if (t.sp !== before.get(t)) t.spHidden = true;
  sfx.rainbow();
  const gap = Math.max(35, Math.min(80, 900 / Math.max(1, targets.length)));
  targets.forEach(([t, r, c], i) => {
    fx.push({ type: 'ray1', r: rbPos[0], c: rbPos[1], tr: r, tc: c, t: -i * gap / 1000, life: .9 + (targets.length - i) * gap / 1000, hue: (i * 47) % 360 });
    gt(() => { t.spHidden = false; t.charge = 1; t.sqv -= 10; t.s = 1.3; tween(200, q => { t.s = 1.3 - .3 * ease(q); }); burst(c + .5, r + .5, -2, 3); sfx.pop(1 + i % 6); }, i * gap + 150);
  });
  await wait(targets.length * gap + 150 + (withSp ? 520 : 260));
  targets.forEach(([t]) => { t.charge = 0; });
  rb.fakeRainbow = false; rb.charge = 0; rb.wasRb = true;
  await doWave(seeds, eff.filter(e => e.type !== 'rainbow'), new Set(), [], 1);
}

// ---------- 지우기·낙하 ----------
async function cascade(swapped) {
  let combo = 0;
  while (true) {
    const groups = M.findGroups(grid);
    if (!groups.length) break;
    combo++;
    const { seeds, protect, conv } = M.groupSeeds(grid, ob, groups, swapped);
    await doWave(seeds, [], protect, conv, combo);
    swapped = null;
    if (combo >= 2) toast(combo >= 5 ? '말랑 폭발!' : combo >= 3 ? '멋져요!' : '연쇄!', 600);
  }
}

async function doWave(seeds, eff, protect, conv, combo, opts) {
  opts = opts || {};
  // 준비 동작: 터질 특수 블록이 빛나며 부풀었다가
  const srcs = [];
  for (const [r, c] of seeds) { if (opts.origins && !opts.origins.has(r * W + c)) continue; const t = M.inb(r, c) && grid[r][c]; if (t && (t.sp || t.kind === M.RAINBOW) && !srcs.includes(t)) srcs.push(t); }
  if (eff.length || srcs.length) {
    srcs.forEach(t => { t.charge = 1; });
    const bombNow = srcs.some(t => t.sp === 'bomb');
    await tween(bombNow ? 300 : 180, k => srcs.forEach(t => { t.s = 1 + (t.sp === 'bomb' ? .4 : .28) * Math.sin(k * Math.PI * .5); }));
    srcs.forEach(t => { t.charge = 0; });
  }
  const obBefore = ob.map(row => row.map(o => o && { ...o }));
  const n0 = eff.length; // 미리 정해진 효과(조합·아이템) 개수 — 나머지는 연쇄로 생긴 효과
  const ev = M.wave(grid, ob, seeds, eff, protect, conv);
  // ---- 터지는 시간표: 효과가 실제로 닿는 순간에 터지고, 연쇄 특수 블록은 맞은 뒤 잠깐 모았다가 발동 ----
  const STEP = 55, LSTEP = 80, CHARGE = 170, RB_HOLD = 380, H_CROSS = 200, H_LAUNCH = 360, H_DUR = 980, H_GAP = 160, H_CARRY = 420;
  const hamIdx = new Map(); { let q = 0; eff.forEach((e, i) => { if (e.type === 'hammer') hamIdx.set(i, q++); }); }
  const hamAt = (i, T) => T + H_LAUNCH + (hamIdx.get(i) || 0) * H_GAP + H_DUR;
  const seedSet = new Set(seeds.map(([r, c]) => r * W + c));
  const kindTiles = new Map(); for (const x of ev.tiles) { if (!kindTiles.has(x.t.kind)) kindTiles.set(x.t.kind, []); kindTiles.get(x.t.kind).push([x.r, x.c]); }
  let cellT = new Map(); const effT = eff.map(() => 0), dieAt = new Map(), rbPlan = [];
  const setT = (r, c, t) => { if (!M.inb(r, c)) return; const k = r * W + c; if (!cellT.has(k) || cellT.get(k) > t) cellT.set(k, t); };
  const chained = (i) => { if (i < n0) return false; const k = eff[i].r * W + eff[i].c; return opts.origins ? !opts.origins.has(k) : !seedSet.has(k); };
  // 스킬이 직접 때린 칸에 있던 특수 블록은, 스킬이 그 칸에 닿는 순간에 발동 (처음부터 터져 버리지 않게)
  const seedDelay = (i) => { if (!opts.delays || i < n0) return null; const v = opts.delays.get(eff[i].r * W + eff[i].c); return v != null && seedSet.has(eff[i].r * W + eff[i].c) ? v : null; };
  for (let pass = 0; pass < 10; pass++) {
    cellT = new Map(); dieAt.clear(); rbPlan.length = 0;
    eff.forEach((e, i) => {
      const T = effT[i];
      if (e.type === 'h') { for (let c = 0; c < W; c++) setT(e.r, c, T + Math.abs(c - e.c) * LSTEP); }
      else if (e.type === 'v') { for (let r = 0; r < H; r++) setT(r, e.c, T + Math.abs(r - e.r) * LSTEP); }
      else if (e.type === 'bomb') { for (let x = -e.rad; x <= e.rad; x++) for (let y = -e.rad; y <= e.rad; y++) setT(e.r + x, e.c + y, T + Math.max(Math.abs(x), Math.abs(y)) * STEP); }
      else if (e.type === 'hammer') {
        for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) setT(e.r + x, e.c + y, T + (x || y ? H_CROSS : 60));
        if (e.tr != null) {
          const at = hamAt(i, T), ca = at + (e.carry ? H_CARRY : 0); setT(e.tr, e.tc, at);
          if (e.carry === 'bomb') for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) setT(e.tr + x, e.tc + y, ca + Math.max(Math.abs(x), Math.abs(y)) * STEP);
          else if (e.carry === 'h') for (let c = 0; c < W; c++) setT(e.tr, c, ca + Math.abs(c - e.tc) * LSTEP);
          else if (e.carry === 'v') for (let r = 0; r < H; r++) setT(r, e.tc, ca + Math.abs(r - e.tr) * LSTEP);
        }
      }
      else if (e.type === 'rainbow') {
        const tg = (kindTiles.get(e.kind) || []).slice().sort((p, q) => Math.hypot(p[0] - e.r, p[1] - e.c) - Math.hypot(q[0] - e.r, q[1] - e.c));
        const gap = Math.max(35, Math.min(70, 800 / Math.max(1, tg.length)));
        tg.forEach(([r, c], j) => setT(r, c, T + RB_HOLD + j * gap + 150));
        rbPlan.push({ e, T, tg, gap });
        dieAt.set(e.r * W + e.c, T + RB_HOLD + tg.length * gap + 220);
      }
      else { for (const [r, c] of ev.cells) setT(r, c, T + Math.hypot(r - e.r, c - e.c) * .8 * STEP); }
    });
    let changed = false;
    eff.forEach((e, i) => {
      const sd = seedDelay(i);
      if (sd != null) { if (sd !== effT[i]) { effT[i] = sd; changed = true; } return; }
      if (!chained(i)) return;
      const hit = cellT.get(e.r * W + e.c), T = (hit == null ? 0 : hit) + CHARGE;
      if (T !== effT[i]) { effT[i] = T; changed = true; }
    });
    if (!changed) break;
  }
  // 연쇄 특수 블록 자신은 발동하는 순간 사라짐 (맞은 순간부터 반짝 모으기)
  eff.forEach((e, i) => {
    if (!chained(i)) return;
    const k = e.r * W + e.c; if (!dieAt.has(k)) dieAt.set(k, effT[i]);
    const tt = ev.tiles.find(x => x.r === e.r && x.c === e.c);
    if (tt) gt(() => { tt.t.charge = 1; tt.t.s = 1.3; tt.t.sqv -= 6; }, Math.max(0, effT[i] - CHARGE));
  });
  const dl = (r, c, base) => {
    const k = r * W + c;
    if (dieAt.has(k)) return dieAt.get(k);
    if (opts.delays) { const v = opts.delays.get(k); if (v != null) return v; let m = 0; for (const x of opts.delays.values()) m = Math.max(m, x); return m; }
    if (!eff.length) return base;
    if (cellT.has(k)) return cellT.get(k);
    let m = Infinity; eff.forEach((e, i) => { m = Math.min(m, effT[i] + (Math.abs(r - e.r) + Math.abs(c - e.c)) * STEP); });
    return m === Infinity ? base : m;
  };
  // 특수 블록이 생기는 그룹: 블록들이 생성 칸으로 쏙 빨려 들어감
  const suckTo = new Map();
  for (const cv0 of (conv || [])) if (cv0[2]) for (const [r, c] of cv0[2]) suckTo.set(r * W + c, cv0[0]);
  // 큰 연쇄일수록 파티클·날아가는 아이콘을 줄여 버벅임 방지
  const heavy = ev.tiles.length + ev.dmg.broken.length;
  const pn = heavy > 30 ? 1 : heavy > 16 ? 2 : 4;
  flyLeft = heavy > 16 ? 10 : 99;
  let big = false, froze = false;
  const later = (ms, fn) => ms <= 0 ? fn() : gt(fn, ms);
  const nb = eff.filter(x => x.type === 'bomb').length;
  eff.forEach((e, i) => {
    const T = effT[i];
    if (e.type === 'bomb') {
      big = true; fx.push({ type: 'ring', r: e.r, c: e.c, rad: e.rad, t: -T / 1000, life: .8 });
      later(T, () => {
        shake = Math.max(shake, 12 + e.rad * 4); if (!froze) { froze = true; freeze = Math.max(freeze, .07); }
        sfx.bomb();
        // 연기는 폭탄이 많을수록 줄임 (화면이 뒤덮이지 않게)
        const smoke = parts.filter(p => p.img === 'vfx_smoke').length;
        const nS = nb > 2 ? 1 : 3; if (smoke < 8) for (let q = 0; q < nS; q++) { const a = Math.random() * 7; parts.push({ x: e.c + .5, y: e.r + .5, vx: Math.cos(a) * 1.5, vy: Math.sin(a) * 1.5 - 1, rot: Math.random() * 6, vr: (Math.random() - .5), life: 1, t: 0, img: 'vfx_smoke', size: nb > 2 ? .7 : 1 + e.rad * .3, g: -1.5, grow: 1 }); }
      });
    }
    else if (e.type === 'h' || e.type === 'v') { fx.push({ type: e.type, r: e.r, c: e.c, t: -T / 1000, life: 1.0 }); later(T, () => sfx.line()); }
    else if (e.type === 'hammer') {
      big = true;
      // ① 제자리에서 쾅 → ② 위아래좌우 4칸 펑 → ③ 망치가 크게 포물선을 그리며 날아가 → ④ 목표를 내리침
      fx.push({ type: 'hsmash', r: e.r, c: e.c, t: -T / 1000, life: .45, size: 1.3 });
      later(T + 60, () => { shake = Math.max(shake, 5); sfx.hammer(); });
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (M.inb(e.r + x, e.c + y)) fx.push({ type: 'stamp', img: 'vfx_pow', r: e.r + x, c: e.c + y, t: -(T + H_CROSS - 30) / 1000, life: .5, size: 1.15 });
      later(T + H_CROSS, () => { tone(520, .09, 'square', .06, .6); });
      if (e.tr != null) {
        const go = T + H_LAUNCH + (hamIdx.get(i) || 0) * H_GAP, at = hamAt(i, T);
        fx.push({ type: 'hfly', fx0: e.c + .5, fy0: e.r + .5, r: e.tr, c: e.tc, t: -go / 1000, life: H_DUR / 1000, carry: e.carry });
        if (e.carry) fx.push({ type: 'carrybadge', img: 'badge_' + (e.carry === 'bomb' ? 'bomb' : e.carry), r: e.tr, c: e.tc, t: -at / 1000, life: (H_CARRY + 120) / 1000 });
        fx.push({ type: 'target', r: e.tr, c: e.tc, t: -go / 1000, life: H_DUR / 1000 });
        later(go, () => sfx.swap());
        fx.push({ type: 'hsmash', r: e.tr, c: e.tc, t: -(at - 90) / 1000, life: .55, size: 1.6 });
        fx.push({ type: 'stamp', img: 'vfx_pow', r: e.tr, c: e.tc, t: -at / 1000, life: .55, size: 1.9 });
        if (e.carry) later(at + H_CARRY, () => { if (e.carry === 'bomb') { sfx.bomb(); shake = Math.max(shake, 12); } else sfx.line(); });
        later(at, () => { shake = Math.max(shake, 10); freeze = Math.max(freeze, .05); sfx.hammer(); burst(e.tc + .5, e.tr + .5, -2, 8); });
        if (e.carry === 'bomb') fx.push({ type: 'ring', r: e.tr, c: e.tc, rad: 1, t: -(at + H_CARRY) / 1000, life: .8 });
        else if (e.carry === 'h' || e.carry === 'v') fx.push({ type: e.carry, r: e.tr, c: e.tc, t: -(at + H_CARRY) / 1000, life: 1.0 });
      }
    }
    else if (e.type === 'rainbow') { big = true; later(T, () => { shake = Math.max(shake, 6); sfx.rainbow(); }); }
    else { big = true; fx.push({ type: 'rays', r: e.r, c: e.c, cells: ev.cells.slice(), t: -T / 1000, life: 1.0 }); later(T, () => { shake = Math.max(shake, 8); }); }
  });
  // 무지개공 광선: 같은 동물에게 하나씩
  for (const { e, T, tg, gap } of rbPlan) {
    const rt = ev.tiles.find(x => x.r === e.r && x.c === e.c);
    if (rt) later(T, () => { rt.t.charge = 1; rt.t.s = 1.35; });
    tg.forEach(([r, c], j) => {
      fx.push({ type: 'ray1', r: e.r, c: e.c, tr: r, tc: c, t: -(T + RB_HOLD + j * gap) / 1000, life: .9 + (tg.length - j) * gap / 1000, hue: (j * 47) % 360 });
      if (j < 24) gt(() => sfx.pop(1 + j % 6), T + RB_HOLD + j * gap + 150);
    });
  }
  let maxD = 0;
  // 타일: 지나가는 순서대로 톡톡 터짐
  for (const { t, r, c } of ev.tiles) {
    const d = dl(r, c, 0); maxD = Math.max(maxD, d);
    t.dieAt = now + d / 1000; dying.push(t);
    const sk = suckTo.get(r * W + c); if (sk) t.suck = sk;
    if (opts.pull) t.suck = opts.pull;
    // 폭탄 근처 블록은 바깥으로 튕겨 나가며 터짐
    for (const e of eff) if (e.type === 'bomb' && Math.max(Math.abs(r - e.r), Math.abs(c - e.c)) <= e.rad + 1 && (r !== e.r || c !== e.c)) { const dx = c - e.c, dy = r - e.r, L = Math.hypot(dx, dy) || 1; t.pvx = dx / L * 5; t.pvy = dy / L * 5 - 2; }
    if (t.kind >= 0 && !t.wasRb) {
      if (!rest.has(t.kind)) gauge[t.kind] = Math.min(GM(t.kind), gauge[t.kind] + 1);
      goalHit('animal', t.kind, [r, c], tileImg(t.kind), d / 1000 + .12);
    }
    gt(() => burst(c + .5, r + .5, t.kind, pn), d);
  }
  { const ts = [...new Set(ev.tiles.map(({ r, c }) => Math.round(dl(r, c, 0) / 50) * 50))].sort((a, b) => a - b).slice(0, 10); ts.forEach(t => later(t, () => sfx.pop(combo))); }
  if (mode === 'bonus') bonusAdd(ev.tiles.map(({ t, r, c }) => ({ v: t.gold ? GOLD_COIN : 1, d: dl(r, c, 0), r, c, fly: !!t.gold })).concat(ev.dmg.broken.filter(x => x.type === 'chest').map(x => ({ v: BONUS_CHEST, d: dl(x.r, x.c, 60), r: x.r, c: x.c, fly: true }))));
  stat('popped', ev.tiles.length);
  // 사슬
  for (const { r, c } of ev.chains) {
    const d = dl(r, c, 0); maxD = Math.max(maxD, d);
    goalHit('chain', 0, [r, c], 'chain', d / 1000 + .15);
    fx.push({ type: 'chainbreak', r, c, t: -d / 1000, life: .55 });
    gt(() => { burst(c + .5, r + .5, 'fx_stone', 6); const t = grid[r] && grid[r][c]; if (t) t.sqv += 9; sfx.ob('chain'); }, d);
  }
  const tileT = new Map(); for (const { r, c } of ev.tiles) tileT.set(r * W + c, dl(r, c, 0));
  const obDl = (r, c) => { const k = r * W + c; if (dieAt.has(k) || cellT.has(k)) return dl(r, c, 60); let m = Infinity; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = tileT.get((r + x) * W + c + y); if (v != null) m = Math.min(m, v); } return m === Infinity ? dl(r, c, 60) : m + 40; };
  // 장애물: 맞기 전까지는 원래 모습 유지
  for (const q of [...ev.dmg.damaged, ...ev.dmg.broken, ...ev.chains]) { const o0 = obBefore[q.r][q.c]; if (o0) obHold.set(q.r * W + q.c, { o: o0, until: now + obDl(q.r, q.c) / 1000 }); }
  // 장애물: 맞으면 번쩍 + 금 / 부서지면 종류별로 터지고 목표로 날아감
  for (const d0 of ev.dmg.damaged) {
    const d = obDl(d0.r, d0.c); maxD = Math.max(maxD, d);
    if (d0.type === 'slime') slimeHit = true;
    gt(() => { const v = obVis(d0.r, d0.c); v.sqv += 12; v.flash = 1; obBurst(d0, 4); sfx.ob(d0.type, true); shake = Math.max(shake, 3); }, d);
  }
  for (const d0 of ev.dmg.broken) {
    const d = obDl(d0.r, d0.c); maxD = Math.max(maxD, d);
    if (d0.type === 'slime') slimeHit = true;
    const imgN = d0.type === 'chest' ? 'chest_open' : d0.type === 'crate' ? 'crate1' : d0.type === 'ice' ? 'ice2' : d0.type === 'balloon' ? 'balloon_' + (d0.kind || 0) : OBI[d0.type];
    // 부서지는 순간까지 화면에는 남겨 둠
    if (d0.type !== 'slime') goalHit(d0.type, 0, [d0.r, d0.c], OBI[d0.type], d / 1000 + .18);
    else { const gi = goals.findIndex(x => x.type === 'slime'); if (gi >= 0) { if (flyLeft > 0) { flyLeft--; gt(() => flyToGoal(gi, [d0.r, d0.c], OBI.slime), d + 180); } else gt(() => goalArrive(gi), d + 680); } }
    gt(() => {
      fx.push({ type: 'obbreak', ob: d0.type, img: imgN, r: d0.r, c: d0.c, t: 0, life: d0.type === 'chest' ? .9 : .5 });
      obBurst(d0, heavy > 16 ? 6 : 12); if (!froze) { froze = true; freeze = Math.max(freeze, .06); } shake = Math.max(shake, 6); sfx.ob(d0.type);
      if (d0.type === 'chest') { if (mode !== 'bonus') { SAVE.coins += 10; save(); } gt(() => sfx.coin(), 150); renderHud(); for (let i = 0; i < 6; i++) parts.push(coinPart(d0.c + .5, d0.r + .5)); }
      obv[d0.r][d0.c] = null;
    }, d);
  }
  if (ev.dmg.broken.length) stat('obstacles', ev.dmg.broken.length + ev.chains.length);
  const bg = goals.find(g => g.type === 'boss');
  if (bg && bg.n > 0) {
    const dmg = bossDamage(ev, eff.length > 0);
    bg.n = Math.max(0, bg.n - dmg);
    const pick = ev.tiles.slice(0, 5);
    pick.forEach(({ r, c }, i) => gt(() => flyToBoss([r, c]), dl(r, c, 0) + i * 40));
    gt(() => { bg.shown = Math.max(bg.n, bg.shown - dmg); renderHud(); bossHurt(dmg); }, maxD + 420);
  }
  syncSlime(); renderSkills();
  // 터지는 연출이 다 끝날 때까지 기다림
  await wait(maxD + (big ? 190 : 150));
  if (goals.some(x => x.type === 'slime' && x.shown !== x.n)) { syncSlime(true); renderHud(); }   // 혹시 어긋났으면 맞춰 줌
  dying = []; obGhost = obGhost.filter(g => g.until > now); for (const [k, h] of obHold) if (h.until <= now) obHold.delete(k);
  const hamNew = ev.conv.some(x => x.sp === 'hammer') && !SAVE.tut.hammer;
  if (hamNew) gt(() => tip('hammer', '네모로 4개를 맞추면 망치 블록! 터지면 망치가 날아가 목표를 쾅 부숴요.', cv, 'down'), 400);
  if (ev.conv.length) { stat('specials', ev.conv.length); sfx.skill(); if (!hamNew) gt(() => ev.conv.some(x => x.sp === 'rainbow') ? tip('rainbow', '무지개 구슬이 생겼어요! 아무 동물과 바꾸면 같은 동물이 모두 터져요.', cv, 'down') : tip('special', '특수 블록이 생겼어요! 같은 동물끼리 맞추면 펑 터져요. 특수 블록끼리 바꾸면 더 세져요.', cv, 'down'), 400); }
  for (const { t, r, c } of ev.conv) { t.sqv -= 12; t.s = 1.35; tween(300, k => { t.s = 1.35 - .35 * ease(k); }); burst(c + .5, r + .5, -2, 8); }
  await dropAndFill();
}
function obBurst(d, n) {
  const m = { crate: 'fx_wood', ice: 'fx_ice', stone: 'fx_stone', slime: 'fx_drop', chest: 'fx_star', balloon: 'fx_star', cloud: 'fx_petal' }[d.type]; if (d.type === 'cloud') n = Math.min(n, 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 5;
    parts.push({ x: d.c + .5, y: d.r + .5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, rot: Math.random() * 6, vr: (Math.random() - .5) * 10, life: .6 + Math.random() * .5, t: 0, img: m,
      size: (d.type === 'stone' ? .45 : .38) + Math.random() * .25, g: d.type === 'stone' ? 26 : d.type === 'slime' ? 10 : 18 });
  }
}
function coinPart(x, y) {
  const a = -Math.PI / 2 + (Math.random() - .5) * 1.6, sp = 5 + Math.random() * 3;
  return { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, rot: 0, vr: 0, life: .9, t: 0, coin: true, size: .32, g: 16 };
}

async function dropAndFill() {
  const paths = M.gravity(grid, ob, rand);
  for (const [t, path] of paths) {
    if (t.spawned && mode === 'bonus' && Math.random() < .16) t.gold = true;
    if (t.spawned) { initTile(t, path[0][0], path[0][1]); t.spawned = false; if (t.popin) { t.popin = false; t.s = 0; tween(300, k => { t.s = back(k); }); } }
    t.path = path; t.pi = 0; t.v = 0;
  }
  await waitSettle();
}
function waitSettle() {
  return new Promise(res => { const id = runId; const chk = () => { if (id !== runId) return; let any = false; forTiles(t => { if (t.path) any = true; }); if (any) requestAnimationFrame(chk); else res(); }; chk(); });
}

async function afterTurn() {
  for (let q = 0; q < 4; q++) {
    if (M.findGroups(grid).length) await cascade(null);   // 보스가 바꾼 블록 등으로 맞춰진 채 남은 것도 터뜨림
    if (mode !== 'bonus' && goals.every(g => g.n <= 0)) { await wait(450); await win(); return; }
    if (moves <= 0) { await wait(450); await (mode === 'bonus' ? bonusEnd() : lose()); return; }
    if (M.findMove(grid, ob)) break;
    await shuffleNotice();
    if (!M.findMove(grid, ob)) forceMove();
  }
  idle();
}
// 차례가 끝나 다시 만질 수 있는 순간: 하던 판을 저장해 둠
function idle() { busy = false; busyT = 0; saveRun(); }
// 섞어도 맞출 곳이 없는 드문 판: 나란한 두 블록을 특수 블록으로 바꿔 항상 다음 수가 있게 함
function forceMove() {
  const ok = (r, c) => M.inb(r, c) && grid[r][c] && !M.isChain(ob, r, c);
  for (let r = H - 1; r >= 0; r--) for (let c = 0; c < W; c++) for (const [x, y] of [[r, c + 1], [r + 1, c]]) if (ok(r, c) && ok(x, y)) {
    for (const [p, q, s] of [[r, c, 'h'], [x, y, 'bomb']]) { const t = grid[p][q]; if (!t.sp && t.kind >= 0) t.sp = s; t.sqv -= 10; burst(q + .5, p + .5, -2, 8); }
    toast('특수 블록을 선물할게요!', 1400); sfx.skill(); return true;
  }
  // 나란한 블록조차 없으면 장애물 몇 개를 치워 길을 냄
  let n = 0; for (let r = 0; r < H && n < 6; r++) for (let c = 0; c < W && n < 6; c++) if (ob[r][c] && ob[r][c].type !== 'void') { const o = ob[r][c]; ob[r][c] = null; n++; if (o.type !== 'slime') goalHit(o.type, 0, null); }
  syncSlime(true); const ps = M.gravity(grid, ob, rand); for (const [t] of ps) { t.spawned = t.popin = false; } forTiles((t, r, c) => initTile(t, r, c)); renderHud(); return true;
}
async function shuffleNotice() {
  toast('움직일 수 있는 블록이 없어서 섞어요!', 2600);
  await wait(1500);
  await doShuffle();
}
async function doShuffle() {
  await tween(220, k => forTiles(t => { t.s = 1 - k; }));
  M.shuffle(grid, ob, rand);
  forTiles((t, r, c) => { t.x = c; t.y = r; t.sqv += 6; });
  await tween(260, k => forTiles(t => { t.s = ease(k); }));
  await cascade(null);
}

// ---------- 스킬 ----------
const SKILL_INFO = ['당근 던지기', '날갯바람', '할퀴기', '혀 날름', '곰 펀치', '달빛 마법'];
function cutIn(i) {
  const el = $('cutin'), im = el.querySelector('img'), tx = el.querySelector('b'), band = el.querySelector('i');
  const pk = 'pose_' + (SKIN[i] || i); im.src = IMG[pk] && IMG[pk].naturalWidth ? 'a/' + pk + '.webp' : 'a/' + tileImg(i) + '.webp';
  tx.textContent = skillName(i) + '!';
  band.style.background = `linear-gradient(90deg,transparent,${KCOL[i]} 20%,${KCOL[i]} 80%,transparent)`;
  el.style.display = 'flex';
  const D = 820, o = { duration: D, fill: 'forwards' };
  el.animate([{ background: 'rgba(40,20,30,0)' }, { background: 'rgba(40,20,30,.45)', offset: .15 }, { background: 'rgba(40,20,30,.45)', offset: .8 }, { background: 'rgba(40,20,30,0)' }], o);
  band.animate([{ transform: 'skewY(-6deg) scaleY(0)', opacity: 0 }, { transform: 'skewY(-6deg) scaleY(1)', opacity: .9, offset: .15 }, { transform: 'skewY(-6deg) scaleY(1)', opacity: .9, offset: .8 }, { transform: 'skewY(-6deg) scaleY(0)', opacity: 0 }], o);
  im.animate([{ transform: 'translateY(60vh) scale(.6)' }, { transform: 'translateY(0) scale(1.1)', offset: .3 }, { transform: 'scale(1)', offset: .45 }, { transform: 'scale(1.03)', opacity: 1, offset: .8 }, { transform: 'translateY(-10vh) scale(.9)', opacity: 0 }], { ...o, easing: 'ease-out' });
  tx.animate([{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: .2 }, { transform: 'scale(1.2)', offset: .35 }, { transform: 'scale(1)', opacity: 1, offset: .45 }, { transform: 'scale(1)', opacity: 1, offset: .8 }, { transform: 'scale(1)', opacity: 0 }], o);
  return wait(D).then(() => { el.style.display = 'none'; });
}
const useSkill = guard(useSkill0);
async function useSkill0(i) {
  if (busy || over) return;
  if (aim) { aim = null; renderItems(); }
  if (rest.has(i)) { toast(animalName(i) + '는 이번 판엔 쉬어요', 900); return; }
  if (gauge[i] < GM(i)) { toast(animalName(i) + ' 게이지 ' + gauge[i] + '/' + GM(i), 800); return; }
  busy = true; gauge[i] = 0; renderSkills(); sfx.skill(); stat('skills');
  await cutIn(i);
  const cells = [], delays = new Map(), set = (r, c, d) => { if (!M.inb(r, c)) return; cells.push([r, c]); const k = r * W + c; delays.set(k, Math.min(delays.has(k) ? delays.get(k) : 1e9, d)); };
  const all = []; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (grid[r][c] || (ob[r][c] && ob[r][c].type !== 'void')) all.push([r, c]);
  let opts = {};
  const alt = SKIN[i];
  if (alt) {
    const rr0 = Math.floor(rand() * (H - 1)), cc0 = Math.floor(rand() * (W - 1));
    // 도감 친구 전용 연출 (기본 동물처럼 각자 자기만의 모습으로)
    if (alt === 'piglet') {
      // 아기 돼지가 두 줄 사이를 데굴데굴 굴러가며 진흙을 튀김
      const L = .9; fx.push({ type: 'roll', img: 'piglet', r: rr0, c: 0, t: 0, life: L });
      for (const r of [rr0, rr0 + 1]) for (let c = 0; c < W; c++) set(r, c, 1000 * L * (c + 1.5) / (W + 2));
    } else if (alt === 'penguin') {
      // 아기 펭귄이 배를 깔고 위에서 아래로 쭉 미끄러지며 얼음길을 남김
      const L = .9; fx.push({ type: 'slide', img: 'penguin', r: 0, c: cc0, t: 0, life: L });
      for (const c of [cc0, cc0 + 1]) for (let r = 0; r < H; r++) set(r, c, 1000 * L * (r + 1.5) / (H + 2));
    } else if (alt === 'turtle') {
      // 등껍질이 제자리에서 빙글빙글 돌다가 네 방향으로 튕겨 나감
      const r0 = 1 + Math.floor(rand() * 6), c0 = 1 + Math.floor(rand() * 6), WU = .35, SPD = .075;
      fx.push({ type: 'shells', img: 'turtle', r: r0, c: c0, t: 0, life: WU + SPD * 9 + .2, wu: WU, spd: SPD });
      for (let k = 0; k < 8; k++) { set(r0, k, 1000 * (WU + Math.abs(k - c0) * SPD)); set(k, c0, 1000 * (WU + Math.abs(k - r0) * SPD)); }
    } else if (alt === 'fox') {
      // 파란 여우불 10개가 아래에서 하늘하늘 날아가 하나씩 톡 터짐
      const pool = all.slice();
      for (let n = 0; n < 10 && pool.length; n++) {
        const [r, c] = pool.splice(Math.floor(rand() * pool.length), 1)[0], t0 = n * .09, FL = .55;
        fx.push({ type: 'foxfire', r, c, fx0: W / 2 + (rand() - .5) * 2, fy0: H + 1, t: -t0, life: FL + .3, fl: FL, wob: rand() * 6 });
        set(r, c, 1000 * (t0 + FL));
      }
    } else {
      // 햄스터: 해바라기씨를 휙휙 던져 폭탄 3개 / 코알라: 낮잠 구름이 둥실 떠서 이동 +3 (지우기 없음)
      if (alt === 'hamster') {
        const pool = []; forTiles((t, r, c) => { if (t.kind >= 0 && !t.sp && !M.isChain(ob, r, c)) pool.push([r, c]); });
        for (let n = 0; n < 3 && pool.length; n++) {
          const [r, c] = pool.splice(Math.floor(rand() * pool.length), 1)[0], FL = .5;
          fx.push({ type: 'seed', r, c, fx0: W / 2, fy0: H + 1.2, t: -n * .25, life: FL, fl: FL });
          gt(() => { const t = grid[r][c]; if (!t) return; t.sp = 'bomb'; t.sqv -= 12; t.s = 1.45; tween(300, k => { t.s = 1.45 - .45 * ease(k); }); burst(c + .5, r + .5, -2, 10); sfx.skill(); }, 1000 * (n * .25 + FL));
        }
        await wait(1400); idle(); return;
      }
      fx.push({ type: 'nap', img: 'koala', r: 3, c: 3, t: 0, life: 1.6 });
      await wait(900); addMoves(3);
      await wait(700); idle(); return;
    }
  } else if (i === 0) {
    // 당근이 하나씩 포물선을 그리며 날아가 꽂히고 펑
    const pool = all.slice();
    for (let n = 0; n < 6 && pool.length; n++) {
      const [r, c] = pool.splice(Math.floor(rand() * pool.length), 1)[0];
      fx.push({ type: 'fly', img: 'sk_carrot', fx0: W / 2, fy0: H + 1.5, r, c, t: -n * .14, life: .5, size: 1 });
      fx.push({ type: 'stamp', img: 'vfx_pow', r, c, t: -(n * .14 + .3), life: .35, size: 1.3 });
      set(r, c, 300 + n * 140);
    }
  } else if (i === 1) {
    // 깃털 회오리가 위에서 아래로 쓸고 내려감
    const c0 = Math.floor(rand() * W);
    for (let r = 0; r < H; r++) set(r, c0, 120 + r * 70);
    fx.push({ type: 'sweepV', img: 'sk_feather', c: c0, t: 0, life: .7 });
  } else if (i === 2) {
    // X자로 발톱 자국이 긁히며 갈라짐
    const r0 = 2 + Math.floor(rand() * 4), c0 = 2 + Math.floor(rand() * 4);
    for (let d = -7; d <= 7; d++) { set(r0 + d, c0 + d, 200 + Math.abs(d) * 75); set(r0 + d, c0 - d, 200 + Math.abs(d) * 75); }
    fx.push({ type: 'clawX', r: r0, c: c0, t: 0, life: 1.1 }, { type: 'stamp', img: 'sk_claw', r: r0, c: c0, t: 0, life: .6, size: 2.6 });
  } else if (i === 3) {
    // 혀가 쭉 뻗어 한 줄을 감아서 오른쪽으로 쏙 당겨 먹음
    const r0 = Math.floor(rand() * H);
    for (let c = 0; c < W; c++) set(r0, c, 260 + (W - 1 - c) * 35);
    fx.push({ type: 'tongue', img: 'sk_tongue', r: r0, t: 0, life: .75 });
    opts.pull = [r0, W + .5];
  } else if (i === 4) {
    // 큰 발바닥이 위에서 쾅 내려찍음
    let best = [3, 3], bs = -1;
    for (let r = 1; r < H - 1; r++) for (let c = 1; c < W - 1; c++) { let sc = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const o = ob[r + a][c + b]; if (o && o.type !== 'void') sc += 2; } sc += rand(); if (sc > bs) { bs = sc; best = [r, c]; } }
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) set(best[0] + a, best[1] + b, 380 + Math.max(Math.abs(a), Math.abs(b)) * 50);
    fx.push({ type: 'slam', img: 'sk_paw', r: best[0], c: best[1], t: 0, life: .75 });
    gt(() => { shake = 16; freeze = .08; sfx.bomb(); fx.push({ type: 'stamp', img: 'vfx_pow', r: best[0], c: best[1], t: 0, life: .4, size: 3.4 }); }, 360);
  } else {
    // 달이 떠오르고 빛줄기가 블록 3개를 특수 블록으로 바꿈
    fx.push({ type: 'stamp', img: 'sk_moon', r: -0.3, c: W / 2 - .5, t: 0, life: 1.6, size: 2.2 });
    const pool = []; forTiles((t, r, c) => { if (t.kind >= 0 && !t.sp && !M.isChain(ob, r, c)) pool.push([r, c]); });
    const sps = ['h', 'v', 'bomb'];
    for (let n = 0; n < 3 && pool.length; n++) {
      const [r, c] = pool.splice(Math.floor(rand() * pool.length), 1)[0];
      fx.push({ type: 'beam', r, c, t: -(.25 + n * .3), life: .8 });
      gt(() => { const t = grid[r][c]; if (!t) return; t.sp = sps[n]; t.sqv -= 12; t.s = 1.45; tween(320, k => { t.s = 1.45 - .45 * ease(k); }); burst(c + .5, r + .5, -2, 12); sfx.skill(); }, 450 + n * 300);
    }
    await wait(1500); idle(); return;
  }
  if (i !== 4) sfx.special();
  opts.delays = delays;
  await doWave(cells, [], new Set(), [], 1, opts);
  await cascade(null);
  await afterTurn();
}

// ---------- 아이템 ----------
function iga(w) {
  const ch = w.charCodeAt(w.length - 1);
  if (ch >= 0xac00 && ch <= 0xd7a3) return w + ((ch - 0xac00) % 28 ? '이' : '가');
  return w + ('013678'.includes(w[w.length - 1]) ? '이' : '가');
}
function renderItems() {
  const box = $('items');
  if (!box.children.length) {
    box.innerHTML = ITEMS.map(it => `<button class="it" id="it_${it.id}" aria-label="${it.name}"><img src="a/item_${it.id}.webp" alt=""><b>0</b><span>${it.name}</span></button>`).join('');
    ITEMS.forEach(it => $('it_' + it.id).addEventListener('click', () => { audio(); pressItem(it); }));
  }
  ITEMS.forEach(it => {
    const b = $('it_' + it.id), n = SAVE.items[it.id] || 0;
    b.querySelector('b').textContent = n; b.classList.toggle('empty', n <= 0); b.classList.toggle('on', aim === it.id);
  });
  cv.classList.toggle('aiming', !!aim);
}
function pressItem(it) {
  if (over) return;
  if (mode === 'bonus') { toast('보너스 판에서는 아이템을 아껴 둘게요', 1300); return; }
  if (aim === it.id) { aim = null; renderItems(); toast('취소했어요', 600); return; }
  if (busy) return;
  if ((SAVE.items[it.id] || 0) <= 0) { toast(iga(it.name) + ' 없어요 · 상점이나 퀘스트에서 얻어요', 1200); return; }
  if (it.aim) { aim = it.id; sel = null; renderItems(); toast(it.id === 'hammer' ? '부술 칸을 고르세요' : '미사일을 쏠 칸을 고르세요', 1100); return; }
  aim = null;
  if (it.id === 'shuffle') { spend(it.id); busy = true; sfx.skill(); toast('섞기!', 700); guard(async () => { await doShuffle(); await afterTurn(); })(); }
  if (it.id === 'moves') { spend(it.id); addMoves(5); saveRun(); }
}
function addMoves(n) { moves += n; renderHud(); sfx.skill(); toast('이동 +' + n + '!', 800); const e = $('moves'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
function spend(id) { SAVE.items[id]--; save(); renderItems(); }
const useAimItem = guard(useAimItem0);
async function useAimItem0(id, r, c) {
  if (busy || over) return;
  aim = null; spend(id); busy = true;
  if (id === 'hammer') {
    fx.push({ type: 'stamp', img: 'item_hammer', r, c, t: 0, life: .45, size: 1.6 });
    await wait(200); shake = 7; sfx.hammer();
    await doWave([[r, c]], [], new Set(), [], 1);
  } else {
    fx.push({ type: 'fly', img: 'item_missile', fx0: -1, fy0: H + 1, r, c, t: 0, life: .45, size: 1.1 });
    await wait(330); shake = 10;
    const cells = []; for (let i = 0; i < W; i++) cells.push([r, i]); for (let i = 0; i < H; i++) cells.push([i, c]);
    await doWave(cells, [{ type: 'h', r, c }, { type: 'v', r, c }], new Set(), [], 1, { origins: new Set() });
  }
  await cascade(null);
  await afterTurn();
}

// ---------- 결과 ----------
function overlay(title, msg, starsN, btns) {
  $('ovT').textContent = title;
  $('ovP').textContent = msg;
  $('stars').innerHTML = starsN == null ? '' : [0, 1, 2].map(i => `<img src="a/${i < starsN ? 'star' : 'star_empty'}.webp" alt="">`).join('');
  const box = $('ovB'); box.innerHTML = '';
  btns.forEach(([label, cls, fn, dis]) => { const b = document.createElement('button'); b.className = 'btn ' + cls; b.textContent = label; if (dis) b.disabled = true; b.onclick = () => { $('ov').classList.remove('on'); fn(); }; box.appendChild(b); });
  const gv = $('stars').dataset.gift;
  if (gv != null && gv !== '') { $('stars').insertAdjacentHTML('beforeend', `<img class="vg" src="a/vgift_${gv}.webp" alt="">`); delete $('stars').dataset.gift; }
  $('ov').classList.add('on');
}
// 부스터·연승
const streakGift = (s) => s >= 6 ? ['line', 'bomb', 'rainbow'] : s >= 4 ? ['line', 'bomb'] : s >= 2 ? ['line'] : [];
const STREAK_NEXT = (s) => s < 2 ? [2, '줄 블록'] : s < 4 ? [4, '폭탄 블록'] : s < 6 ? [6, '무지개 구슬'] : null;
function placeBoost(id) {
  const pool = []; forTiles((t, r, c) => { if (t.kind >= 0 && !t.sp && !M.isChain(ob, r, c)) pool.push([r, c]); });
  if (!pool.length) return; const [r, c] = pool[Math.floor(rand() * pool.length)], t = grid[r][c];
  if (id === 'rainbow') t.kind = M.RAINBOW; else t.sp = id === 'bomb' ? 'bomb' : (rand() < .5 ? 'h' : 'v');
  t.sqv -= 12; t.s = 1.5; tween(320, k => { t.s = 1.5 - .5 * ease(k); }); burst(c + .5, r + .5, -2, 10); sfx.skill();
}
// 포기(다시 하기·나가기): 하트 -1, 새 단계에서 졌으면 연승이 끊김
function giveUp(n) { if ((n == null ? stage : n) === SAVE.max) SAVE.streak = 0; loseHeart(); }
async function win() {
  if (over) return; over = true; clearRun();
  // 보상은 연출보다 먼저 저장: 축하 연출 중에 앱을 꺼도 클리어와 보상이 사라지지 않음
  const left = moves, st = left / total >= .4 ? 3 : left / total >= .2 ? 2 : 1, bonus = MOVE_COIN * left, coin0 = SAVE.coins;
  const daily = mode === 'daily', prev = SAVE.stars[stage] || 0, first = !prev; let gift = '', village = null, it = null, streak = 0;
  SAVE.coins += bonus;
  if (daily) {
    it = ITEMS[Math.floor(Math.random() * ITEMS.length)]; SAVE.daily[dayKey] = 1;
    { const ks = Object.keys(SAVE.daily).sort(); while (ks.length > 40) delete SAVE.daily[ks.shift()]; }
    SAVE.coins += 100; SAVE.items[it.id]++; SAVE.dailyGot = { k: dayKey, coins: 100 + bonus, item: it.id };
  } else {
    if (SAVE.fails[stage]) delete SAVE.fails[stage];
    SAVE.coins += (first ? 50 : 15) + (st > prev ? (st - prev) * 10 : 0); SAVE.stars[stage] = Math.max(prev, st);
    if (stage >= SAVE.max) { SAVE.max = stage + 1; streak = ++SAVE.streak; }
    if (prev < 3 && st === 3) { const g3 = ITEMS[Math.floor(Math.random() * ITEMS.length)]; SAVE.items[g3.id]++; gift = g3.name; }
    if (stage % 10 === 0 && !SAVE.gifts[stage]) {
      SAVE.gifts[stage] = 1; const v = vIdx(stage), its = [ITEMS[v % 4], ITEMS[(v + 1) % 4]];
      SAVE.coins += 100; its.forEach(x => SAVE.items[x.id]++);
      village = { v, text: `${VILLAGES[v][0]}의 ${VILLAGES[v][1]}: 코인 100, ${its.map(x => x.name).join(', ')}` };
    }
  }
  const gain = SAVE.coins - coin0; coinHold = gain; save();
  if (goals[0] && goals[0].type === 'boss') { await bossDefeat(); await wait(300); }
  sfx.win(); toast('클리어!', 900);
  if (!daily) { stat('clears'); if (st === 3) stat('star3'); }
  // 남은 이동만큼 미사일 축하: 발사 소리 = 발사 순간, 코인 소리 = 블록에 꽂히는 순간 (같은 시간표로 맞춤)
  const n = Math.min(left, 10);
  let skipped = false, skipW = [], timers = [], skipRes = null;
  const fw = (ms) => skipped ? Promise.resolve() : new Promise(r => { const id = gt(r, ms); skipW.push(() => { clearTimeout(id); r(); }); });
  if (n > 0) {
    const sb = $('skipFin'); sb.classList.add('on');
    const skipP = new Promise(r => { skipRes = r; });
    sb.onclick = () => { if (skipped) return; skipped = true; skipW.forEach(f => f()); skipRes(); };
    const fin = (async () => {
      await fw(700);
      const pool = []; forTiles((t, r, c) => { if (t.kind >= 0 && !t.sp && !M.isChain(ob, r, c)) pool.push([r, c]); });
      const seeds = [], GAP = 170, FLY = 300;
      const per = Math.floor(left / n), extra = left - per * n;
      for (let i = 0; i < n && pool.length && !skipped; i++) {
        const [r, c] = pool.splice(Math.floor(rand() * pool.length), 1)[0], go = i * GAP;
        fx.push({ type: 'fly', img: 'item_missile', fx0: W / 2, fy0: H + 1, r, c, t: -go / 1000, life: FLY / 1000 / .625, size: .8 });
        seeds.push([r, c]);
        const cnt = per + (i < extra ? 1 : 0);
        timers.push(gt(() => sfx.bonus(), go));
        timers.push(gt(() => {
          const t = grid[r][c]; if (t) { t.sp = (i % 2) ? 'h' : 'v'; t.sqv -= 10; t.s = 1.35; tween(220, q => { t.s = 1.35 - .35 * ease(q); }); }
          burst(c + .5, r + .5, -2, 5);
          moves = Math.max(0, moves - cnt); coinHold = Math.max(0, coinHold - MOVE_COIN * cnt); renderHud(); sfx.coin();
          const e = $('coinPill'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump');
        }, go + FLY));
      }
      await fw(Math.max(0, seeds.length - 1) * GAP + FLY + 350);
      if (skipped) return;
      await doWave(seeds, [], new Set(), [], 1);
      await cascade(null);
    })().catch(() => {});
    await Promise.race([fin, skipP]);
    sb.classList.remove('on'); sb.onclick = null;
    if (skipped) timers.forEach(clearTimeout);
  }
  moves = 0; coinHold = 0; renderHud(); renderItems(); sfx.coin();
  if (daily) {
    overlay('오늘의 도전 완료!', '', st, [['홈으로', '', () => showView('home')]]);
    $('ovP').innerHTML = `<span class="rwdhead">받은 보상</span><span class="rwd"><span><i class="coin"></i>코인 +${100 + bonus}</span><span><img src="a/item_${it.id}.webp" alt="">${it.name} +1</span></span><small class="rwdsub">${bonus ? `이동 보너스 코인 ${bonus} 포함 · ` : ''}지금 바로 들어왔어요</small>`;
    return;
  }
  if (village) $('stars').dataset.gift = village.v;
  const vseg = Math.floor((stage - 1) / 10), vst = vStars(vseg), vready = vst >= STAR_GOAL && !SAVE.starClaim[vseg], vn = VILLAGES[vseg % VILLAGES.length][0];
  const nx = streak ? STREAK_NEXT(streak) : null, sg = streak ? streakGift(streak) : [];
  overlay('클리어!', '', st, [...(vready ? [['마을 별 보상 받으러 가기', 'pink', () => { showView('home'); openStarRewards(); }]] : []), ...(bonusReady(stage) ? [['보너스 판 하기!', 'gold', () => startStage(stage, { bonus: true })]] : []), ['다음 단계', '', () => goNext(stage + 1)], ['홈으로', 'pink', () => showView('home')]]);
  $('ovP').innerHTML = `<span class="rwd"><span><i class="coin"></i>코인 +${gain}</span>${gift ? `<span><img src="a/item_${ITEMS.find(x => x.name === gift).id}.webp" alt="">${gift} +1</span>` : ''}</span>`
    + (bonus ? `<small class="rwdsub">남은 이동 보너스 ${bonus} 포함</small>` : '')
    + (village ? `<small class="rwdsub">마을 선물! ${village.text}</small>` : '')
    + (bonusReady(stage) ? '<small class="rwdsub">코인이 쏟아지는 보너스 판이 열렸어요! (지도에서 나중에 해도 돼요)</small>' : '')
    + (streak >= 2 ? `<span class="stk">${streak}연승! 다음 판은 ${sg.map(id => BOOSTS.find(b => b.id === id).name).join('·')} 들고 시작해요</span>` : streak && nx ? `<small class="rwdsub">${nx[0]}연승하면 ${nx[1]}을 들고 시작해요</small>` : '')
    + (SAVE.starClaim[vseg] ? '' : vready ? `<small class="rwdsub">★ ${vn} 별 보상을 받을 수 있어요!</small>` : `<small class="rwdsub">★ ${vn} 별 ${Math.min(vst, STAR_GOAL)}/${STAR_GOAL}개 (다 모으면 선물)</small>`);
}
async function lose() {
  if (over) return; saveRun(); over = true; sfx.lose();
  if (mode !== 'daily' && stage > 0 && !contN) { SAVE.fails[stage] = (SAVE.fails[stage] || 0) + 1; save(); } await wait(400);
  const left = goals.filter(g => g.n > 0).map(g => goalName(g) + ' ' + g.n).join(', ');
  const price = CONTINUE_PRICE[Math.min(contN, CONTINUE_PRICE.length - 1)];
  const btns = [];
  const cont = () => { over = false; contN++; addMoves(5); idle(); renderHud(); };
  btns.push([`코인 ${price}개로 이동 +5`, '', () => { if (SAVE.coins < price) return; SAVE.coins -= price; save(); sfx.coin(); cont(); }, SAVE.coins < price]);
  if (SAVE.items.moves > 0) btns.push(['이동 +5 아이템 쓰기 (' + SAVE.items.moves + '개)', '', () => { SAVE.items.moves--; save(); renderItems(); cont(); }]);
  if (Platform.adsReady) btns.push(['광고 보고 이동 +5', '', async () => { if (await Platform.showRewardAd('moves')) cont(); else { over = false; lose(); } }]);
  if (mode === 'daily') { btns.push(['다시 하기', 'pink', () => startStage(0, { daily: dayNum() })]); btns.push(['홈으로', 'gray', () => showView('home')]); }
  else {
    btns.push(['다시 하기 (하트 -1)', 'pink', () => { const n = stage; giveUp(); showView('home'); openStage(n); }]);
    btns.push(['홈으로 (하트 -1)', 'gray', () => { giveUp(); showView('home'); }]);
  }
  overlay('이동을 다 썼어요', '남은 목표: ' + left + ' · 내 코인 ' + SAVE.coins.toLocaleString('ko-KR') + ' · 이어 하면 하트' + (SAVE.streak >= 2 && mode !== 'daily' && stage === SAVE.max ? '와 ' + SAVE.streak + '연승' : '') + (SAVE.streak >= 2 && mode !== 'daily' && stage === SAVE.max ? '을' : '를') + ' 지킬 수 있어요', null, btns);
}

// ---------- 파티클 ----------
function burst(x, y, kind, n) {
  n = Math.min(n, Math.max(0, 240 - parts.length));
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 4;
    const img = typeof kind === 'string' ? kind : kind === -2 ? 'fx_star' : kind === -3 ? 'fx_stone' : (Math.random() < .5 ? 'fx_drop' : 'fx_petal');
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3, rot: Math.random() * 6, vr: (Math.random() - .5) * 8, life: .5 + Math.random() * .4, t: 0, img, size: .28 + Math.random() * .2 });
  }
}

// ---------- 그리기 ----------
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function img(n, cx, cy, w, h, rot, alpha) {
  const im = IMG[n]; if (!im || !im.complete || !im.naturalWidth) return;
  ctx.save(); ctx.translate(cx, cy); if (rot) ctx.rotate(rot); if (alpha != null) ctx.globalAlpha *= alpha;
  ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
}
function spring(o, target, dt) { o.sqv += (-(o.sq - target) * 420 - o.sqv * 8) * dt; o.sq += o.sqv * dt; o.sq = Math.max(-.32, Math.min(.32, o.sq)); }

function update(dt) {
  now += dt;
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i]; tw.t += dt * 1000; const k = Math.min(1, tw.t / tw.dur); tw.fn(k);
    if (k >= 1) { tweens.splice(i, 1); tw.res(); }
  }
  if (!grid) return;
  for (const t of dying) {
    const k = (now - t.dieAt) / .19;
    if (k < 0) { t.s = 1 + .08 * Math.sin(now * 30); continue; }
    if (t.suck) { const [sr, sc] = t.suck, f = Math.min(1, dt * 16); t.x += (sc - t.x) * f; t.y += (sr - t.y) * f; t.s = Math.max(0, 1 - k * .9); t.a = k < .7 ? 1 : Math.max(0, 1 - (k - .7) * 3); continue; }
    if (t.pvx != null) { t.x += t.pvx * dt; t.y += t.pvy * dt; t.pvy += 18 * dt; }
    t.s = k < .35 ? 1 + k * .8 : 1.28 * Math.max(0, 1 - (k - .35) / .65); t.a = k < .5 ? 1 : Math.max(0, 1 - (k - .5) * 2);
  }
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (obv[r][c] && obv[r][c].flash) obv[r][c].flash = Math.max(0, obv[r][c].flash - dt * 4);
  let landed = 0;
  const idle = !busy && !tweens.length && !drag;
  forTiles((t, r0, c0) => {
    // 손을 떼거나 연속으로 움직이다 칸 밖에 남은 블록은 제자리로 맞춰요 (겹침 방지)
    if (idle && !t.path && (t.x !== c0 || t.y !== r0 || t.ox || t.oy)) { t.x = c0; t.y = r0; t.ox = t.oy = 0; }
    if (t.path) {
      t.v = Math.min(t.v + 85 * dt, 30);
      let dist = t.v * dt;
      while (dist > 0 && t.path) {
        const nx = t.path[t.pi + 1]; if (!nx) { t.path = null; break; }
        const dx = nx[1] - t.x, dy = nx[0] - t.y, L = Math.hypot(dx, dy);
        if (L <= dist) { t.x = nx[1]; t.y = nx[0]; dist -= L; t.pi++; if (t.pi >= t.path.length - 1) { t.path = null; t.sq = Math.min(.28, .08 + t.v * .012); t.v = 0; landed++; } }
        else { t.x += dx / L * dist; t.y += dy / L * dist; dist = 0; }
      }
    }
    spring(t, (t.press ? .14 : 0) + (t.dragSq || 0), dt);
  });
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (obv[r][c]) spring(obv[r][c], 0, dt);
  if (landed) sfx.land();
  for (const f of fx) f.t += dt; fx = fx.filter(f => f.t < f.life);
  for (const p of parts) { p.t += dt; p.vy += (p.g || 14) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
  parts = parts.filter(p => p.t < p.life);
  shake *= Math.pow(.02, dt);
}

let boardCache = null;
function draw() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, BW, BW);
  ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
  // 보드 판(하얀 테두리 + 체크 칸)은 움직이지 않으니 한 번만 그려 두고 재사용 (그림자 번짐이 비싸서 배터리 절약)
  { let sig = BW + '|' + DPR + '|' + pad + '|'; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) sig += M.isVoid(ob, r, c) ? 0 : 1;
    if (!boardCache || boardCache.sig !== sig) {
      const oc = document.createElement('canvas'); oc.width = oc.height = Math.round(BW * DPR); const oldCtx = ctx; ctx = oc.getContext('2d'); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.save(); ctx.shadowColor = 'rgba(120,170,230,.45)'; ctx.shadowBlur = 14; ctx.fillStyle = '#ffffff';
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (!M.isVoid(ob, r, c)) { rr(pad + c * cs - pad * .8, pad + r * cs - pad * .8, cs + pad * 1.6, cs + pad * 1.6, pad * 1.4); ctx.fill(); }
      ctx.restore();
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (!M.isVoid(ob, r, c)) {
        ctx.fillStyle = (r + c) % 2 ? '#d6ecff' : '#e6f4ff'; rr(pad + c * cs + 1.5, pad + r * cs + 1.5, cs - 3, cs - 3, cs * .18); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.45)'; rr(pad + c * cs + 4, pad + r * cs + 3, cs - 8, cs * .28, cs * .12); ctx.fill();
      }
      ctx = oldCtx; boardCache = { sig, cv: oc };
    }
    ctx.drawImage(boardCache.cv, 0, 0, BW, BW); }
  // 막는 장애물
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const h = obHold.get(r * W + c), o = h && h.until > now ? h.o : ob[r][c]; if (o && M.BLOCKERS.includes(o.type)) drawOb(o, r, c); }
  for (const g of obGhost) if (g.until > now) img(g.img, pad + (g.c + .5) * cs, pad + (g.r + .5) * cs, cs * .98, cs * .98);
  // 타일 (보드 안으로 잘라서)
  ctx.save(); ctx.beginPath();
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (!M.isVoid(ob, r, c)) ctx.rect(pad + c * cs - 1, pad + r * cs - 1, cs + 2, cs + 2);
  ctx.clip();
  const all = []; forTiles(t => all.push(t)); all.sort((a, b) => (a.press || 0) - (b.press || 0));
  for (const t of all) drawTile(t);
  for (const t of dying) drawTile(t);
  ctx.restore();
  // 사슬
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (M.isChain(ob, r, c) || (obHold.get(r * W + c) && obHold.get(r * W + c).until > now && obHold.get(r * W + c).o.type === 'chain')) { const t = grid[r][c]; const x = t ? t.x : c, y = t ? t.y : r; img('chain', pad + (x + .5) * cs, pad + (y + .5) * cs, cs * 1.02, cs * 1.02); }
  for (const f of fx) drawFx(f);
  for (const p of parts) {
    const k = p.t / p.life, s = p.size * cs, x = pad + p.x * cs, y = pad + p.y * cs;
    if (p.coin) { ctx.save(); ctx.globalAlpha = 1 - k * k; const g = ctx.createRadialGradient(x - s * .15, y - s * .15, 1, x, y, s / 2); g.addColorStop(0, '#fff6b0'); g.addColorStop(.55, '#ffc928'); g.addColorStop(1, '#e09a12'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, s / 2 * Math.abs(Math.cos(p.t * 9)) + 1, s / 2, 0, 0, 7); ctx.fill(); ctx.restore(); }
    else { const gs = p.grow ? s * (1 + k * 1.2) : s; img(p.img, x, y, gs, gs, p.rot, 1 - k); }
  }
}
function drawOb(o, r, c) {
  const v = obv[r][c] || { sq: 0, s: 1 };
  let n = OBI[o.type];
  if (o.type === 'crate') n = o.hp >= 2 ? 'crate2' : 'crate1';
  if (o.type === 'ice') n = o.hp >= 2 ? 'ice1' : 'ice2';
  if (o.type === 'balloon') n = 'balloon_' + (o.kind || 0);
  const float = o.type === 'cloud' ? Math.sin(now * 1.8 + r * 2 + c) * cs * .035 : o.type === 'balloon' ? Math.sin(now * 2.2 + r + c * 1.7) * cs * .025 : 0;
  const size = cs * .98 * v.s, cx = pad + (c + .5 + (v.ox || 0)) * cs, cy = pad + (r + .5 + (v.oy || 0)) * cs + float;
  const wob = o.type === 'slime' ? .03 * Math.sin(now * 3 + r + c) : o.type === 'cloud' ? .02 * Math.sin(now * 2 + c) : 0;
  ctx.save(); ctx.translate(cx, cy + size / 2); ctx.scale(1 + v.sq + wob, 1 - v.sq - wob); ctx.translate(0, -size / 2);
  if (o.type === 'balloon') ctx.rotate(Math.sin(now * 1.7 + r * 3 + c) * .05);
  img(n, 0, 0, size, size);
  if (o.type === 'balloon') { ctx.fillStyle = 'rgba(255,255,255,.72)'; ctx.beginPath(); ctx.arc(0, -size * .085, size * .325, 0, 7); ctx.fill(); img(tileImg(o.kind || 0), 0, -size * .095, size * .56, size * .56); }
  if (v.flash) { ctx.globalCompositeOperation = 'lighter'; img(n, 0, 0, size, size, 0, v.flash * .8); }
  ctx.restore();
}
const GLOW = {};
function glow(col, R, a) {
  let g = GLOW[col];
  if (!g) { g = GLOW[col] = document.createElement('canvas'); g.width = g.height = 128; const c = g.getContext('2d'), q = c.createRadialGradient(64, 64, 30, 64, 64, 64); q.addColorStop(0, col); q.addColorStop(.45, col); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }
  ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(g, -R, -R, R * 2, R * 2); ctx.restore();
}
function drawTile(t) {
  const cx = pad + (t.x + .5 + t.ox) * cs, cy = pad + (t.y + .5 + t.oy) * cs;
  const breathe = 1 + .018 * Math.sin(now * 2.4 + t.id);
  let sw = (1 + t.sq) * t.s * breathe, sh = (1 - t.sq) * t.s / breathe;
  const isSel = sel && grid[sel[0]][sel[1]] === t;
  if (isSel) { const p = 1 + .06 * Math.sin(now * 8); sw *= p; sh *= p; }
  let hintOn = false, hx = 0, hy = 0;
  if (hint && (t === hint.ta || t === hint.tb)) {
    hintOn = true;
    const ph = ((now - hint.t0) % 1.2) / 1.2, j = ph < .5 ? Math.sin(ph / .5 * Math.PI * 2) : 0;
    const me = t === hint.ta ? hint.a : hint.b, ot = t === hint.ta ? hint.b : hint.a;
    hx = (ot[1] - me[1]) * .14 * Math.max(0, j) * cs; hy = (ot[0] - me[0]) * .14 * Math.max(0, j) * cs;
    const p = 1 + .07 * Math.abs(j); sw *= p; sh *= p;
  }
  const size = cs * .94;
  // 가만히 있을 때 동물별 움찔 동작
  let twR = 0, twY = 0;
  if (t.tw0 != null && !hintOn) {
    const kk = t.kind, dur = TW_DUR[kk] || .6, p = (now - t.tw0) / dur;
    if (p >= 1 || p < 0) t.tw0 = null;
    else {
      const b = Math.sin(Math.PI * p);
      if (kk === 0) { sh *= 1 + .1 * b; sw *= 1 - .04 * b; twY = -Math.max(0, Math.sin(Math.PI * (p * 1.6 - .6))) * size * .12; }
      else if (kk === 1) twR = .13 * Math.sin(p * Math.PI * 4) * (1 - p);
      else if (kk === 2) twR = .17 * b;
      else if (kk === 3) { sw *= 1 + .13 * b; sh *= 1 - .07 * b; }
      else if (kk === 4) twR = .09 * Math.sin(p * Math.PI * 2);
      else if (kk === 5) { sh *= 1 - .16 * b; sw *= 1 + .05 * b; }
    }
  }
  ctx.save(); ctx.globalAlpha = t.a;
  if (hintOn) {
    ctx.save(); const pa = .6 + .4 * Math.sin(now * 6);
    ctx.globalAlpha = pa; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 18;
    ctx.strokeStyle = '#ffc928'; ctx.lineWidth = 4;
    const hs = size * (.52 + .03 * Math.sin(now * 6));
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - hs, cy - hs, hs * 2, hs * 2, hs * .35) : ctx.rect(cx - hs, cy - hs, hs * 2, hs * 2); ctx.stroke();
    ctx.globalAlpha = pa * .35; ctx.fillStyle = '#fff4b0'; ctx.fill(); ctx.restore();
    ctx.translate(hx, hy);
  }
  ctx.translate(cx, cy + size * .46 + twY); if (twR) ctx.rotate(twR); ctx.scale(sw, sh); ctx.translate(0, -size * .46);
  if (t.sp || t.kind === M.RAINBOW) glow(t.kind === M.RAINBOW ? '#ffffff' : '#fff27a', size * (.64 + .03 * Math.sin(now * 5)), .75 + .2 * Math.sin(now * 5));
  if (t.charge) { glow(t.sp === 'bomb' ? '#ff7a4b' : '#ffffff', size * .82, 1); if (t.sp === 'bomb') ctx.translate((Math.random() - .5) * 4, (Math.random() - .5) * 4); }
  if (isSel) { ctx.shadowColor = '#fff'; ctx.shadowBlur = 16; }
  const sk = t.sp + '_' + (SKIN[t.kind] || t.kind), stripe = (t.sp === 'h' || t.sp === 'v') && !t.spHidden && IMG[sk] && IMG[sk].naturalWidth;
  if (t.kind === M.RAINBOW || t.fakeRainbow || t.wasRb) img('rainbow', 0, 0, size, size, now * 1.5);
  else if (stripe) img(sk, 0, 0, size * 1.04, size * 1.04);
  else img(tileImg(t.kind), 0, 0, size, size);
  ctx.shadowBlur = 0;
  if (t.gold) img('gold', -size * .24, size * .25, size * .42 * (1 + .06 * Math.sin(now * 4 + t.id)), size * .42);
  if (t.sp && !t.spHidden) {
    const wob = Math.sin(now * 7 + t.id);
    if ((t.sp === 'h' || t.sp === 'v') && IMG[t.sp + '_' + (SKIN[t.kind] || t.kind)] && IMG[t.sp + '_' + (SKIN[t.kind] || t.kind)].naturalWidth) {
      // 줄무늬 동물 블록 (줄 방향 = 터지는 방향)은 본체 그림을 통째로 바꿔 그림 → 아래 drawTile 본체에서 처리
    } else if (t.sp === 'h' || t.sp === 'v') {
      // 반짝이는 줄무늬 + 양쪽으로 튀어 나갈 로켓
      ctx.save(); ctx.globalAlpha *= .55 + .25 * Math.sin(now * 6 + t.id); ctx.fillStyle = '#fff';
      for (const o of [-.18, .18]) { if (t.sp === 'h') ctx.fillRect(-size * .42, o * size - size * .035, size * .84, size * .07); else ctx.fillRect(o * size - size * .035, -size * .42, size * .07, size * .84); }
      ctx.restore();
      const o = size * (.4 + .03 * wob);
      for (const sg of [-1, 1]) { if (t.sp === 'h') img('fx_star', sg * o, size * .22, size * .3, size * .3, now * 2 * sg); else img('fx_star', size * .22, sg * o, size * .3, size * .3, now * 2 * sg); }
    } else if (t.sp === 'hammer') {
      // 뿅망치를 번쩍 든 모습 (살랑살랑 휘두름)
      const hs = size * .72, sw = Math.sin(now * 5 + t.id) * .35 - .3;
      img('item_hammer', size * .22, size * .12, hs, hs, sw);
    } else {
      // 폭탄을 꼭 끌어안은 모습 + 심지 불꽃
      const bs = size * (.66 + .03 * wob);
      img('bomb', size * .2, size * .2, bs, bs);
      if (Math.random() < .25) parts.push({ x: t.x + .5 + .36, y: t.y + .5 - .06, vx: (Math.random() - .5) * 2, vy: -1 - Math.random() * 2, rot: 0, vr: 6, life: .3, t: 0, img: 'fx_star', size: .14, g: 3 });
    }
  }
  ctx.restore();
}
function drawFx(f) {
  const k = f.t / f.life; if (k < 0) return;
  const cx = pad + (f.c + .5) * cs, cy = pad + (f.r + .5) * cs;
  ctx.save();
  if (f.type === 'h' || f.type === 'v') {
    // 말랑한 파스텔 띠가 양쪽으로 통통 퍼지고, 끝에서 동글동글 젤리 별이 굴러가며 반짝이를 흘림 (한 칸에 0.08초)
    const SP = .08, reach = Math.min(W + 1.5, f.t / SP), fade = k < .65 ? 1 : 1 - (k - .65) / .35;
    const hor = f.type === 'h', L = reach * cs, th = cs * (.32 + .1 * Math.sin(Math.min(1, f.t / .25) * Math.PI)) * (0.5 + .5 * fade);
    ctx.save(); ctx.translate(cx, cy); if (!hor) ctx.rotate(Math.PI / 2);
    const gr = ctx.createLinearGradient(0, -th, 0, th);
    gr.addColorStop(0, `rgba(255,190,220,0)`); gr.addColorStop(.25, `rgba(255,200,228,${.75 * fade})`); gr.addColorStop(.5, `rgba(255,255,255,${.95 * fade})`); gr.addColorStop(.75, `rgba(200,230,255,${.75 * fade})`); gr.addColorStop(1, `rgba(200,230,255,0)`);
    ctx.fillStyle = gr; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-L, -th, L * 2, th * 2, th); else ctx.rect(-L, -th, L * 2, th * 2); ctx.fill();
    // 띠 위 작은 동그라미 무늬(사탕 느낌)
    ctx.fillStyle = `rgba(255,255,255,${.7 * fade})`;
    for (let x = -Math.floor(reach); x <= Math.floor(reach); x++) { const pp = .5 + .5 * Math.sin(now * 8 + x); ctx.beginPath(); ctx.arc(x * cs, 0, cs * (.05 + .04 * pp), 0, 7); ctx.fill(); }
    if (reach < W + 1.5) for (const sg of [-1, 1]) {
      const hx = sg * L, sq = 1 + .12 * Math.sin(now * 18);
      for (let q = 1; q <= 4; q++) { ctx.globalAlpha = fade * (.5 - q * .1); ctx.fillStyle = q % 2 ? '#fff' : '#ffd6ea'; ctx.beginPath(); ctx.arc(hx - sg * q * cs * .32, Math.sin(now * 10 + q) * cs * .08, cs * (.16 - q * .025), 0, 7); ctx.fill(); }
      ctx.globalAlpha = fade; ctx.save(); ctx.translate(hx, 0); ctx.scale(sq, 2 - sq); ctx.rotate(sg * f.t * 9);
      const im = IMG.fx_star; if (im && im.naturalWidth) ctx.drawImage(im, -cs * .42, -cs * .42, cs * .84, cs * .84);
      ctx.restore();
    }
    ctx.restore();
  } else if (f.type === 'ring') {
    const R = cs * (f.rad + .6);
    // 섬광 → 불덩이가 부풀며 터짐 → 충격파 고리 → 연기
    if (k < .18) { ctx.globalAlpha = 1 - k / .18; ctx.fillStyle = '#fffbe6'; ctx.beginPath(); ctx.arc(cx, cy, R * 1.6, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
    const bk = Math.min(1, k / .45), bs = R * 2.4 * (.35 + .9 * back(bk));
    img('vfx_boom', cx, cy, bs, bs, k * .6, k < .45 ? 1 : 1 - (k - .45) / .55);
    const rk = Math.min(1, k / .5);
    img('vfx_ring', cx, cy, R * 3.2 * ease(rk), R * 3.2 * ease(rk), 0, 1 - rk);
    img('vfx_sparks', cx, cy, R * 2.8 * (.5 + k), R * 2.8 * (.5 + k), k, Math.max(0, 1 - k * 1.4));
  } else if (f.type === 'rays') {
    ctx.lineCap = 'round';
    const fade = k < .65 ? 1 : 1 - (k - .65) / .35;
    f.cells.forEach(([r, c], i) => {
      const d = Math.hypot(r - f.r, c - f.c) * .8 * .055, e = Math.max(0, Math.min(1, (f.t - d * .6) / .18));
      if (e <= 0) return;
      ctx.globalAlpha = fade; ctx.lineWidth = 5; ctx.strokeStyle = `hsl(${(i * 47 + now * 300) % 360},90%,75%)`;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (pad + (c + .5) * cs - cx) * e, cy + (pad + (r + .5) * cs - cy) * e); ctx.stroke();
    });
    img('rainbow', cx, cy, cs * (1.2 + .3 * Math.sin(now * 12)), cs * (1.2 + .3 * Math.sin(now * 12)), now * 6, fade);
  } else if (f.type === 'ray1') {
    const tx = pad + (f.tc + .5) * cs, ty = pad + (f.tr + .5) * cs, e = Math.min(1, f.t / .15), fade = k < .8 ? 1 : 1 - (k - .8) / .2;
    ctx.globalAlpha = fade; ctx.lineCap = 'round';
    ctx.strokeStyle = `hsla(${f.hue},95%,80%,.55)`; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (tx - cx) * e, cy + (ty - cy) * e); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (tx - cx) * e, cy + (ty - cy) * e); ctx.stroke();
    if (e >= 1) img('fx_star', tx, ty, cs * .7, cs * .7, now * 6, fade);
  } else if (f.type === 'beam') {
    const e = Math.min(1, f.t / .25);
    img('vfx_moonbeam', cx, cy - cs * 1.6 * (1 - e) - cs * .9, cs * 1.4, cs * 3, 0, k < .7 ? 1 : (1 - k) / .3);
  } else if (f.type === 'clawX') {
    // 말랑한 냥냥 펀치 자국: 두툼한 파스텔 줄이 천천히 X자로 그어짐
    const e = ease(Math.min(1, f.t / .55)), fade = k < .7 ? 1 : (1 - k) / .3;
    ctx.globalAlpha = fade; ctx.lineCap = 'round';
    for (const [sx, sy] of [[1, 1], [1, -1]]) for (const o of [-.2, 0, .2]) {
      const L = cs * 8 * e;
      ctx.strokeStyle = 'rgba(255,170,210,.55)'; ctx.lineWidth = cs * .32; ctx.beginPath(); ctx.moveTo(cx - sx * L * .7 + o * cs, cy - sy * L * .7); ctx.lineTo(cx + sx * L * .7 + o * cs, cy + sy * L * .7); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = cs * .12; ctx.stroke();
    }
  } else if (f.type === 'slam') {
    const e = Math.min(1, f.t / .36), y = cy - (1 - e * e) * cs * 4, sz = cs * (3.6 - e * 1);
    ctx.globalAlpha = .3 * e; ctx.fillStyle = '#5a3b2e'; ctx.beginPath(); ctx.ellipse(cx, cy + cs * .3, cs * 1.4 * e, cs * .5 * e, 0, 0, 7); ctx.fill(); ctx.globalAlpha = k > .75 ? (1 - k) * 4 : 1;
    img(f.img, cx, y, sz, sz, 0, k > .75 ? (1 - k) * 4 : 1);
  } else if (f.type === 'fly') {
    const e = ease(Math.min(1, k * 1.6));
    const x = pad + (f.fx0 + (f.c + .5 - f.fx0) * e) * cs, y = pad + (f.fy0 + (f.r + .5 - f.fy0) * e) * cs - Math.sin(e * Math.PI) * cs * 2;
    img(f.img, x, y, cs * f.size, cs * f.size, e * 8, k > .8 ? (1 - k) * 5 : 1);
  } else if (f.type === 'sweepV') {
    img(f.img, cx, pad + (-1 + (H + 2) * k) * cs, cs * 2.2, cs * 2.2, k * 3, 1);
  } else if (f.type === 'tongue') {
    const w = cs * W * (k < .45 ? ease(k / .45) : Math.max(0, 1 - (k - .45) / .4)), y = pad + (f.r + .5) * cs;
    const im = IMG[f.img]; if (im && im.naturalWidth) { ctx.globalAlpha = k > .75 ? (1 - k) * 4 : 1; ctx.drawImage(im, BW - pad - w, y - cs * .9, w, cs * 1.8); }
  } else if (f.type === 'hfly') {
    // 크게 포물선을 그리며 빙글빙글 날아가는 망치 + 잔상
    const pos = (q) => { const e = q < .5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; const dx = f.c + .5 - f.fx0, dy = f.r + .5 - f.fy0, L = Math.hypot(dx, dy);
      return [pad + (f.fx0 + dx * e) * cs, pad + (f.fy0 + dy * e) * cs - Math.sin(e * Math.PI) * cs * (1.6 + L * .25), e]; };
    for (let g = 4; g >= 0; g--) {
      const q = Math.max(0, Math.min(1, k - g * .06)); const [x, y, e] = pos(q);
      const sz = cs * (1.1 + .5 * Math.sin(e * Math.PI));
      img('item_hammer', x, y, sz, sz, -e * Math.PI * 3, g ? .18 * (5 - g) / 5 : 1);
      if (!g && f.carry) { const bs = cs * (.85 + .2 * Math.sin(now * 14)); ctx.save(); ctx.shadowColor = f.carry === 'bomb' ? '#ff8a5c' : '#9fd8ff'; ctx.shadowBlur = 18; img('badge_' + (f.carry === 'bomb' ? 'bomb' : f.carry), x + cs * .35, y - cs * .45, bs, bs); ctx.restore(); }
    }
  } else if (f.type === 'carrybadge') {
    // 내리친 자리에서 태워 온 특수 표시가 크게 부풀며 반짝 → 곧 그 효과가 터짐
    const p = Math.min(1, k / .35), sz = cs * (.6 + 1.3 * back(p)) * (k > .8 ? 1 + (k - .8) * 2 : 1);
    ctx.shadowColor = '#fff6a0'; ctx.shadowBlur = 25; ctx.globalAlpha = k > .85 ? (1 - k) / .15 : 1;
    img(f.img, cx, cy, sz, sz, Math.sin(k * 20) * .15);
  } else if (f.type === 'target') {
    // 내리칠 칸 표시: 조여드는 노란 과녁
    const R = cs * (.9 - .35 * k);
    ctx.globalAlpha = .5 + .5 * Math.sin(k * 30); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; ctx.shadowColor = '#ffd23f'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    for (let a = 0; a < 4; a++) { const an = a * Math.PI / 2 + k * 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * R * .6, cy + Math.sin(an) * R * .6); ctx.lineTo(cx + Math.cos(an) * R * 1.25, cy + Math.sin(an) * R * 1.25); ctx.stroke(); }
  } else if (f.type === 'hsmash') {
    // 망치를 번쩍 들었다가 쾅 내리치기 (손잡이 아래쪽을 축으로 회전)
    const sz = cs * f.size, sw = k < .3 ? -1.3 + 1.6 * back(k / .3) : .3, a = k < .7 ? 1 : (1 - k) / .3;
    const im = IMG.item_hammer;
    if (im && im.naturalWidth) { ctx.globalAlpha = a; ctx.translate(cx + cs * .35, cy + cs * .25); ctx.rotate(sw); ctx.drawImage(im, -sz * .75, -sz * .85, sz, sz); }
  } else if (f.type === 'roll') {
    // 데굴데굴 굴러가는 아기 돼지 + 뒤로 튀는 진흙
    const x = pad + (-1 + (W + 2) * k) * cs, y = cy + cs * .5, bob = Math.abs(Math.sin(k * 26)) * cs * .25;
    for (let q = 0; q < 14; q++) { const qx = -1 + (W + 2) * k - q * .45; if (qx < -.5 || qx > W + .5) continue; const age = q / 14;
      ctx.globalAlpha = (1 - age) * .75; ctx.fillStyle = q % 3 ? '#a86b45' : '#c98a5c';
      const sx = pad + qx * cs, sy = y + Math.sin(q * 2.3) * cs * .7; ctx.beginPath(); ctx.ellipse(sx, sy, cs * (.22 - age * .1), cs * (.15 - age * .07), q, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1; img(f.img, x, y - bob, cs * 1.9, cs * 1.9, k * 14, k > .9 ? (1 - k) * 10 : 1);
  } else if (f.type === 'slide') {
    // 배를 깔고 쭉 미끄러지는 펭귄 + 반짝이는 얼음길
    const yy = -1 + (H + 2) * k, x = cx + cs * .5, y = pad + yy * cs;
    const g = ctx.createLinearGradient(0, pad - cs, 0, y); g.addColorStop(0, 'rgba(200,235,255,0)'); g.addColorStop(1, 'rgba(225,245,255,.85)');
    ctx.globalAlpha = k > .8 ? (1 - k) * 5 : 1; ctx.fillStyle = g; ctx.fillRect(x - cs * .9, pad - cs, cs * 1.8, Math.max(0, y - pad + cs));
    for (let q = 0; q < 6; q++) img('fx_ice', x + Math.sin(now * 9 + q * 2) * cs * .7, y - cs * (q * .9 + .6), cs * .35, cs * .35, now * 3 + q, .8 - q * .12);
    ctx.globalAlpha = 1; img(f.img, x, y, cs * 2, cs * 2, Math.PI + Math.sin(now * 20) * .08, k > .9 ? (1 - k) * 10 : 1);
  } else if (f.type === 'shells') {
    // 가운데서 빙글빙글 → 네 방향으로 등껍질이 튕겨 나감
    const fade = k > .85 ? (1 - k) / .15 : 1;
    if (f.t < f.wu) { const p = f.t / f.wu; img(f.img, cx, cy, cs * (1.2 + .6 * back(p)), cs * (1.2 + .6 * back(p)), p * 12, 1); }
    else { const d = (f.t - f.wu) / f.spd;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        for (let q = 3; q >= 0; q--) { const dd = Math.max(0, d - q * .5); img(f.img, cx + dx * dd * cs, cy + dy * dd * cs, cs * 1.05, cs * 1.05, f.t * 18, (q ? .22 : 1) * fade); }
      }
      if (d < 2) img('vfx_ring', cx, cy, cs * (1 + d * 1.5), cs * (1 + d * 1.5), 0, 1 - d / 2);
    }
  } else if (f.type === 'foxfire') {
    // 하늘하늘 흔들리며 날아가는 파란 여우불 → 도착하면 톡 터짐
    const e = Math.min(1, f.t / f.fl);
    if (e < 1) {
      const ee = ease(e), x = pad + (f.fx0 + (f.c + .5 - f.fx0) * ee) * cs + Math.sin(e * 9 + f.wob) * cs * .5 * (1 - e), y = pad + (f.fy0 + (f.r + .5 - f.fy0) * ee) * cs;
      for (let q = 4; q >= 0; q--) { const R = cs * (.52 - q * .07), yy = y + q * cs * .2;
        const g = ctx.createRadialGradient(x, yy, 0, x, yy, R); g.addColorStop(0, `rgba(255,255,255,${.95 - q * .15})`); g.addColorStop(.45, `rgba(140,190,255,${.8 - q * .14})`); g.addColorStop(1, 'rgba(170,120,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, yy, R, 0, 7); ctx.fill(); }
    } else { const p = (f.t - f.fl) / (f.life - f.fl); ctx.globalAlpha = 1 - p;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, cs * (.5 + p * .7)); g.addColorStop(0, '#fff'); g.addColorStop(.5, 'rgba(150,200,255,.8)'); g.addColorStop(1, 'rgba(180,130,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, cs * (.5 + p * .7), 0, 7); ctx.fill(); }
  } else if (f.type === 'seed') {
    // 빙글빙글 날아가는 해바라기씨
    const e = Math.min(1, k), x = pad + (f.fx0 + (f.c + .5 - f.fx0) * e) * cs, y = pad + (f.fy0 + (f.r + .5 - f.fy0) * e) * cs - Math.sin(e * Math.PI) * cs * 2.2;
    ctx.translate(x, y); ctx.rotate(e * 14); const sw = cs * .26, sh = cs * .42;
    ctx.fillStyle = '#4a3a33'; ctx.beginPath(); ctx.ellipse(0, 0, sw, sh, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#f3ead8'; ctx.lineWidth = cs * .05; for (const o of [-.4, 0, .4]) { ctx.beginPath(); ctx.moveTo(o * sw, -sh * .75); ctx.lineTo(o * sw * .8, sh * .75); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-sw * .35, -sh * .3, sw * .25, sh * .3, 0, 0, 7); ctx.fill();
  } else if (f.type === 'nap') {
    // 낮잠 구름이 둥실 떠올라 코알라가 쿨쿨 → Z가 몽글몽글
    const ap = k < .2 ? k / .2 : k > .8 ? (1 - k) / .2 : 1, x = pad + W / 2 * cs, y = pad + H / 2 * cs + Math.sin(f.t * 3) * cs * .2;
    ctx.globalAlpha = ap * .92; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(160,140,220,.6)'; ctx.shadowBlur = 20;
    for (const [ox, oy, rr] of [[-1.6, .3, 1], [-.6, -.3, 1.3], [.7, -.2, 1.2], [1.7, .35, .9], [0, .55, 1.2]]) { ctx.beginPath(); ctx.arc(x + ox * cs, y + oy * cs, rr * cs, 0, 7); ctx.fill(); }
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    img(f.img, x, y - cs * .9, cs * 2.3, cs * 2.3 * (1 - .04 * Math.sin(f.t * 5)), -.12, ap);
    ctx.fillStyle = '#9b7fd6'; ctx.font = `${cs * .7}px Jua, sans-serif`; ctx.textAlign = 'center';
    for (let q = 0; q < 3; q++) { const zt = (f.t * .9 + q / 3) % 1; ctx.globalAlpha = ap * (1 - zt); ctx.fillText('Z', x + cs * (1.2 + zt * 1.2), y - cs * (1.6 + zt * 2)); }
  } else if (f.type === 'stamp') {
    const s = f.size * cs * (k < .3 ? .4 + k * 2.4 : 1.12 - (k - .3) * .2);
    img(f.img, cx, cy, s, s, 0, k > .7 ? (1 - k) / .3 : 1);
  } else if (f.type === 'obbreak') {
    const im = IMG[f.img];
    if (f.ob === 'crate' && im && im.naturalWidth) {
      // 판자가 두 쪽으로 쪼개져 튀어 나감
      const w = cs * .98, half = im.naturalWidth / 2;
      for (const sg of [-1, 1]) {
        ctx.save(); ctx.globalAlpha = 1 - k; ctx.translate(cx + sg * k * cs * .9, cy - Math.sin(k * Math.PI) * cs * .6 + k * k * cs * 1.2); ctx.rotate(sg * k * 1.6);
        ctx.drawImage(im, sg < 0 ? 0 : half, 0, half, im.naturalHeight, sg < 0 ? -w / 2 : 0, -w / 2, w / 2, w); ctx.restore();
      }
    } else if (f.ob === 'ice') {
      ctx.globalAlpha = 1 - k; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, cs * (.4 + k * 1.1), 0, 7); ctx.fill();
      img(f.img, cx, cy, cs * (1 + k * .3), cs * (1 + k * .3), 0, Math.max(0, 1 - k * 3));
    } else if (f.ob === 'stone') {
      img(f.img, cx, cy + k * cs * .4, cs * (1 - k * .6), cs * (1 - k), 0, 1 - k);
    } else if (f.ob === 'slime') {
      img('slime_small', cx, cy + cs * .2, cs * (1 + k * 1.4), cs * (.6 - k * .3), 0, 1 - k);
    } else if (f.ob === 'chest') {
      const b2 = k < .3 ? back(k / .3) : 1; ctx.shadowColor = '#ffe066'; ctx.shadowBlur = 30 * (1 - k);
      img(f.img, cx, cy - b2 * cs * .25, cs * 1.25, cs * 1.25, 0, k < .7 ? 1 : (1 - k) / .3);
    } else if (f.ob === 'balloon') {
      // 풍선이 순간 부풀었다가 팡
      const e = k < .22 ? 1 + k * 1.6 : 1.35 + (k - .22) * .5; if (k < .3) img(f.img, cx, cy, cs * e, cs * e, 0, 1);
      img('vfx_pow', cx, cy, cs * (.7 + k * 1.3), cs * (.7 + k * 1.3), k, k < .15 ? 0 : Math.max(0, 1 - (k - .15) / .6));
    } else if (f.ob === 'cloud') img('cloud_pop', cx, cy - k * cs * .2, cs * (.8 + ease(k) * 1.1), cs * (.8 + ease(k) * 1.1), k * .4, 1 - k * k);
    else img(f.img, cx, cy - k * cs * .3, cs * (1 + k * .5), cs * (1 + k * .5), 0, 1 - k);
  } else if (f.type === 'chainbreak') {
    if (k < 0) { ctx.restore(); return; } img('chain', cx - k * cs * .5, cy + k * k * cs * 1.4, cs * .9, cs * .9, -k * 3, 1 - k);
    img('chain', cx + k * cs * .4, cy + k * k * cs, cs * .9, cs * .9, k * 2, (1 - k) * .6);
  }
  ctx.restore();
}

// ---------- 힌트: 5초 동안 가만히 있으면 맞출 수 있는 두 블록이 들썩, 10초면 손가락 ----------
const HINT_T = 5, HINT_HAND_T = 10;
let idleT = 0, hint = null, hintHand = false;
function resetHint() { idleT = 0; hint = null; if (hintHand) { hintHand = false; clearGuide(); } }
const TW_DUR = [.6, .7, .55, .5, .9, .35];
let twT = 0;
function updateTwitch(dt) {
  if (!inGame || !grid || busy || over || aim) return;
  twT -= dt; if (twT > 0) return;
  twT = .4 + Math.random() * .3;
  const L = []; forTiles(t => { if (t.kind >= 0 && !t.sp && t.tw0 == null && !t.path && !(hint && (t === hint.ta || t === hint.tb))) L.push(t); });
  const n = Math.random() < .3 ? 2 : 1;
  for (let i = 0; i < n && L.length; i++) { const t = L.splice(Math.floor(Math.random() * L.length), 1)[0]; t.tw0 = now; }
}
function updateHint(dt) {
  updateTwitch(dt);
  const free = inGame && grid && !busy && !over && !aim && !document.querySelector('.modal.on') && (!guideEl || hintHand) && !$('tipbox');
  if (!free) { if (idleT || hint) resetHint(); return; }
  idleT += dt;
  if (idleT >= HINT_T && !hint) {
    const m = M.findMove(grid, ob); if (!m) return;
    hint = { a: m[0], b: m[1], ta: grid[m[0][0]][m[0][1]], tb: grid[m[1][0]][m[1][1]], t0: now };
  }
  if (hint && idleT >= HINT_HAND_T && !hintHand) { hintHand = true; handGuide(hint.a, hint.b); }
}

let last = performance.now(), lastDraw = 0, busyT = 0, playT = 0;
function loop(t) {
  requestAnimationFrame(loop);
  if (document.hidden) { last = t; return; }
  // 배터리 절약: 홈 화면은 10fps, 게임 중 가만히 있을 땐 30fps, 움직이는 동안만 60fps
  const calm = inGame && !busy && !drag && !fx.length && !parts.length && !dying.length && shake < .3 && freeze <= 0;
  const gap = !inGame ? 100 : calm ? 33 : 0;
  if (gap && t - lastDraw < gap - 4) return;
  lastDraw = t;
  let dt = Math.min(.05, (t - last) / 1000); const real = Math.min(1, (t - last) / 1000); last = t;
  { const h0 = Math.floor(playT / 3600); playT += real; const h1 = Math.floor(playT / 3600); if (h1 > h0) toast('게임을 한 지 ' + h1 + '시간이 지났어요. 잠깐 쉬었다 해요!', 4000); }
  // 멈춤 감지: 움직이는 것도 없는데 8초 넘게 '진행 중'이면 판을 정리해서 다시 만질 수 있게 함
  if (inGame && grid && (busy || over) && !tweens.length && !fx.length && !dying.length && !document.querySelector('.modal.on')) { busyT += real; if (busyT > (over ? 14 : 8)) { busyT = 0; if (over) showView('home'); else recover(new Error('멈춤')); } } else busyT = 0;
  if (freeze > 0) { freeze -= dt; dt *= .08; }
  updateHint(dt);
  update(dt); if (inGame && grid) draw();
}

// ---------- 퀘스트 ----------
function renderQuestDot() {
  const any = QUESTS.some(q => SAVE.q[q.id].p >= qTarget(q));
  document.querySelectorAll('.questBtn').forEach(b => b.classList.toggle('dot', any));
}
function claimQuest(q) {
  const s0 = SAVE.q[q.id]; if (s0.p < qTarget(q)) return false;
  SAVE.items[q.reward] += q.n; s0.lv++; s0.p = 0; return true;
}
function openQuests() {
  const box = $('qList');
  const ready = QUESTS.filter(q => SAVE.q[q.id].p >= qTarget(q));
  const all = $('qAll'); all.style.display = ready.length >= 2 ? 'block' : 'none';
  all.textContent = '모두 받기 (' + ready.length + '개)';
  all.onclick = () => {
    const got = {}; ready.forEach(q => { if (claimQuest(q)) got[q.reward] = (got[q.reward] || 0) + q.n; });
    save(); renderItems(); renderQuestDot(); renderHome(); sfx.win();
    toast(Object.entries(got).map(([id, n]) => ITEMS.find(x => x.id === id).name + ' ×' + n).join(', ') + ' 받았어요', 1400);
    openQuests();
  };
  box.innerHTML = QUESTS.map(q => {
    const s = SAVE.q[q.id], tg = qTarget(q), done = s.p >= tg, it = ITEMS.find(x => x.id === q.reward);
    return `<div class="q"><div class="qt">${q.name} <small>${s.p}/${tg}</small><div class="qb"><i style="width:${Math.round(s.p / tg * 100)}%"></i></div></div>
      <button class="qr${done ? ' ready' : ''}" data-q="${q.id}" ${done ? '' : 'disabled'}><img src="a/item_${it.id}.webp" alt="">×${q.n}<span>${done ? '받기' : it.name}</span></button></div>`;
  }).join('');
  box.querySelectorAll('.qr.ready').forEach(b => b.addEventListener('click', () => {
    const q = QUESTS.find(x => x.id === b.dataset.q), s = SAVE.q[q.id];
    if (s.p < qTarget(q)) return;
    SAVE.items[q.reward] += q.n; s.lv++; s.p = 0; save(); renderItems(); renderQuestDot(); renderHome(); sfx.win();
    toast(ITEMS.find(x => x.id === q.reward).name + ' ×' + q.n + ' 받았어요', 1000);
    openQuests();
  }));
  $('qv').classList.add('on');
}
document.querySelectorAll('.questBtn').forEach(b => b.addEventListener('click', () => { audio(); openQuests(); }));
$('qClose').addEventListener('click', () => $('qv').classList.remove('on'));

// ---------- 홈 (단계 고르기) ----------
function showView(v) {
  runId++; tweens = []; aim = null; drag = null; coinHold = 0; inGame = v === 'game'; clearGuide(); $('cutin').style.display = 'none'; $('skipFin').classList.remove('on'); $('toast').classList.remove('on'); bgm.setMode(v === 'game' ? 'play' : 'lobby');
  $('home').classList.toggle('on', v === 'home');
  $('app').classList.toggle('on', v === 'game');
  $('ov').classList.remove('on');
  if (v === 'home') { document.body.classList.remove('bonus'); busy = false; over = false; grid = null; fx = []; parts = []; dying = []; clearRun(); renderHome(true); document.body.style.backgroundImage = ''; }
  else layout(true);
}
function renderHome(scroll) {
  $('hCoin').textContent = SAVE.coins.toLocaleString('ko-KR');
  const totalStars = Object.values(SAVE.stars).reduce((a, b) => a + b, 0);
  $('hStars').textContent = totalStars;
  renderHearts();
  drawMap(true, scroll);
  $('playN').textContent = SAVE.max;
  $('starPill').classList.toggle('dot', starReady().length > 0);
  { const seg = Math.floor((SAVE.max - 1) / 10), st = vStars(seg), l = $('vsl'); if (l) l.textContent = starReady().length ? '마을 보상 받기!' : SAVE.starClaim[seg] ? '마을 보상 받음' : '마을 보상 ' + Math.min(st, STAR_GOAL) + '/' + STAR_GOAL; l.classList.toggle('rdy', starReady().length > 0); }
  $('dailyBtn').classList.toggle('dot', !SAVE.daily[todayKey()]); $('attBtn').classList.toggle('dot', attReady());
  const stars0 = Object.values(SAVE.stars).reduce((a, b) => a + b, 0);
  const fresh = DEX.filter(d => stars0 >= d.need && !SAVE.seen[d.id]);
  $('dexBtn').classList.toggle('dot', fresh.length > 0);
  if ($('gardenBtn')) $('gardenBtn').classList.toggle('dot', typeof gardenNew === 'function' && (gardenNew().length > 0 || giftDue() > 0));
  if (fresh.length && !$('dxv').classList.contains('on')) { setTimeout(() => { if (inGame || !booted || document.querySelector('.modal.on') || SAVE.seen[fresh[0].id]) return; fresh.forEach(d => SAVE.seen[d.id] = 1); save(); toast('도감에 새 친구가 왔어요: ' + fresh[0].name + (fresh.length > 1 ? ' 외 ' + (fresh.length - 1) + '마리' : ''), 1800); }, 1100); }
  renderQuestDot();
}
// 단계가 수백 개여도 가볍게: 화면에 보이는 단계(위아래 여유 5칸)만 만들고, 스크롤하면 바꿔 그림
const RH = 96, MAP_TOP = 170; let mapRange = '';
const nodeX = (n) => 50 + Math.sin(n * .9) * 24;
function drawMap(force, toCur) {
  const list = $('map'), top = SAVE.max + 8, Ht = top * RH; let box = $('mapIn');
  if (!box) { list.innerHTML = '<div id="mapIn"></div>'; box = $('mapIn'); }
  if (force) { box.style.height = (Ht + 40) + 'px'; mapRange = ''; }
  const vh = list.clientHeight || window.innerHeight;
  if (toCur) list.scrollTop = MAP_TOP + 8 * RH + RH / 2 - vh / 2;
  const i0 = Math.max(0, Math.floor((list.scrollTop - MAP_TOP) / RH) - 5), i1 = Math.min(top - 1, Math.ceil((list.scrollTop + vh - MAP_TOP) / RH) + 5);
  const key = i0 + '-' + i1; if (key === mapRange) return; mapRange = key;
  let html = '';
  for (let i = i0; i <= i1; i++) {
    const n = top - i, s = SAVE.stars[n] || 0, locked = n > SAVE.max, cur = n === SAVE.max, nt = ST.NEW_AT[n];
    html += `<div class="row" style="position:absolute;left:0;right:0;top:${MAP_TOP + i * RH}px"><button class="node${locked ? ' lock' : ''}${cur ? ' cur' : ''}${s ? ' done' : ''}" style="left:${nodeX(n)}%" data-n="${n}" ${locked ? 'disabled' : ''} aria-label="${n}단계">
      ${nt && !s ? `<span class="nt"><img src="a/${INTRO[nt][0]}.webp" alt=""><i>새 장애물</i></span>` : ''}${n % 10 === 0 ? `<span class="bs"><img src="a/boss_${vIdx(n)}.webp" alt="보스"><i>보스</i></span>` : ''}${bonusReady(n) ? `<span class="vg bn" data-n="${n}"><img src="a/gold.webp" alt="보너스 판"><i>보너스!</i></span>` : n % 10 === 0 ? `<span class="vg${SAVE.gifts[n] ? ' got' : ''}"><img src="a/vgift_${vIdx(n)}.webp" alt="마을 선물"><i>${SAVE.gifts[n] ? '받음' : '선물'}</i></span>` : ''}${cur ? `<img class="buddy" src="a/${KINDS[Math.floor((n - 1) / 5) % 6]}.webp" alt="">` : ''}<b>${n}</b><span class="st">${[0, 1, 2].map(k => `<img src="a/${k < s ? 'star' : 'star_empty'}.webp" alt="">`).join('')}</span></button></div>`;
  }
  // 단계 사이를 잇는 점선 길 (보이는 구간만)
  const hh = (i1 - i0 + 1) * RH, pts = []; for (let i = i0 - 1; i <= i1 + 1; i++) { const n = top - i; if (n >= 1 && n <= top) pts.push(`${nodeX(n)},${(i - i0) * RH + 46}`); }
  const pl = (a) => `<polyline points="${pts.join(' ')}" fill="none" ${a} stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  box.innerHTML = `<svg style="top:${MAP_TOP + i0 * RH}px;height:${hh}px" viewBox="0 0 100 ${hh}" preserveAspectRatio="none" aria-hidden="true">${pl('stroke="#fff" stroke-width="9" stroke-dasharray="1 16" opacity=".95"')}${pl('stroke="rgba(150,110,70,.25)" stroke-width="16"')}</svg>` + html;
}
{ let q = 0; $('map').addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; if ($('home').classList.contains('on')) drawMap(); }); }, { passive: true }); }
$('map').addEventListener('click', e => { const q = e.target.closest('.vg.bn'); if (q) { audio(); openBonus(+q.dataset.n); return; } const b = e.target.closest('.node:not(.lock)'); if (b) { audio(); openStage(+b.dataset.n); } });
window.addEventListener('resize', () => { document.body.classList.toggle('tiny', window.innerHeight < 590); if (!inGame) { mapRange = ''; drawMap(); } });
function renderHearts() {
  heartsTick();
  const txt = SAVE.hearts >= HMAX ? '가득' : heartLeft();
  document.querySelectorAll('.hearts').forEach(e => { e.querySelector('b').textContent = SAVE.hearts; e.querySelector('small').textContent = txt; });
}
let openN = 1, svDaily = false;   // svDaily: 지금 시작 창이 '오늘의 도전' 창인지 (하트와 상관없음)
setInterval(() => { renderHearts(); if (!svDaily && $('sv').classList.contains('on')) refreshStartBtn(); }, 1000);
function refreshStartBtn() {
  heartsTick();
  const ok = SAVE.hearts > 0, go = $('sGo'), buy = $('sBuy');
  go.disabled = !ok; go.textContent = ok ? '시작 (하트 ' + SAVE.hearts + '개)' : '하트 충전까지 ' + heartLeft();
  buy.style.display = ok ? 'none' : 'block';
  buy.disabled = SAVE.coins < HEART_PRICE; buy.textContent = `코인 ${HEART_PRICE}개로 하트 가득 채우기`;
}
// ---------- 오늘의 도전 ----------
const todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const dayNum = () => { const d = new Date(); return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000); };
function openDaily() {
  svDaily = true;
  const done = SAVE.daily[todayKey()];
  const def = ST.daily(dayNum());
  $('sT').textContent = '오늘의 도전';
  $('sStars').innerHTML = `<img src="a/ui_daily.webp" alt="" style="width:72px;height:72px">`;
  $('sGoals').innerHTML = def.goals.map(g => `<div><img src="a/${goalImg(g)}.webp" alt="">${g.n}</div>`).join('');
  const got = SAVE.dailyGot && SAVE.dailyGot.k === todayKey() ? SAVE.dailyGot : null, gi = got && ITEMS.find(x => x.id === got.item);
  $('sInfo').textContent = done ? '오늘은 이미 깼어요.' + (got ? ' 받은 보상: 코인 +' + got.coins + (gi ? ', ' + gi.name + ' 1개' : '') + ' (이미 들어왔어요) · ' : ' ') + '내일 새 도전이 열려요.' : '이동 ' + def.moves + '번 · 하트를 쓰지 않아요 · 보상: 코인 100 + 랜덤 아이템 1개 (남은 이동 보너스 코인 별도)';
  $('sItems').innerHTML = ''; $('sStreak').style.display = 'none'; $('sItems').previousElementSibling.style.display = 'none'; $('sBuy').style.display = 'none';
  const go = $('sGo'); go.disabled = !!done; go.textContent = done ? '내일 다시 와요' : '도전하기';
  go.onclick = () => { if (SAVE.daily[todayKey()]) return; $('sv').classList.remove('on'); startStage(0, { daily: dayNum() }); };
  $('sv').classList.add('on');
}

// ---------- 동물 도감 ----------
function dexOpen() {
  const stars = Object.values(SAVE.stars).reduce((a, b) => a + b, 0), box = $('dxList');
  box.innerHTML = KINDS.map((k, i) => {
    const d = DEX[i], un = stars >= d.need, cur = SAVE.skin[i];
    return `<div class="dxrow"><button class="dx${!cur ? ' on' : ''}" data-s="${i}" data-a=""><img src="a/${k}.webp" alt=""><b>${KNAME[i]}</b><small>${SKILL_INFO[i]}</small></button>
      <button class="dx${cur === d.id ? ' on' : ''}${un ? '' : ' lock'}" data-s="${i}" data-a="${d.id}" ${un ? '' : 'disabled'}><img src="a/${d.id}.webp" alt=""><b>${un ? d.name : '★ ' + d.need + '개'}</b><small>${un ? d.skill + '<br>' + d.desc : '별을 더 모아요'}</small></button></div>`;
  }).join('');
  box.querySelectorAll('.dxrow').forEach((row, i) => {
    const lv = SAVE.lv[i], max = lv >= 5, cost = LV_COST[lv - 1];
    row.insertAdjacentHTML('beforeend', `<div class="dxlv"><span><b>Lv ${lv}${max ? ' MAX' : ''}</b><small>게이지 ${GM(i)}칸</small></span><button class="lvup" data-s="${i}" ${max || SAVE.coins < cost ? 'disabled' : ''}>${max ? '최고' : '<i class="coin"></i>' + cost}</button></div>`);
  });
  box.querySelectorAll('.lvup:not([disabled])').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.s, lv = SAVE.lv[i], cost = LV_COST[lv - 1];
    if (lv >= 5 || SAVE.coins < cost) return;
    SAVE.coins -= cost; SAVE.lv[i] = lv + 1; save(); sfx.skill(); setTimeout(() => sfx.coin(), 200);
    toast(animalName(i) + ' Lv ' + (lv + 1) + '! 스킬 게이지 ' + GM(i) + '칸', 1300); dexOpen(); renderHome();
  }));
  box.querySelectorAll('.dx:not(.lock)').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.s; SAVE.skin[i] = b.dataset.a || null; SKIN = SAVE.skin.slice(); save(); sfx.swap(); dexOpen(); renderHome();
  }));
  $('dxStar').textContent = stars;
  $('dxv').classList.add('on');
}
$('dexBtn').addEventListener('click', () => { audio(); dexOpen(); });
$('dailyBtn').addEventListener('click', () => { audio(); openDaily(); });
$('dxClose').addEventListener('click', () => $('dxv').classList.remove('on'));

// ---------- 출석 선물: 하루 한 번, 7일이 한 바퀴 (빠져도 처음으로 돌아가지 않음) ----------
const ATT = [
  { t: '코인 100', im: '', coins: 100 }, { t: '뿅망치', im: 'item_hammer', items: 'hammer' }, { t: '줄 블록', im: 'rockets_h', boost: 'line' },
  { t: '코인 200', im: '', coins: 200 }, { t: '미사일', im: 'item_missile', items: 'missile' }, { t: '폭탄 블록', im: 'bomb', boost: 'bomb' },
  { t: '코인 300 + 무지개 구슬', im: 'rainbow', coins: 300, boost: 'rainbow' },
];
const attReady = () => SAVE.att.k !== todayKey();
function attOpen() {
  const rdy = attReady(), at = SAVE.att.n % 7, done = rdy ? at : (SAVE.att.n % 7 || (SAVE.att.n ? 7 : 0));
  $('atList').innerHTML = ATT.map((a, i) => `<div class="att${i < done ? ' got' : ''}${rdy && i === at ? ' now' : ''}"><small>${i + 1}일</small>${a.im ? `<img src="a/${a.im}.webp" alt="">` : '<i class="coin big"></i>'}<span>${a.t}</span></div>`).join('');
  const b = $('atGo'); b.disabled = !rdy; b.textContent = rdy ? '오늘 선물 받기' : '내일 또 만나요';
  b.onclick = () => {
    if (!attReady()) return; const a = ATT[SAVE.att.n % 7];
    if (a.coins) SAVE.coins += a.coins; if (a.items) SAVE.items[a.items]++; if (a.boost) SAVE.boost[a.boost]++;
    SAVE.att.n++; SAVE.att.k = todayKey(); save(); sfx.win(); setTimeout(() => sfx.coin(), 250); toast(a.t + ' 받았어요!', 1500); renderHome(); attOpen();
  };
  $('atv').classList.add('on');
}
$('attBtn').addEventListener('click', () => { audio(); attOpen(); });
$('atClose').addEventListener('click', () => $('atv').classList.remove('on'));

// ---------- 상점 ----------
const SHOP = { hammer: 150, missile: 150, shuffle: 100, moves: 200 };
function shopOpen() {
  $('shCoin').textContent = SAVE.coins.toLocaleString('ko-KR');
  $('shList').innerHTML = ITEMS.map(it => `<div class="shrow"><img src="a/item_${it.id}.webp" alt=""><div><b>${it.name}</b><small>가지고 있는 개수 ${SAVE.items[it.id] || 0}개</small></div><button class="shbuy" data-id="${it.id}" ${SAVE.coins < SHOP[it.id] ? 'disabled' : ''}><i class="coin"></i>${SHOP[it.id]}</button></div>`).join('') + '<p class="lab">시작 부스터 (단계 시작 창에서 골라 써요)</p>' + BOOSTS.map(b => `<div class="shrow"><img src="a/${b.img}.webp" alt=""><div><b>${b.name}</b><small>가지고 있는 개수 ${SAVE.boost[b.id]}개</small></div><button class="shbuy" data-bst="${b.id}" ${SAVE.coins < b.price ? 'disabled' : ''}><i class="coin"></i>${b.price}</button></div>`).join('');
  $('shList').querySelectorAll('.shbuy:not([disabled])').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.bst) { const q = BOOSTS.find(x => x.id === b.dataset.bst); if (SAVE.coins < q.price) return; SAVE.coins -= q.price; SAVE.boost[q.id]++; save(); sfx.coin(); renderHome(); shopOpen(); toast(iga(q.name) + ' 1개 늘었어요', 900); return; }
    const id = b.dataset.id; if (SAVE.coins < SHOP[id]) return;
    SAVE.coins -= SHOP[id]; SAVE.items[id] = (SAVE.items[id] || 0) + 1; save(); sfx.coin(); renderHome(); shopOpen();
    toast(iga(ITEMS.find(x => x.id === id).name) + ' 1개 늘었어요', 900);
  }));
  $('shv').classList.add('on');
}
$('shopBtn').addEventListener('click', () => { audio(); shopOpen(); });
$('shClose').addEventListener('click', () => $('shv').classList.remove('on'));

// ---------- 마을 별 보상 ----------
function vStars(seg) { let t = 0; for (let n = seg * 10 + 1; n <= seg * 10 + 10; n++) t += SAVE.stars[n] || 0; return t; }
function starReady() { const out = []; for (let seg = 0; seg <= Math.floor((SAVE.max - 1) / 10); seg++) if (!SAVE.starClaim[seg] && vStars(seg) >= STAR_GOAL) out.push(seg); return out; }
function openStarRewards() {
  const segs = Math.floor((SAVE.max - 1) / 10) + 1, box = $('stList');
  let html = '';
  for (let seg = 0; seg < segs; seg++) {
    const v = seg % VILLAGES.length, st = vStars(seg), got = SAVE.starClaim[seg], ok = st >= STAR_GOAL && !got;
    html += `<div class="q"><img class="vgi" src="a/vgift_${v}.webp" alt=""><div class="qt">${VILLAGES[v][0]} <small>${seg * 10 + 1}~${seg * 10 + 10}단계</small><div class="qb"><i style="width:${Math.min(100, Math.round(st / STAR_GOAL * 100))}%"></i></div><small>★ ${st}/${STAR_GOAL}</small></div>
      <button class="qr${ok ? ' ready' : ''}" data-s="${seg}" ${ok ? '' : 'disabled'}><span>${got ? '받음' : ok ? '받기' : '코인 150'}</span><span>${got ? '' : '+ 뿅망치·이동+5'}</span></button></div>`;
  }
  box.innerHTML = html;
  box.querySelectorAll('.qr.ready').forEach(b => b.addEventListener('click', () => {
    const seg = +b.dataset.s; if (SAVE.starClaim[seg] || vStars(seg) < STAR_GOAL) return;
    SAVE.starClaim[seg] = 1; SAVE.coins += 150; SAVE.items.hammer++; SAVE.items.moves++; save(); sfx.win(); sfx.coin();
    toast(VILLAGES[seg % VILLAGES.length][0] + ' 별 보상을 받았어요', 1200); renderHome(); openStarRewards();
  }));
  $('stv').classList.add('on');
}
$('starPill').addEventListener('click', () => { audio(); openStarRewards(); });
$('stClose').addEventListener('click', () => $('stv').classList.remove('on'));

function openStage(n) {
  openN = n; svDaily = false;
  const def = ST.make(n), s = SAVE.stars[n] || 0;
  $('sT').textContent = n + '단계';
  $('sStars').innerHTML = [0, 1, 2].map(i => `<img src="a/${i < s ? 'star' : 'star_empty'}.webp" alt="">`).join('');
  $('sGoals').innerHTML = def.goals.map(g => `<div><img src="a/${goalImg(g)}.webp" alt="">${g.n}</div>`).join('');
  $('sInfo').textContent = '이동 ' + def.moves + '번' + (s === 3 ? ' · 별 3개 달성' : s ? ' · 별 3개에 다시 도전해 보세요' : '');
  $('sItems').previousElementSibling.style.display = ''; const pick = new Set();
  const drawBoost = () => {
    $('sItems').innerHTML = BOOSTS.map(b => { const k = SAVE.boost[b.id], on = pick.has(b.id); return `<button class="bst${on ? ' on' : ''}" data-b="${b.id}" aria-pressed="${on}"><img src="a/${b.img}.webp" alt=""><b>${on ? '✓' : k}</b><span>${b.name}</span>${!k && !on ? `<em><i class="coin"></i>${b.price}</em>` : ''}</button>`; }).join('');
    $('sItems').querySelectorAll('.bst').forEach(e => { e.onclick = () => {
      const b = BOOSTS.find(x => x.id === e.dataset.b);
      if (pick.has(b.id)) pick.delete(b.id);
      else if (SAVE.boost[b.id] > 0) { pick.add(b.id); sfx.swap(); }
      else if (SAVE.coins >= b.price) { SAVE.coins -= b.price; SAVE.boost[b.id]++; save(); pick.add(b.id); sfx.coin(); renderHome(); toast(b.name + ' 1개를 샀어요', 900); }
      else toast('코인이 모자라요 (' + SAVE.coins + '/' + b.price + ')', 1100);
      drawBoost();
    }; });
  };
  drawBoost();
  { const f = n === SAVE.max, sg = f ? streakGift(SAVE.streak) : [], nx = STREAK_NEXT(SAVE.streak), e = $('sStreak');
    e.style.display = f ? '' : 'none';
    e.innerHTML = f ? (sg.length ? `<b>${SAVE.streak}연승 중!</b> ${sg.map(id => `<img src="a/${BOOSTS.find(b => b.id === id).img}.webp" alt="">`).join('')} 들고 시작` : `${nx[0]}연승하면 ${nx[1]}을 들고 시작해요 (지금 ${SAVE.streak}연승)`) : ''; }
  refreshStartBtn();
  $('sv').classList.add('on');
  $('sGo').onclick = () => { heartsTick(); if (SAVE.hearts <= 0) return; $('sv').classList.remove('on'); const bs = [...pick].filter(id => SAVE.boost[id] > 0); bs.forEach(id => { SAVE.boost[id]--; }); if (bs.length) save(); startStage(n, { boost: bs }); };
  $('sBuy').onclick = () => { if (SAVE.coins < HEART_PRICE) return; SAVE.coins -= HEART_PRICE; SAVE.hearts = HMAX; SAVE.heartT = Date.now(); save(); sfx.coin(); renderHome(); refreshStartBtn(); toast('하트를 가득 채웠어요', 900); };
}
$('sClose').addEventListener('click', () => $('sv').classList.remove('on'));
$('sv').addEventListener('pointerdown', e => { if (e.target === $('sv')) $('sv').classList.remove('on'); });
$('playBtn').addEventListener('click', () => { audio(); openStage(SAVE.max); });
const allDone = () => inGame && goals.length > 0 && goals.every(g => g.n <= 0);
const giveBack = (ids) => { ids = (ids || []).filter(id => BOOSTS.some(b => b.id === id)); if (!ids.length) return; ids.forEach(id => { SAVE.boost[id]++; }); save(); };
$('homeBtn').addEventListener('click', () => {
  if (allDone()) return;   // 이미 다 깬 판: 곧 클리어 창이 뜸
  if (over) { showView('home'); return; }
  if (mode === 'daily') { overlay('나갈까요?', '오늘의 도전은 하트가 줄지 않아요.', null, [['계속하기', '', () => {}], ['나가기', 'pink', () => { if (!allDone()) showView('home'); }]]); return; }
  if (mode === 'bonus') { overlay('그만할까요?', '지금까지 모은 코인 ' + bonusGot + '개는 그대로 가져가요. 이 보너스 판은 다시 할 수 없어요.', null, [['계속하기', '', () => {}], ['그만하기', 'pink', () => { SAVE.bonus[stage] = 1; save(); showView('home'); }]]); return; }
  if (!turns) { overlay('나갈까요?', '아직 움직이지 않아서 하트가 줄지 않아요.' + (usedBoost.length ? ' 고른 시작 블록도 돌려드려요.' : ''), null, [['계속하기', '', () => {}], ['나가기', 'pink', () => { if (allDone()) return; giveBack(usedBoost); showView('home'); }]]); return; }
  overlay('나갈까요?', '지금 나가면 실패로 처리돼서 하트가 1개 줄어요.' + (SAVE.streak >= 2 && stage === SAVE.max ? ' ' + SAVE.streak + '연승도 끊겨요.' : ''), null, [['계속하기', '', () => {}], ['나가기 (하트 -1)', 'pink', () => { if (allDone()) return; giveUp(); showView('home'); }]]);
});

// ---------- 첫 로딩 화면: 그림을 다 불러오면 '터치해서 시작' (아이폰은 터치해야 소리가 켜져서 여기서 소리도 켬) ----------
// ---------- 뒤로 가기: 열린 창을 닫고, 게임 중이면 나갈지 물어봄. 처리했으면 true ----------
function backAction() {
  if (!booted) return false;
  if (comic) { closeComic(); return true; }
  if ($('gdv').classList.contains('on')) { $('gdClose').click(); return true; }
  for (const id of ['pvv', 'hpv', 'mvv', 'setv', 'dxv', 'shv', 'qv', 'stv', 'atv', 'sv']) if ($(id).classList.contains('on')) { $(id).classList.remove('on'); return true; }
  if ($('ov').classList.contains('on')) {   // 안내 창은 첫 버튼(계속하기·알겠어요), 승패 창은 그대로 둠
    const b = $('ovB').querySelector('.btn'); if (!over && b) b.click(); return true;
  }
  if (inGame) { if (!over) $('homeBtn').click(); return true; }
  return false;
}
// ---------- 원스토어 앱 연결 (웹 버전의 index.html이 SDK를 불러왔을 때만) ----------
const One = { sdk: null, on: false };
async function oneInit() {
  if (!window.__one) return;
  try {
    const sdk = await Promise.race([window.__one, new Promise(r => setTimeout(() => r(null), 6000))]); if (!sdk) return;
    One.sdk = sdk;
    sdk.on('pause', () => { Hush.pause = true; applyAudio(); save(); });
    sdk.on('resume', (e) => { Hush.pause = false; if (e && e.ringerSilent != null) Hush.silent = !!e.ringerSilent; applyAudio(); });
    sdk.on('exit', () => { save(); });
    sdk.onBackPressed(() => { try { return backAction() === true; } catch (e) { return false; } });
    const info = await sdk.initializeAsync(); if (!info || info.err) return;
    One.on = true; Hush.silent = !!info.ringerSilent; applyAudio();
    const sa = info.safeArea || {}, px = (v) => Math.max(0, Math.min(80, +v || 0));
    if (px(sa.top)) document.documentElement.style.setProperty('--sat', px(sa.top) + 'px');
    if (px(sa.bottom)) document.documentElement.style.setProperty('--sab', px(sa.bottom) + 'px');
    sdk.setLoadingProgress(5);
  } catch (e) {}
}
// 일반 브라우저의 뒤로 가기 버튼(안드로이드): 게임이 갑자기 꺼지지 않게 함
let backArm = 0;
function webBack() {
  if (!(window.MG_CFG && MG_CFG.web) || One.on) return;
  try { history.pushState({ mg: 1 }, ''); } catch (e) { return; }
  window.addEventListener('popstate', () => {
    if (backAction()) { history.pushState({ mg: 1 }, ''); return; }
    toast('한 번 더 누르면 게임이 꺼져요', 1800); clearTimeout(backArm); backArm = setTimeout(() => { try { history.pushState({ mg: 1 }, ''); } catch (e) {} }, 2000);
  });
}
let booted = false;
document.body.classList.toggle('tiny', window.innerHeight < 590); document.body.classList.toggle('compact', window.innerHeight < 690);
(() => {
  let done = 0; const total = loads.length;
  const bar = document.querySelector('#ldBar i');
  const tick = () => { done++; const p = Math.round(done / total * 100); if (bar) bar.style.width = p + '%'; if (One.on) try { One.sdk.setLoadingProgress(Math.max(5, Math.min(99, p))); } catch (e) {} };
  loads.forEach(p => p.then(tick));
  const minShow = new Promise(r => setTimeout(r, 1200));
  const cloudP = Promise.race([Cloud.load(), new Promise(r => setTimeout(r, 4000))]);
  const font = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('20px Jua', '말랑').catch(() => {}), new Promise(r => setTimeout(r, 3000))]) : 0;
  Promise.all([Promise.all(loads), minShow, cloudP, font, oneInit()]).then(async () => {
    const run = loadRun();
    showView('home'); if (run) Platform.set(RUN_KEY, JSON.stringify(run));   // 시작 화면에서 그냥 꺼도 하던 판이 남아 있게
    requestAnimationFrame(loop);
    if (One.on) { try { One.sdk.setLoadingProgress(100); await One.sdk.startGameAsync(); } catch (e) {} }
    const ld = $('load'); booted = true;
    const start = () => {
      webBack();
      if (!SAVE.tut.story) { setTimeout(() => openComic(() => { if (SAVE.max === 1 && !SAVE.stars[1]) startStage(1); }), 350); return; }
      if (run) {
        overlay('하던 판이 있어요', (run.mode === 'daily' ? '오늘의 도전' : run.mode === 'bonus' ? '보너스 판' : run.n + '단계') + ' · 남은 이동 ' + run.moves + '번', null, [
          ['이어서 하기', '', () => startStage(run.n, { run, daily: run.mode === 'daily' ? run.dn : 0, bonus: run.mode === 'bonus' })],
          run.mode === 'bonus' ? ['그만하기', 'pink', () => { clearRun(); SAVE.bonus[run.n] = 1; save(); renderHome(); }] : run.mode === 'daily' || !run.turns ? ['그만하기', 'pink', () => { clearRun(); if (run.mode !== 'daily') giveBack(run.bst); }] : ['그만하기 (하트 -1)', 'pink', () => { clearRun(); giveUp(run.n); renderHome(); }]]);
        Platform.set(RUN_KEY, JSON.stringify(run)); return;   // 고르기 전에 꺼져도 남아 있게
      }
      if (SAVE.max > 3 && attReady()) setTimeout(() => { if (!inGame && !document.querySelector('.modal.on')) attOpen(); }, 700);
    };
    if (!ld) { start(); return; }
    if (bar) bar.style.width = '100%';
    if (loadFail) {   // 그림을 못 받은 채 시작하면 블록이 안 보이므로 다시 받게 함
      $('ldMsg').textContent = '인터넷 연결이 불안정해요. 화면을 터치하면 다시 불러와요.';
      ld.addEventListener('pointerdown', () => location.reload(), { once: true }); return;
    }
    ld.classList.add('ready'); $('ldMsg').textContent = '화면을 터치해서 시작!';
    ld.addEventListener('pointerup', () => { audio(); ld.classList.add('out'); setTimeout(() => ld.remove(), 480); start(); }, { once: true });
  });
})();
window.addEventListener('pagehide', () => { save(); });
// ---------- 시작 4컷 만화 (구름 유령 이야기) ----------
const STORY = [
  { p: 0, who: '', t: '말랑 정원 한가운데에는 정원을 반짝반짝 빛내 주는 ‘별빛 씨앗’이 있었어요.', fx: 'sparkle' },
  { p: 0, who: '토끼', t: '오늘도 씨앗이 정말 예쁘게 빛나!', fx: 'sparkle' },
  { p: 1, who: '', t: '그런데 어느 깊은 밤, 졸린 구름 유령이 정원 위를 둥둥 지나가다가…', fx: 'night' },
  { p: 1, who: '구름 유령', t: '하아아아아암~~~!!', fx: 'wind' },
  { p: 1, who: '', t: '쨍그랑! 별빛 씨앗이 여섯 조각으로 부서져 날아가 버렸어요!', fx: 'shatter' },
  { p: 2, who: '', t: '조각이 떨어진 마을마다 말썽꾼들이 냉큼 조각을 주워 갔어요.', fx: 'dust' },
  { p: 2, who: '', t: '마을은 상자, 얼음, 슬라임으로 엉망진창이 되어 버렸지요.', fx: 'dust' },
  { p: 3, who: '토끼', t: '걱정 마! 우리가 힘을 모으면 돼!', fx: 'glow' },
  { p: 3, who: '다 같이', t: '별빛 씨앗을 되찾으러 출발~!', fx: 'burst' },
];
let comic = null;
function openComic(done) {
  const el = $('comic'); if (!el) { if (done) done(); return; }
  clearGuide();
  window.__comicQuiet = true;
  comic = { i: -1, p: -1, done, typing: null, parts: [], flash: 0, raf: 0 };
  el.classList.add('on'); $('cBig').innerHTML = '';
  $('cDots').innerHTML = [0, 1, 2, 3].map(i => `<i data-i="${i}"></i>`).join('');
  const cvs = $('cFx'), fit = () => { const r = cvs.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); cvs.width = r.width * d; cvs.height = r.height * d; comic.d = d; };
  fit(); comic.fit = fit;
  let last = performance.now();
  const loop = (t) => { if (!comic) return; const dt = Math.min(.05, (t - last) / 1000); last = t; comicDraw(dt); comic.raf = requestAnimationFrame(loop); };
  comic.raf = requestAnimationFrame(loop);
  comicNext();
}
function closeComic() {
  if (!comic) return; const done = comic.done; cancelAnimationFrame(comic.raf); clearTimeout(comic.typing);
  $('comic').classList.remove('on'); comic = null; window.__comicQuiet = false;
  if (!SAVE.tut.story) { SAVE.tut.story = 1; save(); }
  if (done) done();
}
function comicNext() {
  if (!comic) return;
  if (comic.typing) { clearTimeout(comic.typing); comic.typing = null; $('cTxt').textContent = STORY[comic.i].t; return; }
  comic.i++;
  if (comic.i >= STORY.length) { closeComic(); return; }
  const L = STORY[comic.i];
  if (L.p !== comic.p) {
    comic.p = L.p; comic.parts = []; $('cWrap').querySelectorAll('.cSfx').forEach(e => e.remove()); $('cBig').innerHTML = '';
    const img = $('cImg'), wrap = $('cWrap');
    img.src = `a/comic_${L.p + 1}.webp`;
    wrap.animate([{ transform: 'scale(.55) rotate(-4deg)', opacity: 0 }, { transform: 'scale(1.06) rotate(1deg)', opacity: 1, offset: .6 }, { transform: 'scale(1) rotate(0)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.3,1.4,.5,1)' });
    img.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 9000, easing: 'ease-out', fill: 'forwards' });
    $('cDots').querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', i <= L.p));
    void (660, .1, 'triangle', .1, 1.3);
  }
  const who = $('cWho'); who.textContent = L.who; who.style.display = L.who ? '' : 'none';
  const bub = $('cBub'); bub.classList.toggle('shout', L.fx === 'wind' || L.fx === 'burst'); bub.classList.toggle('narr', !L.who);
  bub.animate([{ transform: 'scale(.9)', opacity: .3 }, { transform: 'scale(1.03)', opacity: 1, offset: .6 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260 });
  const txt = $('cTxt'); txt.textContent = '';
  txt.textContent = L.t; comic.typing = null;
  comicFx(L.fx);
}
function cSfxText(t, x, y, rot, col, delay) {
  const e = document.createElement('span'); e.className = 'cSfx'; e.textContent = t;
  e.style.cssText = `left:${x}%;top:${y}%;color:${col};opacity:0`;
  $('cWrap').appendChild(e);
  e.animate([{ transform: `translate(-50%,-50%) rotate(${rot}deg) scale(.2)`, opacity: 0 }, { transform: `translate(-50%,-50%) rotate(${rot}deg) scale(1.25)`, opacity: 1, offset: .35 }, { transform: `translate(-50%,-50%) rotate(${rot}deg) scale(1)`, opacity: 1, offset: .8 }, { transform: `translate(-50%,-50%) rotate(${rot}deg) scale(1)`, opacity: 1 }], { duration: 2600, delay: delay || 0, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'forwards' });
}
function cPart(o) { comic.parts.push(Object.assign({ t: 0, life: 1, vx: 0, vy: 0, g: 0, rot: 0, vr: 0, s: .05, img: 'fx_star', a: 1 }, o)); }
function comicFx(kind) {
  const wrap = $('cWrap'), R = Math.random;
  const shake = () => {};
  if (kind === 'sparkle') { if (!$('cWrap').querySelector('.cSfx')) cSfxText('반짝반짝', 78, 22, 10, '#fff36b', 300); for (let i = 0; i < 18; i++) cPart({ x: .5 + (R() - .5) * .3, y: .55 + (R() - .5) * .25, vx: (R() - .5) * .25, vy: -.1 - R() * .2, life: .8 + R() * .8, t: -R() * .8, s: .03 + R() * .04, vr: 3, glow: 1 }); void (1320, .15, 'sine', .05); setTimeout(() => void (1760, .2, 'sine', .04), 120); }
  else if (kind === 'night') { for (let i = 0; i < 26; i++) cPart({ x: R(), y: R() * .5, life: 2 + R() * 2, t: -R() * 2, s: .012 + R() * .015, twinkle: 1 }); void (330, .6, 'sine', .05, .8); }
  else if (kind === 'wind') {
    shake(8, 700); void (1.2, .25, 400); void (220, 1, 'sine', .08, .5); cSfxText('하아아암~', 70, 22, -8, '#d9c8ff');
  }
  else if (kind === 'shatter') {
    comic.flash = 1; shake(22, 600); void 0; void 0; cSfxText('쨍그랑!!', 50, 30, -10, '#fff36b', 60);
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .55; cPart({ x: .5, y: .55, vx: Math.cos(a) * .9, vy: Math.sin(a) * .9 - .2, g: .6, life: 1.6, s: .09, vr: 7, glow: 1, trail: 1 }); }
    for (let i = 0; i < 24; i++) { const a = R() * 7; cPart({ x: .5, y: .55, vx: Math.cos(a) * .6 * R(), vy: Math.sin(a) * .6 * R(), life: .8, s: .025, vr: 5 }); }
  }
  else if (kind === 'dust') {
    if (!$('cWrap').querySelector('.cSfx')) { cSfxText('엉망진창', 76, 26, 8, '#c9a2ff', 200); void (300, .25, 'triangle', .06, .6); }
  }
  else if (kind === 'glow') { cSfxText('으쌰!', 22, 24, -10, '#ff9ec4', 100); for (let i = 0; i < 14; i++) cPart({ x: .5 + (R() - .5) * .2, y: .6, vx: (R() - .5) * .3, vy: -.2 - R() * .3, life: 1.2, t: -R() * .5, s: .03, glow: 1 }); void 0; }
  else if (kind === 'burst') {
    comic.flash = .8; comic.rays = 1; shake(10, 400); void 0;
    for (let i = 0; i < 30; i++) { const a = R() * 7, sp = .4 + R() * .6; cPart({ x: .5, y: .58, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.2, s: .03 + R() * .03, vr: 6, glow: 1 }); }
    const big = $('cBig'); big.innerHTML = [...'모험 시작!'].map((ch, i) => `<span style="animation-delay:${.15 + i * .07}s">${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
  }
}
function comicDraw(dt) {
  const cvs = $('cFx'), c = cvs.getContext('2d'), w = cvs.width, h = cvs.height;
  c.clearRect(0, 0, w, h);
  if (comic.rays) { comic.rays = Math.max(0, comic.rays - dt * .35); c.save(); c.translate(w * .5, h * .58); c.rotate(performance.now() / 2000); c.globalAlpha = comic.rays * .5; c.fillStyle = '#fff6c4'; for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(w, -w * .08); c.lineTo(w, w * .08); c.fill(); } c.restore(); }
  for (const p of comic.parts) {
    p.t += dt; if (p.t < 0) continue;
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.land && p.y >= p.land) { p.y = p.land; p.vy = 0; p.vx = 0; p.g = 0; p.vr = 0; }
    const k = p.t / p.life; if (k >= 1 && !p.land) continue;
    let a = p.a * (k < .15 ? k / .15 : k > .7 ? Math.max(0, (1 - k) / .3) : 1);
    if (p.land) a = 1;
    if (p.twinkle) a *= .5 + .5 * Math.sin(p.t * 6 + p.x * 20);
    const s = p.s * w * (p.grow ? 1 + k * 1.5 : 1);
    c.save(); c.globalAlpha = Math.max(0, a); c.translate(p.x * w, p.y * h); c.rotate(p.rot);
    if (p.kind === 'wind') { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = w * .008; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, s * .5, 0, 4.2); c.stroke(); }
    else {
      if (p.glow) { c.shadowColor = '#fff3a0'; c.shadowBlur = 18; }
      if (p.trail) { c.globalAlpha *= .35; for (let q = 1; q <= 3; q++) { const im = IMG[p.img]; if (im && im.naturalWidth) c.drawImage(im, -s / 2 - p.vx * q * w * .03, -s / 2 - p.vy * q * h * .03, s, s); } c.globalAlpha = Math.max(0, a); }
      const im = IMG[p.img]; if (im && im.naturalWidth) c.drawImage(im, -s / 2, -s / 2, s, s);
    }
    c.restore();
  }
  comic.parts = comic.parts.filter(p => p.land || p.t < p.life);
  if (comic.flash > 0) { c.fillStyle = `rgba(255,255,255,${comic.flash})`; c.fillRect(0, 0, w, h); comic.flash = Math.max(0, comic.flash - dt * 2.2); }
}
$('comic').addEventListener('click', (e) => { if (e.target.id === 'cSkip') return; comicNext(); });
$('cSkip').addEventListener('click', (e) => { e.stopPropagation(); closeComic(); });
window.addEventListener('resize', () => { if (comic) comic.fit(); });

// ---------- 별빛 정원: 별 10개마다 꾸밈이 하나씩 생김, 보스를 이기면 씨앗 조각이 돌아옴 ----------
// 정원 그림(1024x1536) 위 각 꾸밈의 자리 — 아직 안 열린 꾸밈은 흐린 회색 실루엣 + 별 팻말
const DECOS = [
  ['당근밭', [[8, 750, 248, 922]]], ['해바라기', [[15, 562, 240, 742]]], ['털실 바구니', [[765, 750, 930, 900]]], ['연꽃 연못', [[705, 915, 1012, 1125]]],
  ['꿀단지', [[22, 382, 292, 562]]], ['별빛 등불', [[240, 577, 352, 750], [660, 577, 757, 750]]], ['꽃 울타리', [[0, 1185, 360, 1388], [675, 1185, 1024, 1388]]], ['돌 우물', [[270, 210, 420, 395]]],
  ['그네', [[832, 562, 1020, 757]]], ['꽃 벤치', [[330, 847, 660, 1020]]], ['작은 분수', [[375, 352, 645, 547]]], ['무지개 아치', [[435, 135, 690, 315]]],
  ['버섯 집', [[45, 135, 270, 352]]], ['장미 아치 문', [[292, 1042, 697, 1388]]], ['새집 나무', [[690, 367, 952, 630]]], ['풍차', [[690, 75, 1005, 390]]],
].map(([name, rects], i) => ({ i, z: 0, name, rects, need: (i + 1) * 10 }));
const DECOS1 = [
  ['반짝 버섯밭', [[18, 1038, 300, 1208]]], ['반딧불이 병 등불', [[42, 803, 192, 1017]]], ['달맞이꽃 화단', [[8, 495, 240, 683]]], ['초승달 그네', [[768, 488, 1002, 720]]],
  ['별 분수', [[353, 383, 675, 683]]], ['별 망원경', [[113, 132, 278, 312]]], ['나무 해먹', [[683, 803, 1024, 1020]]], ['등불 돌 아치', [[308, 1073, 728, 1433]]],
  ['부엉이 나무집', [[638, 0, 1024, 300]]], ['달빛 연꽃 연못', [[698, 1035, 1013, 1223]]], ['모닥불', [[105, 693, 383, 828]]], ['고양이 바구니', [[690, 713, 878, 840]]],
  ['별 풍경', [[413, 105, 608, 293]]], ['구름 소파', [[338, 825, 645, 1020]]], ['호박 등불밭', [[18, 323, 293, 480]]], ['소원 우물', [[717, 300, 948, 488]]],
].map(([name, rects], k) => ({ i: 16 + k, z: 1, name, rects, need: 160 + (k + 1) * 15 }));
DECOS.push(...DECOS1);
const ZONES = [{ name: '별빛 정원', img: 'garden_full.webp', cover: 'rgba(214,240,190,.85)' }, { name: '달빛 정원', img: 'garden_night.webp', cover: 'rgba(86,90,160,.82)' }];
const GIFT_FROM = Math.max(...DECOS.map(d => d.need)), GIFT_STEP = 20, GIFT_COIN = 150;   // 정원을 다 꾸민 뒤에도 별 20개마다 선물
const GW = 1024, GH = 1536;
const gImgs = [];
function gardenPatch(r, gImg, cover) {
  // 원본 그림의 그 자리를 잘라 흑백·밝게 + 가장자리를 부드럽게 지운 조각
  const ex = (r[2] - r[0]) * .14 + 14, ey = (r[3] - r[1]) * .14 + 14;
  const x0 = Math.max(-40, r[0] - ex), y0 = Math.max(0, r[1] - ey), x1 = Math.min(GW + 40, r[2] + ex), y1 = Math.min(GH, r[3] + ey), w = x1 - x0, h = y1 - y0, c = document.createElement('canvas');
  c.width = w; c.height = h; const g = c.getContext('2d');
  // 그 자리를 아주 작게(4x6) 줄였다 늘려서 색만 남기고(필터 없이도 모든 기기에서 흐려짐), 잔디색으로 한 번 더 덮음
  const tiny = document.createElement('canvas'); tiny.width = 4; tiny.height = 6;
  const tg = tiny.getContext('2d'); tg.imageSmoothingEnabled = true; tg.imageSmoothingQuality = 'high';
  tg.drawImage(gImg, Math.max(0, x0), Math.max(0, y0), Math.min(GW, x1) - Math.max(0, x0), y1 - y0, 0, 0, 4, 6);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(tiny, 0, 0, w, h);
  g.fillStyle = cover; g.fillRect(0, 0, w, h);
  // 몽글몽글 구름 무늬
  for (let q = 0; q < 7; q++) { const cx = w * (.2 + .6 * ((q * 37) % 10) / 10), cy = h * (.25 + .5 * ((q * 53) % 10) / 10), rr = Math.min(w, h) * (.22 + .08 * (q % 3)); const cg = g.createRadialGradient(cx, cy, 0, cx, cy, rr); cg.addColorStop(0, 'rgba(255,255,255,.55)'); cg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = cg; g.fillRect(0, 0, w, h); }
  g.globalCompositeOperation = 'destination-in';
  g.save(); g.translate(w / 2, h / 2); g.scale(w / 2, h / 2);
  const gr = g.createRadialGradient(0, 0, .78, 0, 0, 1); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore();
  c.className = 'gdlock'; c.style.cssText = `left:${x0 / GW * 100}%;top:${y0 / GH * 100}%;width:${w / GW * 100}%;height:${h / GH * 100}%`;
  return c;
}
const GARDEN_COIN = 30;
SAVE.garden = SAVE.garden || {};
function allStars() { return Object.values(SAVE.stars).reduce((a, b) => a + b, 0); }
function seedPieces() { let n = 0; for (let s = 10; s <= 60; s += 10) if (SAVE.stars[s]) n++; return n; }
function gardenNew() { const st = allStars(); return DECOS.filter(d => st >= d.need && !SAVE.garden[d.i]); }
function giftDue() { return Math.max(0, Math.floor((allStars() - GIFT_FROM) / GIFT_STEP) - (SAVE.stGift || 0)); }
let gdArm = null;
function gardenBuy(d, el) {
  const price = d.need * 8;
  if (SAVE.garden[d.i] || allStars() >= d.need) return;
  if (gdArm !== d.i) { gdArm = d.i; el.classList.add('arm'); toast(`‘${d.name}’ 코인 ${price}개로 지금 꾸밀까요? 한 번 더 누르세요`, 1800); setTimeout(() => { if (gdArm === d.i) { gdArm = null; el.classList.remove('arm'); } }, 3500); return; }
  gdArm = null;
  if (SAVE.coins < price) { toast('코인이 모자라요 (' + SAVE.coins + '/' + price + ')', 1200); el.classList.remove('arm'); return; }
  SAVE.coins -= price; SAVE.garden[d.i] = 1; save(); sfx.skill(); setTimeout(() => sfx.coin(), 250);
  toast(`‘${d.name}’을 꾸몄어요!`, 1200); gardenRender(curZ); renderHome(false);
}
let curZ = 0, gdTok = 0;
function gardenOpen() {   // 새로 열린 꾸밈이 있는 구역 → 아니면 아직 덜 꾸민 구역 → 아니면 첫 구역
  const fz = gardenNew()[0], uz = DECOS.find(d => !SAVE.garden[d.i] && allStars() < d.need);
  gardenRender(fz ? fz.z : uz ? uz.z : 0);
}
function gardenRender(z) {
  curZ = z; const Z = ZONES[z], tok = ++gdTok;   // 탭을 바꾸면 이전 구역의 진행 중 연출은 멈춤(못 받은 꾸밈은 다음에 다시 열림)
  document.querySelector('#gdHead h2').textContent = '★ ' + Z.name;
  let gImg = gImgs[z]; if (!gImg) { gImg = gImgs[z] = new Image(); gImg.src = 'a/' + Z.img; }
  if (!gImg.complete || !gImg.naturalWidth) { gImg.onload = () => gardenRender(curZ); $('gdv').classList.add('on'); return; }
  $('gdv').classList.toggle('night', z === 1);
  $('gdTabs').innerHTML = ZONES.map((q, k) => `<button class="gdtab${k === z ? ' on' : ''}${k !== z && gardenNew().some(d => d.z === k) ? ' dot' : ''}" data-z="${k}">${q.name}</button>`).join('');
  $('gdTabs').querySelectorAll('.gdtab').forEach(b => b.onclick = () => { audio(); gardenRender(+b.dataset.z); });
  const st = allStars(), fresh = gardenNew().filter(d => d.z === z), box = $('gdScene'), pieces = seedPieces(), mine = DECOS.filter(d => d.z === z);
  box.innerHTML = `<img class="gdbase" src="a/${Z.img}" alt="${Z.name}">` + (z !== 0 ? '' : `<div class="seed${pieces >= 6 ? ' whole' : ''}"><img src="a/${pieces >= 6 ? 'gd_seed' : 'gd_seed_broken'}.webp" alt="별빛 씨앗">${pieces < 6 ? [0, 1, 2, 3, 4, 5].map(i => `<i class="${i < pieces ? 'on' : ''}" style="--a:${i * 60}deg"></i>`).join('') : ''}</div>`);
  for (const d of mine) {
    if (SAVE.garden[d.i]) continue;
    d.rects.forEach((r, k) => {
      const p = gardenPatch(r, gImg, Z.cover); p.dataset.d = d.i; box.appendChild(p);
      if (k === 0) { const t = document.createElement('span'); t.className = 'gdsign'; t.dataset.d = d.i; t.innerHTML = `<img src="a/star.webp" alt="">${d.need}<em><i class="coin"></i>${d.need * 8}</em>`; t.onclick = () => gardenBuy(d, t); t.style.left = (r[0] + r[2]) / 2 / GW * 100 + '%'; t.style.top = (r[1] + r[3]) / 2 / GH * 100 + '%'; box.appendChild(t); }
    });
  }
  const next = mine.find(d => st < d.need), allDone = DECOS.every(d => SAVE.garden[d.i] || st >= d.need), due = giftDue();
  $('gdInfo').innerHTML = `<span><img src="a/star.webp" alt="">${st}</span><span>꾸밈 ${mine.filter(d => SAVE.garden[d.i] || st >= d.need).length}/${mine.length}</span>` + (z === 0 ? `<span>씨앗 조각 ${pieces}/6</span>` : '') + (allDone ? `<span>별빛 선물 ${(SAVE.stGift || 0) + due}번</span>` : '');
  $('gdNext').textContent = allDone ? `다음 별빛 선물까지 별 ${GIFT_STEP - ((st - GIFT_FROM) % GIFT_STEP)}개 (코인 ${GIFT_COIN} + 아이템)` : next ? `다음 꾸밈 ‘${next.name}’까지 별 ${next.need - st}개` : (z === 0 ? '별빛 정원을 모두 꾸몄어요! 달빛 정원도 가 보세요' : '달빛 정원을 모두 꾸몄어요!');
  $('gdv').classList.add('on');
  if (due > 0) {   // 별빛 선물: 열면 바로 받음
    const got = {}; for (let q = 0; q < due; q++) { const it = ITEMS[((SAVE.stGift || 0) + q) % ITEMS.length].id; SAVE.items[it] = (SAVE.items[it] || 0) + 1; got[it] = (got[it] || 0) + 1; }
    SAVE.stGift = (SAVE.stGift || 0) + due; SAVE.coins += GIFT_COIN * due; save(); renderHome(false);
    setTimeout(() => { sfx.win(); setTimeout(() => sfx.coin(), 250); toast(`별빛 선물 ×${due}! 코인 +${GIFT_COIN * due}, ` + Object.entries(got).map(([k, n]) => ITEMS.find(x => x.id === k).name + ' ×' + n).join(', '), 2600); }, 500);
  }
  // 새로 열린 꾸밈: 회색 실루엣이 반짝이며 걷히고 색이 돌아옴 + 코인
  fresh.forEach((d, k) => setTimeout(() => {
    if (tok !== gdTok || SAVE.garden[d.i]) return;
    SAVE.garden[d.i] = 1; SAVE.coins += GARDEN_COIN; save();
    box.querySelectorAll(`[data-d="${d.i}"]`).forEach(e => e.animate([{ opacity: 1, filter: 'brightness(1)' }, { opacity: 1, filter: 'brightness(2.2)', offset: .3 }, { opacity: 0, filter: 'brightness(2.5)' }], { duration: 900, fill: 'forwards' }).onfinish = () => e.remove());
    const r = d.rects[0], cx = (r[0] + r[2]) / 2 / GW * 100, cy = (r[1] + r[3]) / 2 / GH * 100;
    const sp = document.createElement('b'); sp.className = 'gdpop'; sp.textContent = `${d.name}! +${GARDEN_COIN}`; sp.style.left = cx + '%'; sp.style.top = cy + '%'; box.appendChild(sp);
    sp.animate([{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-120%) scale(1)', opacity: 1, offset: .3 }, { transform: 'translate(-50%,-190%)', opacity: 0 }], { duration: 1600 }).onfinish = () => sp.remove();
    for (const rr of d.rects) for (let q = 0; q < 7; q++) { const s2 = document.createElement('img'); s2.src = 'a/fx_star.webp'; s2.className = 'gdsp'; s2.style.left = (rr[0] + Math.random() * (rr[2] - rr[0])) / GW * 100 + '%'; s2.style.top = (rr[1] + Math.random() * (rr[3] - rr[1])) / GH * 100 + '%'; box.appendChild(s2); s2.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(0)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.2) rotate(90deg)', opacity: 1, offset: .4 }, { transform: 'translate(-50%,-90%) scale(.6) rotate(180deg)', opacity: 0 }], { duration: 900, delay: q * 60 }).onfinish = () => s2.remove(); }
    sfx.skill(); setTimeout(() => sfx.coin(), 250);
    if (k === fresh.length - 1) renderHome(false);
  }, 600 + k * 900));
}
$('gardenBtn').addEventListener('click', () => { audio(); gardenOpen(); });
$('gdClose').addEventListener('click', () => { $('gdv').classList.remove('on'); renderHome(false); });
$('storyBtn').addEventListener('click', () => { audio(); openComic(); });


}
