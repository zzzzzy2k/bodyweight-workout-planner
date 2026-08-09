/* ============================================================
 * 徒手训练推荐引擎 + 页面逻辑
 * 数据存储：localStorage（bw_inputs_v1 / bw_plan_v1）
 * ============================================================ */

// ---------- 分化模板：每周天数 → 训练日结构 ----------
const SPLITS = {
  2: [
    { name: '全身 A', focus: '上肢为主 + 核心', slots: [['chest',2],['back',2],['shoulder',1],['core',2]] },
    { name: '全身 B', focus: '下肢为主 + 心肺', slots: [['leg',3],['back',1],['core',2],['cardio',1]] },
  ],
  3: [
    { name: '推（胸/肩/三头）', focus: '推力肌群', slots: [['chest',2],['shoulder',2],['arm',1],['core',1]] },
    { name: '拉（背/手臂）', focus: '拉力肌群', slots: [['back',3],['arm',2],['core',1]] },
    { name: '腿 + 核心', focus: '下肢与核心', slots: [['leg',3],['core',2],['cardio',1]] },
  ],
  4: [
    { name: '上肢力量', focus: '胸背超级组', slots: [['chest',2],['back',2],['core',1]] },
    { name: '下肢力量', focus: '腿臀', slots: [['leg',4],['core',2]] },
    { name: '推 + 核心', focus: '胸肩三头', slots: [['chest',2],['shoulder',2],['core',2]] },
    { name: '拉 + 心肺', focus: '背与燃脂', slots: [['back',2],['arm',2],['cardio',2]] },
  ],
  5: [
    { name: '推', focus: '胸肩三头', slots: [['chest',2],['shoulder',2],['arm',1]] },
    { name: '拉', focus: '背与手臂', slots: [['back',3],['arm',2]] },
    { name: '腿', focus: '下肢全面', slots: [['leg',4],['core',1]] },
    { name: '上肢综合', focus: '胸背循环', slots: [['chest',2],['back',2],['shoulder',1]] },
    { name: '核心 + 心肺', focus: '腹部与燃脂', slots: [['core',3],['cardio',2]] },
  ],
  6: [
    { name: '推 A', focus: '胸为主', slots: [['chest',3],['shoulder',1],['arm',1]] },
    { name: '拉 A', focus: '背为主', slots: [['back',3],['arm',2]] },
    { name: '腿 A', focus: '股四头为主', slots: [['leg',3],['core',2]] },
    { name: '推 B', focus: '肩为主', slots: [['shoulder',2],['chest',2],['arm',1]] },
    { name: '拉 B', focus: '背部厚度', slots: [['back',2],['arm',2],['core',1]] },
    { name: '腿 B + 心肺', focus: '臀腿后侧', slots: [['leg',3],['cardio',2]] },
  ],
};

// 训练日在一周里的推荐落位（周一=0 ... 周日=6）
const WEEKDAY_PLACEMENT = {
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
};
const WEEKDAY_NAMES = ['周一','周二','周三','周四','周五','周六','周日'];

// ---------- 强度方案：目标 × 水平 → 组数/次数/休息 ----------
const GOALS = {
  muscle:  { label: '增肌',   sets: 4, reps: [8, 12],  rest: 90, note: '每组保留 2-3 次余力，最后一组可接近力竭；达到次数上限后下周升级更难变式。' },
  fatloss: { label: '减脂',   sets: 3, reps: [15, 20], rest: 40, note: '短休息高次数，动作间少停；心肺动作可接在力量动作后组成循环。' },
  fitness: { label: '塑形健康', sets: 3, reps: [12, 15], rest: 60, note: '中等强度稳态推进，动作质量优先，配合每周 2-3 次 30 分钟快走更佳。' },
};
const LEVELS = {
  1: { label: '新手',     maxDiff: 1, bonusDiff: 2, setAdj: -1, repAdj: 0,  desc: '以入门动作为主，穿插少量进阶动作' },
  2: { label: '有基础',   maxDiff: 2, bonusDiff: 3, setAdj: 0,  repAdj: 0,  desc: '进阶动作为主，每个训练日配 1 个高阶动作挑战' },
  3: { label: '进阶老手', maxDiff: 3, bonusDiff: 3, setAdj: 0,  repAdj: -2, desc: '高阶动作优先，低次数高质量' },
};

// ---------- 推荐引擎 ----------
function pickExercise(part, targetDiff, maxDiff, usedIds){
  // 优先级：难度匹配且未用 > 未用（放宽难度）> 难度匹配（允许重复）> 该部位最低难度
  let pool = EXERCISES.filter(e => e.part === part && e.diff <= maxDiff && !usedIds.has(e.id));
  if (!pool.length) pool = EXERCISES.filter(e => e.part === part && !usedIds.has(e.id));
  if (!pool.length) pool = EXERCISES.filter(e => e.part === part && e.diff <= maxDiff);
  if (!pool.length) pool = EXERCISES.filter(e => e.part === part).sort((a, b) => a.diff - b.diff).slice(0, 1);
  if (!pool.length) return null;
  pool.sort((a, b) => Math.abs(a.diff - targetDiff) - Math.abs(b.diff - targetDiff));
  const best = pool.filter(e => Math.abs(e.diff - targetDiff) === Math.abs(pool[0].diff - targetDiff));
  const chosen = best[Math.floor(Math.random() * best.length)];
  usedIds.add(chosen.id);
  return chosen;
}

function generatePlan(inputs){
  const goal = GOALS[inputs.goal];
  const level = LEVELS[inputs.level];
  const days = SPLITS[inputs.days];
  const placement = WEEKDAY_PLACEMENT[inputs.days];
  const usedIds = new Set();

  return days.map((day, i) => {
    const exercises = [];
    day.slots.forEach(([part, n], slotIdx) => {
      for (let k = 0; k < n; k++){
        // 每个训练日的最后一个槽位允许挑战更高难度（有基础/老手）
        const isChallenge = (slotIdx === 0 && k === 0 && inputs.level > 1);
        const maxDiff = isChallenge ? level.bonusDiff : level.maxDiff;
        const target = isChallenge ? level.bonusDiff : level.maxDiff;
        const ex = pickExercise(part, target, maxDiff, usedIds);
        if (!ex) continue;
        const sets = Math.max(2, goal.sets + level.setAdj + (ex.diff === 3 ? -1 : 0));
        const lo = Math.max(5, goal.reps[0] + level.repAdj - (ex.diff - 1) * 2);
        const hi = Math.max(lo + 2, goal.reps[1] + level.repAdj - (ex.diff - 1) * 2);
        exercises.push({
          ...ex,
          sets,
          reps: ex.part === 'core' && ex.id === '3665' ? '30-45 秒' : lo + '-' + hi + ' 次',
          rest: goal.rest + (ex.diff === 3 ? 15 : 0),
        });
      }
    });
    const totalSets = exercises.reduce((s, e) => s + e.sets, 0);
    const estMin = Math.round(exercises.reduce((s, e) => s + e.sets * (45 + e.rest), 0) / 60) + 10;
    return {
      name: day.name,
      focus: day.focus,
      weekday: WEEKDAY_NAMES[placement[i]],
      exercises,
      totalSets,
      estMin,
    };
  });
}

// ---------- 页面渲染 ----------
const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];

function renderPlan(plan, inputs){
  const goal = GOALS[inputs.goal], level = LEVELS[inputs.level];
  $('#planEmpty').style.display = 'none';
  const box = $('#planResult');
  box.style.display = 'block';

  $('#planMeta').innerHTML =
    '<span class="chip">' + goal.label + '</span>' +
    '<span class="chip">' + level.label + '</span>' +
    '<span class="chip">每周 ' + inputs.days + ' 练</span>' +
    '<span class="chip chip-dim">' + level.desc + '</span>';

  $('#planDays').innerHTML = plan.map((d, di) => `
    <div class="day-card">
      <div class="day-card-head">
        <div>
          <div class="day-card-title"><span class="day-badge">第 ${di + 1} 练 · ${d.weekday}</span>${d.name}</div>
          <div class="day-card-sub">${d.focus} · 共 ${d.totalSets} 组 · 约 ${d.estMin} 分钟</div>
        </div>
      </div>
      <table>
        <thead><tr><th>动作</th><th>动图</th><th>部位/难度</th><th>组数 × 次数</th><th>组间休息</th></tr></thead>
        <tbody>
          ${d.exercises.map(e => `
            <tr>
              <td><div class="ex-name">${e.name}</div><div class="ex-en">${e.en}</div></td>
              <td><img class="gif-thumb" loading="lazy" src="assets/gifs/${e.file}" alt="${e.name}" data-name="${e.name} ${e.en}" data-desc="${e.tip}"></td>
              <td><span class="tag tag-part">${PART_NAMES[e.part]}</span><span class="tag tag-d${e.diff}">${DIFF_NAMES[e.diff]}</span></td>
              <td><b>${e.sets}</b> 组 × ${e.reps}</td>
              <td><button class="rest-btn" data-rest="${e.rest}" type="button">${e.rest} 秒 ▶</button></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`).join('');

  $('#planAdvice').innerHTML = `
    <li><b>强度策略：</b>${goal.note}</li>
    <li><b>休息安排：</b>训练日之间至少间隔 1 天（每周 ${inputs.days} 练已自动按此落位）；同一肌群 48 小时内不重复轰炸。</li>
    <li><b>每次流程：</b>动态热身 5-8 分钟 → 主训练 → 静态拉伸 5 分钟，别省。</li>
    <li><b>进阶规则：</b>某动作全部组数达到次数上限 → 下次换同部位更高难度动作（动作库已按难度分级，往上一级挑即可）。</li>`;

  bindGifModal();
  bindRestButtons();
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---------- 动作库浏览 ----------
let libFilter = { part: 'all', diff: 'all' };
function renderLibrary(){
  const grid = $('#libGrid');
  const list = EXERCISES.filter(e =>
    (libFilter.part === 'all' || e.part === libFilter.part) &&
    (libFilter.diff === 'all' || e.diff === +libFilter.diff));
  grid.innerHTML = list.map(e => `
    <div class="lib-card">
      <img class="gif-thumb" loading="lazy" src="assets/gifs/${e.file}" alt="${e.name}" data-name="${e.name} ${e.en}" data-desc="${e.tip}">
      <div class="lib-name">${e.name}</div>
      <div class="lib-tags"><span class="tag tag-part">${PART_NAMES[e.part]}</span><span class="tag tag-d${e.diff}">${DIFF_NAMES[e.diff]}</span></div>
    </div>`).join('');
  $('#libCount').textContent = '共 ' + list.length + ' 个动作';
  bindGifModal();
}

// ---------- 动图弹窗 ----------
function bindGifModal(){
  $$('.gif-thumb').forEach(img => {
    if (img.dataset.bound) return;
    img.dataset.bound = '1';
    img.addEventListener('click', () => {
      $('#modalImg').src = img.src;
      $('#modalName').textContent = img.dataset.name || '';
      $('#modalDesc').textContent = img.dataset.desc || '';
      $('#gifModal').classList.add('open');
    });
  });
}

// ---------- 输入持久化 ----------
const INPUT_KEY = 'bw_inputs_v1';
function saveInputs(inputs){ localStorage.setItem(INPUT_KEY, JSON.stringify(inputs)); }
function loadInputs(){
  try { return JSON.parse(localStorage.getItem(INPUT_KEY)); } catch(e){ return null; }
}

// ---------- 表单交互（分段按钮组） ----------
function initSegment(id){
  const seg = $('#' + id);
  seg.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    seg.querySelectorAll('button').forEach(b => b.classList.remove('sel'));
    btn.classList.add('sel');
  });
}
function segValue(id){ return $('#' + id + ' button.sel').dataset.v; }
function setSeg(id, v){
  $$('#' + id + ' button').forEach(b => b.classList.toggle('sel', b.dataset.v === String(v)));
}

// ---------- 初始化 ----------
['segGoal','segLevel','segDays'].forEach(initSegment);

$('#btnGenerate').addEventListener('click', () => {
  const inputs = { goal: segValue('segGoal'), level: +segValue('segLevel'), days: +segValue('segDays') };
  saveInputs(inputs);
  currentInputs = inputs;
  renderPlan(generatePlan(inputs), inputs);
  renderCal();
});

// 动作库筛选
$$('#libParts button').forEach(b => b.addEventListener('click', () => {
  $$('#libParts button').forEach(x => x.classList.remove('sel'));
  b.classList.add('sel');
  libFilter.part = b.dataset.v;
  renderLibrary();
}));
$$('#libDiffs button').forEach(b => b.addEventListener('click', () => {
  $$('#libDiffs button').forEach(x => x.classList.remove('sel'));
  b.classList.add('sel');
  libFilter.diff = b.dataset.v;
  renderLibrary();
}));

// 弹窗关闭
const modal = $('#gifModal');
$('#modalClose').addEventListener('click', () => { modal.classList.remove('open'); $('#modalImg').src = ''; });
modal.addEventListener('click', e => { if (e.target === modal){ modal.classList.remove('open'); $('#modalImg').src = ''; } });
document.addEventListener('keydown', e => { if (e.key === 'Escape'){ modal.classList.remove('open'); $('#modalImg').src = ''; } });

// 恢复逻辑移至文件末尾 restoreSaved() 执行（避免倒计时/日历模块的 TDZ 冲突）
renderLibrary();

/* ============================================================
 * 打卡日历 + 导入导出 + 组间倒计时
 * ============================================================ */
var currentInputs;
currentInputs = currentInputs || loadInputs() || { goal: 'muscle', level: 1, days: 3 };

// ---------- 打卡日历 ----------
const CAL_KEY = 'bw_cal_v1';
const loadCal = () => { try { return JSON.parse(localStorage.getItem(CAL_KEY)) || {}; } catch(e){ return {}; } };
let calMap = loadCal();
const _today = new Date();
let viewY = _today.getFullYear(), viewM = _today.getMonth();
const pad2 = n => String(n).padStart(2, '0');
const dateStr = (y, m, d) => y + '-' + pad2(m + 1) + '-' + pad2(d);
// 计划训练日：按当前方案的每周天数落位（周一=0 ... 周日=6）
const isPlanDay = date => WEEKDAY_PLACEMENT[currentInputs.days].includes((date.getDay() + 6) % 7);

function renderCal(){
  const calGrid = $('#calGrid');
  $('#calTitle').textContent = viewY + ' 年 ' + (viewM + 1) + ' 月';
  calGrid.innerHTML = '';
  ['一','二','三','四','五','六','日'].forEach(d => {
    const el = document.createElement('div');
    el.className = 'cal-dow'; el.textContent = d;
    calGrid.appendChild(el);
  });
  const first = new Date(viewY, viewM, 1);
  const days = new Date(viewY, viewM + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7;
  for (let i = 0; i < lead; i++){
    const el = document.createElement('div');
    el.className = 'cal-cell empty';
    calGrid.appendChild(el);
  }
  const todayStr = dateStr(_today.getFullYear(), _today.getMonth(), _today.getDate());
  for (let d = 1; d <= days; d++){
    const ds = dateStr(viewY, viewM, d);
    const cell = document.createElement('div');
    cell.className = 'cal-cell';
    cell.innerHTML = '<span>' + d + '</span>';
    if (calMap[ds]){
      cell.classList.add('trained');
      cell.innerHTML += '<span class="mark">✓</span>';
    } else if (isPlanDay(new Date(viewY, viewM, d))){
      cell.classList.add('planday');
    }
    if (ds === todayStr) cell.classList.add('today');
    cell.addEventListener('click', () => {
      if (calMap[ds]) delete calMap[ds]; else calMap[ds] = true;
      localStorage.setItem(CAL_KEY, JSON.stringify(calMap));
      renderCal();
    });
    calGrid.appendChild(cell);
  }
  renderCalStats();
}

function renderCalStats(){
  const prefix = viewY + '-' + pad2(viewM + 1) + '-';
  const monthCount = Object.keys(calMap).filter(k => k.startsWith(prefix)).length;
  $('#statMonth').textContent = monthCount;
  $('#statTotal').textContent = Object.keys(calMap).length;
  let streak = 0;
  const cur = new Date(_today.getFullYear(), _today.getMonth(), _today.getDate());
  if (!calMap[dateStr(cur.getFullYear(), cur.getMonth(), cur.getDate())]) cur.setDate(cur.getDate() - 1);
  while (calMap[dateStr(cur.getFullYear(), cur.getMonth(), cur.getDate())]){
    streak++; cur.setDate(cur.getDate() - 1);
  }
  $('#statStreak').textContent = streak;
  let should = 0;
  const dim = (viewY === _today.getFullYear() && viewM === _today.getMonth())
    ? _today.getDate() : new Date(viewY, viewM + 1, 0).getDate();
  for (let d = 1; d <= dim; d++) if (isPlanDay(new Date(viewY, viewM, d))) should++;
  $('#statRate').textContent = should ? Math.round(monthCount / should * 100) + '%' : '—';
}

$('#calPrev').addEventListener('click', () => { viewM--; if (viewM < 0){ viewM = 11; viewY--; } renderCal(); });
$('#calNext').addEventListener('click', () => { viewM++; if (viewM > 11){ viewM = 0; viewY++; } renderCal(); });
$('#calToday').addEventListener('click', () => { viewY = _today.getFullYear(); viewM = _today.getMonth(); renderCal(); });

// ---------- 数据导出 / 导入 ----------
function downloadFile(name, content, mime){
  const blob = new Blob(['﻿' + content], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}
const stamp = () => {
  const n = new Date();
  return n.getFullYear() + pad2(n.getMonth() + 1) + pad2(n.getDate());
};
$('#calExportJson').addEventListener('click', () => {
  const data = {
    app: '徒手训练推荐工具',
    exported_at: new Date().toISOString(),
    inputs: currentInputs,
    calendar_checkins: Object.keys(calMap).sort(),
    stats: { total_checkins: Object.keys(calMap).length }
  };
  downloadFile('徒手训练打卡数据_' + stamp() + '.json', JSON.stringify(data, null, 2), 'application/json');
});
$('#calExportCsv').addEventListener('click', () => {
  const rows = ['date,checkin,weekday,plan_day'];
  Object.keys(calMap).sort().forEach(ds => {
    const d = new Date(ds + 'T00:00:00');
    rows.push([ds, 'yes', '周' + '日一二三四五六'[d.getDay()], isPlanDay(d) ? '训练日' : '休息日'].join(','));
  });
  downloadFile('徒手训练打卡日历_' + stamp() + '.csv', rows.join('\n'), 'text/csv');
});
$('#calImport').addEventListener('click', () => $('#calImportFile').click());
$('#calImportFile').addEventListener('change', e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || !Array.isArray(data.calendar_checkins)) throw new Error('bad format');
      const validDates = data.calendar_checkins.filter(s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T00:00:00')));
      const ok = confirm(
        '确认导入「' + file.name + '」？\n\n· 日历打卡：' + validDates.length + ' 天\n\n导入将【覆盖】当前浏览器中的打卡数据，建议先导出备份。'
      );
      if (!ok) return;
      calMap = {};
      validDates.forEach(ds => calMap[ds] = true);
      localStorage.setItem(CAL_KEY, JSON.stringify(calMap));
      renderCal();
      alert('导入成功！已恢复 ' + validDates.length + ' 天打卡记录。');
    } catch (err) {
      alert('导入失败：这不是本工具导出的有效 JSON 备份文件。');
    }
  };
  reader.readAsText(file);
});

// 清除当月打卡（自定义确认弹窗，清除日历当前翻到的月份）
const clearModal = $('#clearModal');
let pendingClearKeys = [];

// 轻提示
let toastTimer = null;
function showToast(msg){
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

$('#calClearMonth').addEventListener('click', () => {
  const prefix = viewY + '-' + pad2(viewM + 1) + '-';
  const keys = Object.keys(calMap).filter(k => k.startsWith(prefix));
  if (!keys.length){ showToast(viewY + ' 年 ' + (viewM + 1) + ' 月没有打卡记录，无需清除'); return; }
  pendingClearKeys = keys;
  $('#clearInfo').textContent =
    '将删除 ' + viewY + ' 年 ' + (viewM + 1) + ' 月的 ' + keys.length + ' 天打卡记录';
  clearModal.classList.add('open');
});
$('#clearCancel').addEventListener('click', () => clearModal.classList.remove('open'));
$('#clearBackup').addEventListener('click', () => $('#calExportJson').click());
$('#clearConfirm').addEventListener('click', () => {
  pendingClearKeys.forEach(k => delete calMap[k]);
  localStorage.setItem(CAL_KEY, JSON.stringify(calMap));
  renderCal();
  clearModal.classList.remove('open');
  showToast('已清除 ' + viewY + ' 年 ' + (viewM + 1) + ' 月的 ' + pendingClearKeys.length + ' 天打卡记录');
});
clearModal.addEventListener('click', e => { if (e.target === clearModal) clearModal.classList.remove('open'); });
renderCal();

// ---------- 组间休息倒计时 ----------
const fab = $('#timerFab');
const panel = $('#timerPanel');
const display = $('#timerDisplay');
const startBtn = $('#timerStart');

let tTotal = 90, tLeft = 90, ticking = null;
const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
const renderTimer = () => { display.textContent = fmt(tLeft); display.classList.toggle('running', !!ticking); };

function beep(){
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, .25, .5].forEach(t => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.frequency.value = 880; o.type = 'sine';
      g.gain.setValueAtTime(.25, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + t + .2);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + .2);
    });
  } catch(e){}
}
function stopTimer(){ clearInterval(ticking); ticking = null; startBtn.textContent = '开始'; renderTimer(); }
function startTimer(){
  if (ticking){ stopTimer(); return; }
  if (tLeft <= 0) tLeft = tTotal;
  startBtn.textContent = '暂停';
  ticking = setInterval(() => {
    tLeft--;
    renderTimer();
    if (tLeft <= 0){
      stopTimer();
      tLeft = 0; renderTimer();
      beep();
      panel.classList.add('flash');
      setTimeout(() => panel.classList.remove('flash'), 1600);
    }
  }, 1000);
  renderTimer();
}
function setDuration(sec, autoStart){
  stopTimer();
  tTotal = sec; tLeft = sec;
  $$('.timer-presets button').forEach(b => b.classList.toggle('sel', +b.dataset.sec === sec));
  renderTimer();
  if (autoStart) startTimer();
}
fab.addEventListener('click', () => { panel.classList.add('open'); fab.style.display = 'none'; });
$('#timerClose').addEventListener('click', () => { panel.classList.remove('open'); fab.style.display = 'flex'; });
startBtn.addEventListener('click', startTimer);
$('#timerReset').addEventListener('click', () => setDuration(tTotal, false));
$$('.timer-presets button').forEach(b => b.addEventListener('click', () => setDuration(+b.dataset.sec, false)));

// 计划表中的「休息 ▶」按钮：一键设定时长并开始（renderPlan 后调用）
function bindRestButtons(){
  $$('.rest-btn').forEach(btn => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      panel.classList.add('open');
      fab.style.display = 'none';
      setDuration(+btn.dataset.rest, true);
    });
  });
}
renderTimer();

// ---------- 恢复上次输入并自动生成（最后执行，确保所有模块就绪） ----------
function restoreSaved(){
  const saved = loadInputs();
  if (!saved) return;
  setSeg('segGoal', saved.goal);
  setSeg('segLevel', saved.level);
  setSeg('segDays', saved.days);
  currentInputs = saved;
  renderPlan(generatePlan(saved), saved);
  renderCal();
  $('#restoreHint').style.display = 'inline';
}
restoreSaved();
