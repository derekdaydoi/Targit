// Targit: personal task manager. Plain ES module, no build step.
// Data lives in localStorage; Supabase sync is optional (sign in by email code).

const SUPA = {
  url: 'https://ihejbrqajxbmybwydwob.supabase.co',
  key: 'sb_publishable_-5LSimbhZOAGOJsiMWi2mg_n0MQ5-bj',
};
const STORE = 'targit:v1';
const SESSION = 'targit:session';
const VERSION = '1.0';

const COLORS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'];
const PRIO = { low: '↓ Thấp', normal: 'Thường', high: '↑ Cao' };
const STATUS = { todo: 'Cần làm', doing: 'Đang làm', done: 'Xong' };
const REMIND = [[null, 'Không nhắc'], [0, 'Đúng giờ'], [5, 'Trước 5 phút'], [10, 'Trước 10 phút'], [15, 'Trước 15 phút'], [30, 'Trước 30 phút'], [60, 'Trước 1 giờ'], [1440, 'Trước 1 ngày']];
const VIEWS = [
  { id: 'tong-quan', label: 'Tổng quan', icon: 'chart' },
  { id: 'hom-nay', label: 'Hôm nay', icon: 'sun' },
  { id: 'ghi-nhanh', label: 'Ghi nhanh', icon: 'pen' },
  { id: 'du-an', label: 'Dự án', icon: 'folder' },
  { id: 'lich', label: 'Lịch', icon: 'calendar' },
  { id: 'da-xong', label: 'Đã xong', icon: 'done' },
];
const PHONE_NAV = ['hom-nay', 'ghi-nhanh', 'du-an', 'lich', 'tong-quan'];
const WD = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const WDS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

/* ------------------------------------------------------------------ helpers */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
  const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16);
}));
const nowIso = () => new Date().toISOString();
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const todayStr = () => ymd(new Date());
const dayDiff = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 864e5);
const dm = (s) => { const d = parseYmd(s); return `${d.getDate()}/${d.getMonth() + 1}`; };
const hm = (iso) => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const localDay = (iso) => ymd(new Date(iso));
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const mondayOf = (d) => addDays(d, -((d.getDay() + 6) % 7));
const sum = (a) => a.reduce((s, v) => s + v, 0);
const isPhone = () => matchMedia('(max-width: 767.98px)').matches;
const isWide = () => matchMedia('(min-width: 1200px)').matches;
const isTwoCol = () => matchMedia('(min-width: 1200px)').matches;
const colorVar = (c) => `var(--${COLORS.includes(c) ? c : 'c1'})`;

const ICON = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  more: null,
  chevL: '<path d="M15 6l-6 6 6 6"/>',
  chevR: '<path d="M9 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  folder: '<path d="M3 6h7l2 2h9v11H3z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  done: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
};
function icon(name, size = 22, extra = '') {
  if (name === 'more') return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>`;
  if (name === 'grip') return `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/></svg>`;
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name === 'check' ? 2.2 : 1.5}" ${extra}>${ICON[name]}</svg>`;
}

/* ------------------------------------------------------------------ store */
const emptyDb = () => ({ app: 'targit', version: 1, tasks: [], projects: [], meta: { userId: null, cursor: {}, dirty: {}, reminded: {}, snoozed: {}, lastSync: null } });
let db = emptyDb();
let loadError = null;

function cleanStr(v, max) { return typeof v === 'string' ? v.slice(0, max) : ''; }
function cleanDate(v) { return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null; }
function cleanTime(v) { return typeof v === 'string' && /^\d{2}:\d{2}/.test(v) ? v.slice(0, 5) : null; }
function cleanIso(v) { return typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? v : null; }
function cleanId(v) { return typeof v === 'string' && /^[0-9a-f-]{36}$/i.test(v) ? v.toLowerCase() : null; }

function sanitizeTask(t) {
  if (!t || typeof t !== 'object') return null;
  const id = cleanId(t.id) || uid();
  const title = cleanStr(t.title, 500).trim();
  if (!title) return null;
  const due = cleanDate(t.due);
  return {
    id, title,
    notes: cleanStr(t.notes, 20000),
    due,
    time: due ? cleanTime(t.time) : null,
    remind: Number.isInteger(t.remind) && t.remind >= 0 && t.remind <= 10080 ? t.remind : null,
    priority: PRIO[t.priority] ? t.priority : 'normal',
    projectId: cleanId(t.projectId),
    labels: Array.isArray(t.labels) ? [...new Set(t.labels.filter((l) => typeof l === 'string').map((l) => l.trim().toLowerCase().slice(0, 40)).filter(Boolean))].slice(0, 20) : [],
    subtasks: Array.isArray(t.subtasks) ? t.subtasks.filter((s) => s && typeof s.title === 'string').slice(0, 100).map((s) => ({ id: cleanId(s.id) || uid(), title: s.title.slice(0, 300), done: !!s.done })) : [],
    status: STATUS[t.status] ? t.status : 'todo',
    order: Number.isFinite(t.order) ? t.order : 0,
    createdAt: cleanIso(t.createdAt) || nowIso(),
    completedAt: cleanIso(t.completedAt),
    updatedAt: cleanIso(t.updatedAt) || nowIso(),
    deletedAt: cleanIso(t.deletedAt),
  };
}
function sanitizeProject(p) {
  if (!p || typeof p !== 'object') return null;
  const name = cleanStr(p.name, 120).trim();
  if (!name) return null;
  return {
    id: cleanId(p.id) || uid(), name,
    color: COLORS.includes(p.color) ? p.color : 'c1',
    start: cleanDate(p.start),
    end: cleanDate(p.end) && (!cleanDate(p.start) || p.end >= p.start) ? p.end : null,
    order: Number.isFinite(p.order) ? p.order : 0,
    createdAt: cleanIso(p.createdAt) || nowIso(),
    updatedAt: cleanIso(p.updatedAt) || nowIso(),
    deletedAt: cleanIso(p.deletedAt),
  };
}

function load() {
  const raw = localStorage.getItem(STORE);
  if (!raw) return;
  try {
    const d = JSON.parse(raw);
    if (!d || !Array.isArray(d.tasks) || !Array.isArray(d.projects)) throw new Error('shape');
    db = emptyDb();
    db.projects = d.projects.map(sanitizeProject).filter(Boolean);
    db.tasks = d.tasks.map(sanitizeTask).filter(Boolean);
    db.meta = { ...db.meta, ...(d.meta && typeof d.meta === 'object' ? d.meta : {}) };
    for (const k of ['cursor', 'dirty', 'reminded', 'snoozed']) if (!db.meta[k] || typeof db.meta[k] !== 'object') db.meta[k] = {};
  } catch (e) {
    loadError = 'Không đọc được dữ liệu đã lưu.';
    try { localStorage.setItem(STORE + ':hong-' + Date.now(), raw); } catch { /* ignore */ }
  }
}
let saveTimer = 0;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(STORE, JSON.stringify(db)); } catch {
      toast('Không lưu được: bộ nhớ trình duyệt đã đầy hoặc bị chặn.', { kind: 'error' });
    }
  }, 120);
}
function touch(rec) { rec.updatedAt = nowIso(); db.meta.dirty[rec.id] = rec.updatedAt; }
function commit() { save(); render(); scheduleSync(); }

const alive = () => db.tasks.filter((t) => !t.deletedAt && t.title);
const projects = () => db.projects.filter((p) => !p.deletedAt).sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt));
const projById = (id) => db.projects.find((p) => p.id === id && !p.deletedAt) || null;
const taskById = (id) => db.tasks.find((t) => t.id === id) || null;
const byOrder = (a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt);
const byTime = (a, b) => (a.time || '99').localeCompare(b.time || '99') || byOrder(a, b);
const isDone = (t) => t.status === 'done';
const isLate = (t) => !isDone(t) && t.due && t.due < todayStr();
const nextOrder = () => (db.tasks.length ? Math.max(...db.tasks.map((t) => t.order)) + 1 : 1);

/* ------------------------------------------------------------------ ui state */
const ui = {
  view: 'hom-nay', projectId: null, selId: null, search: '',
  projTab: 'all', projLabel: '', projPrio: '', projSort: 'manual',
  calMode: null, calAnchor: todayStr(), calDay: todayStr(),
  dashRange: 30, hi: -1,
  sync: 'off', syncMsg: '', firstPull: false,
  installEvt: null,
};

function dueLabel(due, time) {
  if (!due) return '';
  const d = dayDiff(todayStr(), due);
  const base = d === 0 ? 'Hôm nay' : d === 1 ? 'Mai' : d === -1 ? 'Hôm qua' : `${WDS[parseYmd(due).getDay()]} ${dm(due)}`;
  return time ? `${base} ${time}` : base;
}

function createTask(title, defaults = {}) {
  const now = nowIso();
  const t = sanitizeTask({
    id: uid(), title: title || 'x', due: defaults.due || null, projectId: defaults.projectId || null,
    status: defaults.status || 'todo', order: nextOrder(), createdAt: now, updatedAt: now,
  });
  if (!title) { t.title = ''; db.tasks.push(t); return t; } // draft: not saved to the server until it has a name
  db.tasks.push(t); touch(t);
  return t;
}
function addDefaults(extra = {}) {
  const d = ui.view === 'du-an' && ui.projectId ? { projectId: ui.projectId } : ui.view === 'lich' ? { due: ui.calDay } : ui.view === 'hom-nay' ? { due: todayStr() } : {};
  return { ...d, ...extra };
}
function newTask(defaults) {
  const t = createTask('', defaults);
  openTask(t.id);
}
function dropDraft(id) {
  const t = id && taskById(id);
  if (!t || t.title) return;
  db.tasks = db.tasks.filter((x) => x !== t);
  delete db.meta.dirty[t.id];
  save();
}
function makeProject(name, color) {
  const list = projects();
  const used = new Set(list.map((p) => p.color));
  const c = color || COLORS.find((x) => !used.has(x)) || COLORS[list.length % COLORS.length];
  const p = sanitizeProject({ id: uid(), name, color: c, order: list.length ? Math.max(...list.map((x) => x.order)) + 1 : 1 });
  db.projects.push(p); touch(p);
  return p;
}

/* ------------------------------------------------------------------ task ops */
function setDone(t, done) {
  t.status = done ? 'done' : (t.status === 'done' ? 'todo' : t.status);
  t.completedAt = done ? nowIso() : null;
  touch(t);
}
function toggleTask(id) {
  const t = taskById(id); if (!t) return;
  const was = { status: t.status, completedAt: t.completedAt };
  setDone(t, !isDone(t));
  commit();
  if (isDone(t)) {
    toast(`Đã xong “${t.title}”`, { action: { label: 'Hoàn tác', fn: () => { t.status = was.status; t.completedAt = was.completedAt; touch(t); commit(); } } });
  }
}
function removeTask(id) {
  const t = taskById(id); if (!t) return;
  t.deletedAt = nowIso(); touch(t);
  if (ui.selId === id) ui.selId = null;
  commit();
  toast(`Đã xoá “${t.title}”`, { action: { label: 'Hoàn tác', fn: () => { t.deletedAt = null; touch(t); commit(); } } });
}

/* ------------------------------------------------------------------ rows */
function metaFor(t, ctx = {}) {
  const parts = [];
  if (isDone(t)) {
    const day = t.completedAt ? localDay(t.completedAt) : null;
    parts.push(`<span class="ok">${day === todayStr() ? `Xong lúc ${hm(t.completedAt)}` : day ? `Xong ${dm(day)}` : 'Xong'}</span>`);
  } else {
    if (t.status === 'doing') parts.push('<span class="info">Đang làm</span>');
    if (t.due) {
      const d = dayDiff(todayStr(), t.due);
      if (d < 0) parts.push(`<span class="late">${dm(t.due)} · trễ ${-d} ngày</span>`);
      else if (ctx.hideToday && d === 0) { if (t.time) parts.push(t.time); }
      else parts.push(esc(dueLabel(t.due, t.time)));
    }
  }
  const p = projById(t.projectId);
  if (p && !ctx.hideProject) parts.push(esc(p.name));
  if (t.subtasks.length) parts.push(`${t.subtasks.filter((s) => s.done).length}/${t.subtasks.length} việc con`);
  for (const l of t.labels.slice(0, 3)) parts.push('@' + esc(l));
  if (t.priority !== 'normal') parts.push(PRIO[t.priority]);
  if (!isDone(t) && t.remind != null && t.time) parts.push('nhắc');
  return parts.join(' · ');
}
function rowHtml(t, ctx = {}) {
  const p = projById(t.projectId);
  const done = isDone(t);
  const list = ctx.list || '';
  const handle = ctx.drag ? `<button class="handle" data-drag="${t.id}" tabindex="-1" aria-hidden="true">${icon('grip')}</button>` : '';
  const move = ctx.inbox ? `<select class="row-select" data-act="assign" data-id="${t.id}" aria-label="Xếp “${esc(t.title)}” vào dự án"><option value="">Xếp vào…</option>${projects().map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}<option value="__new">+ Dự án mới</option></select>` : '';
  const meta = metaFor(t, ctx);
  return `<li class="row${done ? ' done' : ''}${ui.selId === t.id ? ' sel' : ''}" data-id="${t.id}" ${list ? `data-drop-row data-list="${list}"` : ''}>
<button class="check${done ? ' on' : ''}" data-act="toggle" data-id="${t.id}" aria-label="${done ? 'Bỏ đánh dấu xong' : 'Đánh dấu xong'}: ${esc(t.title)}" aria-pressed="${done}"><span>${done ? `<span style="color:#fff;display:grid">${icon('check', 14)}</span>` : ''}</span></button>
<button class="row-main" data-act="open" data-id="${t.id}" data-key="row-${t.id}" ${list ? 'aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"' : ''}><span class="row-title">${esc(t.title)}</span>${meta ? `<span class="row-meta">${meta}</span>` : ''}</button>
${move}${handle}<span class="dot${p ? '' : ' none'}" ${p ? `style="background:${colorVar(p.color)}" title="${esc(p.name)}"` : 'title="Không dự án"'}></span></li>`;
}
function listHtml(tasks, ctx = {}) {
  if (!tasks.length) return '';
  return `<ul class="list" ${ctx.list ? `data-list-box="${ctx.list}"` : ''}>${tasks.map((t) => rowHtml(t, ctx)).join('')}</ul>`;
}
function sectionHtml(title, tasks, ctx = {}, extra = '') {
  if (!tasks.length) return '';
  return `<section class="section"><h2 class="section-head"><span>${title} <span class="count">· ${tasks.length}</span></span>${extra}</h2>${listHtml(tasks, ctx)}</section>`;
}
function emptyHtml(title, body, btn = '') {
  return `<div class="empty"><svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#767676" stroke-width="1">${ICON.done}</svg><strong>${title}</strong><span>${body}</span>${btn}</div>`;
}
function skeletonHtml() {
  const r = (a, b) => `<div class="skeleton"><i class="c"></i><div><i style="height:12px;width:${a}%"></i><i style="height:10px;width:${b}%;background:var(--surface-secondary)"></i></div></div>`;
  return `<div role="status" aria-label="Đang tải danh sách">${r(70, 40)}${r(85, 30)}${r(55, 45)}</div><p class="caption">Đang tải danh sách…</p>`;
}
function quickHtml(key, placeholder) {
  return `<form class="quick" data-quick="${key}"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#626262" stroke-width="1.5">${ICON.plus}</svg><input name="q" data-key="quick-${key}" aria-label="Thêm nhanh" placeholder="${placeholder}" autocomplete="off" enterkeyhint="done"><span class="kbd desk-only">Enter để thêm</span></form>`;
}
function headHtml(eyebrow, title, extra = '', btn = true) {
  return `<div class="page-head"><div>${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}<h1 class="title">${title}</h1>${extra}</div>${btn ? `<button class="btn primary desk-only" data-act="add">${icon('plus', 18)}Thêm việc</button>` : ''}</div>`;
}
function longDate(s) { const d = parseYmd(s); return `${WD[d.getDay()]}, ${d.getDate()} tháng ${d.getMonth() + 1}`; }
const loadingNow = () => ui.firstPull && !alive().length;

/* ------------------------------------------------------------------ views */
function viewToday() {
  const t0 = todayStr();
  const all = alive();
  const late = all.filter(isLate).sort((a, b) => a.due.localeCompare(b.due) || byTime(a, b));
  const today = all.filter((t) => !isDone(t) && t.due === t0).sort(byTime);
  const doing = all.filter((t) => t.status === 'doing' && (!t.due || t.due > t0)).sort(byOrder);
  const doneToday = all.filter((t) => isDone(t) && t.completedAt && localDay(t.completedAt) === t0).sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  const dueDoneToday = doneToday.filter((t) => t.due === t0 || !t.due).length;
  const total = today.length + dueDoneToday;
  const open = all.filter((t) => !isDone(t)).length;
  const prog = total ? `<div class="progress"><div class="bar" role="img" aria-label="${dueDoneToday} trên ${total} việc hôm nay đã xong"><i style="transform:scaleX(${dueDoneToday / total})"></i></div><span class="caption">${dueDoneToday}/${total} việc hôm nay đã xong</span></div>` : '';
  let body = '';
  if (loadingNow()) body = skeletonHtml();
  else if (!late.length && !today.length && !doing.length && !doneToday.length) body = emptyHtml('Hôm nay không có việc nào', 'Nghỉ một chút, hoặc lên trước việc cho ngày mai.', '<button class="btn" data-act="add">Thêm việc</button>');
  else {
    body = sectionHtml('Quá hạn', late, {})
      + sectionHtml('Hôm nay', today, { list: 'today', drag: true, hideToday: true })
      + sectionHtml('Đang làm', doing, { list: 'doing', drag: true })
      + sectionHtml('Đã xong hôm nay', doneToday, {});
  }
  return headHtml(`${longDate(t0)} · ${open} việc đang mở`, 'Hôm nay', prog) + quickHtml('today', 'Thêm nhanh việc cho hôm nay') + body;
}

function viewInbox() {
  const items = alive().filter((t) => !isDone(t) && !t.projectId && !t.due).sort(byOrder);
  const body = loadingNow() ? skeletonHtml() : items.length ? listHtml(items, { list: 'inbox', drag: true, inbox: true })
    : emptyHtml('Chưa có việc ghi nhanh', 'Việc chợt nghĩ ra cứ ghi vào đây, sau đó xếp vào dự án hoặc đặt hạn.');
  return headHtml(`Chưa có dự án và chưa có hạn · ${items.length}`, 'Ghi nhanh') + quickHtml('inbox', 'Ghi nhanh một việc') + body;
}

function projStats(p) {
  const ts = alive().filter((t) => t.projectId === p.id);
  const open = ts.filter((t) => !isDone(t));
  return { open: open.length, late: open.filter(isLate).length, total: ts.length };
}
function projSideHtml() {
  const list = projects();
  const items = list.map((p) => {
    const s = projStats(p);
    const meta = (s.open ? `${s.open} việc${s.late ? ` · <span class="late">${s.late} quá hạn</span>` : ''}` : 'Chưa có việc') + (p.end ? ` · đến ${dm(p.end)}` : '');
    return `<li><a class="proj-item" href="#/du-an/${p.id}" data-drop-project="${p.id}" ${ui.projectId === p.id ? 'aria-current="true"' : ''}><span class="dot" style="background:${colorVar(p.color)}"></span><span style="min-width:0"><span class="nm">${esc(p.name)}</span><span class="mt">${meta}</span></span></a></li>`;
  }).join('');
  const inboxN = alive().filter((t) => !isDone(t) && !t.projectId && !t.due).length;
  const labels = {};
  for (const t of alive()) if (!isDone(t)) for (const l of t.labels) labels[l] = (labels[l] || 0) + 1;
  const lab = Object.entries(labels).sort((a, b) => b[1] - a[1]).slice(0, 12);
  return `<div class="proj-side"><div class="side-head"><h1 class="title">Dự án</h1><button class="icon-btn outline" data-act="proj-new" aria-label="Thêm dự án">${icon('plus', 18)}</button></div>
<ul>${items}<li><a class="proj-item" href="#/ghi-nhanh" data-drop-project=""><span class="dot none"></span><span><span class="nm">Ghi nhanh</span><span class="mt">${inboxN} việc chưa xếp</span></span></a></li></ul>
${list.length ? '' : '<p class="caption">Chưa có dự án. Bấm + để tạo dự án đầu tiên.</p>'}
${lab.length ? `<div style="border-top:1px solid var(--border-subtle);padding-top:var(--space-4);display:flex;flex-direction:column;gap:8px"><span class="caption">Nhãn</span><div class="chips">${lab.map(([l, n]) => `<button class="chip" style="border:0" data-act="filter-label" data-label="${esc(l)}">${esc(l)} · ${n}</button>`).join('')}</div></div>` : ''}</div>`;
}
function projDetailHtml(p) {
  let ts = alive().filter((t) => t.projectId === p.id && !isDone(t));
  const doneN = alive().filter((t) => t.projectId === p.id && isDone(t)).length;
  if (ui.projLabel) ts = ts.filter((t) => t.labels.includes(ui.projLabel));
  if (ui.projPrio) ts = ts.filter((t) => t.priority === ui.projPrio);
  const sorter = ui.projSort === 'due' ? (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || byTime(a, b) : ui.projSort === 'prio' ? (a, b) => ['high', 'normal', 'low'].indexOf(a.priority) - ['high', 'normal', 'low'].indexOf(b.priority) || byOrder(a, b) : byOrder;
  const manual = ui.projSort === 'manual';
  const doing = ts.filter((t) => t.status === 'doing').sort(sorter);
  const todo = ts.filter((t) => t.status === 'todo').sort(sorter);
  const tabs = [['all', 'Tất cả'], ['todo', 'Cần làm'], ['doing', 'Đang làm']].map(([k, l]) => `<button class="tab" role="tab" aria-selected="${ui.projTab === k}" data-act="proj-tab" data-tab="${k}">${l}</button>`).join('');
  const labelsAll = [...new Set(alive().filter((t) => t.projectId === p.id).flatMap((t) => t.labels))].sort();
  const filters = `<div class="filters">
<select class="row-select" style="max-width:none" data-act="proj-label" aria-label="Lọc theo nhãn"><option value="">Nhãn: tất cả</option>${labelsAll.map((l) => `<option value="${esc(l)}" ${ui.projLabel === l ? 'selected' : ''}>Nhãn: ${esc(l)}</option>`).join('')}</select>
<select class="row-select" style="max-width:none" data-act="proj-prio" aria-label="Lọc theo ưu tiên"><option value="">Ưu tiên: tất cả</option>${['high', 'normal', 'low'].map((k) => `<option value="${k}" ${ui.projPrio === k ? 'selected' : ''}>Ưu tiên: ${PRIO[k]}</option>`).join('')}</select>
<select class="row-select" style="max-width:none" data-act="proj-sort" aria-label="Sắp xếp"><option value="manual" ${manual ? 'selected' : ''}>Sắp xếp: thủ công</option><option value="due" ${ui.projSort === 'due' ? 'selected' : ''}>Sắp xếp: theo hạn</option><option value="prio" ${ui.projSort === 'prio' ? 'selected' : ''}>Sắp xếp: ưu tiên</option></select></div>`;
  const ctx = { drag: manual, hideProject: true };
  let body = '';
  if (ui.projTab !== 'todo') body += sectionHtml('Đang làm', doing, { ...ctx, list: manual ? 'p-doing' : '' });
  if (ui.projTab !== 'doing') body += sectionHtml('Cần làm', todo, { ...ctx, list: manual ? 'p-todo' : '' });
  if (!body) body = emptyHtml(ts.length || ui.projLabel || ui.projPrio ? 'Không có việc nào khớp bộ lọc' : 'Dự án chưa có việc', ui.projLabel || ui.projPrio ? 'Bỏ bớt bộ lọc để thấy thêm.' : 'Thêm việc đầu tiên ở ô bên trên.');
  const back = isTwoCol() ? '' : `<a class="back" href="#/du-an">${icon('chevL', 20)}Dự án</a>`;
  return `<div style="display:flex;flex-direction:column;gap:var(--space-5);min-width:0">${back}
<div class="page-head"><div><div style="display:flex;align-items:center;gap:12px"><span class="dot" style="width:12px;height:12px;margin:0;background:${colorVar(p.color)}"></span><h2 style="font:var(--type-h2);letter-spacing:-.025em;overflow-wrap:anywhere">${esc(p.name)}</h2></div><p class="subtitle">${ts.length} việc đang mở · ${doneN} đã xong</p>${projRangeHtml(p, ts.length, doneN)}</div>
<div style="display:flex;gap:8px"><button class="icon-btn outline" style="width:56px;height:56px" data-act="proj-menu" data-id="${p.id}" aria-label="Sửa hoặc xoá dự án">${icon('more', 20)}</button><button class="btn primary desk-only" data-act="add">${icon('plus', 18)}Thêm việc</button></div></div>
${quickHtml('project', `Thêm việc vào ${p.name}`)}
<div class="toolbar"><div class="subtabs" role="tablist" aria-label="Lọc theo trạng thái">${tabs}</div>${filters}</div>
${manual ? '' : '<p class="caption">Kéo thả chỉ dùng khi sắp xếp thủ công.</p>'}${body}</div>`;
}
function projRangeHtml(p, open, done) {
  if (!p.start && !p.end) return '';
  const t0 = todayStr();
  const range = p.start && p.end ? `${dm(p.start)} – ${dm(p.end)}` : p.start ? `Từ ${dm(p.start)}` : `Đến ${dm(p.end)}`;
  let state = '';
  if (p.start && t0 < p.start) state = `bắt đầu sau ${dayDiff(t0, p.start)} ngày`;
  else if (p.end && t0 > p.end) state = open ? `<span class="late">trễ ${dayDiff(p.end, t0)} ngày, còn ${open} việc</span>` : '<span class="ok">đã kết thúc</span>';
  else if (p.end) state = dayDiff(t0, p.end) === 0 ? 'kết thúc hôm nay' : `còn ${dayDiff(t0, p.end)} ngày`;
  let bars = '';
  if (p.start && p.end) {
    const total = dayDiff(p.start, p.end) + 1;
    const gone = Math.min(total, Math.max(0, dayDiff(p.start, t0) + 1));
    const tp = gone / total, wp = open + done ? done / (open + done) : 0;
    bars = `<div class="range-bars"><span class="caption">Thời gian ${Math.round(tp * 100)}%</span><div class="bar" role="img" aria-label="Đã qua ${gone} trên ${total} ngày"><i style="background:#111111;transform:scaleX(${tp})"></i></div><span class="caption">Việc xong ${Math.round(wp * 100)}%</span><div class="bar" role="img" aria-label="${done} trên ${open + done} việc đã xong"><i style="transform:scaleX(${wp})"></i></div></div>`;
  }
  return `<p class="subtitle">${icon('calendar', 14, 'style="vertical-align:-2px;margin-right:4px"')}${range}${state ? ' · ' + state : ''}</p>${bars}`;
}
function viewProjects() {
  const list = projects();
  const p = ui.projectId ? projById(ui.projectId) : null;
  if (ui.projectId && !p) ui.projectId = null;
  if (isTwoCol()) {
    const cur = p || list[0];
    if (cur) ui.projectId = cur.id;
    return `<div class="proj-layout">${projSideHtml()}${cur ? projDetailHtml(cur) : emptyHtml('Chưa có dự án nào', 'Tạo dự án để gom việc theo mục tiêu.', '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="btn" data-act="proj-new">Tạo dự án</button><button class="btn primary" data-act="add">Thêm việc</button></div>')}</div>`;
  }
  return p ? projDetailHtml(p) : projSideHtml();
}

function viewCalendar() {
  if (!ui.calMode) ui.calMode = isPhone() ? 'week' : 'month';
  const anchor = parseYmd(ui.calAnchor);
  const t0 = todayStr();
  const tasksOn = (day) => alive().filter((t) => t.due === day).sort((a, b) => Number(isDone(a)) - Number(isDone(b)) || byTime(a, b));
  const tabs = [['month', 'Tháng'], ['week', 'Tuần']].map(([k, l]) => `<button class="tab" role="tab" aria-selected="${ui.calMode === k}" data-act="cal-mode" data-mode="${k}">${l}</button>`).join('');
  let title, grid = '';
  if (ui.calMode === 'month') {
    title = `Tháng ${anchor.getMonth() + 1}, ${anchor.getFullYear()}`;
    const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    const start = mondayOf(first);
    const last = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
    const weeks = Math.ceil((dayDiff(ymd(start), ymd(last)) + 1) / 7);
    let cells = '';
    for (let i = 0; i < weeks * 7; i++) {
      const d = addDays(start, i), s = ymd(d), ts = tasksOn(s);
      const out = d.getMonth() !== anchor.getMonth();
      const chips = ts.slice(0, 3).map((t) => {
        const p = projById(t.projectId);
        return `<button class="cchip${isDone(t) ? ' done' : isLate(t) ? ' late' : ''}" data-act="open" data-id="${t.id}" data-drag="${t.id}"><i style="background:${p ? colorVar(p.color) : 'var(--border-strong)'}"></i><span>${t.time ? t.time + ' ' : ''}${esc(t.title)}</span></button>`;
      }).join('');
      cells += `<div class="cell${out ? ' out' : ''}${s === t0 ? ' today' : ''}${s === ui.calDay ? ' picked' : ''}" data-act="cal-day" data-day="${s}" data-drop-day="${s}" role="gridcell" aria-label="${longDate(s)}, ${ts.length} việc"><span class="num">${d.getDate()}</span>${chips}${ts.length > 3 ? `<span class="more">+${ts.length - 3} việc nữa</span>` : ''}<span class="dots">${ts.slice(0, 3).map(() => '<i></i>').join('')}</span></div>`;
    }
    grid = `<div class="month" role="grid" aria-label="${title}"><div class="wd" role="row">${['Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy', 'Chủ nhật'].map((w, i) => `<span role="columnheader"><span class="desk-only">${w}</span><span class="sr-only">${w}</span>${isPhone() ? ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'][i] : ''}</span>`).join('')}</div><div class="grid">${cells}</div></div>`;
  } else {
    const mon = mondayOf(anchor);
    const sun = addDays(mon, 6);
    title = `${dm(ymd(mon))} – ${dm(ymd(sun))}`;
    grid = `<div class="strip">${[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const d = addDays(mon, i), s = ymd(d), n = tasksOn(s).filter((t) => !isDone(t)).length;
      return `<button data-act="cal-day" data-day="${s}" data-drop-day="${s}" aria-pressed="${s === ui.calDay}" class="${s === t0 ? 'today' : ''}" aria-label="${longDate(s)}, ${n} việc"><span class="w">${WDS[d.getDay()]}</span><span class="n">${d.getDate()}</span><span class="has${n ? '' : ' no'}"></span></button>`;
    }).join('')}</div>`;
  }
  const day = ui.calDay;
  const dts = tasksOn(day);
  const dayList = `<section class="section day-group"><h3 class="${day === t0 ? 'today' : ''}">${day === t0 ? 'Hôm nay, ' : ''}${longDate(day)}</h3>${dts.length ? listHtml(dts, { hideToday: true }) : '<p class="caption">Không có việc.</p>'}<div><button class="btn small" data-act="add-day" data-day="${day}">${icon('plus', 16)}Thêm việc vào ngày này</button></div></section>`;
  return `<div class="page-head"><div class="cal-head"><h1 class="title">${title}</h1>
<button class="icon-btn outline" data-act="cal-prev" aria-label="${ui.calMode === 'month' ? 'Tháng trước' : 'Tuần trước'}">${icon('chevL', 18)}</button>
<button class="icon-btn outline" data-act="cal-next" aria-label="${ui.calMode === 'month' ? 'Tháng sau' : 'Tuần sau'}">${icon('chevR', 18)}</button>
<button class="btn small" data-act="cal-today">Hôm nay</button>
<div class="subtabs" role="tablist" aria-label="Kiểu xem" style="border:0">${tabs}</div></div>
<button class="btn primary desk-only" data-act="add">${icon('plus', 18)}Thêm việc</button></div>
${grid}${dayList}<p class="caption desk-only">Kéo một việc sang ngày khác để đổi hạn.</p>`;
}

function viewDone() {
  const done = alive().filter((t) => isDone(t) && t.completedAt).sort((a, b) => b.completedAt.localeCompare(a.completedAt));
  const t0 = todayStr();
  const groups = new Map();
  for (const t of done) {
    const d = localDay(t.completedAt);
    const k = d === t0 ? 'Hôm nay' : d === ymd(addDays(new Date(), -1)) ? `Hôm qua, ${longDate(d).toLowerCase()}` : longDate(d);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(t);
  }
  let body = '';
  for (const [k, ts] of groups) body += sectionHtml(k, ts, {});
  if (!body) body = emptyHtml('Chưa có việc nào xong', 'Việc bạn đánh dấu xong sẽ hiện ở đây.');
  const days = [...Array(7)].map((_, i) => ymd(addDays(new Date(), i - 6)));
  const per = days.map((d) => done.filter((t) => localDay(t.completedAt) === d));
  const max = Math.max(1, ...per.map((a) => a.length));
  const chart = `<div class="card" style="gap:12px"><div><h2>7 ngày qua</h2><p class="sub-t"><span style="font:var(--type-display-l);letter-spacing:-.035em;color:var(--text-primary)">${sum(per.map((a) => a.length))}</span> việc đã xong</p></div>
<div class="cols" style="min-height:150px" role="img" aria-label="Số việc xong mỗi ngày: ${days.map((d, i) => `${dm(d)} ${per[i].length}`).join(', ')}">${days.map((d, i) => {
    const segs = per[i].map((t) => { const p = projById(t.projectId); return p ? colorVar(p.color) : 'var(--border-strong)'; });
    return `<div title="${dm(d)}: ${per[i].length} việc"><div style="display:flex;flex-direction:column;gap:2px;width:100%;max-width:32px;height:${Math.round(per[i].length / max * 110)}px">${segs.map((c) => `<i style="flex:1;border-radius:3px;background:${c}"></i>`).join('')}</div>${per[i].length ? '' : '<div class="b zero"></div>'}<span class="d${d === t0 ? ' today' : ''}">${d === t0 ? 'Nay' : WDS[parseYmd(d).getDay()]}</span></div>`;
  }).join('')}</div></div>`;
  return `<div class="page-head"><div><h1 class="title">Đã xong</h1><p class="subtitle">${done.length} việc đã xong. Bỏ đánh dấu để làm lại.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">${done.length ? '<button class="btn danger" data-act="clear-done">Xoá việc đã xong</button>' : ''}<button class="btn primary desk-only" data-act="add">${icon('plus', 18)}Thêm việc</button></div></div>
<div class="grid-2" style="align-items:start"><div style="display:flex;flex-direction:column;gap:var(--space-6);min-width:0">${body}</div>${chart}</div>`;
}

function viewSearch() {
  const q = norm(ui.search.trim());
  const hits = alive().filter((t) => {
    const p = projById(t.projectId);
    return norm([t.title, t.notes, t.labels.join(' '), t.subtasks.map((s) => s.title).join(' '), p ? p.name : ''].join(' ')).includes(q);
  }).sort((a, b) => Number(isDone(a)) - Number(isDone(b)) || (a.due || '9999').localeCompare(b.due || '9999') || byOrder(a, b));
  const body = hits.length ? listHtml(hits, {}) : emptyHtml('Không tìm thấy việc nào', `Không có việc nào khớp “${esc(ui.search.trim())}”. Thử từ khoá ngắn hơn.`);
  return headHtml(`${hits.length} kết quả`, `Tìm “${esc(ui.search.trim())}”`, '') + body;
}

/* ------------------------------------------------------------------ dashboard */
function dashData() {
  const all = alive();
  const t0 = todayStr();
  const now = new Date();
  const open = all.filter((t) => !isDone(t));
  const done = all.filter((t) => isDone(t) && t.completedAt);
  const doneOn = {};
  for (const t of done) { const d = localDay(t.completedAt); doneOn[d] = (doneOn[d] || 0) + 1; }
  const madeOn = {};
  for (const t of all) { const d = localDay(t.createdAt); madeOn[d] = (madeOn[d] || 0) + 1; }
  const daysBack = (n) => [...Array(n)].map((_, i) => ymd(addDays(now, i - n + 1)));
  const last7 = daysBack(7), prev7 = [...Array(7)].map((_, i) => ymd(addDays(now, i - 13)));
  const k7 = sum(last7.map((d) => doneOn[d] || 0)), kPrev = sum(prev7.map((d) => doneOn[d] || 0));
  const from30 = ymd(addDays(now, -29));
  const withDue = done.filter((t) => t.due && localDay(t.completedAt) >= from30);
  const onTime = withDue.filter((t) => localDay(t.completedAt) <= t.due).length;
  const late = open.filter(isLate).sort((a, b) => a.due.localeCompare(b.due));
  return { all, t0, open, done, doneOn, madeOn, daysBack, k7, kPrev, withDue, onTime, late, from30 };
}
function trendSvg(D) {
  const n = ui.dashRange;
  const days = D.daysBack(n);
  const done = days.map((d) => D.doneOn[d] || 0), made = days.map((d) => D.madeOn[d] || 0);
  const maxV = Math.max(2, ...done, ...made);
  const top = Math.ceil(maxV / 2) * 2;
  const fs = isPhone() ? 26 : 12, sw = isPhone() ? 4 : 2;
  const H = 200, L = Math.round(fs * 2.4), W = 800 - L, step = W / n, bw = (n === 7 ? 36 : 14) * (isPhone() ? 1.3 : 1), U = H / top;
  const every = isPhone() ? 10 : 7;
  let bars = '', pts = [], labels = '';
  days.forEach((d, i) => {
    const v = done[i], cx = L + i * step + step / 2, x = cx - bw / 2, y = H - v * U, r = Math.min(4, v * U);
    if (v) bars += `<path d="M${x},${H} L${x},${y + r} Q${x},${y} ${x + r},${y} L${x + bw - r},${y} Q${x + bw},${y} ${x + bw},${y + r} L${x + bw},${H} Z" fill="#111111"/>`;
    pts.push(`${cx.toFixed(1)},${(H - made[i] * U).toFixed(1)}`);
    const last = i === n - 1;
    if (n === 7 || (i % every === 0 && n - 1 - i >= every / 2) || last) {
      labels += `<text x="${last ? 800 : i === 0 ? L : cx}" y="${H + 8 + fs}" font-size="${fs}" fill="#626262" text-anchor="${last ? 'end' : i === 0 && n > 7 ? 'start' : 'middle'}">${last ? (isPhone() && n === 7 ? 'Nay' : 'Hôm nay') : (n === 7 ? WDS[parseYmd(d).getDay()] : dm(d))}</text>`;
    }
  });
  const grid = [0, top / 2, top].map((g) => `<line x1="${L}" x2="800" y1="${H - g * U}" y2="${H - g * U}" stroke="#EDEDED" stroke-width="${sw / 2}"/><text x="0" y="${H - g * U + fs / 3}" font-size="${fs}" fill="#626262">${g}</text>`).join('');
  let hover = '';
  if (ui.hi >= 0 && ui.hi < n) {
    const cx = L + ui.hi * step + step / 2;
    hover = `<line x1="${cx}" x2="${cx}" y1="0" y2="${H}" stroke="#E3E3E3" stroke-width="${sw / 2}"/><circle cx="${cx}" cy="${H - made[ui.hi] * U}" r="${sw * 2.5}" fill="#767676" stroke="#FFFFFF" stroke-width="${sw}"/>`;
  }
  const svg = `<svg viewBox="0 0 800 ${H + 16 + fs}" role="img" aria-label="Biểu đồ cột việc xong và đường việc tạo mới mỗi ngày, ${n} ngày qua" data-trend="${n}" data-l="${L}">${grid}${hover}${bars}<polyline points="${pts.join(' ')}" fill="none" stroke="#767676" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>${labels}<rect x="${L}" y="0" width="${W}" height="${H}" fill="transparent"/></svg>`;
  let tip = '';
  if (ui.hi >= 0 && ui.hi < n) {
    const cx = L + ui.hi * step + step / 2;
    const d = parseYmd(days[ui.hi]);
    tip = `<div class="tip" style="left:${Math.min(Math.max(cx, 70), 730) / 8}%"><b>${WDS[d.getDay()]} ${dm(days[ui.hi])}</b>Xong ${done[ui.hi]} · Tạo mới ${made[ui.hi]}</div>`;
  }
  const table = `<details class="data"><summary>Xem bảng số liệu</summary><table><thead><tr><th>Ngày</th><th>Xong</th><th>Tạo mới</th></tr></thead><tbody>${days.map((d, i) => `<tr><td>${dm(d)}</td><td>${done[i]}</td><td>${made[i]}</td></tr>`).join('')}</tbody></table></details>`;
  return { html: `<div class="chart">${svg}${tip}</div>${table}`, sDone: sum(done), sMade: sum(made) };
}
function viewDashboard() {
  const D = dashData();
  const dueToday = D.open.filter((t) => t.due === D.t0).length;
  const inbox = D.open.filter((t) => !t.projectId).length;
  const delta = D.k7 - D.kPrev;
  const pct = D.withDue.length ? Math.round(D.onTime / D.withDue.length * 100) : null;
  const oldest = D.late[0] ? -dayDiff(D.t0, D.late[0].due) : 0;
  const kpis = `<div class="kpis">
<div class="card kpi"><span class="k">Đang mở</span><span class="v">${D.open.length}</span><span class="caption"><span class="info">${dueToday} hạn hôm nay</span> · ${inbox} chưa xếp dự án</span></div>
<div class="card kpi"><span class="k">Quá hạn</span><span class="v${D.late.length ? ' late' : ''}">${D.late.length}</span><span class="caption">${D.late.length ? `Trễ lâu nhất ${oldest} ngày` : 'Không có việc trễ'}</span></div>
<div class="card kpi"><span class="k">Xong trong 7 ngày</span><span class="v">${D.k7}</span><span class="caption"><span class="${delta > 0 ? 'ok' : ''}">${delta > 0 ? '+' : ''}${delta}</span> so với 7 ngày trước (${D.kPrev})</span></div>
<div class="card kpi"><span class="k">Xong đúng hạn, 30 ngày</span><span class="v">${pct == null ? '–' : pct + '%'}</span>${pct == null ? '<span class="caption">Chưa có việc có hạn nào xong</span>' : `<div style="display:flex;align-items:center;gap:10px"><div class="bar" role="img" aria-label="${D.onTime} trên ${D.withDue.length} việc có hạn xong đúng hạn"><i style="background:#111111;transform:scaleX(${D.onTime / D.withDue.length})"></i></div><span class="caption" style="white-space:nowrap">${D.onTime}/${D.withDue.length} việc</span></div>`}</div></div>`;

  const tr = trendSvg(D);
  const rangeTabs = [7, 30].map((n) => `<button class="tab" role="tab" aria-selected="${ui.dashRange === n}" data-act="dash-range" data-n="${n}">${n} ngày</button>`).join('');
  const trend = `<section class="card"><div class="card-head"><div><h2>Việc xong và việc mới mỗi ngày</h2><p class="sub-t">Xong ${tr.sDone} · tạo mới ${tr.sMade} trong ${ui.dashRange} ngày qua</p></div><div class="subtabs" role="tablist" aria-label="Khoảng thời gian" style="border:0">${rangeTabs}</div></div>
<div class="legend"><span><i style="background:#111111"></i>Xong</span><span><i style="width:16px;height:2px;border-radius:0;background:#767676"></i>Tạo mới</span></div>${tr.html}</section>`;

  const next = [...Array(7)].map((_, i) => ymd(addDays(new Date(), i)));
  const loadV = next.map((d) => D.open.filter((t) => t.due === d).length);
  const lmax = Math.max(1, ...loadV);
  const peak = loadV.indexOf(Math.max(...loadV));
  const load = `<section class="card"><div><h2>Việc đến hạn 7 ngày tới</h2><p class="sub-t">${sum(loadV)} việc${sum(loadV) ? ` · nhiều nhất ${peak === 0 ? 'là hôm nay' : 'vào ' + WD[parseYmd(next[peak]).getDay()].toLowerCase()}` : ''}</p></div>
<div class="cols" role="img" aria-label="Số việc đến hạn: ${next.map((d, i) => `${dm(d)} ${loadV[i]}`).join(', ')}">${next.map((d, i) => `<div title="${dm(d)}: ${loadV[i]} việc"><span class="n" style="visibility:${i === peak && loadV[i] ? 'visible' : 'hidden'}">${loadV[i]}</span><div class="b${i === 0 ? ' today' : ''}${loadV[i] ? '' : ' zero'}" style="height:${Math.round(loadV[i] / lmax * 120)}px"></div><span class="d${i === 0 ? ' today' : ''}">${i === 0 ? 'Nay' : WDS[parseYmd(d).getDay()]}</span><span class="d">${parseYmd(d).getDate()}</span></div>`).join('')}</div></section>`;

  const rows = projects().map((p) => ({ name: p.name, c: colorVar(p.color), done: D.done.filter((t) => t.projectId === p.id && localDay(t.completedAt) >= D.from30).length, open: D.open.filter((t) => t.projectId === p.id).length }));
  rows.push({ name: 'Không dự án', c: 'var(--border-strong)', done: D.done.filter((t) => !t.projectId && localDay(t.completedAt) >= D.from30).length, open: inbox });
  const prow = rows.filter((r) => r.done + r.open > 0).sort((a, b) => (b.done + b.open) - (a.done + a.open)).slice(0, 8);
  const pmax = Math.max(1, ...prow.map((r) => r.done + r.open));
  const proj = `<section class="card"><div><h2>Tiến độ theo dự án</h2><p class="sub-t">Xong trong 30 ngày và còn mở</p></div>${prow.length ? `<div class="pbars">${prow.map((r) => `<div class="pbar"><div class="top"><span><span class="dot" style="margin:0;width:8px;height:8px;background:${r.c}"></span>${esc(r.name)}</span><span>${r.done} xong · ${r.open} mở</span></div><div class="track" role="img" aria-label="${esc(r.name)}: ${r.done} xong, ${r.open} còn mở" style="width:${(r.done + r.open) / pmax * 100}%">${r.done ? `<i style="flex:${r.done} 1 0;background:${r.c}"></i>` : ''}${r.open ? `<i style="flex:${r.open} 1 0;background:var(--surface-tertiary)"></i>` : ''}</div></div>`).join('')}</div>` : '<p class="caption">Chưa có dữ liệu. Thêm việc để thấy biểu đồ.</p>'}</section>`;

  const startW = addDays(mondayOf(new Date()), -77);
  const cells = [];
  let total84 = 0;
  for (let k = 0; k < 84; k++) {
    const d = ymd(addDays(startW, k));
    if (d > D.t0) { cells.push(`<i title="${dm(d)}: chưa tới" style="border:1px solid #EDEDED"></i>`); continue; }
    const v = D.doneOn[d] || 0; total84 += v;
    cells.push(`<i title="${dm(d)}: ${v} việc xong" style="background:${['#F5F5F5', '#E3E3E3', '#767676', '#111111'][Math.min(v, 3)]}"></i>`);
  }
  let streak = 0;
  let sd = new Date();
  if (!D.doneOn[ymd(sd)]) sd = addDays(sd, -1);
  while (D.doneOn[ymd(sd)]) { streak++; sd = addDays(sd, -1); }
  const months = [...Array(12)].map((_, c) => {
    const a = addDays(startW, c * 7), b = addDays(a, 6);
    if (c === 0) return `T${a.getMonth() + 1}`;
    return a.getMonth() !== b.getMonth() || a.getDate() === 1 ? `T${b.getMonth() + 1}` : '';
  });
  const heat = `<section class="card"><div><h2>Số việc xong mỗi ngày, 12 tuần</h2><p class="sub-t">Chuỗi hiện tại ${streak} ngày · tổng ${total84} việc</p></div>
<div class="heat-wrap"><div class="heat-days" aria-hidden="true"><span>T2</span><span></span><span>T4</span><span></span><span>T6</span><span></span><span>CN</span></div><div style="display:flex;flex-direction:column;gap:4px"><div class="heat-months" aria-hidden="true">${months.map((m) => `<span>${m}</span>`).join('')}</div><div class="heat" role="img" aria-label="Lưới 12 tuần, mỗi ô là một ngày, càng đậm càng nhiều việc xong">${cells.join('')}</div></div></div>
<div class="legend" style="align-items:center">Ít <span><i style="background:#F5F5F5"></i><i style="background:#E3E3E3"></i><i style="background:#767676"></i><i style="background:#111111"></i></span> Nhiều · 0, 1, 2, 3+ việc</div></section>`;

  const pc = { high: 0, normal: 0, low: 0 };
  for (const t of D.open) pc[t.priority]++;
  const pcol = { high: '#111111', normal: '#767676', low: '#E3E3E3' };
  const prio = `<section class="card"><div><h2>Ưu tiên của việc đang mở</h2><p class="sub-t">${D.open.length} việc</p></div>
${D.open.length ? `<div class="stack" role="img" aria-label="Cao ${pc.high}, Thường ${pc.normal}, Thấp ${pc.low}">${['high', 'normal', 'low'].filter((k) => pc[k]).map((k) => `<i style="flex:${pc[k]} 1 0;background:${pcol[k]}"></i>`).join('')}</div>
<div class="legend" style="font:var(--type-body-s);color:var(--text-primary)">${['high', 'normal', 'low'].map((k) => `<span><i style="background:${pcol[k]}"></i>${PRIO[k]} <span style="color:var(--text-secondary)">${pc[k]}</span></span>`).join('')}</div>` : '<p class="caption">Chưa có việc đang mở.</p>'}
<div style="height:1px;background:var(--border-subtle)"></div><div class="mini-list"><span style="font:var(--type-label-m);display:block;margin-bottom:4px">Cần xử lý</span>${D.late.length ? D.late.slice(0, 4).map((t) => `<button class="r" data-act="open" data-id="${t.id}"><span>${esc(t.title)}</span><span class="caption late" style="white-space:nowrap">trễ ${-dayDiff(D.t0, t.due)} ngày</span></button>`).join('') : '<p class="caption">Không có việc quá hạn.</p>'}</div></section>`;

  return `<div class="page-head"><div><p class="eyebrow">${longDate(D.t0)} · số liệu tính lúc ${hm(nowIso())}</p><h1 class="title">Tổng quan</h1></div><button class="btn primary desk-only" data-act="add">${icon('plus', 18)}Thêm việc</button></div>
${kpis}<div class="grid-2">${trend}${load}</div><div class="grid-3">${proj}${heat}${prio}</div>
<a class="btn small" href="#/da-xong" style="align-self:flex-start;text-decoration:none" data-phone-only>Xem việc đã xong</a>
<footer class="foot"><span>Targit ${VERSION} · dữ liệu lưu trong trình duyệt này${session ? ' và đồng bộ qua tài khoản' : ''}</span><span>© derekdaydoi</span></footer>`;
}

/* ------------------------------------------------------------------ detail */
function detailHtml(t) {
  const done = isDone(t);
  const seg = (field, opts, cur) => `<div class="seg" role="group" aria-label="${field === 'priority' ? 'Ưu tiên' : 'Trạng thái'}">${opts.map(([k, l]) => `<button type="button" data-act="set" data-field="${field}" data-value="${k}" data-key="seg-${field}-${k}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div>`;
  const p = projById(t.projectId);
  const subsDone = t.subtasks.filter((s) => s.done).length;
  return `<div class="detail-top">
<button class="icon-btn" data-act="close" aria-label="Đóng chi tiết">${isPhone() ? icon('chevL') : icon('close', 20)}</button>
<div style="display:flex;align-items:center;gap:4px"><span class="caption">Đã lưu tự động</span><button class="icon-btn" data-act="task-menu" data-id="${t.id}" aria-label="Thêm thao tác">${icon('more', 20)}</button></div></div>
<div class="detail-title"><button class="check${done ? ' on' : ''}" data-act="toggle" data-id="${t.id}" aria-pressed="${done}" aria-label="${done ? 'Bỏ đánh dấu xong' : 'Đánh dấu xong'}"><span>${done ? `<span style="color:#fff;display:grid">${icon('check', 14)}</span>` : ''}</span></button>
<textarea rows="1" data-field="title" data-key="d-title" aria-label="Tên việc" placeholder="Tên việc">${esc(t.title)}</textarea></div>
<div class="form-grid">
<label class="lbl" for="d-due">Hạn</label><div class="pair"><input class="field" type="date" id="d-due" data-field="due" data-key="d-due" value="${t.due || ''}"><input class="field" type="time" data-field="time" data-key="d-time" aria-label="Giờ" value="${t.time || ''}" ${t.due ? '' : 'disabled'}></div>
<span></span><div class="qd" role="group" aria-label="Chọn nhanh hạn">${[['today', 'Hôm nay'], ['tomorrow', 'Ngày mai'], ['monday', 'Thứ hai tới']].map(([k, l]) => `<button type="button" data-act="due-quick" data-when="${k}" aria-pressed="${t.due === quickDue(k)}">${l}</button>`).join('')}<button type="button" data-act="due-quick" data-when="none" ${t.due ? '' : 'hidden'}>Bỏ hạn</button></div>
<label class="lbl" for="d-remind">Nhắc</label><select class="field" id="d-remind" data-field="remind" data-key="d-remind" ${t.time ? '' : 'disabled'}>${REMIND.map(([v, l]) => `<option value="${v ?? ''}" ${t.remind === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
<span class="lbl">Ưu tiên</span>${seg('priority', [['low', '↓ Thấp'], ['normal', 'Thường'], ['high', '↑ Cao']], t.priority)}
<label class="lbl" for="d-proj">Dự án</label><div class="with-dot"><span class="dot${p ? '' : ' none'}" ${p ? `style="background:${colorVar(p.color)}"` : ''}></span><select class="field" id="d-proj" data-field="projectId" data-key="d-proj"><option value="">Không dự án</option>${projects().map((x) => `<option value="${x.id}" ${x.id === t.projectId ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}<option value="__new">+ Dự án mới…</option></select></div>
<span class="lbl">Trạng thái</span>${seg('status', [['todo', 'Cần làm'], ['doing', 'Đang làm'], ['done', 'Xong']], t.status)}
<span class="lbl">Nhãn</span><div class="chips" style="align-items:center">${t.labels.map((l) => `<span class="chip">${esc(l)}<button data-act="label-del" data-label="${esc(l)}" aria-label="Bỏ nhãn ${esc(l)}">${icon('close', 12)}</button></span>`).join('')}<input class="label-input" data-act="label-add" data-key="d-label" placeholder="+ Nhãn" aria-label="Thêm nhãn, Enter để lưu" enterkeyhint="done"></div>
</div>
<label style="display:flex;flex-direction:column;gap:8px;font:var(--type-label-m)">Ghi chú<textarea class="field" data-field="notes" data-key="d-notes" rows="3" placeholder="Thêm ghi chú">${esc(t.notes)}</textarea></label>
<div><div class="block-label">Việc con<span>${t.subtasks.length ? `${subsDone}/${t.subtasks.length}` : ''}</span></div>
${t.subtasks.map((s) => `<div class="sub${s.done ? ' done' : ''}"><button class="check small${s.done ? ' on' : ''}" data-act="sub-toggle" data-sub="${s.id}" aria-pressed="${s.done}" aria-label="${s.done ? 'Bỏ đánh dấu' : 'Đánh dấu xong'}: ${esc(s.title)}"><span>${s.done ? `<span style="color:#fff;display:grid">${icon('check', 12)}</span>` : ''}</span></button><input data-sub-title="${s.id}" data-key="sub-${s.id}" value="${esc(s.title)}" aria-label="Việc con"><button class="icon-btn" data-act="sub-del" data-sub="${s.id}" aria-label="Xoá việc con ${esc(s.title)}">${icon('close', 16)}</button></div>`).join('')}
<form class="sub" data-subform style="margin-left:0"><input name="s" data-key="sub-new" placeholder="+ Thêm việc con" aria-label="Thêm việc con, Enter để lưu" enterkeyhint="done"></form></div>
<p class="detail-foot">Tạo ${dm(localDay(t.createdAt))}${t.completedAt ? ` · xong ${dm(localDay(t.completedAt))} lúc ${hm(t.completedAt)}` : ''}</p>`;
}

/* ------------------------------------------------------------------ render */
function navHtml(phone) {
  const cur = ui.search.trim() ? '' : ui.view;
  if (phone) {
    return PHONE_NAV.map((id) => { const v = VIEWS.find((x) => x.id === id); return `<a href="#/${id}" ${cur === id || (id === 'tong-quan' && cur === 'da-xong') ? 'aria-current="page"' : ''}>${icon(v.icon)}<span>${v.label}</span></a>`; }).join('');
  }
  return VIEWS.map((v) => `<a class="tab" href="#/${v.id}" ${cur === v.id ? 'aria-current="page"' : ''}>${v.label}</a>`).join('');
}
function render({ keepDetail = false } = {}) {
  const active = document.activeElement;
  const key = active && active.dataset ? active.dataset.key : null;
  const val = key && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA') ? { v: active.value, s: active.selectionStart, e: active.selectionEnd } : null;

  $('#nav-top').innerHTML = navHtml(false);
  $('#nav-bottom').innerHTML = navHtml(true);
  const main = $('#main');
  let html = '';
  if (loadError) html += `<div class="notice error" role="alert"><b>${loadError}</b><span>Bản hỏng đã được cất riêng. Việc của bạn chưa bị xoá.</span><div class="acts"><button class="btn small" data-act="reload">Thử tải lại</button><button class="btn small ghost" data-act="import">Nhập file sao lưu</button><button class="btn small ghost" data-act="dismiss-error">Bắt đầu với dữ liệu trống</button></div></div>`;
  if (ui.search.trim()) html += viewSearch();
  else html += ({ 'tong-quan': viewDashboard, 'hom-nay': viewToday, 'ghi-nhanh': viewInbox, 'du-an': viewProjects, lich: viewCalendar, 'da-xong': viewDone }[ui.view] || viewToday)();
  main.innerHTML = html;
  $$('[data-phone-only]', main).forEach((el) => { el.hidden = !isPhone(); });

  const t = ui.selId ? taskById(ui.selId) : null;
  if (ui.selId && (!t || t.deletedAt)) ui.selId = null;
  const panel = $('#detail');
  if (ui.selId) {
    panel.hidden = false;
    if (!keepDetail || !panel.innerHTML) panel.innerHTML = detailHtml(t);
    $('#layout').classList.toggle('with-detail', true);
    $('#scrim').hidden = isWide() || isPhone();
  } else {
    panel.hidden = true; panel.innerHTML = '';
    $('#layout').classList.remove('with-detail');
    $('#scrim').hidden = true;
  }
  $('#fab').hidden = !!ui.selId;

  const titleView = ui.search.trim() ? 'Tìm kiếm' : (VIEWS.find((v) => v.id === ui.view) || VIEWS[1]).label;
  document.title = `${titleView} · Targit`;

  if (key) {
    const el = document.querySelector(`[data-key="${CSS.escape(key)}"]`);
    if (el) {
      el.focus({ preventScroll: true });
      if (val && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && el.value !== val.v && !el.dataset.field) {
        el.value = val.v;
      }
      if (val && el.setSelectionRange && /^(text|search|textarea|)$/.test(el.type || '')) { try { el.setSelectionRange(val.s, val.e); } catch { /* ignore */ } }
    }
  }
}

/* ------------------------------------------------------------------ routing */
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  if (h.includes('access_token=') || h.includes('error_description=')) return;
  const [raw, id] = h.split('/');
  const view = raw === 'hop-thu' ? 'ghi-nhanh' : raw;
  ui.view = VIEWS.some((v) => v.id === view) ? view : 'hom-nay';
  ui.projectId = ui.view === 'du-an' && id ? id : (ui.view === 'du-an' ? ui.projectId : ui.projectId);
  if (ui.view === 'du-an' && !id && !isTwoCol()) ui.projectId = null;
  if (ui.search) { ui.search = ''; $$('[data-search]').forEach((i) => { i.value = ''; }); }
  ui.hi = -1;
  render();
  $('#main').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
const go = (path) => { if (location.hash === '#/' + path) route(); else location.hash = '#/' + path; };

/* ------------------------------------------------------------------ dialogs */
const dlg = $('#dlg');
function openDialog(html, onSubmit) {
  dlg.innerHTML = html;
  dlg.showModal();
  const form = $('form', dlg);
  if (form) form.onsubmit = (e) => { e.preventDefault(); onSubmit && onSubmit(new FormData(form), form); };
  dlg.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => dlg.close(); });
  const first = $('[autofocus]', dlg) || $('input,select,textarea,button', dlg);
  first && first.focus();
}
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
function confirmDialog({ title, body, ok, danger }) {
  return new Promise((resolve) => {
    let answered = false;
    openDialog(`<form class="dlg" method="dialog"><h2>${title}</h2><p>${body}</p><div class="actions"><button type="button" class="btn" data-close>Huỷ</button><button class="btn ${danger ? 'danger' : 'primary'}" autofocus>${ok}</button></div></form>`, () => { answered = true; dlg.close(); resolve(true); });
    dlg.addEventListener('close', () => { if (!answered) resolve(false); }, { once: true });
  });
}
function projectDialog(p, after) {
  const cur = p ? p.color : COLORS.find((c) => !projects().some((x) => x.color === c)) || 'c1';
  openDialog(`<form class="dlg"><h2>${p ? 'Sửa dự án' : 'Dự án mới'}</h2>
<label style="display:flex;flex-direction:column;gap:8px;font:var(--type-label-m)">Tên dự án<input class="field" name="name" required maxlength="120" autofocus value="${p ? esc(p.name) : ''}" autocomplete="off"></label>
<div class="dates"><label style="display:flex;flex-direction:column;gap:8px;font:var(--type-label-m)">Bắt đầu<input class="field" type="date" name="start" value="${p && p.start ? p.start : ''}"></label><label style="display:flex;flex-direction:column;gap:8px;font:var(--type-label-m)">Kết thúc<input class="field" type="date" name="end" value="${p && p.end ? p.end : ''}"></label></div>
<p class="caption" style="margin-top:-8px">Không bắt buộc. Để trống nếu dự án không có thời hạn.</p>
<fieldset style="border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:8px"><legend style="font:var(--type-label-m);padding:0;margin-bottom:8px">Màu</legend><div class="swatches">${COLORS.map((c, i) => `<label><input type="radio" name="color" value="${c}" ${c === cur ? 'checked' : ''} aria-label="Màu ${i + 1}"><span style="background:var(--${c})"></span></label>`).join('')}</div></fieldset>
<p class="err" id="perr" hidden></p>
<div class="actions"><button type="button" class="btn" data-close>Huỷ</button><button class="btn primary">${p ? 'Lưu' : 'Tạo dự án'}</button></div></form>`, (fd) => {
    const name = String(fd.get('name') || '').trim();
    if (!name) return;
    if (projects().some((x) => x !== p && norm(x.name) === norm(name))) { const e = $('#perr', dlg); e.hidden = false; e.textContent = 'Đã có dự án cùng tên.'; return; }
    const start = String(fd.get('start') || '') || null, end = String(fd.get('end') || '') || null;
    if (start && end && end < start) { const e = $('#perr', dlg); e.hidden = false; e.textContent = 'Ngày kết thúc phải sau ngày bắt đầu.'; return; }
    let target = p;
    if (p) { p.name = name; p.color = fd.get('color'); } else target = makeProject(name, fd.get('color'));
    target.start = start; target.end = end; touch(target);
    dlg.close();
    if (after) after(target); else { ui.projectId = target.id; commit(); go('du-an/' + target.id); }
  });
}
async function deleteProject(p) {
  const n = alive().filter((t) => t.projectId === p.id).length;
  const ok = await confirmDialog({ title: `Xoá dự án “${esc(p.name)}”?`, body: n ? `${n} việc trong dự án vẫn được giữ lại, chỉ không còn thuộc dự án nào.` : 'Dự án đang trống.', ok: 'Xoá dự án', danger: true });
  if (!ok) return;
  p.deletedAt = nowIso(); touch(p);
  for (const t of db.tasks) if (t.projectId === p.id) { t.projectId = null; touch(t); }
  ui.projectId = null;
  commit(); go('du-an');
  toast(`Đã xoá dự án “${p.name}”`);
}

/* ------------------------------------------------------------------ menu */
const menu = $('#menu'), menuBtn = $('#menu-btn');
let menuCtx = null;
function openMenu(items, anchor) {
  menu.innerHTML = items;
  menu.hidden = false;
  if (anchor && anchor !== menuBtn) {
    const r = anchor.getBoundingClientRect();
    menu.style.top = Math.min(r.bottom + 6, innerHeight - menu.offsetHeight - 12) + 'px';
    menu.style.right = Math.max(12, innerWidth - r.right) + 'px';
  } else { menu.style.top = ''; menu.style.right = ''; }
  menuCtx = anchor;
  anchor && anchor.setAttribute('aria-expanded', 'true');
  ($('.item', menu) || menu).focus();
}
function closeMenu() {
  if (menu.hidden) return;
  menu.hidden = true;
  if (menuCtx) { menuCtx.setAttribute('aria-expanded', 'false'); }
  menuCtx = null;
}
function appMenu() {
  const perm = 'Notification' in window ? Notification.permission : 'unsupported';
  const acct = session
    ? `<div class="acct"><span class="caption">Đồng bộ với tài khoản</span><strong>${esc(session.user?.email || '')}</strong><span class="caption">${esc(syncLabel())}</span></div><button class="item" role="menuitem" data-act="sync-now">Đồng bộ ngay</button><button class="item" role="menuitem" data-act="password">Đổi mật khẩu</button><button class="item" role="menuitem" data-act="logout">Đăng xuất</button>`
    : `<button class="item" role="menuitem" data-act="login">Đăng nhập</button>`;
  openMenu(`${acct}<div class="sep"></div>
${perm === 'default' ? '<button class="item" role="menuitem" data-act="notify">Bật thông báo nhắc việc</button>' : ''}
${perm === 'denied' ? '<div class="meta">Thông báo đang bị chặn trong cài đặt trình duyệt. Nhắc việc vẫn hiện trong app.</div>' : ''}
<button class="item" role="menuitem" data-act="export">Xuất dữ liệu (JSON)</button>
<button class="item" role="menuitem" data-act="import">Nhập dữ liệu (JSON)</button>
<a class="item" role="menuitem" href="#/da-xong" data-act="menu-close" style="text-decoration:none">Việc đã xong</a>
${ui.installEvt ? '<button class="item" role="menuitem" data-act="install">Cài Targit lên máy</button>' : ''}
<div class="sep"></div><div class="meta">Targit ${VERSION} · © derekdaydoi</div>`, menuBtn);
}
function taskMenu(id, anchor) {
  const t = taskById(id); if (!t) return;
  openMenu(`<button class="item" role="menuitem" data-act="dup" data-id="${id}">Nhân bản</button>
${t.projectId || t.due ? `<button class="item" role="menuitem" data-act="to-inbox" data-id="${id}">Chuyển về Ghi nhanh</button>` : ''}
<button class="item danger" role="menuitem" data-act="del" data-id="${id}">Xoá việc</button>`, anchor);
}

/* ------------------------------------------------------------------ toasts & banners */
function toast(msg, { action, kind } = {}) {
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast' + (kind === 'error' ? ' error' : '');
  el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button>${esc(action.label)}</button>` : ''}`;
  if (action) $('button', el).onclick = () => { el.remove(); action.fn(); };
  box.append(el);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => el.remove(), kind === 'error' ? 8000 : 5000);
}

/* ------------------------------------------------------------------ reminders */
function checkReminders() {
  const now = Date.now();
  for (const t of alive()) {
    if (isDone(t) || !t.due || !t.time || t.remind == null) continue;
    const at = new Date(`${t.due}T${t.time}:00`).getTime() - t.remind * 60000;
    const key = `${t.id}@${at}`;
    const snooze = db.meta.snoozed[t.id];
    const fire = (now >= at && now - at < 6 * 3600000 && !db.meta.reminded[key]) || (snooze && now >= snooze);
    if (!fire) continue;
    db.meta.reminded[key] = now;
    delete db.meta.snoozed[t.id];
    save();
    showReminder(t);
  }
  const cutoff = now - 30 * 864e5;
  for (const [k, v] of Object.entries(db.meta.reminded)) if (v < cutoff) delete db.meta.reminded[k];
}
function showReminder(t) {
  const body = `${t.title} lúc ${t.time}${t.due !== todayStr() ? ` ${dm(t.due)}` : ''}`;
  const box = $('#banners');
  const el = document.createElement('div');
  el.className = 'banner';
  el.setAttribute('role', 'status');
  el.innerHTML = `<div class="k">Nhắc việc · ${hm(nowIso())}<button class="icon-btn" aria-label="Đóng nhắc việc" data-x>${icon('close', 16)}</button></div><div class="t">${esc(body)}</div><div class="acts"><button class="btn small" data-open>Mở việc</button><button class="btn small" data-snooze>Hoãn 10 phút</button></div>`;
  $('[data-x]', el).onclick = () => el.remove();
  $('[data-open]', el).onclick = () => { el.remove(); openTask(t.id); };
  $('[data-snooze]', el).onclick = () => { db.meta.snoozed[t.id] = Date.now() + 600000; save(); el.remove(); toast('Sẽ nhắc lại sau 10 phút'); };
  box.append(el);
  if ('Notification' in window && Notification.permission === 'granted') {
    const opts = { body, tag: t.id, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png' };
    if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.ready.then((r) => r.showNotification('Targit', opts)).catch(() => {});
    else { try { new Notification('Targit', opts); } catch { /* ignore */ } }
  }
}

/* ------------------------------------------------------------------ export / import */
function exportJson() {
  const data = { app: 'targit', version: 1, exportedAt: nowIso(), projects: db.projects.filter((p) => !p.deletedAt), tasks: db.tasks.filter((t) => !t.deletedAt) };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `targit-${todayStr()}.json`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(`Đã xuất ${data.tasks.length} việc ra file JSON`);
}
async function importFile(file) {
  let data;
  try {
    if (file.size > 10 * 1024 * 1024) throw new Error('big');
    data = JSON.parse(await file.text());
    if (!data || !Array.isArray(data.tasks) || !Array.isArray(data.projects)) throw new Error('shape');
  } catch {
    toast('File JSON không hợp lệ. Dữ liệu cũ vẫn giữ nguyên.', { kind: 'error' });
    return;
  }
  const ps = data.projects.map(sanitizeProject).filter((p) => p && !p.deletedAt);
  const ts = data.tasks.map(sanitizeTask).filter((t) => t && !t.deletedAt);
  openDialog(`<form class="dlg"><h2>Nhập dữ liệu</h2><p>${esc(file.name)} · ${ts.length} việc, ${ps.length} dự án</p>
<label class="choice"><input type="radio" name="mode" value="merge" checked><span><b>Gộp vào</b><small>Thêm việc mới, cập nhật việc trùng mã, giữ việc hiện có.</small></span></label>
<label class="choice"><input type="radio" name="mode" value="replace"><span><b>Thay toàn bộ</b><small class="late">Dữ liệu hiện tại sẽ bị thay thế.</small></span></label>
<div class="actions"><button type="button" class="btn" data-close>Huỷ</button><button class="btn primary">Nhập</button></div></form>`, (fd) => {
    const mode = fd.get('mode');
    if (mode === 'replace') {
      const stamp = nowIso();
      for (const t of db.tasks) if (!t.deletedAt) { t.deletedAt = stamp; touch(t); }
      for (const p of db.projects) if (!p.deletedAt) { p.deletedAt = stamp; touch(p); }
    }
    for (const p of ps) { const i = db.projects.findIndex((x) => x.id === p.id); if (i >= 0) db.projects[i] = p; else db.projects.push(p); touch(p); }
    const known = new Set(db.projects.filter((p) => !p.deletedAt).map((p) => p.id));
    for (const t of ts) { if (t.projectId && !known.has(t.projectId)) t.projectId = null; const i = db.tasks.findIndex((x) => x.id === t.id); if (i >= 0) db.tasks[i] = t; else db.tasks.push(t); touch(t); }
    loadError = null;
    dlg.close();
    commit();
    toast(`Đã nhập ${ts.length} việc`);
  });
}

/* ------------------------------------------------------------------ supabase auth + sync */
let session = null;
try { session = JSON.parse(localStorage.getItem(SESSION) || 'null'); } catch { session = null; }
function setSession(s) {
  session = s;
  if (s) localStorage.setItem(SESSION, JSON.stringify(s)); else localStorage.removeItem(SESSION);
}
function syncLabel() {
  if (ui.sync === 'syncing') return 'Đang đồng bộ…';
  if (ui.sync === 'offline') return 'Đang offline, sẽ đồng bộ khi có mạng';
  if (ui.sync === 'error') return 'Lỗi đồng bộ: ' + ui.syncMsg;
  return db.meta.lastSync ? `Đã đồng bộ lúc ${hm(db.meta.lastSync)}` : 'Chưa đồng bộ';
}
async function api(path, { method = 'GET', body, headers = {}, token } = {}) {
  const h = { apikey: SUPA.key, 'Content-Type': 'application/json', ...headers };
  const tok = token || (session ? (await freshSession())?.access_token : null);
  if (tok) h.Authorization = 'Bearer ' + tok;
  const res = await fetch(SUPA.url + path, { method, headers: h, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!res.ok) {
    let msg = '';
    try { const j = await res.json(); msg = j.msg || j.message || j.error_description || j.error || ''; } catch { /* ignore */ }
    const e = new Error(msg || 'HTTP ' + res.status); e.status = res.status; throw e;
  }
  if (res.status === 204) return null;
  const txt = await res.text();
  return txt ? JSON.parse(txt) : null;
}
let refreshing = null;
async function freshSession() {
  if (!session) return null;
  if (session.expires_at * 1000 - Date.now() > 60000) return session;
  if (!refreshing) {
    refreshing = (async () => {
      try {
        const s = await api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: session.refresh_token }, token: '-' });
        setSession(toSession(s));
      } catch (e) {
        if (e.status === 400 || e.status === 401) { setSession(null); ui.sync = 'off'; toast('Phiên đăng nhập đã hết. Đăng nhập lại để tiếp tục đồng bộ.', { kind: 'error' }); render(); }
        throw e;
      } finally { refreshing = null; }
    })();
  }
  await refreshing;
  return session;
}
function toSession(s) {
  return { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: s.expires_at || Math.floor(Date.now() / 1000) + (s.expires_in || 3600), user: { id: s.user?.id, email: s.user?.email } };
}
const redirectUrl = () => location.origin + location.pathname;
async function afterLogin(s, quiet) {
  setSession(s);
  if (db.meta.userId && db.meta.userId !== s.user.id) {
    db = emptyDb();
  } else {
    for (const r of [...db.tasks, ...db.projects]) db.meta.dirty[r.id] = r.updatedAt;
  }
  db.meta.userId = s.user.id;
  db.meta.cursor = {};
  ui.firstPull = true;
  save();
  render();
  await sync();
  if (!quiet) toast(`Đã đăng nhập ${s.user.email}. Dữ liệu sẽ đồng bộ giữa các máy.`);
}
async function handleAuthRedirect() {
  const h = location.hash.slice(1);
  if (!h.includes('access_token=') && !h.includes('error_description=')) return false;
  const q = new URLSearchParams(h.replace(/^\/?/, ''));
  history.replaceState(null, '', location.pathname + '#/hom-nay');
  if (q.get('error_description')) { toast('Link không dùng được: ' + (/expired/i.test(q.get('error_description')) ? 'đã hết hạn. Hãy yêu cầu link mới.' : q.get('error_description')), { kind: 'error' }); return true; }
  try {
    const token = q.get('access_token');
    const user = await api('/auth/v1/user', { token });
    const recovery = q.get('type') === 'recovery';
    await afterLogin(toSession({ access_token: token, refresh_token: q.get('refresh_token'), expires_in: +q.get('expires_in') || 3600, expires_at: +q.get('expires_at') || 0, user }), recovery);
    if (recovery) passwordDialog(true);
    else if (q.get('type') === 'signup') toast('Đã xác nhận email. Bạn đã đăng nhập.');
  } catch (e) { toast('Đăng nhập không thành công: ' + e.message, { kind: 'error' }); }
  return true;
}
function authError(e) {
  const m = e.message || '';
  if (m === '__mismatch') return 'Hai mật khẩu không khớp.';
  if (e.status === 429 || /rate limit|too many/i.test(m)) return 'Thử quá nhiều lần. Đợi vài phút rồi thử lại.';
  if (/invalid login credentials|invalid_credentials/i.test(m)) return 'Email hoặc mật khẩu không đúng.';
  if (/not confirmed/i.test(m)) return 'Email chưa được xác nhận. Mở mail xác nhận của Targit rồi thử lại.';
  if (/already registered|already exists/i.test(m)) return 'Email này đã có tài khoản. Hãy đăng nhập.';
  if (/password/i.test(m) && /least|short|weak|characters/i.test(m)) return 'Mật khẩu quá yếu. Dùng ít nhất 8 ký tự.';
  if (/same.*password|different from the old/i.test(m)) return 'Mật khẩu mới phải khác mật khẩu cũ.';
  if (/valid email|invalid.*email/i.test(m)) return 'Email không hợp lệ.';
  if (!navigator.onLine) return 'Không có mạng. Kiểm tra kết nối rồi thử lại.';
  return 'Không thực hiện được: ' + m;
}
const fieldHtml = (label, attrs) => `<label style="display:flex;flex-direction:column;gap:8px;font:var(--type-label-m)">${label}<input class="field" ${attrs}></label>`;
const pwHtml = (label, name, auto, extra = '') => `<div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;align-items:center;font:var(--type-label-m);min-height:24px"><label for="pw-${name}">${label}</label>${name === 'password' ? '<button type="button" class="link-btn" style="min-height:32px" data-showpw aria-pressed="false">Hiện</button>' : ''}</div><input class="field" type="password" id="pw-${name}" name="${name}" required minlength="8" maxlength="72" autocomplete="${auto}" ${extra}></div>`;
function bindAuthDialog(onLink) {
  const show = $('[data-showpw]', dlg);
  if (show) show.onclick = () => {
    const on = show.getAttribute('aria-pressed') !== 'true';
    show.setAttribute('aria-pressed', String(on)); show.textContent = on ? 'Ẩn' : 'Hiện';
    $$('input[name^="password"]', dlg).forEach((i) => { i.type = on ? 'text' : 'password'; });
  };
  $$('[data-go]', dlg).forEach((b) => { b.onclick = () => onLink(b.dataset.go); });
}
async function runAuth(form, busy, fn) {
  const btn = $('.btn.primary', form), label = btn.textContent, err = $('#lerr', dlg);
  btn.disabled = true; btn.textContent = busy; err.hidden = true;
  try { await fn(); } catch (e) { err.hidden = false; err.textContent = authError(e); btn.disabled = false; btn.textContent = label; }
}
function loginDialog(mode = 'login', email = '') {
  const go = (m) => { const v = $('input[name="email"]', dlg); loginDialog(m, v ? v.value.trim() : email); };
  const emailField = fieldHtml('Email', `type="email" name="email" required autocomplete="email" value="${esc(email)}" ${email ? '' : 'autofocus'}`);
  const pwFocus = email ? 'autofocus' : '';
  if (mode === 'login') {
    openDialog(`<form class="dlg"><h2>Đăng nhập</h2><p>Đăng nhập để đồng bộ việc giữa các máy. Việc đang có trên máy này sẽ được đưa lên tài khoản.</p>
${emailField}${pwHtml('Mật khẩu', 'password', 'current-password', pwFocus)}
<div><button type="button" class="link-btn" style="padding:0" data-go="forgot">Quên mật khẩu?</button></div>
<p class="err" id="lerr" hidden></p><div class="actions"><button type="button" class="btn" data-close>Huỷ</button><button class="btn primary">Đăng nhập</button></div>
<p style="text-align:center">Chưa có tài khoản? <button type="button" class="link-btn" data-go="signup">Tạo tài khoản</button></p></form>`, (fd, form) => runAuth(form, 'Đang đăng nhập…', async () => {
      const s = await api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: String(fd.get('email')).trim(), password: String(fd.get('password')) }, token: '-' });
      dlg.close();
      await afterLogin(toSession(s));
    }));
  } else if (mode === 'signup') {
    openDialog(`<form class="dlg"><h2>Tạo tài khoản</h2><p>Mật khẩu ít nhất 8 ký tự. Targit gửi một mail để xác nhận email của bạn.</p>
${emailField}${pwHtml('Mật khẩu', 'password', 'new-password', pwFocus)}${pwHtml('Nhập lại mật khẩu', 'password2', 'new-password')}
<p class="err" id="lerr" hidden></p><div class="actions"><button type="button" class="btn" data-close>Huỷ</button><button class="btn primary">Tạo tài khoản</button></div>
<p style="text-align:center">Đã có tài khoản? <button type="button" class="link-btn" data-go="login">Đăng nhập</button></p></form>`, (fd, form) => runAuth(form, 'Đang tạo…', async () => {
      const em = String(fd.get('email')).trim(), pw = String(fd.get('password'));
      if (pw !== String(fd.get('password2'))) throw new Error('__mismatch');
      const r = await api('/auth/v1/signup?redirect_to=' + encodeURIComponent(redirectUrl()), { method: 'POST', body: { email: em, password: pw }, token: '-' });
      if (r && r.access_token) { dlg.close(); await afterLogin(toSession(r)); return; }
      if (r && Array.isArray(r.identities) && !r.identities.length) throw new Error('already registered');
      infoDialog('Kiểm tra email', `Targit đã gửi mail xác nhận tới ${esc(em)}. Bấm link trong mail để kích hoạt tài khoản, sau đó đăng nhập bằng mật khẩu vừa tạo.`, () => loginDialog('login', em));
    }));
  } else {
    openDialog(`<form class="dlg"><h2>Quên mật khẩu</h2><p>Nhập email của tài khoản. Targit gửi link để bạn đặt mật khẩu mới.</p>
${emailField}<p class="err" id="lerr" hidden></p><div class="actions"><button type="button" class="btn" data-go="login">Quay lại</button><button class="btn primary">Gửi link</button></div></form>`, (fd, form) => runAuth(form, 'Đang gửi…', async () => {
      const em = String(fd.get('email')).trim();
      await api('/auth/v1/recover?redirect_to=' + encodeURIComponent(redirectUrl()), { method: 'POST', body: { email: em }, token: '-' });
      infoDialog('Kiểm tra email', `Nếu ${esc(em)} có tài khoản Targit, bạn sẽ nhận được link đặt lại mật khẩu. Mở link trên máy muốn dùng.`, () => loginDialog('login', em));
    }));
  }
  bindAuthDialog(go);
}
function infoDialog(title, body, next) {
  openDialog(`<form class="dlg"><h2>${title}</h2><p>${body}</p><div class="actions"><button class="btn primary">Đã hiểu</button></div></form>`, () => { dlg.close(); if (next) next(); });
}
function passwordDialog(fromReset) {
  openDialog(`<form class="dlg"><h2>${fromReset ? 'Đặt mật khẩu mới' : 'Đổi mật khẩu'}</h2><p>${fromReset ? 'Bạn đã đăng nhập qua link. Đặt mật khẩu mới để lần sau đăng nhập.' : 'Mật khẩu mới dùng cho mọi máy.'}</p>
${pwHtml('Mật khẩu mới', 'password', 'new-password', 'autofocus')}${pwHtml('Nhập lại mật khẩu mới', 'password2', 'new-password')}
<p class="err" id="lerr" hidden></p><div class="actions"><button type="button" class="btn" data-close>${fromReset ? 'Để sau' : 'Huỷ'}</button><button class="btn primary">Lưu mật khẩu</button></div></form>`, (fd, form) => runAuth(form, 'Đang lưu…', async () => {
    const pw = String(fd.get('password'));
    if (pw !== String(fd.get('password2'))) throw new Error('__mismatch');
    await api('/auth/v1/user', { method: 'PUT', body: { password: pw } });
    dlg.close();
    toast('Đã lưu mật khẩu mới');
  }));
  bindAuthDialog(() => {});
}
async function logout() {
  const ok = await confirmDialog({ title: 'Đăng xuất?', body: 'Việc vẫn ở lại trên máy này. Thay đổi mới sẽ không đồng bộ cho tới khi bạn đăng nhập lại.', ok: 'Đăng xuất' });
  if (!ok) return;
  try { await api('/auth/v1/logout', { method: 'POST' }); } catch { /* ignore */ }
  setSession(null); ui.sync = 'off'; render(); toast('Đã đăng xuất');
}

const taskToRow = (t) => ({ id: t.id, project_id: t.projectId, title: t.title, notes: t.notes, due_date: t.due, due_time: t.time, remind_minutes: t.remind, priority: t.priority, status: t.status, labels: t.labels, subtasks: t.subtasks, sort_order: t.order, completed_at: t.completedAt, created_at: t.createdAt, deleted_at: t.deletedAt });
const projToRow = (p) => ({ id: p.id, name: p.name, color: p.color, start_date: p.start, end_date: p.end, sort_order: p.order, created_at: p.createdAt, deleted_at: p.deletedAt });
const rowToTask = (r) => sanitizeTask({ id: r.id, projectId: r.project_id, title: r.title, notes: r.notes, due: r.due_date, time: r.due_time, remind: r.remind_minutes, priority: r.priority, status: r.status, labels: r.labels, subtasks: r.subtasks, order: r.sort_order, completedAt: r.completed_at, createdAt: r.created_at, updatedAt: r.updated_at, deletedAt: r.deleted_at });
const rowToProj = (r) => sanitizeProject({ id: r.id, name: r.name, color: r.color, start: r.start_date, end: r.end_date, order: r.sort_order, createdAt: r.created_at, updatedAt: r.updated_at, deletedAt: r.deleted_at });

let syncing = null, syncTimer = 0;
function scheduleSync(delay = 1500) {
  if (!session) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => sync(), delay);
}
async function sync() {
  if (!session) return;
  if (!navigator.onLine) { ui.sync = 'offline'; return; }
  if (syncing) return syncing;
  syncing = (async () => {
    ui.sync = 'syncing';
    try {
      await push();
      const changed = await pull();
      db.meta.lastSync = nowIso();
      ui.sync = 'idle'; ui.syncMsg = '';
      const wasFirst = ui.firstPull;
      ui.firstPull = false;
      save();
      if (changed || wasFirst) render();
    } catch (e) {
      ui.sync = 'error'; ui.syncMsg = e.message;
      if (ui.firstPull) { ui.firstPull = false; render(); }
      if (e.status !== 401 && e.status !== 400) console.warn('Targit sync', e);
    } finally { syncing = null; }
  })();
  return syncing;
}
async function push() {
  const dirty = { ...db.meta.dirty };
  const ids = new Set(Object.keys(dirty));
  if (!ids.size) return;
  const ps = db.projects.filter((p) => ids.has(p.id));
  const ts = db.tasks.filter((t) => ids.has(t.id) && t.title);
  for (const t of db.tasks) if (ids.has(t.id) && !t.title) ids.delete(t.id);
  const known = new Set(db.projects.map((p) => p.id));
  const hdr = { Prefer: 'resolution=merge-duplicates,return=minimal' };
  for (let i = 0; i < ps.length; i += 200) await api('/rest/v1/projects?on_conflict=id', { method: 'POST', body: ps.slice(i, i + 200).map(projToRow), headers: hdr });
  for (let i = 0; i < ts.length; i += 200) await api('/rest/v1/tasks?on_conflict=id', { method: 'POST', body: ts.slice(i, i + 200).map((t) => ({ ...taskToRow(t), project_id: known.has(t.projectId) ? t.projectId : null })), headers: hdr });
  for (const id of ids) if (db.meta.dirty[id] === dirty[id]) delete db.meta.dirty[id];
}
async function pull() {
  let changed = false;
  for (const [table, list, conv] of [['projects', 'projects', rowToProj], ['tasks', 'tasks', rowToTask]]) {
    let cursor = db.meta.cursor[table] || '1970-01-01T00:00:00Z';
    for (;;) {
      const rows = await api(`/rest/v1/${table}?select=*&updated_at=gte.${encodeURIComponent(cursor)}&order=updated_at.asc&limit=500`);
      for (const r of rows) {
        if (db.meta.dirty[r.id]) continue;
        const rec = conv(r); if (!rec) continue;
        const arr = db[list];
        const i = arr.findIndex((x) => x.id === rec.id);
        if (i >= 0) { if (JSON.stringify(arr[i]) !== JSON.stringify(rec)) { arr[i] = rec; changed = true; } } else { arr.push(rec); changed = true; }
      }
      const last = rows.length ? rows[rows.length - 1].updated_at : cursor;
      if (rows.length < 500 || last === cursor) { cursor = last; break; }
      cursor = last;
    }
    db.meta.cursor[table] = cursor;
  }
  const old = Date.now() - 30 * 864e5;
  db.tasks = db.tasks.filter((t) => !(t.deletedAt && !db.meta.dirty[t.id] && Date.parse(t.deletedAt) < old));
  return changed;
}

/* ------------------------------------------------------------------ open / detail edits */
function openTask(id) {
  if (ui.selId !== id) dropDraft(ui.selId);
  ui.selId = id;
  render();
  const ta = $('#detail [data-field="title"]');
  if (ta) ta.focus({ preventScroll: true });
}
function closeDetail() {
  const id = ui.selId;
  dropDraft(id);
  ui.selId = null;
  render();
  const back = id && document.querySelector(`[data-key="row-${CSS.escape(id)}"]`);
  if (back) back.focus({ preventScroll: true });
}
let typingTimer = 0;
function onDetailInput(e) {
  const el = e.target;
  const t = taskById(ui.selId); if (!t) return;
  if (el.dataset.field === 'title' || el.dataset.field === 'notes') {
    const v = el.value;
    if (el.dataset.field === 'title') { if (!v.trim()) return; t.title = v.replace(/\s+/g, ' ').trim().slice(0, 500); }
    else t.notes = v.slice(0, 20000);
    touch(t); save();
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => { renderMainOnly(); scheduleSync(); }, 400);
  } else if (el.dataset.subTitle) {
    const s = t.subtasks.find((x) => x.id === el.dataset.subTitle);
    if (s && el.value.trim()) { s.title = el.value.trim().slice(0, 300); touch(t); save(); scheduleSync(); }
  }
}
// Refresh the lists behind the detail panel without touching the field being typed in.
function renderMainOnly() {
  const y = scrollY;
  render({ keepDetail: true });
  window.scrollTo(0, y);
}
function syncDueControls(t) {
  const time = $('#detail [data-field="time"]'), remind = $('#detail [data-field="remind"]');
  if (time) { time.disabled = !t.due; if (!t.due) time.value = ''; }
  if (remind) { remind.disabled = !t.time; remind.value = t.remind == null ? '' : String(t.remind); }
  const clear = $('#detail [data-act="due-quick"][data-when="none"]');
  if (clear) clear.hidden = !t.due;
}
function quickDue(when) {
  const now = new Date();
  if (when === 'today') return todayStr();
  if (when === 'tomorrow') return ymd(addDays(now, 1));
  if (when === 'monday') return ymd(addDays(mondayOf(now), 7));
  return null;
}
function onDetailChange(e) {
  const el = e.target;
  const t = taskById(ui.selId); if (!t) return;
  const f = el.dataset.field;
  if (f === 'due' || f === 'time') {
    // Chrome fires change on every typed segment ("0002" while typing a year): ignore partial dates and
    // never rebuild the panel here, or the field loses the digits being typed.
    if (f === 'due') {
      if (el.value && !/^(19|20|21)\d{2}-/.test(el.value)) return;
      t.due = el.value || null;
      if (!t.due) { t.time = null; t.remind = null; }
    } else {
      t.time = el.value || null;
      if (t.time && t.remind == null) t.remind = 15;
      if (!t.time) t.remind = null;
    }
    touch(t); save(); scheduleSync();
    syncDueControls(t);
    renderMainOnly();
    return;
  }
  if (f === 'remind') t.remind = el.value === '' ? null : +el.value;
  else if (f === 'projectId') {
    if (el.value === '__new') { el.value = t.projectId || ''; projectDialog(null, (p) => { t.projectId = p.id; touch(t); commit(); }); return; }
    t.projectId = el.value || null;
  } else return;
  touch(t); commit();
}

/* ------------------------------------------------------------------ reorder */
function listIds(list) { return $$(`[data-list="${list}"]`).map((li) => li.dataset.id); }
function moveTo(id, list, beforeId) {
  const ids = listIds(list).filter((x) => x !== id);
  const idx = beforeId ? ids.indexOf(beforeId) : ids.length;
  const prev = idx > 0 ? taskById(ids[idx - 1]) : null;
  const next = idx < ids.length ? taskById(ids[idx]) : null;
  const t = taskById(id);
  if (!t) return;
  t.order = prev && next ? (prev.order + next.order) / 2 : prev ? prev.order + 1 : next ? next.order - 1 : t.order;
  if (list === 'doing' || list === 'p-doing') { if (t.status !== 'done') t.status = 'doing'; }
  if (list === 'p-todo' && t.status === 'doing') t.status = 'todo';
  touch(t);
}
function keyboardMove(id, dir) {
  const li = document.querySelector(`[data-drop-row][data-id="${CSS.escape(id)}"]`);
  if (!li) return;
  const list = li.dataset.list;
  const ids = listIds(list);
  const i = ids.indexOf(id), j = i + dir;
  if (j < 0 || j >= ids.length) return;
  const before = dir < 0 ? ids[j] : ids[j + 1] || null;
  moveTo(id, list, before);
  commit();
}

/* ------------------------------------------------------------------ drag & drop (pointer based: mouse + touch via handle) */
let drag = null;
const ghost = $('#ghost');
document.addEventListener('pointerdown', (e) => {
  const h = e.target.closest('[data-drag]');
  if (!h || e.button !== 0) return;
  drag = { id: h.dataset.drag, x: e.clientX, y: e.clientY, active: false, target: null, pos: null };
});
document.addEventListener('pointermove', (e) => {
  if (!drag) return;
  if (!drag.active) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    const t = taskById(drag.id); if (!t) { drag = null; return; }
    drag.active = true;
    document.body.classList.add('dragging');
    ghost.textContent = t.title; ghost.hidden = false;
  }
  e.preventDefault();
  ghost.style.left = e.clientX + 12 + 'px';
  ghost.style.top = e.clientY + 12 + 'px';
  clearDropMarks();
  const el = document.elementFromPoint(e.clientX, e.clientY);
  const row = el && el.closest('[data-drop-row]');
  const day = el && el.closest('[data-drop-day]');
  const proj = el && el.closest('[data-drop-project]');
  const src = document.querySelector(`[data-drop-row][data-id="${CSS.escape(drag.id)}"]`);
  if (row && src && row.dataset.list === src.dataset.list && row.dataset.id !== drag.id) {
    const r = row.getBoundingClientRect();
    drag.pos = e.clientY < r.top + r.height / 2 ? 'before' : 'after';
    row.classList.add(drag.pos === 'before' ? 'drop-before' : 'drop-after');
    drag.target = { type: 'row', el: row };
  } else if (day) { day.classList.add('drop-hover'); drag.target = { type: 'day', el: day }; }
  else if (proj) { proj.classList.add('drop-hover'); drag.target = { type: 'proj', el: proj }; }
  else drag.target = null;
}, { passive: false });
function clearDropMarks() { $$('.drop-before,.drop-after,.drop-hover').forEach((x) => x.classList.remove('drop-before', 'drop-after', 'drop-hover')); }
function endDrag(e, cancel) {
  if (!drag) return;
  const d = drag; drag = null;
  ghost.hidden = true; document.body.classList.remove('dragging'); clearDropMarks();
  if (!d.active || cancel || !d.target) { if (d.active) suppressClick(); return; }
  suppressClick();
  const t = taskById(d.id); if (!t) return;
  if (d.target.type === 'row') {
    const row = d.target.el;
    let before = d.pos === 'before' ? row.dataset.id : null;
    if (d.pos === 'after') { const ids = listIds(row.dataset.list); before = ids[ids.indexOf(row.dataset.id) + 1] || null; if (before === d.id) before = ids[ids.indexOf(d.id) + 1] || null; }
    moveTo(d.id, row.dataset.list, before); commit();
  } else if (d.target.type === 'day') {
    const day = d.target.el.dataset.dropDay;
    if (t.due !== day) { t.due = day; touch(t); commit(); toast(`Đã dời “${t.title}” sang ${dm(day)}`); }
  } else if (d.target.type === 'proj') {
    const pid = d.target.el.dataset.dropProject || null;
    if (t.projectId !== pid) { t.projectId = pid; touch(t); commit(); const p = projById(pid); toast(p ? `Đã chuyển sang ${p.name}` : 'Đã bỏ khỏi dự án'); }
  }
}
let swallow = false;
function suppressClick() { swallow = true; setTimeout(() => { swallow = false; }, 50); }
document.addEventListener('pointerup', (e) => endDrag(e, false));
document.addEventListener('pointercancel', (e) => endDrag(e, true));
document.addEventListener('click', (e) => { if (swallow) { e.stopPropagation(); e.preventDefault(); swallow = false; } }, true);

/* ------------------------------------------------------------------ events */
document.addEventListener('click', async (e) => {
  if (!menu.hidden && !e.target.closest('#menu') && !e.target.closest('#menu-btn') && !e.target.closest('[data-act="task-menu"],[data-act="proj-menu"]')) closeMenu();
  const a = e.target.closest('[data-act]');
  if (!a) return;
  const act = a.dataset.act, id = a.dataset.id;
  const t = id ? taskById(id) : ui.selId ? taskById(ui.selId) : null;
  switch (act) {
    case 'toggle': toggleTask(id); break;
    case 'open': if (a.tagName === 'BUTTON') { e.stopPropagation(); openTask(id); } break;
    case 'close': closeDetail(); break;
    case 'add': newTask(addDefaults()); break;
    case 'add-day': newTask({ due: a.dataset.day }); break;
    case 'set': {
      const task = taskById(ui.selId); if (!task) break;
      const f = a.dataset.field, v = a.dataset.value;
      if (f === 'status') { if (v === 'done') setDone(task, true); else { task.status = v; task.completedAt = null; touch(task); } }
      else { task[f] = v; touch(task); }
      commit(); break;
    }
    case 'due-quick': {
      const task = taskById(ui.selId); if (!task) break;
      task.due = quickDue(a.dataset.when);
      if (!task.due) { task.time = null; task.remind = null; }
      touch(task); commit(); break;
    }
    case 'label-del': { const task = taskById(ui.selId); task.labels = task.labels.filter((l) => l !== a.dataset.label); touch(task); commit(); break; }
    case 'sub-toggle': { const task = taskById(ui.selId); const s = task.subtasks.find((x) => x.id === a.dataset.sub); s.done = !s.done; touch(task); commit(); break; }
    case 'sub-del': { const task = taskById(ui.selId); task.subtasks = task.subtasks.filter((x) => x.id !== a.dataset.sub); touch(task); commit(); break; }
    case 'task-menu': e.stopPropagation(); if (!menu.hidden && menuCtx === a) closeMenu(); else taskMenu(id, a); break;
    case 'dup': { closeMenu(); const c = sanitizeTask({ ...t, id: uid(), title: t.title + ' (bản sao)', status: t.status === 'done' ? 'todo' : t.status, completedAt: null, order: t.order + 0.5, createdAt: nowIso(), deletedAt: null, subtasks: t.subtasks.map((s) => ({ ...s, id: uid() })) }); db.tasks.push(c); touch(c); ui.selId = c.id; commit(); toast('Đã nhân bản'); break; }
    case 'to-inbox': closeMenu(); t.projectId = null; t.due = null; t.time = null; t.remind = null; touch(t); commit(); toast('Đã chuyển về Ghi nhanh'); break;
    case 'del': closeMenu(); removeTask(id); break;
    case 'proj-new': projectDialog(null); break;
    case 'proj-menu': {
      e.stopPropagation();
      openMenu(`<button class="item" role="menuitem" data-act="proj-edit" data-id="${id}">Sửa tên, thời gian và màu</button><button class="item danger" role="menuitem" data-act="proj-del" data-id="${id}">Xoá dự án</button>`, a);
      break;
    }
    case 'proj-edit': closeMenu(); projectDialog(projById(id)); break;
    case 'proj-del': closeMenu(); deleteProject(projById(id)); break;
    case 'proj-tab': ui.projTab = a.dataset.tab; render(); break;
    case 'filter-label': ui.projLabel = a.dataset.label; ui.projTab = 'all'; if (ui.view !== 'du-an') go('du-an'); else render(); break;
    case 'cal-mode': ui.calMode = a.dataset.mode; ui.calAnchor = ui.calDay; render(); break;
    case 'cal-prev': case 'cal-next': {
      const d = parseYmd(ui.calAnchor), dir = act === 'cal-prev' ? -1 : 1;
      const nd = ui.calMode === 'month' ? new Date(d.getFullYear(), d.getMonth() + dir, 1) : addDays(d, 7 * dir);
      ui.calAnchor = ymd(nd);
      ui.calDay = ui.calMode === 'month' ? (ymd(nd).slice(0, 7) === todayStr().slice(0, 7) ? todayStr() : ymd(nd)) : ymd(addDays(parseYmd(ui.calDay), 7 * dir));
      render(); break;
    }
    case 'cal-today': ui.calAnchor = ui.calDay = todayStr(); render(); break;
    case 'cal-day': if (!e.target.closest('.cchip')) { ui.calDay = a.dataset.day; render(); } break;
    case 'dash-range': ui.dashRange = +a.dataset.n; ui.hi = -1; render(); break;
    case 'clear-done': {
      const ds = alive().filter(isDone);
      if (!(await confirmDialog({ title: `Xoá ${ds.length} việc đã xong?`, body: 'Các việc này sẽ bị xoá khỏi mọi máy đang đồng bộ. Nên xuất JSON trước nếu muốn giữ lại.', ok: 'Xoá việc đã xong', danger: true }))) break;
      const stamp = nowIso();
      for (const x of ds) { x.deletedAt = stamp; touch(x); }
      commit();
      toast(`Đã xoá ${ds.length} việc`, { action: { label: 'Hoàn tác', fn: () => { for (const x of ds) { x.deletedAt = null; touch(x); } commit(); } } });
      break;
    }
    case 'login': closeMenu(); loginDialog(); break;
    case 'logout': closeMenu(); logout(); break;
    case 'password': closeMenu(); passwordDialog(false); break;
    case 'sync-now': closeMenu(); await sync(); toast(ui.sync === 'error' ? 'Lỗi đồng bộ: ' + ui.syncMsg : 'Đã đồng bộ', ui.sync === 'error' ? { kind: 'error' } : {}); break;
    case 'notify': closeMenu(); try { const r = await Notification.requestPermission(); toast(r === 'granted' ? 'Đã bật thông báo nhắc việc' : 'Thông báo chưa được bật. Nhắc việc vẫn hiện trong app.'); } catch { /* ignore */ } break;
    case 'export': closeMenu(); exportJson(); break;
    case 'import': closeMenu(); $('#import-file').click(); break;
    case 'install': closeMenu(); if (ui.installEvt) { ui.installEvt.prompt(); ui.installEvt = null; } break;
    case 'menu-close': closeMenu(); break;
    case 'reload': location.reload(); break;
    case 'dismiss-error': loadError = null; db = emptyDb(); save(); render(); break;
    default: break;
  }
});
menuBtn.addEventListener('click', (e) => { e.stopPropagation(); if (menu.hidden) appMenu(); else closeMenu(); });
menu.addEventListener('keydown', (e) => {
  const items = $$('.item', menu);
  const i = items.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
  if (e.key === 'Escape') { const c = menuCtx; closeMenu(); c && c.focus(); }
});
$('#scrim').addEventListener('click', closeDetail);
$('#import-file').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) importFile(f); });

document.addEventListener('submit', (e) => {
  const f = e.target;
  if (f.matches('[data-quick]')) {
    e.preventDefault();
    const inp = f.elements.q;
    const text = inp.value.trim(); if (!text) return;
    const k = f.dataset.quick;
    const t = createTask(text.slice(0, 500), k === 'project' ? { projectId: ui.projectId } : k === 'today' ? { due: todayStr() } : {});
    inp.value = '';
    commit();
    if (t) toast(`Đã thêm “${t.title}”`, { action: { label: 'Mở', fn: () => openTask(t.id) } });
    const again = $(`[data-key="quick-${k}"]`); again && again.focus();
  } else if (f.matches('[data-subform]')) {
    e.preventDefault();
    const v = f.elements.s.value.trim(); if (!v) return;
    const task = taskById(ui.selId);
    task.subtasks.push({ id: uid(), title: v.slice(0, 300), done: false }); touch(task); commit();
    const again = $('[data-key="sub-new"]'); again && again.focus();
  }
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.closest('#detail')) { onDetailChange(e); return; }
  const act = el.dataset.act;
  if (act === 'assign') {
    const t = taskById(el.dataset.id);
    if (el.value === '__new') { projectDialog(null, (p) => { t.projectId = p.id; touch(t); commit(); toast(`Đã xếp vào ${p.name}`); }); return; }
    if (el.value) { t.projectId = el.value; touch(t); commit(); toast(`Đã xếp vào ${projById(el.value).name}`); }
  }
  if (act === 'proj-label') { ui.projLabel = el.value; render(); }
  if (act === 'proj-prio') { ui.projPrio = el.value; render(); }
  if (act === 'proj-sort') { ui.projSort = el.value; render(); }
});
document.addEventListener('input', (e) => {
  if (e.target.closest('#detail')) onDetailInput(e);
  if (e.target.matches('[data-search]')) {
    ui.search = e.target.value;
    $$('[data-search]').forEach((i) => { if (i !== e.target) i.value = e.target.value; });
    render();
  }
});
document.addEventListener('keydown', (e) => {
  const tag = (e.target.tagName || '').toLowerCase();
  const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
  if (e.target.matches('[data-act="label-add"]') && e.key === 'Enter') {
    e.preventDefault();
    const v = e.target.value.trim().toLowerCase().replace(/^@/, '').slice(0, 40);
    const task = taskById(ui.selId);
    if (v && task && !task.labels.includes(v)) { task.labels.push(v); touch(task); commit(); }
    const again = $('[data-key="d-label"]'); if (again) { again.value = ''; again.focus(); }
    return;
  }
  if (e.target.matches('[data-search]') && e.key === 'Escape') { e.target.value = ''; ui.search = ''; render(); e.target.blur(); return; }
  if (e.target.matches('.row-main') && e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); keyboardMove(e.target.dataset.id, e.key === 'ArrowUp' ? -1 : 1); return; }
  if (e.key === 'Escape') {
    if (dlg.open) return;
    if (!menu.hidden) { closeMenu(); return; }
    if (drag) { endDrag(e, true); return; }
    if (ui.selId) { closeDetail(); return; }
  }
  if (typing || e.ctrlKey || e.metaKey || e.altKey || dlg.open) return;
  if (e.key === '/') { e.preventDefault(); focusSearch(); }
  else if (e.key === 'n' || e.key === 'N') { e.preventDefault(); newTask(addDefaults()); }
  else if (/^[1-6]$/.test(e.key)) go(VIEWS[+e.key - 1].id);
});
function focusSearch() {
  const wide = $('#search-wide');
  if (getComputedStyle(wide).display !== 'none') { $('input', wide).focus(); return; }
  const row = $('#search-row'); row.hidden = false; $('#search-toggle').setAttribute('aria-expanded', 'true'); $('input', row).focus();
}
$('#search-toggle').addEventListener('click', () => {
  const row = $('#search-row');
  const open = row.hidden;
  row.hidden = !open;
  $('#search-toggle').setAttribute('aria-expanded', String(open));
  if (open) $('input', row).focus(); else { ui.search = ''; $$('[data-search]').forEach((i) => { i.value = ''; }); render(); }
});

// dashboard hover (event delegation on the trend svg)
document.addEventListener('pointermove', (e) => {
  const svg = e.target.closest && e.target.closest('svg[data-trend]');
  if (!svg) { if (ui.hi >= 0 && ui.view === 'tong-quan' && !e.target.closest('.chart')) { ui.hi = -1; refreshTrend(); } return; }
  const r = svg.getBoundingClientRect();
  const n = +svg.dataset.trend;
  const x = (e.clientX - r.left) / r.width * 800;
  const L = +svg.dataset.l;
  const i = Math.floor((x - L) / ((800 - L) / n));
  const hi = i >= 0 && i < n ? i : -1;
  if (hi !== ui.hi) { ui.hi = hi; refreshTrend(); }
});
function refreshTrend() {
  const box = $('#main .chart');
  if (!box || ui.view !== 'tong-quan') return;
  const tr = trendSvg(dashData());
  const tmp = document.createElement('div'); tmp.innerHTML = tr.html;
  box.replaceWith(tmp.querySelector('.chart'));
}

window.addEventListener('hashchange', route);
window.addEventListener('online', () => { ui.sync = 'idle'; sync(); });
window.addEventListener('offline', () => { ui.sync = 'offline'; });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { sync(); render(); } });
window.addEventListener('storage', (e) => { if (e.key === STORE) { load(); render(); } });
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ui.installEvt = e; });
let lastWidthClass = isPhone() + ':' + isTwoCol();
window.addEventListener('resize', () => {
  const now = isPhone() + ':' + isTwoCol();
  if (now !== lastWidthClass) { lastWidthClass = now; render(); }
});

/* ------------------------------------------------------------------ boot */
load();
const authed = await handleAuthRedirect();
route();
if (session && !authed) sync();
setInterval(checkReminders, 30000);
setTimeout(checkReminders, 1500);
setInterval(() => { if (session && document.visibilityState === 'visible') sync(); }, 60000);
let lastDay = todayStr();
setInterval(() => { if (todayStr() !== lastDay) { lastDay = todayStr(); render(); } }, 60000);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // sw.js serves the cached app at once and fetches the new one in the background; offer a reload when it changed.
  let offered = false;
  const checkUpdate = async () => {
    if (offered || !('caches' in window)) return;
    const marker = new URL('__updated', location.href.split('#')[0].replace(/[^/]*$/, '')).href;
    if (!(await caches.match(marker))) return;
    offered = true;
    for (const k of await caches.keys()) (await caches.open(k)).delete(marker);
    toast('Targit có bản mới.', { action: { label: 'Tải lại', fn: () => location.reload() } });
  };
  navigator.serviceWorker.addEventListener('message', (e) => { if (e.data === 'targit-updated') checkUpdate(); });
  setTimeout(checkUpdate, 2500);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdate(); });
}
window.targit = { db: () => db, ui };
