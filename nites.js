/* nites.js — 🔎 นิเทศการสอน (PLC สู่ SLC) · โรงเรียนวัดแสนเกษม
 * ข้อมูล: แผ่น "นิเทศการสอน" ในไฟล์ระบบตารางสอน (อ่าน/แก้ผ่านระบบแจ้งเตือน a=nites / a=nitesset)
 * ครูทุกคนดูได้ · ผู้บริหาร (ตรวจรหัส) นำเข้าไฟล์ Word ทั้งภาคเรียน / เพิ่ม / แก้รายวัน / ลบ / เพิ่มภาคเรียน
 * ขึ้นปฏิทินงานโรงเรียนอัตโนมัติ · แจ้งเตือนครู + คู่ Buddy 18.00 น. ก่อนวันนิเทศ */
(function () {
  var NT = 'https://script.google.com/macros/s/AKfycbwskmmW5YzzBnZCTi5q0TkuHEgW6DnIvkvWmw64Ee8xlawg9mJRQ6cdM5c2_0YK9x_MWg/exec';
  var MAMMOTH = 'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js';
  var WD = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  var MS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  var MF = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  var ST = [['รอนิเทศ', '🕒', '#FFF3D6', '#8A5A00', '#F3C969'], ['นิเทศแล้ว', '✅', '#DDF6E8', '#17794A', '#86D3A8'], ['เลื่อน', '🔁', '#FFE4EE', '#B3245A', '#F2A1BF']];
  // สีตามกลุ่มสาระ: [คำค้น, ชื่อสั้น, พื้นอ่อน, ขอบ, สีเข้ม, ไอคอน]
  var GR = [[/ปฐมวัย|อนุบาล/, 'ปฐมวัย', '#FEEFF5', '#F7A6C7', '#B0336C', '🧸'], [/ไทย/, 'ภาษาไทย', '#FFF2EA', '#FFB48F', '#C1531F', '📖'],
    [/คณิต/, 'คณิตศาสตร์', '#EBF6FE', '#92CCF6', '#1F6AAE', '🔢'], [/วิทย|เทคโน/, 'วิทยาศาสตร์ฯ', '#E9FAFA', '#82DCDB', '#127579', '🔬'],
    [/สังคม/, 'สังคมศึกษาฯ', '#FFF9E2', '#F3D774', '#8C6A00', '🌏'], [/สุขศึกษา|พลศึกษา/, 'สุขศึกษาฯ', '#F5FCEB', '#BEE38A', '#4E7A14', '⚽'],
    [/ศิลป|ดนตรี|นาฏ/, 'ศิลปะ/ดนตรี', '#F4EFFE', '#BDA8F2', '#6342B8', '🎨'], [/ต่างประเทศ|อังกฤษ|จีน/, 'ภาษาต่างประเทศ', '#EAF7FF', '#7FC8F0', '#16679A', '🌐'],
    [/แนะแนว/, 'แนะแนว', '#FAF0FE', '#D9A8EE', '#86339F', '🧭']];
  var GDEF = ['', '', '#F6F5FA', '#CFC9DD', '#5B4A75', '📌'];
  var S = { L: [], T: [], tm: '', pw: '', adm: false, names: [], edit: null, busy: false, login: false, lerr: '', err: '', loading: false, imp: null, addT: false, fst: '' };
  var box, ovf = '';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lget(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sget(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function today() { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); }
  function addD(d, n) { return new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
  function okD(d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')); }
  function dTh(d, wd) { if (!okD(d)) return d || '—'; var x = new Date(d + 'T00:00:00Z'); return (wd ? WD[x.getUTCDay()] + ' ' : '') + x.getUTCDate() + ' ' + MS[x.getUTCMonth()] + ' ' + String(x.getUTCFullYear() + 543).slice(2); }
  function curTerm() { var t = today(), y = Number(t.slice(0, 4)) + 543, m = Number(t.slice(5, 7)); return m >= 5 && m <= 10 ? '1/' + y : m >= 11 ? '2/' + y : '2/' + (y - 1); }
  function fn(s) { return String(s || '').replace(/^\s*(ครู|นางสาว|นาง|นาย|น\.ส\.|ว่าที่\s*ร\.?ต\.?\s*(หญิง)?)\s*/, '').replace(/^(นางสาว|นาง|นาย)\s*/, '').trim().split(/\s+/)[0]; }
  function kru(n) { return 'ครู' + fn(n); }
  function grp(g) { for (var i = 0; i < GR.length; i++) if (GR[i][0].test(g || '')) return GR[i]; return GDEF; }
  function stOf(s) { for (var i = 0; i < ST.length; i++) if (ST[i][0] === s) return ST[i]; return ST[0]; }
  function tmTxt(x) { return x.a ? x.a + (x.b ? '–' + x.b : '') + ' น.' : 'ยังไม่ระบุเวลา'; }
  function post(o) { return fetch(NT, { method: 'POST', body: JSON.stringify(o) }).then(function (r) { return r.json(); }); }
  function toast(m) { var t = document.getElementById('ntToast'); if (!t) return; t.textContent = m; t.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(function () { t.style.display = 'none'; }, 3800); }
  function val(id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; }
  function isMe(x) { var me = fn(lget('asg_me')); return !!me && (fn(x.n) === me || fn(x.bd) === me); }

  // ---------- การ์ตูนน้องนกฮูกคุณครู ----------
  var OWL = '<svg viewBox="0 0 100 100" width="72" height="72" aria-hidden="true"><ellipse cx="50" cy="60" rx="34" ry="36" fill="#AFA9EC"/><path d="M22 34 30 14 40 30Z" fill="#7F77DD"/><path d="M78 34 70 14 60 30Z" fill="#7F77DD"/>' +
    '<ellipse cx="50" cy="70" rx="20" ry="20" fill="#EEEDFE"/><circle cx="37" cy="46" r="13" fill="#fff" stroke="#534AB7" stroke-width="2.5"/><circle cx="63" cy="46" r="13" fill="#fff" stroke="#534AB7" stroke-width="2.5"/>' +
    '<circle cx="39" cy="47" r="5" fill="#26215C"/><circle cx="65" cy="47" r="5" fill="#26215C"/><circle cx="41" cy="45" r="1.8" fill="#fff"/><circle cx="67" cy="45" r="1.8" fill="#fff"/>' +
    '<path d="M46 56h8l-4 7z" fill="#EF9F27"/><circle cx="27" cy="58" r="4" fill="#ED93B1" opacity=".7"/><circle cx="73" cy="58" r="4" fill="#ED93B1" opacity=".7"/>' +
    '<rect x="58" y="66" width="22" height="26" rx="3" fill="#FAC775" stroke="#BA7517" stroke-width="1.5"/><path d="M62 74h14M62 80h14M62 86h10" stroke="#854F0B" stroke-width="1.5"/>' +
    '<path d="M30 24 50 16 70 24 50 32Z" fill="#26215C"/><path d="M68 25l2 11" stroke="#EF9F27" stroke-width="2"/></svg>';

  var CSS = '#ntBox{position:fixed;inset:0;z-index:200;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;background:linear-gradient(180deg,#FFF7EE 0,#F5F1FF 45%,#ECF7FF 100%);color:#2B2440;color-scheme:light;font-family:Sarabun,"Noto Sans Thai",sans-serif;font-size:15px}' +
    '#ntBox *{box-sizing:border-box}#ntBox .nt-in{max-width:560px;margin:0 auto;padding-bottom:48px}' +
    '#ntBox .nt-top{position:relative;overflow:hidden;background:linear-gradient(120deg,#CFC6FA,#F9C3DA 50%,#FFD9B8);padding:12px 14px 14px;padding-top:calc(12px + env(safe-area-inset-top,0px));display:flex;gap:10px;align-items:center;border-radius:0 0 24px 24px;box-shadow:0 6px 18px rgba(160,130,220,.3)}' +
    '#ntBox .nt-top svg{flex:none;animation:ntBob 3s ease-in-out infinite}#ntBox .nt-top b{display:block;font-size:20px;color:#3A2350;line-height:1.3}#ntBox .nt-top small{display:block;font-size:13px;color:#4E3866;line-height:1.45}' +
    '#ntBox .tw{position:absolute;font-size:14px;animation:ntTw 2.6s ease-in-out infinite;pointer-events:none}' +
    '#ntBox .nt-x{margin-left:auto;align-self:flex-start;flex:none;background:rgba(255,255,255,.6);color:#3A2350;border:0;border-radius:12px;font-size:15px;padding:7px 11px;cursor:pointer}' +
    '#ntBox .nt-w{padding:12px}' +
    '#ntBox .nt-term{display:flex;gap:6px;align-items:center;margin-bottom:10px}#ntBox .nt-term span{flex:none;background:#E1F5EE;color:#085041;border-radius:99px;padding:4px 11px;font-weight:700;font-size:13.5px}' +
    '#ntBox select,#ntBox input,#ntBox textarea{font:inherit;font-size:16px;color:#2B2440;background:#fff;border:2px solid #D8D1F0;border-radius:12px;padding:7px 10px;width:100%;max-width:100%;min-width:0}' +
    '#ntBox .nt-term select{flex:1;border-color:#9FE1CB;font-weight:700}' +
    '#ntBox .nt-act{display:flex;gap:8px;margin-bottom:10px}#ntBox .nt-act button{flex:1}' +
    '#ntBox .nt-b{border:0;border-radius:14px;padding:10px 8px;font:inherit;font-size:14.5px;font-weight:700;cursor:pointer;background:#fff;color:#5B3FB0;box-shadow:0 1px 4px rgba(0,0,0,.08)}' +
    '#ntBox .nt-b.y{background:#FFD98A;color:#5A3A00}#ntBox .nt-b.g{background:#C7EA9E;color:#2E5208}#ntBox .nt-b.pri{background:#7F67E0;color:#fff}#ntBox .nt-b.red{background:#FFE4EA;color:#B3245A}#ntBox .nt-b:disabled{opacity:.6}' +
    '#ntBox .nt-sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:6px}#ntBox .nt-sum div{border-radius:16px;padding:8px 4px;text-align:center}#ntBox .nt-sum b{display:block;font-size:22px;line-height:1.2}#ntBox .nt-sum small{font-size:12.5px;font-weight:700}' +
    '#ntBox .nt-day{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:14px 2px 6px;font-weight:800;font-size:15.5px;color:#3C3489}#ntBox .nt-day em{font-style:normal;font-size:12px;background:#7F67E0;color:#fff;border-radius:99px;padding:2px 9px}#ntBox .nt-day.past{color:#8A84A0}' +
    '#ntBox .nt-c{position:relative;background:var(--s);border:2px solid var(--b);border-radius:18px;padding:10px 12px;margin-bottom:9px;box-shadow:0 2px 8px rgba(120,90,160,.08);color:#2B2440;overflow-wrap:anywhere}' +
    '#ntBox .nt-c.me{box-shadow:0 0 0 3px #F3C969,0 2px 8px rgba(120,90,160,.12)}#ntBox .nt-c.done{opacity:.82}' +
    '#ntBox .nt-h{display:flex;align-items:center;gap:6px;flex-wrap:wrap}#ntBox .nt-g{background:var(--b);color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.2);border-radius:99px;padding:2px 10px;font-size:12.5px;font-weight:800}' +
    '#ntBox .nt-ed{margin-left:auto;background:#fff;color:#3A2350;font-weight:800;border:0;border-radius:10px;padding:4px 9px;font-size:15px;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.1)}' +
    '#ntBox .nt-t{font-weight:800;font-size:16px;color:var(--d);margin-top:5px}#ntBox .nt-n{font-size:15px;margin-top:2px}#ntBox .nt-m{font-size:13.5px;color:#5E566E;margin-top:2px}' +
    '#ntBox .nt-st{display:inline-block;margin-top:6px;border-radius:99px;padding:2px 10px;font-size:12.5px;font-weight:800;border:1.5px solid}' +
    '#ntBox .nt-f{background:#fff;border-radius:18px;padding:12px;margin-bottom:10px;border:2px solid #9FE1CB}#ntBox .nt-f .hd{display:flex;align-items:center;gap:8px;background:#E1F5EE;border-radius:14px;padding:7px 10px;margin-bottom:6px;font-weight:800;color:#085041;font-size:16px}' +
    '#ntBox .nt-f label{display:block;font-size:12.5px;color:#534AB7;margin:8px 0 3px;font-weight:800}#ntBox .nt-g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 8px}' +
    '#ntBox .nt-chips{display:flex;gap:6px;flex-wrap:wrap}#ntBox .nt-chips button{border:2px solid transparent;border-radius:99px;padding:5px 11px;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;background:#F1EFE8;color:#444441}' +
    '#ntBox .nt-btns{display:flex;gap:8px;margin-top:12px}#ntBox .nt-btns .nt-b{flex:1}#ntBox .nt-btns .nt-b.pri{flex:2}' +
    '#ntBox .nt-tip{margin-top:10px;background:#FFF3D6;border-radius:12px;padding:8px 10px;font-size:13px;color:#6A4A00;line-height:1.5}' +
    '#ntBox .nt-imp{background:#fff;border-radius:18px;padding:12px;margin-bottom:10px;border:2px solid #FFD98A}#ntBox .nt-ir{display:flex;gap:8px;align-items:flex-start;border-top:1px dashed #E6E0F2;padding:7px 0;font-size:13.5px}#ntBox .nt-ir:first-of-type{border-top:0}' +
    '#ntBox .nt-ir i{flex:none;font-style:normal;width:26px;height:26px;border-radius:50%;background:var(--b);color:#fff;display:flex;align-items:center;justify-content:center;font-size:14px}#ntBox .nt-ir div{flex:1;min-width:0}' +
    '#ntBox .warn{background:#FFE4EE;color:#9A1E4C;border-radius:10px;padding:6px 9px;font-size:13px;margin-top:6px;line-height:1.45}' +
    '#ntBox .nt-empty{text-align:center;padding:26px 10px;color:#6A6378;line-height:1.6}#ntBox .nt-foot{font-size:12.5px;color:#6A6378;line-height:1.6;background:rgba(255,255,255,.78);border-radius:14px;padding:10px 12px;margin-top:14px}' +
    '#ntBox .nt-adm{display:flex;gap:8px;align-items:center;justify-content:center;margin-top:14px;flex-wrap:wrap}#ntBox .nt-lnk{background:none;border:0;color:#6E4BC9;font:inherit;font-size:13.5px;font-weight:700;text-decoration:underline;cursor:pointer;padding:4px}' +
    '#ntBox .nt-login{background:#fff;border-radius:16px;padding:12px;margin-top:10px}#ntBox .nt-login input{margin:6px 0}#ntBox .nt-err{color:#B3245A;font-size:13px;margin-top:4px}' +
    '#ntToast{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:210;background:#3A2350;color:#fff;border-radius:14px;padding:10px 16px;font-size:14px;max-width:90vw;display:none;font-family:Sarabun,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25)}' +
    '@keyframes ntTw{0%,100%{transform:scale(.6);opacity:.35}50%{transform:scale(1.2) rotate(20deg);opacity:1}}@keyframes ntBob{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-4px) rotate(3deg)}}' +
    '@media (prefers-reduced-motion:reduce){#ntBox .tw,#ntBox .nt-top svg{animation:none!important}}';

  function ensure() {
    if (!document.getElementById('ntCss')) { var st = document.createElement('style'); st.id = 'ntCss'; st.textContent = CSS; document.head.appendChild(st); }
    if (!document.getElementById('ntToast')) { var t = document.createElement('div'); t.id = 'ntToast'; document.body.appendChild(t); }
    box = document.getElementById('ntBox');
    if (!box) {
      box = document.createElement('div'); box.id = 'ntBox'; document.body.appendChild(box);
      box.addEventListener('click', onClick); box.addEventListener('change', onChange);
    }
  }
  function open() {
    ensure(); box.style.display = '';
    ovf = document.body.style.overflow; document.body.style.overflow = 'hidden';
    if (!S.pw && sget('asg_pw')) S.pw = sget('asg_pw');
    render(); load();
    try { post({ a: 'log', n: lget('asg_me') || '', m: 'นิเทศการสอน', dv: /iPad|Tablet/i.test(navigator.userAgent) ? 'แท็บเล็ต' : /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'มือถือ' : 'คอมพิวเตอร์' }).catch(function () {}); } catch (e) {}
  }
  function close() { if (box) { box.style.display = 'none'; box.innerHTML = ''; } document.body.style.overflow = ovf; S.edit = null; S.imp = null; }
  function load() {
    S.loading = true;
    return post(S.pw ? { a: 'nites', pw: S.pw } : { a: 'nites' }).then(function (j) {
      S.loading = false;
      if (!j || !j.ok) { S.err = 'โหลดข้อมูลไม่สำเร็จ ลองใหม่อีกครั้ง'; return render(); }
      take(j); render();
    }, function () { S.loading = false; S.err = 'เชื่อมต่อไม่ได้ ตรวจสอบอินเทอร์เน็ตแล้วลองใหม่'; render(); });
  }
  function take(j) {
    S.err = ''; S.L = j.L || []; S.T = (j.T || []).slice();
    if (S.pw) { if (j.adm) { S.adm = true; S.names = j.names || []; } else if (j.adm === false) { S.adm = false; S.pw = ''; } }
    var want = j.tm || S.tm || lget('nt_term');
    if (!want || S.T.indexOf(want) < 0) { var c = curTerm(); want = S.T.indexOf(c) >= 0 ? c : (S.T[S.T.length - 1] || c); }
    if (S.T.indexOf(want) < 0) S.T.push(want);
    S.tm = want;
  }

  // ---------- หน้าตา ----------
  function card(x) {
    var G = grp(x.g), s = stOf(x.st), me = isMe(x);
    return '<div class="nt-c' + (me ? ' me' : '') + (x.st === 'นิเทศแล้ว' ? ' done' : '') + '" style="--s:' + G[2] + ';--b:' + G[3] + ';--d:' + G[4] + '">' +
      '<div class="nt-h"><span class="nt-g">' + G[5] + ' ' + esc(x.g || 'ไม่ระบุกลุ่มสาระ') + '</span>' + (me ? '<span style="font-size:12.5px;font-weight:800;color:#8A5A00">⭐ ของฉัน</span>' : '') +
      (S.adm ? '<button class="nt-ed" data-nt="ed:' + esc(x.id) + '" aria-label="แก้ไข">✏️</button>' : '') + '</div>' +
      '<div class="nt-t">⏰ ' + esc(tmTxt(x)) + '</div>' +
      '<div class="nt-n">' + (/^นาย/.test(x.n) ? '👨‍🏫 ' : '👩‍🏫 ') + '<b>' + esc(kru(x.n)) + '</b>' + (x.c ? ' · ' + esc(x.c) : '') + '</div>' +
      '<div class="nt-m">' + (x.bd ? '🤝 Buddy ' + esc(kru(x.bd)) + ' · ' : '') + '📍 ' + esc(x.p || '—') + '</div>' +
      (x.nt ? '<div class="nt-m">📝 ' + esc(x.nt) + '</div>' : '') +
      '<span class="nt-st" style="background:#fff;color:' + s[3] + ';border-color:' + s[4] + '">' + s[1] + ' ' + s[0] + '</span></div>';
  }
  function opts(list, cur) { var a = list.slice(); if (cur && a.indexOf(cur) < 0) a.unshift(cur); return a.map(function (n) { return '<option' + (n === cur ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join(''); }
  function form(x) {
    var nw = !x, f = x || { id: '', tm: S.tm, g: '', n: '', d: '', a: '', b: '', bd: '', c: '', p: '', st: 'รอนิเทศ', nt: '' }, st = S.fst || f.st;
    var gl = GR.map(function (g) { return g[1]; });
    return '<div class="nt-f"><div class="hd"><span style="font-size:22px">' + (nw ? '➕' : '📝') + '</span><span style="flex:1">' + (nw ? 'เพิ่มรายการนิเทศ' : 'แก้ไขรายการนิเทศ') + '</span><button class="nt-ed" data-nt="cancel" aria-label="ปิด">✖</button></div>' +
      '<datalist id="ntNames">' + S.names.map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>' +
      '<datalist id="ntGroups">' + gl.map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>' +
      '<div class="nt-g2"><div><label>🗂️ ภาคเรียน</label><select id="ntFtm">' + opts(S.T, f.tm) + '</select></div><div><label>📅 วันที่</label><input type="date" id="ntFd" value="' + esc(f.d) + '"></div></div>' +
      '<div class="nt-g2"><div><label>⏰ เริ่ม</label><input type="time" id="ntFa" value="' + esc(f.a.replace('.', ':')) + '"></div><div><label>⏰ ถึง</label><input type="time" id="ntFb" value="' + esc(f.b.replace('.', ':')) + '"></div></div>' +
      '<label>👩‍🏫 ผู้รับการนิเทศ</label><input id="ntFn" list="ntNames" value="' + esc(f.n) + '" placeholder="พิมพ์หรือเลือกชื่อ">' +
      '<label>🤝 คู่ Buddy</label><input id="ntFbd" list="ntNames" value="' + esc(f.bd) + '" placeholder="พิมพ์หรือเลือกชื่อ">' +
      '<label>📚 กลุ่มสาระการเรียนรู้</label><input id="ntFg" list="ntGroups" value="' + esc(f.g) + '">' +
      '<div class="nt-g2"><div><label>🏫 ชั้น</label><input id="ntFc" value="' + esc(f.c) + '" placeholder="ป.5"></div><div><label>📍 สถานที่</label><input id="ntFp" value="' + esc(f.p) + '" placeholder="ห้อง ป.5"></div></div>' +
      '<label>สถานะ</label><div class="nt-chips">' + ST.map(function (s) { var on = s[0] === st; return '<button type="button" data-nt="st:' + s[0] + '" style="' + (on ? 'background:' + s[2] + ';color:' + s[3] + ';border-color:' + s[4] : '') + '">' + s[1] + ' ' + s[0] + '</button>'; }).join('') + '</div>' +
      '<label>📝 หมายเหตุ (ถ้ามี)</label><textarea id="ntFnt" rows="2" maxlength="300" placeholder="เช่น เลื่อนเพราะติดประชุม">' + esc(f.nt) + '</textarea>' +
      '<div class="nt-btns">' + (nw ? '' : '<button class="nt-b red" data-nt="del:' + esc(f.id) + '"' + (S.busy ? ' disabled' : '') + '>🗑️ ลบ</button>') +
      '<button class="nt-b pri" data-nt="save:' + esc(f.id) + '"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'กำลังบันทึก…' : '💾 บันทึก') + '</button></div>' +
      '<div class="nt-tip">💡 บันทึกแล้ว ปฏิทินงานโรงเรียนเปลี่ยนตามให้เองภายใน 1–2 นาทีค่ะ</div></div>';
  }
  function impView() {
    var I = S.imp, has = S.L.filter(function (x) { return x.tm === I.tm; }).length;
    var h = '<div class="nt-imp"><div style="font-weight:800;font-size:16px;color:#5A3A00">📂 ตรวจข้อมูลจากไฟล์ก่อนบันทึก</div>' +
      '<div style="font-size:13px;color:#6A6378;margin:2px 0 8px">' + esc(I.file) + ' · พบ ' + I.rows.length + ' รายการ</div>' +
      '<label style="font-size:12.5px;font-weight:800;color:#534AB7">🗂️ บันทึกลงภาคเรียน</label><select id="ntItm">' + opts(S.T, I.tm) + '</select>';
    if (I.warn.length) h += '<div class="warn">⚠️ ' + I.warn.map(esc).join('<br>⚠️ ') + '</div>';
    h += '<div style="margin-top:8px">' + I.rows.map(function (x, i) {
      var G = grp(x.g);
      return '<div class="nt-ir" style="--b:' + G[3] + '"><i>' + (i + 1) + '</i><div><b>' + esc(dTh(x.d, true)) + ' · ' + esc(tmTxt(x)) + '</b><br>' + esc(kru(x.n)) + ' · ' + esc(x.g || '-') + ' ' + esc(x.c) + '<br><span style="color:#6A6378">🤝 ' + esc(x.bd ? kru(x.bd) : '-') + ' · 📍 ' + esc(x.p || '-') + '</span></div></div>';
    }).join('') + '</div>';
    if (has) h += '<div class="warn" style="background:#FFF3D6;color:#6A4A00">ภาคเรียน ' + esc(I.tm) + ' มีข้อมูลอยู่แล้ว ' + has + ' รายการ</div>';
    h += '<div class="nt-btns" style="flex-wrap:wrap"><button class="nt-b" data-nt="impx">ยกเลิก</button>' +
      (has ? '<button class="nt-b y" data-nt="impgo:add"' + (S.busy ? ' disabled' : '') + '>➕ เพิ่มต่อท้าย</button><button class="nt-b pri" data-nt="impgo:rep"' + (S.busy ? ' disabled' : '') + '>♻️ แทนที่ของเดิม</button>'
        : '<button class="nt-b pri" data-nt="impgo:add"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'กำลังบันทึก…' : '💾 บันทึกทั้งหมด') + '</button>') + '</div></div>';
    return h;
  }
  function render() {
    if (!box || box.style.display === 'none') return;
    var y = box.scrollTop;
    var h = '<div class="nt-in"><div class="nt-top"><span class="tw" style="left:62%;top:10px">✨</span><span class="tw" style="left:82%;bottom:10px;animation-delay:.7s">⭐</span><span class="tw" style="left:45%;bottom:6px;animation-delay:1.3s">💫</span>' +
      OWL + '<div style="min-width:0"><b>🔎 นิเทศการสอน</b><small>PLC สู่ SLC · Lesson Study<br>ตารางนิเทศรายภาคเรียน</small></div><button class="nt-x" data-nt="close" aria-label="ปิด">✕</button></div><div class="nt-w">';
    if (S.err) h += '<div class="nt-empty">' + esc(S.err) + '<br><button class="nt-lnk" data-nt="reload">ลองใหม่</button></div>';
    else if (!S.T.length && S.loading) h += '<div class="nt-empty">🦉 กำลังโหลด…</div>';
    else {
      h += '<div class="nt-term"><span>ภาคเรียน</span><select id="ntTerm">' + S.T.map(function (t) { return '<option' + (t === S.tm ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + (S.adm ? '<option value="+">➕ เพิ่มภาคเรียนใหม่</option>' : '') + '</select></div>';
      if (S.adm && S.addT) h += '<div class="nt-f" style="border-color:#FFD98A"><label style="margin-top:0">➕ ภาคเรียนใหม่ (เช่น 1/2570)</label><input id="ntNewT" inputmode="numeric" placeholder="1/2570"><div class="nt-btns"><button class="nt-b" data-nt="tx">ยกเลิก</button><button class="nt-b pri" data-nt="tadd"' + (S.busy ? ' disabled' : '') + '>เพิ่มภาคเรียน</button></div></div>';
      if (S.adm) h += '<div class="nt-act"><button class="nt-b y" data-nt="imp"' + (S.busy ? ' disabled' : '') + '>📂 นำเข้าไฟล์</button><button class="nt-b g" data-nt="new">➕ เพิ่มรายการ</button></div><input type="file" id="ntFile" accept=".docx" hidden>';
      if (S.imp) h += impView();
      if (S.edit === 'new') h += form(null);
      var L = S.L.filter(function (x) { return x.tm === S.tm; });
      var days = {}, ppl = {}; L.forEach(function (x) { days[x.d] = 1; ppl[x.n] = 1; });
      var dn = L.filter(function (x) { return x.st === 'นิเทศแล้ว'; }).length;
      h += '<div class="nt-sum"><div style="background:#FEEFF5;color:#9B2C5E"><b>' + Object.keys(ppl).length + '</b><small>คุณครู</small></div><div style="background:#EBF6FE;color:#1F6AAE"><b>' + Object.keys(days).length + '</b><small>วันนิเทศ</small></div>' +
        '<div style="background:#F0FAE4;color:#3D6B10"><b>' + dn + '/' + L.length + '</b><small>นิเทศแล้ว</small></div></div>';
      if (!L.length) h += '<div class="nt-empty">🦉 ภาคเรียน ' + esc(S.tm) + ' ยังไม่มีตารางนิเทศ' + (S.adm ? '<br>กด 📂 นำเข้าไฟล์ เพื่อลงตารางทั้งภาคเรียนในครั้งเดียว' : '') + '</div>';
      var t0 = today(), t1 = addD(t0, 1), last = '';
      L.forEach(function (x) {
        if (x.d !== last) { last = x.d; h += '<div class="nt-day' + (x.d < t0 ? ' past' : '') + '">📅 ' + esc(dTh(x.d, true)) + (x.d === t0 ? '<em>วันนี้</em>' : x.d === t1 ? '<em>พรุ่งนี้</em>' : '') + '</div>'; }
        h += S.edit === x.id ? form(x) : card(x);
      });
      h += '<div class="nt-foot">🦉 นิเทศการสอนแบบ PLC สู่ SLC · ผู้นิเทศ: ผู้อำนวยการสถานศึกษา รองผู้อำนวยการสถานศึกษา และคู่ Buddy<br>📅 ทุกรายการขึ้นในปฏิทินงานโรงเรียนอัตโนมัติ · 🔔 แจ้งเตือนครูผู้รับการนิเทศและคู่ Buddy เวลา 18.00 น. ก่อนวันนิเทศ</div>';
      h += '<div class="nt-adm">' + (S.adm ? '<span style="font-size:13px;color:#17794A;font-weight:700">🔓 โหมดผู้บริหาร</span><button class="nt-lnk" data-nt="logout">ออก</button>' : '<button class="nt-lnk" data-nt="adm">🔐 ผู้บริหาร (นำเข้า/แก้ไข)</button>') + '</div>';
      if (S.login && !S.adm) h += '<div class="nt-login"><b style="font-size:14px">🔐 เข้าสู่ระบบผู้บริหาร</b><input id="ntPw" type="password" autocomplete="off" placeholder="รหัสผู้บริหาร (รหัสเดียวกับระบบติดตาม)"><button class="nt-b pri" style="width:100%" data-nt="login"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'กำลังตรวจรหัส…' : 'เข้าสู่ระบบ') + '</button>' + (S.lerr ? '<div class="nt-err">' + esc(S.lerr) + '</div>' : '') + '</div>';
    }
    box.innerHTML = h + '</div></div>';
    box.scrollTop = y;
  }

  // ---------- อ่านไฟล์ Word ----------
  function needMammoth() {
    if (window.mammoth) return Promise.resolve();
    return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = MAMMOTH; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  /** ตาราง HTML → ตารางสี่เหลี่ยม (กระจายเซลล์ที่รวมแถว/คอลัมน์) */
  function grid(tb) {
    var G = [];
    Array.prototype.forEach.call(tb.rows, function (tr, r) {
      G[r] = G[r] || []; var c = 0;
      Array.prototype.forEach.call(tr.cells, function (td) {
        while (G[r][c] !== undefined) c++;
        var t = td.textContent.replace(/\s+/g, ' ').trim(), rs = td.rowSpan || 1, cs = td.colSpan || 1;
        for (var i = 0; i < rs; i++) for (var k = 0; k < cs; k++) { G[r + i] = G[r + i] || []; G[r + i][c + k] = t; }
        c += cs;
      });
    });
    return G;
  }
  function pDate(s) {
    s = String(s || '').replace(/\s+/g, '');
    var m = s.match(/^(\d{1,2})[\/\-.]?([ก-๙.]+|\d{1,2})[\/\-.]?(\d{2,4})$/); if (!m) return '';
    var d = Number(m[1]), mo = /^\d+$/.test(m[2]) ? Number(m[2]) : 0, y = Number(m[3]);
    if (!mo) { var k = m[2].replace(/\./g, ''); for (var i = 0; i < 12; i++) if (MS[i].replace(/\./g, '') === k || MF[i] === k) { mo = i + 1; break; } }
    if (!mo) return '';
    if (y < 100) y += 2500; if (y > 2400) y -= 543;
    var x = new Date(Date.UTC(y, mo - 1, d)); if (x.getUTCDate() !== d) return '';
    return x.toISOString().slice(0, 10);
  }
  function pTime(s) { var t = [], re = /(\d{1,2})\s*[.:]\s*(\d{2})/g, m; while ((m = re.exec(String(s || ''))) && t.length < 2) t.push(('0' + m[1]).slice(-2) + '.' + m[2]); return t; }
  function cleanName(s) { return String(s || '').replace(/^\s*\d+\s*[.)]\s*/, '').replace(/\s+/g, ' ').trim(); }
  function parseDoc(html, file) {
    var doc = new DOMParser().parseFromString(html, 'text/html'), rows = [], tm = '';
    var m = (doc.body.textContent || '').replace(/\s+/g, ' ').match(/ภาคเรียนที่\s*(\d)\s*(?:\/\s*|ปีการศึกษา\s*)(\d{4})/); if (m) tm = m[1] + '/' + m[2];
    Array.prototype.forEach.call(doc.querySelectorAll('table'), function (tb) {
      var G = grid(tb), H = -1, col = {};
      for (var r = 0; r < Math.min(G.length, 4) && H < 0; r++) if ((G[r] || []).some(function (t) { return /ผู้รับการนิเทศ/.test(t); })) H = r;
      if (H < 0) return;
      G[H].forEach(function (t, i) {
        if (/กลุ่มสาระ/.test(t)) col.g = i; else if (/ผู้รับการนิเทศ/.test(t)) col.n = i; else if (/วัน/.test(t) && col.d == null) col.d = i;
        else if (/เวลา/.test(t)) col.t = i; else if (/buddy|บัดดี้/i.test(t)) col.bd = i; else if (/ชั้น/.test(t)) col.c = i; else if (/สถานที่|ห้อง/.test(t)) col.p = i;
      });
      var lastG = '';
      for (var r2 = H + 1; r2 < G.length; r2++) {
        var R = G[r2] || [], get = function (k) { return col[k] != null ? String(R[col[k]] || '').trim() : ''; };
        var n = cleanName(get('n')); if (!n) continue;
        var g = get('g') || lastG; lastG = g;
        var tt = pTime(get('t'));
        rows.push({ g: g, n: n, d: pDate(get('d')), dRaw: get('d'), a: tt[0] || '', b: tt[1] || '', bd: cleanName(get('bd')), c: get('c'), p: get('p').replace(/\.{2,}/g, '.'), st: 'รอนิเทศ', nt: '' });
      }
    });
    var warn = [], bad = rows.filter(function (x) { return !x.d; });
    bad.forEach(function (x) { warn.push('อ่านวันที่ของ ' + kru(x.n) + ' ไม่ได้ ("' + x.dRaw + '") — แก้ในไฟล์ หรือนำเข้าแล้วแก้ทีละรายการ'); });
    var seen = {};
    rows.forEach(function (x) { if (!x.d || !x.a) return; var k = x.d + '|' + x.a; (seen[k] = seen[k] || []).push(x); });
    Object.keys(seen).forEach(function (k) { var L = seen[k]; if (L.length > 1) warn.push(dTh(L[0].d, true) + ' ' + L[0].a + ' น. นิเทศพร้อมกัน ' + L.length + ' ห้อง (' + L.map(function (x) { return kru(x.n); }).join(', ') + ') ผู้นิเทศเข้าไม่ทันทุกห้อง'); });
    rows.sort(function (p, q) { var a = p.d + p.a, b = q.d + q.a; return a < b ? -1 : a > b ? 1 : 0; });
    return { file: file, tm: tm || S.tm, rows: rows, warn: warn };
  }
  function readFile(f) {
    if (!/\.docx$/i.test(f.name)) return toast('รองรับไฟล์ Word (.docx) ค่ะ');
    S.busy = true; render(); toast('🦉 กำลังอ่านไฟล์…');
    needMammoth().then(function () { return f.arrayBuffer(); }).then(function (buf) { return window.mammoth.convertToHtml({ arrayBuffer: buf }); }).then(function (res) {
      S.busy = false;
      var I = parseDoc(res.value, f.name);
      if (!I.rows.length) { render(); return toast('ไม่พบตารางที่มีหัวข้อ "ผู้รับการนิเทศ" ในไฟล์นี้'); }
      if (S.T.indexOf(I.tm) < 0) S.T.push(I.tm);
      S.imp = I; S.edit = null; render(); box.scrollTop = 0;
    }).catch(function () { S.busy = false; render(); toast('อ่านไฟล์ไม่สำเร็จ ลองใหม่อีกครั้ง'); });
  }

  // ---------- การกด ----------
  function busyPost(o, done) {
    S.busy = true; render();
    return post(o).then(function (j) {
      S.busy = false;
      if (!j || !j.ok) { render(); return toast((j && j.err) || 'บันทึกไม่สำเร็จ'); }
      take(j); done(j); render();
    }, function () { S.busy = false; render(); toast('เชื่อมต่อไม่ได้ ลองใหม่'); });
  }
  function onChange(ev) {
    var id = ev.target.id;
    if (id === 'ntFile') { var f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (f) readFile(f); return; }
    if (id === 'ntTerm') { if (ev.target.value === '+') { S.addT = true; render(); var i = document.getElementById('ntNewT'); if (i) i.focus(); return; } S.tm = ev.target.value; lset('nt_term', S.tm); S.edit = null; return render(); }
    if (id === 'ntItm' && S.imp) S.imp.tm = ev.target.value;
  }
  function onClick(ev) {
    var el = ev.target.closest && ev.target.closest('[data-nt]'); if (!el) return;
    ev.preventDefault();
    var k = el.getAttribute('data-nt'), p = k.split(':'), id = p.slice(1).join(':');
    if (k === 'close') return close();
    if (k === 'reload') { S.err = ''; render(); return load(); }
    if (k === 'adm') { S.login = !S.login; S.lerr = ''; render(); var i = document.getElementById('ntPw'); if (i) i.focus(); return; }
    if (k === 'logout') { S.adm = false; S.pw = ''; S.edit = null; S.imp = null; S.login = false; return render(); }
    if (k === 'login') {
      var pw = val('ntPw'); if (!pw) { S.lerr = 'กรุณาพิมพ์รหัส'; return render(); }
      S.busy = true; S.lerr = ''; render();
      return post({ a: 'nites', pw: pw }).then(function (j) {
        S.busy = false;
        if (j && j.ok && j.adm) { S.pw = pw; S.login = false; take(j); toast('เข้าสู่ระบบผู้บริหารแล้ว'); } else S.lerr = 'รหัสไม่ถูกต้อง';
        render();
      }, function () { S.busy = false; S.lerr = 'เชื่อมต่อไม่ได้ ลองใหม่'; render(); });
    }
    if (k === 'tx') { S.addT = false; return render(); }
    if (k === 'tadd') {
      var t = val('ntNewT').replace(/\s/g, ''); if (!/^[1-3]\/25\d\d$/.test(t)) return toast('พิมพ์แบบ 1/2570 ค่ะ');
      return busyPost({ a: 'nitesset', pw: S.pw, act: 'term', tm: t }, function () { S.tm = t; lset('nt_term', t); S.addT = false; toast('➕ เพิ่มภาคเรียน ' + t + ' แล้ว'); });
    }
    if (k === 'imp') { var fi = document.getElementById('ntFile'); if (fi) fi.click(); return; }
    if (k === 'impx') { S.imp = null; return render(); }
    if (p[0] === 'impgo') {
      if (S.busy || !S.imp) return;
      var I = S.imp, bad = I.rows.filter(function (x) { return !x.d; }).length;
      if (bad) return toast('มี ' + bad + ' รายการที่อ่านวันที่ไม่ได้ กรุณาแก้ในไฟล์ก่อนค่ะ');
      if (id === 'rep' && !window.confirm('แทนที่ตารางนิเทศภาคเรียน ' + I.tm + ' ของเดิมทั้งหมด ด้วยข้อมูลจากไฟล์นี้?')) return;
      return busyPost({ a: 'nitesset', pw: S.pw, act: 'import', tm: I.tm, replace: id === 'rep', rows: I.rows.map(function (x) { return { g: x.g, n: x.n, d: x.d, a: x.a, b: x.b, bd: x.bd, c: x.c, p: x.p, st: x.st, nt: x.nt }; }) },
        function (j) { S.tm = I.tm; lset('nt_term', I.tm); S.imp = null; toast('🎉 บันทึก ' + (j.n || '') + ' รายการแล้ว · ขึ้นปฏิทินภายใน 1–2 นาที'); });
    }
    if (k === 'new') { S.edit = 'new'; S.fst = ''; S.imp = null; render(); box.scrollTop = 0; return; }
    if (p[0] === 'ed') { S.edit = id; S.fst = ''; return render(); }
    if (k === 'cancel') { S.edit = null; S.fst = ''; return render(); }
    if (p[0] === 'st') { S.fst = id; return keep(render); }
    if (p[0] === 'save') {
      if (S.busy) return;
      var o = { id: id, tm: val('ntFtm'), d: val('ntFd'), n: val('ntFn'), bd: val('ntFbd'), g: val('ntFg'), c: val('ntFc'), p: val('ntFp'), nt: val('ntFnt'),
        st: S.fst || (S.L.filter(function (x) { return x.id === id; })[0] || {}).st || 'รอนิเทศ' };
      var A = val('ntFa').replace(':', '.'), B = val('ntFb').replace(':', '.');
      if (!o.n) return toast('กรุณาใส่ชื่อผู้รับการนิเทศ');
      if (!okD(o.d)) return toast('กรุณาเลือกวันที่');
      if (A && B && B <= A) return toast('เวลาสิ้นสุดต้องหลังเวลาเริ่ม');
      return sendSave(o, A, B);
    }
    if (p[0] === 'del') {
      if (S.busy) return;
      var y = S.L.filter(function (z) { return z.id === id; })[0]; if (!y) return;
      if (!window.confirm('ลบรายการนิเทศ ' + kru(y.n) + ' วัน' + dTh(y.d, true) + '?')) return;
      return busyPost({ a: 'nitesset', pw: S.pw, act: 'del', id: id }, function () { S.edit = null; toast('🗑️ ลบแล้ว'); });
    }
  }
  /** ส่งบันทึก 1 รายการ (เวลาส่งเป็น ta/tb เพราะ a คือชื่อคำสั่ง) */
  function sendSave(body, A, B) {
    var o = { a: 'nitesset', pw: S.pw, act: 'save', id: body.id, tm: body.tm, d: body.d, n: body.n, bd: body.bd, g: body.g, c: body.c, p: body.p, nt: body.nt, st: body.st, ta: A, tb: B };
    var vals = snapshot();
    S.busy = true; render(); restore(vals);
    post(o).then(function (j) {
      S.busy = false;
      if (!j || !j.ok) { render(); restore(vals); return toast((j && j.err) || 'บันทึกไม่สำเร็จ'); }
      take(j); S.tm = o.tm; S.edit = null; S.fst = ''; render(); toast('💾 บันทึกแล้ว · ปฏิทินอัปเดตภายใน 1–2 นาที');
    }, function () { S.busy = false; render(); restore(vals); toast('เชื่อมต่อไม่ได้ ลองใหม่'); });
  }
  var FIDS = ['ntFtm', 'ntFd', 'ntFa', 'ntFb', 'ntFn', 'ntFbd', 'ntFg', 'ntFc', 'ntFp', 'ntFnt'];
  function snapshot() { var v = {}; FIDS.forEach(function (i) { var e = document.getElementById(i); if (e) v[i] = e.value; }); return v; }
  function restore(v) { Object.keys(v).forEach(function (i) { var e = document.getElementById(i); if (e) e.value = v[i]; }); }
  function keep(fnc) { var v = snapshot(); fnc(); restore(v); }

  window.SKNites = { open: open, close: close, _S: S, _parse: parseDoc, _pDate: pDate, _take: take, _render: render };
})();
