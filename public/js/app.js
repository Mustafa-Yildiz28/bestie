import { initStore, DEMO } from './store.js';
import { I } from './icons.js';
import { createScene, slotFor, MODES } from './scene.js';
import { quoteFor } from './quotes.js';

/* =========================================================
   Yardımcılar
   ========================================================= */
const $app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

const pad = n => String(n).padStart(2, '0');
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDay = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseDay(k); d.setDate(d.getDate() + n); return dayKey(d); };
// Hafta pazartesi başlar; anahtar o haftanın pazartesi tarihidir.
const weekKey = (d = new Date()) => { const m = new Date(d); m.setDate(m.getDate() - ((m.getDay() + 6) % 7)); return 'W' + dayKey(m); };
const monthKey = (d = new Date()) => `M${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const periodKey = type => type === 'daily' ? dayKey() : type === 'weekly' ? weekKey() : type === 'monthly' ? monthKey() : 'done';
const RENEW = {
  normal: { label: 'Yenilenmesin', sub: '', track: null },
  daily: { label: 'Her gün', sub: 'Her gece yenilenir', track: 'Bugün' },
  weekly: { label: 'Her hafta', sub: 'Her pazartesi yenilenir', track: 'Bu hafta' },
  monthly: { label: 'Her ay', sub: 'Her ayın 1\'inde yenilenir', track: 'Bu ay' },
};

const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
function fmtDay(k) {
  const t = dayKey();
  if (k === t) return 'Bugün';
  if (k === addDays(t, 1)) return 'Yarın';
  if (k === addDays(t, -1)) return 'Dün';
  const d = parseDay(k);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''}`;
}
const fmtDT = v => { const [d, t] = v.split('T'); return `${fmtDay(d)} ${(t || '').slice(0, 5)}`; };
const fullDate = k => parseDay(k).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' });

const AUTH_ERR = {
  'auth/invalid-credential': 'E-posta veya şifre hatalı.',
  'auth/wrong-password': 'E-posta veya şifre hatalı.',
  'auth/user-not-found': 'Bu e-postayla kayıtlı hesap yok.',
  'auth/email-already-in-use': 'Bu e-posta zaten kayıtlı. Giriş yapmayı dene.',
  'auth/weak-password': 'Şifre en az 6 karakter olmalı.',
  'auth/invalid-email': 'Geçerli bir e-posta yaz.',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Biraz sonra tekrar dene.',
  'auth/network-request-failed': 'İnternet bağlantısı yok gibi görünüyor.',
  'auth/missing': 'E-posta ve şifreyi doldur.',
};

/* =========================================================
   Durum
   ========================================================= */
const S = {
  ready: false, user: null, loaded: false,
  data: { lists: [], tasks: [], rules: [], journal: [] },
  view: lsGet('bestie-view', 'tasks'),
  listId: lsGet('bestie-list', null),
  sort: lsGet('bestie-sort', {}),
  showDone: {},
  detailId: null, dateEdit: null,
  journalDate: dayKey(),
  authMode: 'login',
  prevPct: {},
};
let store, unsub = null, pendingRender = false, lastDay = dayKey(), jTimer = null;

/* ---------- Veri yardımcıları ---------- */
const lists = () => [...S.data.lists].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
const listById = id => S.data.lists.find(l => l.id === id);
const taskById = id => S.data.tasks.find(t => t.id === id);
const listType = t => listById(t.listId)?.type || 'normal';
const isDone = t => !!t.doneKey && t.doneKey === periodKey(listType(t));
const topTasks = listId => S.data.tasks.filter(t => t.listId === listId && !t.parentId);
const subTasks = pid => S.data.tasks.filter(t => t.parentId === pid).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
const myOrder = (a, b) => (b.order ?? 0) - (a.order ?? 0);
// Aynı metin kontrolü: büyük/küçük harf ve fazla boşluk fark etmez ("Kitap okuma" = "kitap  OKUMA").
const norm = s => String(s || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr');
const dupTask = (title, listId, parentId = null, exceptId = null) =>
  S.data.tasks.some(t => t.id !== exceptId && t.listId === listId && (t.parentId || null) === parentId && norm(t.title) === norm(title));
const dupRule = (text, exceptId = null) => S.data.rules.some(r => r.id !== exceptId && norm(r.text) === norm(text));
const dupList = (name, exceptId = null) => S.data.lists.some(l => l.id !== exceptId && norm(l.name) === norm(name));

function sortTasks(arr, mode) {
  const dk = t => t.due || (t.at || '').slice(0, 10) || '9999';
  if (mode === 'date') arr.sort((a, b) => dk(a) < dk(b) ? -1 : dk(a) > dk(b) ? 1 : myOrder(a, b));
  else if (mode === 'star') arr.sort((a, b) => (b.starred ? 1 : 0) - (a.starred ? 1 : 0) || myOrder(a, b));
  else arr.sort(myOrder);
  return arr;
}

/* =========================================================
   Görünümler
   ========================================================= */
function render() {
  // Kullanıcı bir alana yazarken ekranı yeniden çizme; odaktan çıkınca çiz.
  const ae = document.activeElement;
  if (ae && ae !== document.body && $app.contains(ae) && ae.closest('[data-keep]')) { pendingRender = true; return; }
  pendingRender = false;

  if (!S.ready || (S.user && !S.loaded)) { $app.innerHTML = `<div class="splash"><div class="splash-title">Bestie</div><div class="muted">Yükleniyor…</div></div>`; scene.setDim(false); layoutScene(); return; }
  if (!S.user) { $app.innerHTML = authView(); scene.setDim(false); layoutScene(); scene.setProgress(.45, false); return; }

  const tabsScroll = document.getElementById('tabs')?.scrollLeft;
  $app.innerHTML = mainView();
  const tabs = document.getElementById('tabs');
  if (tabs) {
    if (tabsScroll != null) tabs.scrollLeft = tabsScroll;
    else tabs.querySelector('.tab.active')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  afterRender();
}
// Bir düğmeye basılırken odak kaybolursa, ekranı tıklama bittikten sonra yenile
// (yoksa basılan düğme tıklama sırasında yok olur).
let pointerDown = false;
document.addEventListener('pointerdown', () => { pointerDown = true; }, true);
document.addEventListener('pointerup', () => setTimeout(() => { pointerDown = false; if (pendingRender) render(); }, 0), true);
document.addEventListener('focusout', () => setTimeout(() => { if (pendingRender && !pointerDown) render(); }, 0));


function mainView() {
  const titles = { journal: 'Günlük', tasks: 'Görevler', rules: 'Kurallar' };
  const nav = [['journal', 'Günlük', I.book], ['tasks', 'Görevler', I.tasks], ['rules', 'Kurallar', I.rules]];
  const body = S.view === 'journal' ? journalView() : S.view === 'rules' ? rulesView() : tasksView();
  const fab = S.view === 'tasks' && lists().length ? `<button class="fab" data-act="new-task" aria-label="Görev ekle">${I.plus}</button>`
    : S.view === 'rules' && S.data.rules.length ? `<button class="fab" data-act="new-rule" aria-label="Kural ekle">${I.plus}</button>` : '';
  return `
  <header class="top">
    <span class="brand-sm">Bestie</span>
    <h1>${titles[S.view]}</h1>
    <button class="avatar" data-act="account" aria-label="Hesap">${esc((S.user.email || '?')[0].toUpperCase())}</button>
  </header>
  ${DEMO ? '<div class="demo">Demo modu · veriler yalnızca bu tarayıcıda saklanıyor</div>' : ''}
  ${S.view === 'tasks' ? quoteView() : ''}
  <main class="content">${body}</main>
  ${fab}
  <nav class="bottom">${nav.map(([v, l, ic]) => `
    <button class="nav-btn ${S.view === v ? 'on' : ''}" data-act="nav" data-v="${v}"><span class="nav-ic">${ic}</span><span>${l}</span></button>`).join('')}
  </nav>
  ${S.detailId ? detailView() : ''}`;
}

/* ---------- Görevler ---------- */
function tasksView() {
  const ls = lists();
  if (!ls.length) return `<div class="empty-state">${I.tasks}<p>Henüz listen yok.</p><button class="btn primary" data-act="new-list">Yeni liste oluştur</button></div>`;
  const cur = listById(S.listId) || ls[0];
  S.listId = cur.id;
  return `<div class="scene-gap"></div><section class="dock">${progressRow(cur)}${tabsView(ls, cur)}</section>` + listCard(cur);
}

function listProgress(l) {
  const ts = topTasks(l.id);
  const done = ts.filter(isDone).length, total = ts.length;
  return { done, total, pct: total ? done / total : 0, win: total > 0 && done === total };
}

function progressRow(l) {
  const { done, total, pct, win } = listProgress(l);
  const label = RENEW[l.type]?.track || l.name;
  const msg = !total ? 'Görev ekleyince yola çıkarım' : win ? 'Zirvedesin!' : `${done} / ${total}`;
  return `<div class="prog">
    <span class="prog-label">${esc(label)}</span>
    <span class="prog-bar"><span style="width:${(pct * 100).toFixed(1)}%"></span></span>
    <span class="prog-msg">${msg}</span>
  </div>`;
}

function quoteView() {
  const q = S.quote;
  if (!q) return '';
  return `<figure class="quote" title="${esc(q.s)}"><blockquote>“${esc(q.t)}”</blockquote><figcaption>${esc(q.a)} · ${esc(q.s)}</figcaption></figure>`;
}

function tabsView(ls, cur) {
  return `<div class="tabs" id="tabs">${ls.map(l => {
    const n = topTasks(l.id).filter(t => !isDone(t)).length;
    return `<button class="tab ${l.id === cur.id ? 'active' : ''}" data-act="tab" data-id="${l.id}">${esc(l.name)}${n ? `<span class="badge">${n}</span>` : ''}</button>`;
  }).join('')}<button class="tab add" data-act="new-list">${I.plus}<span>Yeni liste</span></button></div>`;
}

function listCard(l) {
  const sort = S.sort[l.id] || 'my';
  const ts = topTasks(l.id);
  const open = sortTasks(ts.filter(t => !isDone(t)), sort);
  const done = ts.filter(isDone).sort((a, b) => (b.doneAt || 0) - (a.doneAt || 0));
  const sub = RENEW[l.type]?.sub;
  const sortName = { my: '', date: 'Tarihe göre', star: 'Yıldızlılar önce' }[sort];
  return `
  <section class="card">
    <div class="card-head">
      <div><h2>${esc(l.name)}</h2>${sub || sortName ? `<div class="sub">${[sub, sortName].filter(Boolean).join(' · ')}</div>` : ''}</div>
      <div class="card-actions">
        <button class="icon-btn" data-act="sort" aria-label="Sırala">${I.sort}</button>
        <button class="icon-btn" data-act="list-menu" aria-label="Liste menüsü">${I.more}</button>
      </div>
    </div>
    ${open.length ? `<ul class="tasks">${open.map(taskRow).join('')}</ul>`
      : `<div class="empty">${done.length ? 'Hepsi tamam! 🎉' : 'Henüz görev yok. Sağ alttaki + ile ekle.'}</div>`}
    ${done.length ? `
      <button class="done-toggle" data-act="toggle-done">${S.showDone[l.id] ? I.chevDown : I.chevRight}<span>Tamamlananlar (${done.length})</span></button>
      ${S.showDone[l.id] ? `<ul class="tasks done">${done.map(taskRow).join('')}</ul>` : ''}` : ''}
  </section>`;
}

function chips(t, d) {
  const out = [];
  if (t.due) out.push(`<span class="chip ${!d && t.due < dayKey() ? 'late' : ''}">${I.calendar}${fmtDay(t.due)}</span>`);
  if (t.at) out.push(`<span class="chip ${!d && t.at.slice(0, 10) < dayKey() ? 'late' : ''}">${I.clock}${fmtDT(t.at)}</span>`);
  return out.length ? `<div class="meta">${out.join('')}</div>` : '';
}

function taskRow(t) {
  const d = isDone(t);
  const subs = d ? [] : subTasks(t.id);
  return `
  <li class="task ${d ? 'is-done' : ''}">
    <div class="row">
      <button class="check" data-act="check" data-id="${t.id}" aria-label="${d ? 'Geri al' : 'Tamamla'}">${d ? I.checkCircle : I.circle}</button>
      <div class="task-body" data-act="open" data-id="${t.id}">
        <div class="task-title">${esc(t.title) || '<span class="muted">(Başlıksız)</span>'}</div>
        ${t.details ? `<div class="task-details">${esc(t.details)}</div>` : ''}
        ${chips(t, d)}
      </div>
      <button class="star ${t.starred ? 'on' : ''}" data-act="star" data-id="${t.id}" aria-label="Yıldız">${t.starred ? I.starFill : I.star}</button>
      <button class="row-del" data-act="del" data-id="${t.id}" aria-label="Görevi sil">${I.trash}</button>
    </div>
    <div class="swipe-bg" aria-hidden="true">${I.trash}<span>Sil</span></div>
    ${subs.length ? `<ul class="subtasks">${subs.map(s => {
      const sd = isDone(s);
      return `<li class="row sub ${sd ? 'is-done' : ''}">
        <button class="check" data-act="check" data-id="${s.id}">${sd ? I.checkCircle : I.circle}</button>
        <div class="task-body" data-act="open" data-id="${s.id}"><div class="task-title">${esc(s.title) || '<span class="muted">(Başlıksız)</span>'}</div>${chips(s, sd)}</div>
      </li>`;
    }).join('')}</ul>` : ''}
  </li>`;
}

/* ---------- Görev detayı ---------- */
function detailView() {
  const t = taskById(S.detailId);
  if (!t) { S.detailId = null; return ''; }
  const d = isDone(t);
  const parent = t.parentId ? taskById(t.parentId) : null;
  const listSel = parent
    ? `<button class="parent-link" data-act="open" data-id="${parent.id}">${I.back}<span>${esc(parent.title) || '(Başlıksız)'}</span></button>`
    : `<label class="list-select"><select data-change="move">${lists().map(l => `<option value="${l.id}" ${l.id === t.listId ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select>${I.chevDown}</label>`;
  return `
  <div class="detail">
    <div class="detail-top">
      <button class="icon-btn" data-act="close-detail" aria-label="Geri">${I.back}</button>
      <div class="grow"></div>
      <button class="icon-btn star ${t.starred ? 'on' : ''}" data-act="star" data-id="${t.id}">${t.starred ? I.starFill : I.star}</button>
      <button class="icon-btn" data-act="detail-del" aria-label="Görevi sil">${I.trash}</button>
    </div>
    <div class="detail-body">
      ${listSel}
      <textarea class="title-input autosize" data-keep data-field="title" rows="1" placeholder="Başlık girin">${esc(t.title)}</textarea>
      <div class="drow">${I.notes}<textarea class="autosize" data-keep data-field="details" rows="1" placeholder="Ayrıntı ekle">${esc(t.details || '')}</textarea></div>
      <div class="drow">${I.target}${dateField(t, 'due', 'date', 'Son tarih ekle')}</div>
      <div class="drow">${I.clock}${dateField(t, 'at', 'datetime-local', 'Tarih/saat ekle')}</div>
      ${parent ? '' : `
      <div class="drow top">${I.subtask}
        <div class="grow">
          ${subTasks(t.id).map(s => `
            <div class="sub-edit ${isDone(s) ? 'is-done' : ''}">
              <button class="check" data-act="check" data-id="${s.id}">${isDone(s) ? I.checkCircle : I.circle}</button>
              <input data-keep data-sub="${s.id}" value="${esc(s.title)}" placeholder="Alt görev">
              <button class="icon-btn sm" data-act="sub-del" data-id="${s.id}" aria-label="Sil">${I.close}</button>
            </div>`).join('')}
          <input class="sub-add" data-keep placeholder="Alt görev ekle" enterkeyhint="done">
        </div>
      </div>`}
    </div>
    <div class="detail-foot">
      <button class="pill ${d ? 'ghost' : ''}" data-act="check" data-id="${t.id}">${d ? 'Tamamlanmadı olarak işaretle' : 'Tamamlandı yap'}</button>
    </div>
  </div>`;
}

function dateField(t, f, type, label) {
  const v = t[f];
  if (!v && S.dateEdit !== f) return `<button class="drow-btn" data-act="date-edit" data-f="${f}">${label}</button>`;
  return `<div class="date-wrap"><input type="${type}" class="date-input" data-field="${f}" value="${esc(v || '')}">
    ${v ? `<button class="icon-btn sm" data-act="date-clear" data-f="${f}" aria-label="Temizle">${I.close}</button>` : ''}</div>`;
}

/* ---------- Günlük ---------- */
function journalView() {
  const k = S.journalDate, today = dayKey();
  const e = S.data.journal.find(j => j.id === k);
  const big = k === today ? 'Bugün' : k === addDays(today, -1) ? 'Dün' : parseDay(k).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
  const editable = k >= addDays(today, -1);   // yalnızca bugün ve dün yazılabilir
  return `
  <section class="card journal">
    <div class="jhead">
      <button class="icon-btn" data-act="j-go" data-k="${addDays(k, -1)}" aria-label="Önceki gün">${I.chevLeft}</button>
      <button class="jdate" data-act="j-cal" aria-label="Tarih yazarak git"><div class="jbig">${big} ${I.calendar}</div><div class="sub">${fullDate(k)}</div></button>
      <button class="icon-btn" data-act="j-go" data-k="${addDays(k, 1)}" ${k >= today ? 'disabled' : ''} aria-label="Sonraki gün">${I.chevRight}</button>
    </div>
    <textarea id="jtext" data-keep data-k="${k}" ${editable ? '' : 'readonly'} placeholder="${!editable ? 'Bu güne bir şey yazılmamış.' : k === today ? 'Bugün neler oldu? Aklından neler geçiyor?' : 'Düne dair eklemek istediğin bir şey var mı?'}">${esc(e?.text || '')}</textarea>
    <div class="jfoot">
      ${editable ? `<span class="jstatus muted" id="jstatus">${e?.updatedAt ? 'Kaydedildi · ' + new Date(e.updatedAt).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : ''}</span>
      <button class="btn primary" data-act="j-save">Kaydet</button>`
      : `<span class="jlock">${I.book}<span>Geçmiş sayfalar yalnızca okunur. Sadece bugüne ve düne yazabilirsin.</span></span>`}
    </div>
  </section>
  ${k !== today ? `<button class="btn ghost wide" data-act="j-go" data-k="${today}">Bugüne dön</button>` : ''}`;
}

// Yazılan tarihi çözer: "22.04.2025", "22/4/2025", "22-04-25", "22 04 2025" veya yılsız "22.04" (bu yıl).
function parseTypedDate(str) {
  const m = String(str).trim().match(/^(\d{1,2})[.\/\-\s]+(\d{1,2})(?:[.\/\-\s]+(\d{2}|\d{4}))?$/);
  if (!m) return null;
  const d = +m[1], mo = +m[2];
  let y = m[3] ? +m[3] : new Date().getFullYear();
  if (y < 100) y += 2000;
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return dayKey(dt);
}
const toTyped = k => { const [y, m, d] = k.split('-'); return `${d}.${m}.${y}`; };

async function goToTypedDate() {
  saveJournal();
  const v = await openModal({
    title: 'Tarihe git', ok: 'Git',
    text: 'Gün.Ay.Yıl şeklinde yaz. Örnek: 22.04.2025',
    fields: [{ name: 'date', value: toTyped(S.journalDate), placeholder: 'GG.AA.YYYY', inputmode: 'decimal', select: true }],
    validate: v => {
      const k = parseTypedDate(v.date);
      if (!k) return 'Tarihi anlayamadım. Örnek: 22.04.2025';
      if (k > dayKey()) return 'Gelecekteki bir güne gidemezsin.';
      return '';
    },
  });
  if (!v) return;
  S.journalDate = parseTypedDate(v.date);
  render(); scrollTo(0, 0);
}

function saveJournal() {
  clearTimeout(jTimer); jTimer = null;
  const ta = document.getElementById('jtext');
  if (!ta) return;
  const k = ta.dataset.k, text = ta.value;
  if (ta.readOnly || k < addDays(dayKey(), -1)) return;   // eski günler değiştirilemez
  const existing = S.data.journal.find(j => j.id === k);
  const st = document.getElementById('jstatus');
  const stamp = () => st && (st.textContent = 'Kaydedildi · ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }));
  if ((existing?.text || '') === text) { stamp(); return false; }
  if (text.trim()) store.set('journal', k, { text, updatedAt: Date.now() });
  else store.remove('journal', k);
  stamp();
  return true;
}

/* ---------- Kurallar ---------- */
const rulesSorted = () => [...S.data.rules].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
function rulesView() {
  const rs = rulesSorted();
  if (!rs.length) return `<div class="empty-state">${I.rules}<p>Kendine koyduğun kuralları buraya yaz.<br>Her gün göz atıp hatırla.</p><button class="btn primary" data-act="new-rule">İlk kuralı ekle</button></div>`;
  return `<section class="card"><ol class="rules">${rs.map((r, i) => `
    <li class="rule"><span class="rule-n">${i + 1}</span><div class="rule-text">${esc(r.text)}</div>
    <button class="icon-btn" data-act="rule-menu" data-id="${r.id}" aria-label="Kural menüsü">${I.more}</button></li>`).join('')}</ol></section>`;
}

/* ---------- Giriş ---------- */
function authView() {
  const reg = S.authMode === 'register';
  return `
  <div class="auth">
    <div class="auth-brand"><h1>Bestie</h1><p class="muted">Görevlerin, günlüğün ve kuralların tek yerde.</p></div>
    <form class="auth-card" id="authForm" novalidate>
      <div class="seg">
        <button type="button" class="${!reg ? 'on' : ''}" data-act="auth-mode" data-m="login">Giriş yap</button>
        <button type="button" class="${reg ? 'on' : ''}" data-act="auth-mode" data-m="register">Kayıt ol</button>
      </div>
      <label class="field"><span>E-posta</span><input name="email" type="email" autocomplete="email" inputmode="email" required></label>
      <label class="field"><span>Şifre</span><input name="pw" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" required></label>
      ${reg ? '<label class="field"><span>Şifre (tekrar)</span><input name="pw2" type="password" autocomplete="new-password" required></label>' : ''}
      <div class="auth-msg" id="authMsg"></div>
      <button class="btn primary wide" id="authBtn">${reg ? 'Hesap oluştur' : 'Giriş yap'}</button>
      ${reg ? '' : '<button type="button" class="link" data-act="forgot">Şifremi unuttum</button>'}
      ${DEMO ? '<p class="demo-note">Demo modu: Firebase ayarları henüz girilmedi. Herhangi bir e-posta ve şifreyle girebilirsin; veriler sadece bu tarayıcıda tutulur.</p>' : ''}
    </form>
  </div>`;
}

function authMsg(text, ok = false) {
  const m = document.getElementById('authMsg');
  if (m) { m.textContent = text; m.className = 'auth-msg ' + (ok ? 'ok' : 'err'); }
}

async function submitAuth(form) {
  const email = form.email.value.trim(), pw = form.pw.value;
  const reg = S.authMode === 'register';
  if (!email || !pw) return authMsg(AUTH_ERR['auth/missing']);
  if (reg && pw.length < 6) return authMsg(AUTH_ERR['auth/weak-password']);
  if (reg && pw !== form.pw2.value) return authMsg('Şifreler aynı değil.');
  const btn = document.getElementById('authBtn');
  btn.disabled = true; btn.textContent = 'Bekle…';
  try {
    if (reg) { await store.register(email, pw); seedDefaults(); }
    else { await store.login(email, pw); if (DEMO && !S.data.lists.length) seedDefaults(); }
  } catch (e) {
    authMsg(AUTH_ERR[e?.code] || 'Bir sorun oldu: ' + (e?.message || e));
    if (document.body.contains(btn)) { btn.disabled = false; btn.textContent = reg ? 'Hesap oluştur' : 'Giriş yap'; }
  }
}

function seedDefaults() {
  const now = Date.now();
  // Sabit kimlikler: iki kez çalışsa bile çift liste oluşmaz.
  store.set('lists', 'gunluk', { name: 'Günlük', type: 'daily', order: 0, createdAt: now });
  store.set('lists', 'haftalik', { name: 'Haftalık', type: 'weekly', order: 1, createdAt: now });
  S.listId = 'gunluk';
}

/* =========================================================
   Render sonrası: çöp adam animasyonu, otomatik boyut
   ========================================================= */
function afterRender() {
  syncScene();
  document.querySelectorAll('textarea.autosize').forEach(autosize);
  if (S.dateEdit) {
    const inp = document.querySelector(`.date-input[data-field="${S.dateEdit}"]`);
    if (inp) { inp.focus(); try { inp.showPicker(); } catch {} }
  }
}

// Seçili listenin ilerlemesini dağa yansıt; Günlük ve Kurallar'da sahne koyulaşır.
function layoutScene() {
  const ref = document.querySelector('.quote') || document.querySelector('.auth-brand') || document.querySelector('.top');
  const T = ref ? ref.getBoundingClientRect().bottom + scrollY + 18 : 140;
  const { fgY, s } = scene.layout(T);
  const gap = document.querySelector('.scene-gap');
  // kartlar, patikanın başlangıcının (ve yolcunun) hemen altından başlasın
  if (gap) gap.style.height = Math.max(40, fgY + 14 * s - (gap.getBoundingClientRect().top + scrollY)) + 'px';
}
let layoutTimer = 0;
addEventListener('resize', () => { clearTimeout(layoutTimer); layoutTimer = setTimeout(layoutScene, 80); });
document.fonts?.ready.then(() => layoutScene());

function syncScene() {
  layoutScene();
  scene.setDim(S.view !== 'tasks');
  const l = listById(S.listId) || lists()[0];
  if (!l) return scene.setProgress(0, false);
  const { pct, win } = listProgress(l);
  scene.setProgress(pct, win);
}

function autosize(el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; }

/* =========================================================
   Pencereler: modal, menü, bildirim
   ========================================================= */
function openModal({ title, text, fields = [], ok = 'Kaydet', cancel = 'İptal', danger = false, sheet = false, validate = null }) {
  return new Promise(resolve => {
    const root = document.createElement('div');
    root.className = 'modal-back' + (sheet ? ' sheet' : '');
    const field = f => {
      const lab = f.label ? `<span>${esc(f.label)}</span>` : '';
      if (f.type === 'select') return `<label class="field">${lab}<select name="${f.name}">${f.options.map(o => `<option value="${o.value}" ${o.value === f.value ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select></label>`;
      if (f.type === 'textarea') return `<label class="field">${lab}<textarea name="${f.name}" rows="${f.rows || 3}" placeholder="${esc(f.placeholder || '')}">${esc(f.value || '')}</textarea></label>`;
      return `<label class="field">${lab}<input name="${f.name}" value="${esc(f.value || '')}" placeholder="${esc(f.placeholder || '')}" ${f.inputmode ? `inputmode="${f.inputmode}"` : ''} ${f.select ? 'data-select' : ''} autocomplete="off" enterkeyhint="done"></label>`;
    };
    root.innerHTML = `<form class="modal">
      ${title ? `<h3>${esc(title)}</h3>` : ''}${text ? `<p class="muted">${esc(text)}</p>` : ''}
      ${fields.map(field).join('')}
      <div class="modal-err" role="alert"></div>
      <div class="modal-actions"><button type="button" class="btn ghost" data-x>${cancel}</button><button class="btn ${danger ? 'danger' : 'primary'}">${ok}</button></div>
    </form>`;
    const close = v => { root.remove(); document.removeEventListener('keydown', onKey); resolve(v); };
    const onKey = e => { if (e.key === 'Escape') close(null); };
    document.addEventListener('keydown', onKey);
    root.addEventListener('click', e => { if (e.target === root || e.target.closest('[data-x]')) close(null); });
    const form = root.querySelector('form'), err = root.querySelector('.modal-err');
    form.addEventListener('input', () => { err.textContent = ''; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(form));
      const msg = validate && validate(v);
      if (msg) { err.textContent = msg; form.querySelector('input, textarea')?.focus(); return; }
      close(v);
    });
    document.body.appendChild(root);
    setTimeout(() => { const el = root.querySelector('input, textarea'); el?.focus(); if (el?.dataset.select !== undefined) el.select(); }, 40);
  });
}
const confirmBox = (title, text, ok = 'Sil') => openModal({ title, text, ok, danger: true }).then(v => !!v);

function openMenu(anchor, items) {
  const back = document.createElement('div');
  back.className = 'menu-back';
  const r = anchor.getBoundingClientRect();
  back.innerHTML = `<div class="menu">${items.map((it, i) => it.header
    ? `<div class="menu-head">${esc(it.header)}</div>`
    : `<button data-i="${i}" class="${it.danger ? 'danger' : ''}" ${it.disabled ? 'disabled' : ''}>${esc(it.label)}</button>`).join('')}</div>`;
  document.body.appendChild(back);
  const m = back.firstElementChild;
  const top = Math.min(r.bottom + 4, innerHeight - m.offsetHeight - 8);
  m.style.top = Math.max(8, top) + 'px';
  m.style.left = Math.max(8, Math.min(r.right - m.offsetWidth, innerWidth - m.offsetWidth - 8)) + 'px';
  back.addEventListener('click', e => {
    const b = e.target.closest('button[data-i]');
    back.remove();
    if (b) items[+b.dataset.i].run?.();
  });
}

function toast(msg, action) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button>${esc(action.label)}</button>` : ''}`;
  if (action) t.querySelector('button').addEventListener('click', () => { t.remove(); action.run(); });
  document.body.appendChild(t);
  setTimeout(() => t.remove(), action ? 5000 : 2200);
}

// Onay sormadan siler; 5 saniye içinde "Geri al" ile aynen geri gelir.
function deleteWithUndo(id) {
  const t = taskById(id);
  if (!t) return;
  const saved = [t, ...subTasks(t.id)].map(x => ({ ...x }));
  if (S.detailId && saved.some(x => x.id === S.detailId)) S.detailId = t.parentId || null;
  deleteTask(id);
  render();
  toast(`"${t.title || 'Görev'}" silindi`, { label: 'Geri al', run: () => saved.forEach(({ id: sid, ...data }) => store.set('tasks', sid, data)) });
}

/* =========================================================
   İşlemler
   ========================================================= */
function toggleTask(id) {
  const t = taskById(id);
  if (!t) return;
  const done = isDone(t);
  store.update('tasks', id, done ? { doneKey: null, doneAt: null } : { doneKey: periodKey(listType(t)), doneAt: Date.now() });
}

function deleteTask(id) {
  subTasks(id).forEach(s => store.remove('tasks', s.id));
  store.remove('tasks', id);
}

async function newTask() {
  const l = listById(S.listId);
  if (!l) return;
  const v = await openModal({
    title: `${l.name} listesine görev ekle`, sheet: true, ok: 'Ekle',
    fields: [{ name: 'title', placeholder: 'Yeni görev' }, { name: 'details', type: 'textarea', rows: 2, placeholder: 'Ayrıntı ekle (isteğe bağlı)' }],
    validate: v => !v.title.trim() ? 'Görev adı boş olamaz.' : dupTask(v.title, l.id) ? 'Bu görev bu listede zaten var.' : '',
  });
  if (!v || !v.title.trim()) return;
  store.add('tasks', {
    listId: l.id, title: v.title.trim().replace(/\s+/g, ' '), details: v.details.trim(), starred: false,
    due: null, at: null, parentId: null, doneKey: null, doneAt: null, order: Date.now(), createdAt: Date.now(),
  });
}

async function newList() {
  const v = await openModal({ title: 'Yeni liste', ok: 'Oluştur', fields: [{ name: 'name', placeholder: 'Liste adı' }],
    validate: v => !v.name.trim() ? 'Liste adı boş olamaz.' : dupList(v.name) ? 'Bu isimde bir liste zaten var.' : '' });
  if (!v || !v.name.trim()) return;
  const order = Math.max(-1, ...S.data.lists.map(l => l.order ?? 0)) + 1;
  S.listId = store.add('lists', { name: v.name.trim(), type: 'normal', order, createdAt: Date.now() });
  lsSet('bestie-list', S.listId);
  render();
  toast('Yenilenme ayarı: ⋮ menüsü → Yenilenme');
}

async function setRenew(l) {
  const v = await openModal({
    title: 'Yenilenme', text: 'Yenilenen listelerde tamamlanan görevler, yeni dönem başlayınca tekrar yapılacaklara döner.',
    fields: [{ name: 'type', type: 'select', value: l.type || 'normal', options: Object.entries(RENEW).map(([value, r]) => ({ value, label: r.label + (r.sub ? ` (${r.sub.toLowerCase()})` : '') })) }],
  });
  if (!v || v.type === l.type) return;
  // Şu an tamamlanmış görevler, yeni ayarda da tamamlanmış kalsın.
  const newKey = periodKey(v.type);
  S.data.tasks.filter(t => t.listId === l.id && isDone(t)).forEach(t => store.update('tasks', t.id, { doneKey: newKey }));
  store.update('lists', l.id, { type: v.type });
  delete S.prevPct[l.id];
  toast(`Yenilenme: ${RENEW[v.type].label}`);
}

async function newRule(rule) {
  const v = await openModal({
    title: rule ? 'Kuralı düzenle' : 'Yeni kural', ok: 'Kaydet',
    fields: [{ name: 'text', type: 'textarea', rows: 3, value: rule?.text || '', placeholder: 'Örn: Telefonu yatağa götürme' }],
    validate: v => !v.text.trim() ? 'Kural boş olamaz.' : dupRule(v.text, rule?.id) ? 'Bu kural zaten var.' : '',
  });
  if (!v || !v.text.trim()) return;
  if (rule) store.update('rules', rule.id, { text: v.text.trim() });
  else store.add('rules', { text: v.text.trim(), order: Math.max(-1, ...S.data.rules.map(r => r.order ?? 0)) + 1, createdAt: Date.now() });
}

function moveRule(id, dir) {
  const rs = rulesSorted(), i = rs.findIndex(r => r.id === id), j = i + dir;
  if (j < 0 || j >= rs.length) return;
  rs.forEach((r, k) => { if (r.order !== k) store.update('rules', r.id, { order: k }); });
  store.update('rules', rs[i].id, { order: j });
  store.update('rules', rs[j].id, { order: i });
}

const actions = {
  nav: b => { S.view = b.dataset.v; S.detailId = null; lsSet('bestie-view', S.view); render(); scrollTo(0, 0); },
  tab: b => { S.listId = b.dataset.id; lsSet('bestie-list', S.listId); render(); },
  'new-list': newList,
  'new-task': newTask,
  'new-rule': () => newRule(),
  sort: () => {
    const order = ['my', 'date', 'star'];
    const cur = S.sort[S.listId] || 'my';
    const next = order[(order.indexOf(cur) + 1) % order.length];
    S.sort[S.listId] = next; lsSet('bestie-sort', S.sort);
    toast({ my: 'Sıralama: Sıralamam', date: 'Sıralama: Tarih', star: 'Sıralama: Yıldızlılar önce' }[next]);
    render();
  },
  'list-menu': b => {
    const l = listById(S.listId);
    if (!l) return;
    const done = topTasks(l.id).filter(isDone);
    openMenu(b, [
      { label: 'Listeyi yeniden adlandır', run: async () => {
        const v = await openModal({ title: 'Listeyi yeniden adlandır', fields: [{ name: 'name', value: l.name }],
          validate: v => !v.name.trim() ? 'Liste adı boş olamaz.' : dupList(v.name, l.id) ? 'Bu isimde bir liste zaten var.' : '' });
        if (v && v.name.trim()) store.update('lists', l.id, { name: v.name.trim() });
      } },
      { label: `Yenilenme: ${RENEW[l.type]?.label || 'Yenilenmesin'}`, run: () => setRenew(l) },
      { label: 'Tamamlanan görevleri sil', disabled: !done.length || l.type !== 'normal', run: async () => {
        if (await confirmBox('Tamamlananlar silinsin mi?', `${done.length} görev kalıcı olarak silinecek.`)) done.forEach(t => deleteTask(t.id));
      } },
      { label: 'Listeyi sil', danger: true, run: async () => {
        const n = topTasks(l.id).length;
        if (await confirmBox(`"${l.name}" silinsin mi?`, n ? `İçindeki ${n} görev de silinecek.` : 'Bu işlem geri alınamaz.')) {
          topTasks(l.id).forEach(t => deleteTask(t.id));
          store.remove('lists', l.id);
          S.listId = null;
        }
      } },
    ]);
  },
  'toggle-done': () => { S.showDone[S.listId] = !S.showDone[S.listId]; render(); },
  check: b => toggleTask(b.dataset.id),
  star: b => { const t = taskById(b.dataset.id); if (t) store.update('tasks', t.id, { starred: !t.starred }); },
  open: b => { S.detailId = b.dataset.id; S.dateEdit = null; render(); },
  'close-detail': () => {
    const t = taskById(S.detailId);
    S.detailId = t?.parentId && taskById(t.parentId) ? t.parentId : null;
    S.dateEdit = null; render();
  },
  'detail-del': () => deleteWithUndo(S.detailId),
  del: b => deleteWithUndo(b.dataset.id),
  'date-edit': b => { S.dateEdit = b.dataset.f; render(); },
  'date-clear': b => { S.dateEdit = null; store.update('tasks', S.detailId, { [b.dataset.f]: null }); },
  'sub-del': b => store.remove('tasks', b.dataset.id),
  'j-cal': goToTypedDate,
  'j-save': () => { saveJournal(); toast('Günlük kaydedildi'); },
  'j-go': b => { saveJournal(); S.journalDate = b.dataset.k > dayKey() ? dayKey() : b.dataset.k; render(); scrollTo(0, 0); },
  'rule-menu': b => {
    const r = S.data.rules.find(x => x.id === b.dataset.id);
    if (!r) return;
    const rs = rulesSorted(), i = rs.indexOf(r);
    openMenu(b, [
      { label: 'Düzenle', run: () => newRule(r) },
      { label: 'Yukarı taşı', disabled: i === 0, run: () => moveRule(r.id, -1) },
      { label: 'Aşağı taşı', disabled: i === rs.length - 1, run: () => moveRule(r.id, 1) },
      { label: 'Sil', danger: true, run: async () => { if (await confirmBox('Kural silinsin mi?', r.text)) store.remove('rules', r.id); } },
    ]);
  },
  account: b => openMenu(b, [
    { header: S.user.email },
    { label: `Tema: ${S.pin ? MODES[S.pin].name + ' (sabit)' : 'Otomatik (saate göre)'}`, run: pickMode },
    { label: 'Çıkış yap', run: () => store.logout() },
  ]),
  'auth-mode': b => { S.authMode = b.dataset.m; render(); },
  forgot: async () => {
    const email = document.querySelector('#authForm [name=email]')?.value.trim();
    if (!email) return authMsg('Önce e-posta adresini yaz, sonra "Şifremi unuttum"a bas.');
    try { await store.resetPassword(email); authMsg('Şifre sıfırlama bağlantısı e-postana gönderildi.', true); }
    catch (e) { authMsg(AUTH_ERR[e?.code] || 'Gönderilemedi: ' + (e?.message || e)); }
  },
};

/* ---------- Sola kaydırarak sil ---------- */
let swipe = null, swallowClick = false;
document.addEventListener('pointerdown', e => {
  const row = e.target.closest('.task > .row');
  if (!row || e.pointerType === 'mouse' || e.target.closest('.check, .star')) return;
  swipe = { row, x: e.clientX, y: e.clientY, dx: 0, on: false };
});
document.addEventListener('pointermove', e => {
  if (!swipe) return;
  const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
  if (!swipe.on) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { swipe = null; return; }   // dikey kaydırma: sayfa kaysın
    if (dx < -12) { swipe.on = true; swipe.row.parentElement.classList.add('swiping'); }
    else return;
  }
  swipe.dx = Math.min(0, dx);
  swipe.row.style.transform = `translateX(${swipe.dx}px)`;
});
const endSwipe = () => {
  if (!swipe) return;
  const { row, dx, on } = swipe; swipe = null;
  if (!on) return;
  swallowClick = true; setTimeout(() => { swallowClick = false; }, 300);
  const li = row.parentElement;
  if (dx < -Math.min(110, row.offsetWidth * .3)) {
    row.style.transition = 'transform .18s ease-in'; row.style.transform = 'translateX(-110%)';
    const id = row.querySelector('[data-act=open]')?.dataset.id;
    setTimeout(() => deleteWithUndo(id), 170);
  } else {
    row.style.transition = 'transform .2s'; row.style.transform = '';
    setTimeout(() => { li.classList.remove('swiping'); row.style.transition = ''; }, 220);
  }
};
document.addEventListener('pointerup', endSwipe);
document.addEventListener('pointercancel', endSwipe);

/* ---------- Olay dinleyicileri ---------- */
document.addEventListener('click', e => {
  if (swallowClick) { e.preventDefault(); return; }
  const b = e.target.closest('[data-act]');
  if (!b || !$app.contains(b) || b.disabled) return;
  e.preventDefault();
  actions[b.dataset.act]?.(b);
});

document.addEventListener('submit', e => {
  if (e.target.id === 'authForm') { e.preventDefault(); submitAuth(e.target); }
});

document.addEventListener('change', e => {
  const el = e.target;
  if (!$app.contains(el)) return;
  if (el.id === 'jtext') return saveJournal();
  const t = taskById(S.detailId);
  if (!t) return;
  if (el.dataset.change === 'move') {
    if (dupTask(t.title, el.value, null, t.id)) { el.value = t.listId; return toast(`"${listById(el.value)?.name || 'Bu liste'}" listesinde aynı görev zaten var`); }
    const patch = { listId: el.value, doneKey: null, doneAt: null, order: Date.now() };
    store.update('tasks', t.id, patch);
    subTasks(t.id).forEach(s => store.update('tasks', s.id, { listId: el.value, doneKey: null, doneAt: null }));
    S.listId = el.value; lsSet('bestie-list', S.listId);
    toast(`"${listById(el.value)?.name}" listesine taşındı`);
  } else if (el.dataset.field) {
    const f = el.dataset.field;
    let v = el.value;
    if (f === 'title') {
      v = v.replace(/\s+/g, ' ').trim();
      if (v && dupTask(v, t.listId, t.parentId || null, t.id)) {
        el.value = t.title; autosize(el);
        return toast('Bu görev bu listede zaten var');
      }
    }
    if (f === 'details') v = v.trim();
    if ((t[f] || '') !== (v || '')) store.update('tasks', t.id, { [f]: v || null });
    if (f === 'due' || f === 'at') S.dateEdit = null;
  } else if (el.dataset.sub) {
    const s = taskById(el.dataset.sub), v = el.value.replace(/\s+/g, ' ').trim();
    if (!s) return;
    if (v && dupTask(v, s.listId, s.parentId, s.id)) { el.value = s.title; return toast('Bu alt görev zaten var'); }
    store.update('tasks', s.id, { title: v });
  }
});

document.addEventListener('input', e => {
  const el = e.target;
  if (el.classList.contains('autosize')) autosize(el);
  if (el.id === 'jtext') {
    const st = document.getElementById('jstatus');
    if (st) st.textContent = 'Kaydedilmedi…';
    clearTimeout(jTimer);
    jTimer = setTimeout(saveJournal, 700);
  }
});

document.addEventListener('keydown', e => {
  const el = e.target;
  if (e.key === 'Enter' && el.classList?.contains('title-input')) { e.preventDefault(); el.blur(); }
  if (e.key === 'Enter' && el.dataset?.sub !== undefined) { e.preventDefault(); el.blur(); }
  if (e.key === 'Enter' && el.classList?.contains('sub-add')) {
    e.preventDefault();
    const title = el.value.trim(), t = taskById(S.detailId);
    if (!title || !t) return;
    if (dupTask(title, t.listId, t.id)) return toast('Bu alt görev zaten var');
    store.add('tasks', { listId: t.listId, parentId: t.id, title, details: '', starred: false, due: null, at: null, doneKey: null, doneAt: null, order: Date.now(), createdAt: Date.now() });
    el.value = '';
  }
  if (e.key === 'Escape' && S.detailId && !document.querySelector('.modal-back, .menu-back')) actions['close-detail']();
});

// Gün/hafta değişince listeleri sıfırla (görünümü yenile).
/* ---------- Tema (mod) zamanlayıcısı ---------- */
function applyMode(force = false) {
  const slot = slotFor();
  const mode = S.pin || slot.mode;
  const key = mode + '@' + slot.id;
  if (!force && key === S.modeKey) return;
  S.modeKey = key;
  scene.setMode(mode);
  S.quote = quoteFor(mode, slot.id);
  const old = document.querySelector('.quote');
  if (old) { old.classList.add('fade'); setTimeout(render, 450); } else render();
}

async function pickMode() {
  const v = await openModal({
    title: 'Tema', ok: 'Uygula',
    text: 'Otomatikte tema saate göre değişir: 05–08 Şafak, 08–20 arası her 3 saatte Sis → Yağmur → Kar, 20–05 Gece.',
    fields: [{ name: 'mode', type: 'select', value: S.pin || 'auto', options: [{ value: 'auto', label: 'Otomatik (saate göre)' }, ...Object.entries(MODES).map(([value, m]) => ({ value, label: m.name + ' (sabit)' }))] }],
  });
  if (!v) return;
  S.pin = v.mode === 'auto' ? null : v.mode;
  lsSet('bestie-mode-pin', S.pin);
  applyMode(true);
}

function checkDay() {
  applyMode();
  const k = dayKey();
  if (k !== lastDay) {
    if (S.journalDate === lastDay) S.journalDate = k;
    lastDay = k; S.prevPct = {}; render();
  }
}
setInterval(checkDay, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkDay(); });
addEventListener('beforeunload', () => { if (jTimer) saveJournal(); });

/* =========================================================
   Başlat
   ========================================================= */
const scene = createScene(document.getElementById('scene'));
S.pin = MODES[lsGet('bestie-mode-pin', null)] ? lsGet('bestie-mode-pin', null) : null;

(async function start() {
  applyMode(true);
  try {
    store = await initStore();
  } catch (e) {
    $app.innerHTML = `<div class="splash"><p>Bestie başlatılamadı.</p><p class="muted">${esc(e?.message || e)}</p></div>`;
    return;
  }
  store.onAuth(user => {
    if (unsub) { unsub(); unsub = null; }
    S.user = user; S.ready = true; S.loaded = false; S.detailId = null; S.prevPct = {};
    S.data = { lists: [], tasks: [], rules: [], journal: [] };
    if (user) unsub = store.subscribe(user.uid, data => { S.data = data; S.loaded = true; render(); });
    render();
  });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
