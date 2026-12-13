(() => {
const $ = (s, r = document) => r.querySelector(s);
const view = $('#view'), title = $('#title'), btnBack = $('#btnBack');
const store = {
  get(k, d) { try { const v = localStorage.getItem('hm_' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { localStorage.setItem('hm_' + k, JSON.stringify(v)); }
};
const today = () => new Date().toISOString().slice(0, 10);
const ICONS = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  moon: '<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>',
  star: '<path d="M12 2l2.6 6.4L21 9l-5 4.5L17.5 20 12 16.5 6.5 20 8 13.5 3 9l6.4-.6z"/>',
  mosque: '<path d="M4 21V12a8 8 0 0 1 16 0v9M12 4V1M9 21v-5a3 3 0 0 1 6 0v5"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  book: '<path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z"/>',
  heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>',
  quran: '<path d="M5 3h12a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2zM9 8h6M9 12h6"/>',
  shield: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/>',
  key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v4"/>',
  fort: '<path d="M3 21V8h4v3h3V8h4v3h3V8h4v13zM10 21v-5h4v5"/>'
};
const svg = n => `<svg viewBox="0 0 24 24">${ICONS[n]}</svg>`;
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 1600); };
const buzz = (ms = 15) => { if (store.get('vib', true) && navigator.vibrate) navigator.vibrate(ms); };

// ===== الإعدادات والثيم =====
let theme = store.get('theme', 'auto');
function applyTheme() {
  const dark = theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]').content = dark ? '#0d1714' : '#0f6b5c';
  document.documentElement.style.setProperty('--fs', store.get('fs', 26) + 'px');
}
$('#btnTheme').onclick = () => { theme = { auto: 'light', light: 'dark', dark: 'auto' }[theme]; store.set('theme', theme); applyTheme(); toast({ auto: 'تلقائي', light: 'الوضع النهاري', dark: 'الوضع الليلي' }[theme]); };
applyTheme();

// ===== التقدم اليومي =====
function prog() { const p = store.get('prog', {}); if (p.d !== today()) return { d: today() }; return p; }
const getCount = (cat, i) => (prog()[cat] || {})[i] || 0;
function setCount(cat, i, v) { const p = prog(); p[cat] = p[cat] || {}; p[cat][i] = v; store.set('prog', p); }
function catPct(cat) { const l = D[cat]; let d = 0; l.forEach((z, i) => { if (getCount(cat, i) >= z.n) d++; }); return Math.round(d / l.length * 100); }
function streakTouch() { const s = store.get('streak', { last: '', n: 0 }); if (s.last === today()) return; const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10); s.n = s.last === y ? s.n + 1 : 1; s.last = today(); store.set('streak', s); }

// ===== المفضلة =====
const favs = () => store.get('favs', []);
const isFav = k => favs().includes(k);
function toggleFav(k) { let f = favs(); f = f.includes(k) ? f.filter(x => x !== k) : [...f, k]; store.set('favs', f); }

// ===== الصوت =====
let au = null, playing = null;
function stopAudio() { if (au) { au.onended = null; au.pause(); au = null; } try { speechSynthesis.cancel(); } catch { } if (playing) { playing.textContent = '▶'; playing = null; } }
const pad = (n, l) => String(n).padStart(l, '0');
function playItem(z, btn) {
  if (playing === btn) { stopAudio(); return; }
  stopAudio(); playing = btn; btn.textContent = '■';
  if (z.a) {
    const rec = store.get('rec', 'Alafasy_128kbps'), files = [];
    z.a.forEach(([s, a, b]) => { for (let i = a; i <= b; i++) files.push(`audio/${rec}/${pad(s, 3)}${pad(i, 3)}.mp3`); });
    let k = 0;
    const next = () => { if (k >= files.length) { stopAudio(); return; } au = new Audio(files[k++]); au.onended = next; au.onerror = () => { toast('الملف الصوتي غير موجود — يُضاف عند بناء التطبيق'); stopAudio(); }; au.play().catch(() => { }); };
    next();
  } else {
    if (!window.speechSynthesis) { toast('القراءة الصوتية غير متاحة'); stopAudio(); return; }
    const u = new SpeechSynthesisUtterance(z.x.replace(/[۝]/g, '. ')); u.lang = 'ar-SA'; u.rate = 0.85; u.onend = stopAudio; speechSynthesis.speak(u);
  }
}

// ===== التنقل =====
let tab = 'home', stack = [];
function go(fn, t, back) { stack.push({ fn, t }); render(fn, t, back); }
function render(fn, t, back = true) { stopAudio(); title.textContent = t || 'حصن المسلم'; btnBack.classList.toggle('hidden', !back); view.innerHTML = ''; fn(view); window.scrollTo(0, 0); }
btnBack.onclick = () => { stack.pop(); const p = stack[stack.length - 1]; if (p) render(p.fn, p.t, stack.length > 1); else showTab(tab); };
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => showTab(b.dataset.tab));
function showTab(t) {
  tab = t; stack = [];
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  const m = { home: [pageHome, 'حصن المسلم'], adhkar: [v => pageCats(v, 'adhkar'), 'الأذكار والأدعية'], ruqyah: [v => pageCats(v, 'ruqyah'), 'الرقية الشرعية'], tasbih: [pageTasbih, 'المسبحة'], more: [pageMore, 'المفضلة والإعدادات'] }[t];
  render(m[0], m[1], false);
}

// ===== الصفحات =====
function catCard(c) {
  const b = document.createElement('button'); b.className = 'cat';
  b.innerHTML = `${svg(c.icon)}<b>${c.title}</b><small>${c.sub}</small>${c.daily ? `<div class="bar"><i style="width:${catPct(c.id)}%"></i></div>` : ''}`;
  b.onclick = () => go(v => pageList(v, c), c.title, true); return b;
}
function pageHome(v) {
  const h = new Date().getHours(), morning = h >= 3 && h < 15, c = CATS.find(x => x.id === (morning ? 'morning' : 'evening'));
  const greet = h < 12 ? 'صباح الخير والنور' : h < 18 ? 'طاب يومك بذكر الله' : 'مساء الخير والسكينة';
  const st = store.get('streak', { n: 0 });
  const idx = Math.floor(Date.now() / 864e5) % DAILY_POOL.length, dd = DAILY_POOL[idx];
  v.innerHTML = `<div class="hero"><h2>${greet}</h2><p>${morning ? 'حان وقت أذكار الصباح' : 'حان وقت أذكار المساء'} · إنجاز اليوم ${catPct(c.id)}% · أيام متتالية: ${st.n}</p><button class="go">ابدأ ${c.title}</button></div>
  <input class="search" id="q" placeholder="ابحث في الأذكار والأدعية…">
  <div id="res"></div>
  <div id="homeBody"><div class="sec">دعاء اليوم</div><div class="list" id="dd"></div><div class="sec">الأقسام</div><div class="grid" id="g"></div></div>`;
  $('.go', v).onclick = () => go(x => pageList(x, c), c.title, true);
  const g = $('#g', v); CATS.forEach(x => g.appendChild(catCard(x)));
  $('#dd', v).appendChild(card(dd, 'pool', idx, false));
  $('#q', v).oninput = e => {
    const q = norm(e.target.value); const res = $('#res', v), body = $('#homeBody', v);
    if (q.length < 2) { res.innerHTML = ''; body.style.display = ''; return; }
    body.style.display = 'none'; res.innerHTML = '<div class="list" id="rl"></div>';
    let n = 0; CATS.forEach(c => D[c.id].forEach((z, i) => { if (norm(z.t + z.x).includes(q) && n < 30) { n++; $('#rl', v).appendChild(card(z, c.id, i, true)); } }));
    if (!n) res.innerHTML = '<div class="empty">لا نتائج</div>';
  };
}
const norm = s => s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase();
function pageCats(v, g) {
  v.innerHTML = '<div class="grid"></div>';
  CATS.filter(c => c.g === g).forEach(c => $('.grid', v).appendChild(catCard(c)));
  if (g === 'ruqyah') v.insertAdjacentHTML('beforeend', `<div class="note"><b>تنبيه:</b> الرقية الشرعية قراءة للقرآن والأدعية الثابتة مع الاعتقاد بأن الشفاء بيد الله وحده. المحتوى هنا هو الآيات والرقى الثابتة التي يعتمد عليها الرقاة المعتبرون، وهو نصٌّ مكتوب. المتن لا يختلف بين راقٍ وآخر، وإنما تختلف الأصوات، ولا يمكن تضمين تسجيلات صوتية لقرّاء بعينهم دون إذنهم وبحجم كبير. استعن بالله وتوكل عليه، ولا غنى عن مراجعة الطبيب في الأمراض العضوية.</div>`);
}
function card(z, cat, i, counter = true) {
  const k = cat + ':' + i, el = document.createElement('div'); el.className = 'card';
  const n = z.n, cur = counter ? getCount(cat, i) : 0;
  el.innerHTML = `<h3>${esc(z.t)}</h3><div class="tx">${esc(z.x)}</div>${z.m ? `<div class="mn">${esc(z.m)}</div>` : ''}<div class="src">${esc(z.s)}</div>
  <div class="prog"><i></i></div>
  <div class="row">${counter ? `<button class="cnt"></button>` : `<div style="flex:1;color:var(--mute);font-size:13px">التكرار: ${n}</div>`}<button class="sm pl" title="${z.a ? 'تلاوة' : 'قراءة صوتية'}">▶</button><button class="sm fav ${isFav(k) ? 'on' : ''}">♥</button><button class="sm cp">⧉</button><button class="sm sh">⇪</button></div>`;
  const upd = c => { const b = $('.cnt', el); if (b) b.textContent = c >= n ? '✓ تم' : `${c} / ${n}`; $('.prog i', el).style.width = Math.min(100, c / n * 100) + '%'; el.classList.toggle('done', c >= n); };
  let c = cur; upd(c);
  if (counter) $('.cnt', el).onclick = () => { if (c >= n) { c = 0; } else { c++; buzz(c >= n ? 60 : 12); if (c >= n) { streakTouch(); } } setCount(cat, i, c); upd(c); };
  $('.pl', el).onclick = e => playItem(z, e.currentTarget);
  $('.fav', el).onclick = e => { toggleFav(k); e.target.classList.toggle('on'); toast(isFav(k) ? 'أُضيف للمفضلة' : 'أُزيل من المفضلة'); };
  const text = `${z.t}\n\n${z.x}\n\n(${z.s}) — تطبيق حصن المسلم`;
  $('.cp', el).onclick = () => { navigator.clipboard?.writeText(text); toast('تم النسخ'); };
  $('.sh', el).onclick = () => navigator.share ? navigator.share({ text }).catch(() => { }) : (navigator.clipboard?.writeText(text), toast('تم النسخ'));
  return el;
}
function pageList(v, c) {
  v.innerHTML = '<div class="tools"></div><div class="list"></div>';
  const tools = $('.tools', v), list = $('.list', v);
  const fsb = (l, d) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = l; b.onclick = () => { const f = Math.max(18, Math.min(44, store.get('fs', 26) + d)); store.set('fs', f); applyTheme(); }; tools.appendChild(b); };
  fsb('A+', 3); fsb('A−', -3);
  if (c.daily) { const r = document.createElement('button'); r.className = 'chip'; r.textContent = 'إعادة التصفير'; r.onclick = () => { const p = prog(); delete p[c.id]; store.set('prog', p); pageList(v, c); }; tools.appendChild(r); }
  if (c.g === 'ruqyah') {
    const r = document.createElement('button'); r.className = 'chip'; r.textContent = 'تمرير تلقائي'; let t = null;
    r.onclick = () => { if (t) { clearInterval(t); t = null; r.classList.remove('on'); } else { r.classList.add('on'); t = setInterval(() => scrollBy(0, 1), 40); } };
    tools.appendChild(r); window.addEventListener('touchstart', () => { if (t) { clearInterval(t); t = null; r.classList.remove('on'); } }, { once: true });
  }
  D[c.id].forEach((z, i) => list.appendChild(card(z, c.id, i, true)));
}
function pageTasbih(v) {
  let ph = store.get('tph', 0), target = store.get('ttarget', 33), n = 0, total = store.get('ttotal', 0);
  v.innerHTML = `<div class="tas"><select id="ph">${TASBIH.map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select>
  <div class="tas-phrase" id="pt"></div><button class="tas-btn" id="b">0</button>
  <div class="tools"><button class="chip" data-t="33">٣٣</button><button class="chip" data-t="100">١٠٠</button><button class="chip" data-t="1000">١٠٠٠</button><button class="chip" data-t="0">مفتوح</button><button class="chip" id="rs">تصفير</button></div>
  <div style="color:var(--mute)">إجمالي تسبيحاتك: <b id="tt">${total}</b></div></div>`;
  const b = $('#b', v), sel = $('#ph', v); sel.value = ph;
  const draw = () => { $('#pt', v).textContent = TASBIH[ph]; b.textContent = n; $('#tt', v).textContent = total; v.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', +x.dataset.t === target)); };
  sel.onchange = () => { ph = +sel.value; store.set('tph', ph); n = 0; draw(); };
  v.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { target = +x.dataset.t; store.set('ttarget', target); n = 0; draw(); });
  b.onclick = () => { n++; total++; store.set('ttotal', total); if (target && n >= target) { buzz(200); toast('أتممت ' + target); n = 0; } else buzz(10); draw(); };
  $('#rs', v).onclick = () => { n = 0; draw(); }; draw();
}
function pageMore(v) {
  const f = favs();
  v.innerHTML = `<div class="set"><label>الوضع<select id="th"><option value="auto">تلقائي</option><option value="light">نهاري</option><option value="dark">ليلي</option></select></label>
  <label>حجم الخط<input type="range" id="fs" min="18" max="44" value="${store.get('fs', 26)}"></label>
  <label>القارئ<select id="rc">${Object.entries(RECITERS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
  <label>الاهتزاز<input type="checkbox" id="vb" ${store.get('vib', true) ? 'checked' : ''}></label></div><div class="sec">المفضلة (${f.length})</div><div class="list" id="fl"></div>
  <div class="note">جميع الأذكار والأدعية في هذا التطبيق مأخوذة من القرآن الكريم ومما ثبت في الصحيحين وما صححه أهل العلم، مع ذكر المصدر. يعمل التطبيق دون إنترنت، ولا يحتوي على أي صور لذوات الأرواح. تقبّل الله منا ومنكم.</div>`;
  $('#th', v).value = theme; $('#th', v).onchange = e => { theme = e.target.value; store.set('theme', theme); applyTheme(); };
  $('#fs', v).oninput = e => { store.set('fs', +e.target.value); applyTheme(); };
  $('#rc', v).value = store.get('rec', 'Alafasy_128kbps'); $('#rc', v).onchange = e => store.set('rec', e.target.value);
  $('#vb', v).onchange = e => store.set('vib', e.target.checked);
  const fl = $('#fl', v); if (!f.length) fl.innerHTML = '<div class="empty">اضغط ♥ على أي ذكر ليظهر هنا</div>';
  f.forEach(k => { const [c, i] = k.split(':'); const z = c === 'pool' ? DAILY_POOL[i] : D[c]?.[i]; if (z) fl.appendChild(card(z, c, +i, false)); });
}

showTab('home');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
})();
