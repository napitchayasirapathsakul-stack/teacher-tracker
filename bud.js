/* bud.js — 💰 งบประมาณโรงเรียน · โรงเรียนวัดแสนเกษม
 * ข้อมูล: Apps Script "งบประมาณโรงเรียน" (ไฟล์ชีต งบประมาณโรงเรียน วัดแสนเกษม)
 * ครูทุกคนดูยอดได้ · ครูการเงิน (รหัสครูการเงิน) เพิ่ม/แก้/ลบรายการ · รองฯ (รหัสผู้บริหาร) ทำได้ทุกอย่าง
 * ยอดคงเหลือ = ยอดยกมา + รับเข้า − เบิกจ่าย (นับรายการตั้งแต่วันที่ยกมา) คำนวณในแอปทุกครั้ง */
(function () {
  var BUD = ''; // URL เว็บแอปของ Apps Script งบประมาณ (ลงท้าย /exec) — ใส่หลังรองฯ ติดตั้งสคริปต์
  var I3D = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/';
  var IC = {
    '🎁': 'Wrapped gift/3D/wrapped_gift_3d.png', '🏦': 'Bank/3D/bank_3d.png', '🎓': 'Graduation cap/3D/graduation_cap_3d.png',
    '🪷': 'Lotus/3D/lotus_3d.png', '💚': 'Green heart/3D/green_heart_3d.png', '⚽': 'Soccer ball/3D/soccer_ball_3d.png',
    '💰': 'Money bag/3D/money_bag_3d.png', '🐷': 'Pig face/3D/pig_face_3d.png', '🪙': 'Coin/3D/coin_3d.png', '💸': 'Money with wings/3D/money_with_wings_3d.png',
    '💵': 'Dollar banknote/3D/dollar_banknote_3d.png', '🔒': 'Locked/3D/locked_3d.png', '🎉': 'Party popper/3D/party_popper_3d.png', '🧾': 'Receipt/3D/receipt_3d.png',
    '✏️': 'Pencil/3D/pencil_3d.png', '📥': 'Inbox tray/3D/inbox_tray_3d.png'
  };
  // สีประจำบัญชี [สีเข้ม, พื้นอ่อน]
  var COL = { A1: ['#E07B00', '#FFF4E5'], A2: ['#2577BD', '#EBF6FE'], A3: ['#6E4BC9', '#F4EFFE'], A4: ['#B08600', '#FFF9E2'], A5: ['#1E8C62', '#EAFBF3'], A6: ['#C93D7C', '#FEEFF5'] };
  var MS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  var MF = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  var S = { acc: [], tx: [], staff: [], role: '', me: '', pin: '', fn: '', view: 'home', cur: '', mon: '', form: null, set: false, login: false, lerr: '', err: '', loading: false, busy: false, upd: '' };
  var box, ovf = '';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lget(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lset(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function sget(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function today() { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); }
  function ok(d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')); }
  function dTh(d, full) { if (!ok(d)) return '—'; var p = d.split('-').map(Number); return p[2] + ' ' + (full ? MF : MS)[p[1] - 1] + ' ' + (full ? p[0] + 543 : String(p[0] + 543).slice(2)); }
  function mTh(m, full) { if (m === 'all') return 'ทั้งหมด'; var p = m.split('-').map(Number); return (full ? MF : MS)[p[1] - 1] + ' ' + String(p[0] + 543).slice(full ? 0 : 2); }
  function money(n) { n = Math.round((Number(n) || 0) * 100) / 100; return n.toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function sg(n) { return (n < 0 ? '−' : '+') + money(Math.abs(n)); }
  function ico(e, c) { var p = IC[e]; return p ? '<img class="' + (c || '') + '" src="' + I3D + encodeURI(p) + '" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode(\'' + e + '\'))">' : esc(e); }
  function val(id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; }
  function toast(m) { var t = document.getElementById('bdToast'); if (!t) return; t.innerHTML = m; t.style.display = 'flex'; clearTimeout(toast.h); toast.h = setTimeout(function () { t.style.display = 'none'; }, 3000); }
  function cred() { var o = {}; var pw = sget('asg_pw'), pin = lget('bud_pin'); if (pw) o.pw = pw; if (pin) o.pin = pin; return o; }
  function post(o) {
    var c = cred(); for (var k in c) o[k] = c[k];
    return fetch(BUD, { method: 'POST', body: JSON.stringify(o) }).then(function (r) { return r.json(); });
  }
  function can() { return S.role === 'fin' || S.role === 'adm'; }
  function accOf(id) { for (var i = 0; i < S.acc.length; i++) if (S.acc[i].id === id) return S.acc[i]; return null; }
  function col(id) { return COL[id] || ['#0A7F45', '#EAFBF3']; }

  // ---------- คำนวณ ----------
  function sorted(id) { // รายการที่นับยอด เรียงเก่า→ใหม่ พร้อมยอดคงเหลือหลังแต่ละรายการ
    var a = accOf(id), bal = a ? a.ob : 0;
    return S.tx.filter(function (t) { return t.a === id && (!a.od || t.d >= a.od); })
      .sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : (x.at < y.at ? -1 : x.at > y.at ? 1 : 0); })
      .map(function (t) { bal += t.t === 'in' ? t.m : -t.m; return { t: t, b: bal }; });
  }
  function sum(id, mon) { // {bal, open(ต้นช่วง), inn, out, rows(ในช่วง)}
    var a = accOf(id), L = sorted(id), o = { bal: a ? a.ob : 0, open: a ? a.ob : 0, inn: 0, out: 0, rows: [] };
    L.forEach(function (r) {
      var inM = mon === 'all' || r.t.d.slice(0, 7) === mon;
      if (!inM && mon !== 'all' && r.t.d.slice(0, 7) < mon) o.open = r.b;
      if (inM) { o.rows.push(r); if (r.t.t === 'in') o.inn += r.t.m; else o.out += r.t.m; }
      o.bal = r.b;
    });
    if (mon !== 'all' && mon < today().slice(0, 7)) o.bal = o.open + o.inn - o.out; // เดือนที่ผ่านมา: ยอดสิ้นเดือน
    return o;
  }
  function months() {
    var M = {}; M[today().slice(0, 7)] = 1;
    S.tx.forEach(function (t) { if (ok(t.d)) M[t.d.slice(0, 7)] = 1; });
    return Object.keys(M).sort().slice(-5);
  }

  // ---------- หน้าตา ----------
  var CSS = '#bdBox{position:fixed;inset:0;z-index:200;overflow-y:auto;-webkit-overflow-scrolling:touch;background:linear-gradient(180deg,#FFF6E0,#FDF2F8 40%,#EEF6FF);font-family:Sarabun,"Noto Sans Thai",sans-serif;color:#2B2440;padding:env(safe-area-inset-top,0px) 0 calc(24px + env(safe-area-inset-bottom,0px))}' +
    '#bdBox *{box-sizing:border-box}#bdBox .w{max-width:560px;margin:0 auto;padding:0 14px}' +
    '#bdBox .top{display:flex;align-items:center;gap:8px;padding:12px 0 6px}#bdBox .x{border:0;background:#fff;border-radius:50%;width:40px;height:40px;font-size:20px;cursor:pointer;box-shadow:0 2px 6px rgba(80,60,120,.15);color:#2B2440;flex:none}' +
    '#bdBox .ttl{flex:1;min-width:0;font-weight:800;font-size:19px;display:flex;align-items:center;gap:6px}#bdBox .ttl img{width:34px;height:34px}' +
    '#bdBox .hero{position:relative;background:linear-gradient(135deg,#FFE29A,#FFC4D6);border-radius:22px;padding:14px 16px;margin-top:6px;overflow:hidden;box-shadow:0 6px 18px rgba(224,123,0,.18)}' +
    '#bdBox .hero small{font-size:13px;color:#6B4A1F;font-weight:700}#bdBox .hero .big{font-size:32px;font-weight:800;color:#3A2350;line-height:1.15}' +
    '#bdBox .hero .io{display:flex;gap:14px;font-size:13.5px;font-weight:700;margin-top:4px;flex-wrap:wrap}#bdBox .hero .pig{position:absolute;right:8px;top:8px;width:78px;height:78px;animation:bdBob 3s ease-in-out infinite}' +
    '#bdBox .hero .cn{position:absolute;right:76px;top:58px;width:30px;height:30px;animation:bdBob 3s ease-in-out .8s infinite}' +
    '#bdBox .upd{font-size:12px;color:#7A6A88;margin-top:6px}' +
    '#bdBox .in{color:#13865A}#bdBox .out{color:#D23A4E}' +
    '#bdBox .chips{display:flex;gap:6px;overflow-x:auto;padding:12px 0 4px;scrollbar-width:none}#bdBox .chips::-webkit-scrollbar{display:none}' +
    '#bdBox .chips button{flex:none;border:1.5px solid #E7DDF2;background:#fff;border-radius:16px;padding:5px 12px;font:inherit;font-size:14px;color:#5E566E;cursor:pointer}#bdBox .chips .on{background:#6E4BC9;border-color:#6E4BC9;color:#fff;font-weight:700}' +
    '#bdBox .g{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px}' +
    '#bdBox .ac{position:relative;text-align:left;border:0;background:#fff;border-radius:20px;padding:10px 12px 10px;font:inherit;color:inherit;cursor:pointer;box-shadow:0 3px 10px rgba(80,60,120,.1);border-bottom:5px solid var(--c);min-width:0;transition:transform .12s}' +
    '#bdBox .ac:active{transform:scale(.97)}#bdBox .ac .ic{width:50px;height:50px;display:block;filter:drop-shadow(0 4px 5px rgba(0,0,0,.18))}' +
    '#bdBox .ac .n{font-weight:700;font-size:14px;line-height:1.25;min-height:35px;margin-top:2px;overflow-wrap:anywhere}#bdBox .ac .b{font-size:21px;font-weight:800;color:var(--c);line-height:1.2}' +
    '#bdBox .ac .s{display:flex;justify-content:space-between;gap:4px;font-size:12px;margin-top:2px;flex-wrap:wrap}' +
    '#bdBox .add{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:0;background:linear-gradient(135deg,#13A35E,#0C8A4C);color:#fff;border-radius:18px;padding:13px;font:inherit;font-weight:800;font-size:17px;cursor:pointer;margin-top:14px;box-shadow:0 5px 14px rgba(12,138,76,.3)}#bdBox .add img{width:30px;height:30px}' +
    '#bdBox .foot{text-align:center;font-size:13px;color:#7A6A88;margin-top:14px;line-height:1.7}#bdBox .lnk{background:none;border:0;color:#6E4BC9;font:inherit;font-size:13.5px;font-weight:700;text-decoration:underline;cursor:pointer;padding:2px 4px}' +
    '#bdBox .hd{background:#fff;border-radius:20px;padding:12px 14px;border-left:7px solid var(--c);box-shadow:0 3px 10px rgba(80,60,120,.1);display:flex;gap:10px;align-items:center}#bdBox .hd .ic{width:58px;height:58px;flex:none}' +
    '#bdBox .hd .b{font-size:28px;font-weight:800;color:var(--c);line-height:1.15}#bdBox .tri{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}' +
    '#bdBox .tri div{background:#fff;border-radius:14px;padding:7px 8px;font-size:12px;color:#7A6A88;text-align:center}#bdBox .tri b{display:block;font-size:15px;color:#2B2440}' +
    '#bdBox .li{background:#fff;border-radius:18px;margin-top:10px;overflow:hidden;box-shadow:0 3px 10px rgba(80,60,120,.08)}' +
    '#bdBox .it{display:flex;gap:10px;padding:10px 12px;border-bottom:1px solid #F1ECF6;align-items:center;width:100%;background:none;border-left:0;border-right:0;border-top:0;font:inherit;color:inherit;text-align:left}#bdBox .it:last-child{border-bottom:0}#bdBox button.it{cursor:pointer}' +
    '#bdBox .dd{width:46px;flex:none;text-align:center;font-weight:800;font-size:18px;line-height:1;background:var(--l);color:var(--c);border-radius:12px;padding:6px 0}#bdBox .dd small{display:block;font-size:11px;font-weight:700;margin-top:2px}' +
    '#bdBox .it .t{flex:1;min-width:0}#bdBox .it .t b{display:block;font-size:14.5px;font-weight:700;overflow-wrap:anywhere}#bdBox .it .t span{font-size:12px;color:#7A6A88}' +
    '#bdBox .tg{display:inline-block;border-radius:8px;padding:0 6px;font-size:11px;font-weight:800;margin-right:3px}#bdBox .tg.o{background:#FDE7EA;color:#D23A4E}#bdBox .tg.i{background:#E1F6EC;color:#13865A}' +
    '#bdBox .am{text-align:right;font-weight:800;font-size:15px;flex:none}#bdBox .am small{display:block;font-weight:400;font-size:11px;color:#7A6A88}' +
    '#bdBox .empty{text-align:center;padding:26px 10px;color:#7A6A88}#bdBox .empty img{width:64px;height:64px;display:block;margin:0 auto 6px}' +
    '#bdSheet{position:fixed;inset:0;z-index:205;background:rgba(43,36,64,.45);display:flex;align-items:flex-end;justify-content:center}' +
    '#bdSheet .pn{background:#FFFBF5;width:100%;max-width:560px;max-height:94vh;overflow-y:auto;border-radius:24px 24px 0 0;padding:14px 16px calc(18px + env(safe-area-inset-bottom,0px));font-family:Sarabun,"Noto Sans Thai",sans-serif;color:#2B2440;animation:bdUp .22s ease-out}#bdSheet *{box-sizing:border-box}' +
    '#bdSheet .ph{display:flex;align-items:center;gap:8px;font-weight:800;font-size:18px;margin-bottom:6px}#bdSheet .ph img{width:32px;height:32px}#bdSheet .ph .x{margin-left:auto;border:0;background:#F1ECF6;border-radius:50%;width:36px;height:36px;font-size:18px;cursor:pointer;color:#2B2440}' +
    '#bdSheet label{display:block;font-size:13.5px;font-weight:800;margin:12px 0 5px;color:#5E566E}' +
    '#bdSheet input{font:inherit;font-size:16px;width:100%;max-width:100%;min-width:0;border:1.5px solid #E2D8EE;border-radius:12px;padding:10px 12px;background:#fff;color:#2B2440;-webkit-appearance:none;appearance:none}#bdSheet input:focus{outline:2px solid #B9A3F0;border-color:#B9A3F0}' +
    '#bdSheet input[type=date]{min-height:46px}#bdSheet .amt{font-size:24px;font-weight:800;text-align:right}' +
    '#bdSheet .ty{display:grid;grid-template-columns:1fr 1fr;gap:8px}#bdSheet .ty button{border:2px solid #E2D8EE;background:#fff;border-radius:14px;padding:10px 4px;font:inherit;font-weight:800;font-size:16px;cursor:pointer;color:#7A6A88;display:flex;align-items:center;justify-content:center;gap:6px}#bdSheet .ty img{width:28px;height:28px}' +
    '#bdSheet .ty .on.o{border-color:#D23A4E;background:#FDE7EA;color:#D23A4E}#bdSheet .ty .on.i{border-color:#13865A;background:#E1F6EC;color:#13865A}' +
    '#bdSheet .ag{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}#bdSheet .ag button{border:2px solid #EEE7F5;background:#fff;border-radius:14px;padding:6px 3px;font:inherit;font-size:12px;line-height:1.2;cursor:pointer;color:#5E566E;min-width:0;overflow-wrap:anywhere}' +
    '#bdSheet .ag img{width:32px;height:32px;display:block;margin:0 auto 2px}#bdSheet .ag .on{border-color:var(--c);background:var(--l);color:var(--c);font-weight:800}' +
    '#bdSheet .sug{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}#bdSheet .sug button{border:0;background:#F1ECF6;border-radius:12px;padding:4px 10px;font:inherit;font-size:13px;color:#5E566E;cursor:pointer}' +
    '#bdSheet .pv{margin-top:12px;background:#FFF4D6;border:1.5px dashed #F2B544;border-radius:14px;padding:9px 12px;font-size:14px}' +
    '#bdSheet .sv{width:100%;border:0;background:linear-gradient(135deg,#13A35E,#0C8A4C);color:#fff;border-radius:16px;padding:13px;font:inherit;font-weight:800;font-size:17px;cursor:pointer;margin-top:14px}#bdSheet .sv:disabled{opacity:.6}' +
    '#bdSheet .dl{width:100%;border:1.5px solid #F3B5BF;background:#fff;color:#D23A4E;border-radius:16px;padding:10px;font:inherit;font-weight:700;cursor:pointer;margin-top:8px}' +
    '#bdSheet .er{color:#C0263E;font-size:13.5px;margin-top:8px;font-weight:700}#bdSheet .hint{font-size:12.5px;color:#7A6A88;margin-top:6px;line-height:1.5}' +
    '#bdSheet .ob{display:grid;grid-template-columns:34px 1fr 120px;gap:8px;align-items:center;margin-top:7px}#bdSheet .ob img{width:30px;height:30px}#bdSheet .ob span{font-size:13.5px;font-weight:700;min-width:0;overflow-wrap:anywhere}#bdSheet .ob input{text-align:right;padding:8px 10px}' +
    '#bdToast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:210;background:#3A2350;color:#fff;border-radius:16px;padding:9px 16px;font-size:15px;font-weight:700;max-width:90vw;display:none;align-items:center;gap:8px;font-family:Sarabun,"Noto Sans Thai",sans-serif}#bdToast img{width:30px;height:30px}' +
    '@keyframes bdBob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-6px) rotate(4deg)}}@keyframes bdUp{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}' +
    '@media (prefers-reduced-motion:reduce){#bdBox .pig,#bdBox .cn,#bdSheet .pn{animation:none!important}}' +
    '@media (max-width:350px){#bdBox .ac .b{font-size:18px}#bdBox .hero .big{font-size:27px}#bdSheet .ob{grid-template-columns:30px 1fr 100px}}';

  function ensure() {
    if (!document.getElementById('bdCss')) { var st = document.createElement('style'); st.id = 'bdCss'; st.textContent = CSS; document.head.appendChild(st); }
    if (!document.getElementById('bdToast')) { var t = document.createElement('div'); t.id = 'bdToast'; document.body.appendChild(t); }
    box = document.getElementById('bdBox');
    if (!box) { box = document.createElement('div'); box.id = 'bdBox'; document.body.appendChild(box); box.addEventListener('click', onClick); }
  }
  function open() {
    ensure(); box.style.display = '';
    ovf = document.body.style.overflow; document.body.style.overflow = 'hidden';
    S.view = 'home'; S.mon = today().slice(0, 7);
    render(); if (BUD) load();
  }
  function close() { sheet(''); if (box) { box.style.display = 'none'; box.innerHTML = ''; } document.body.style.overflow = ovf; }
  function load() {
    S.loading = true; S.err = '';
    return post({ a: 'get' }).then(take).catch(function () { S.loading = false; S.err = 'โหลดข้อมูลไม่สำเร็จ ลองกด 🔄 อีกครั้ง'; render(); });
  }
  function take(j) {
    S.loading = false;
    if (!j || !j.ok) { S.err = (j && j.err) || 'โหลดข้อมูลไม่สำเร็จ'; return render(); }
    S.acc = j.acc || []; S.tx = j.tx || []; S.staff = j.staff || []; S.role = j.role || ''; S.me = j.me || ''; S.pin = j.pin || ''; S.fn = j.fn || '';
    if (!S.role && lget('bud_pin') && !sget('asg_pw')) lset('bud_pin', ''); // รหัสถูกเปลี่ยน
    var last = S.tx.reduce(function (m, t) { return t.at > m ? t.at : m; }, '');
    S.upd = last; render();
  }

  function render() {
    if (!box) return;
    var h = '<div class="w"><div class="top">' + (S.view === 'acc' ? '<button class="x" data-k="home" aria-label="กลับ">‹</button>' : '<button class="x" data-k="close" aria-label="ปิด">✕</button>');
    if (S.view === 'acc') { var a = accOf(S.cur); h += '<div class="ttl">' + ico(a ? a.i : '💰') + '<span>' + esc(a ? a.n : '') + '</span></div>'; }
    else h += '<div class="ttl">' + ico('💰') + '<span>งบประมาณโรงเรียน</span></div>';
    h += '<button class="x" data-k="reload" aria-label="รีเฟรช" style="font-size:17px">🔄</button></div>';
    if (!BUD) h += '<div class="empty">' + ico('🐷') + '<b>เมนูงบประมาณกำลังติดตั้ง</b><br>อีกไม่นานเปิดใช้ได้ค่ะ</div>';
    else if (S.err && !S.acc.length) h += '<div class="empty">' + ico('🐷') + esc(S.err) + '</div>';
    else if (S.loading && !S.acc.length) h += '<div class="empty">' + ico('🪙') + 'กำลังโหลดยอดล่าสุด…</div>';
    else h += S.view === 'acc' ? accView() : homeView();
    h += '</div>';
    box.innerHTML = h;
  }
  function chips() {
    return '<div class="chips">' + months().map(function (m) { return '<button data-k="mon" data-v="' + m + '" class="' + (S.mon === m ? 'on' : '') + '">' + mTh(m) + '</button>'; }).join('') +
      '<button data-k="mon" data-v="all" class="' + (S.mon === 'all' ? 'on' : '') + '">ทั้งหมด</button></div>';
  }
  function homeView() {
    var tot = 0, ti = 0, to = 0, cards = S.acc.map(function (a) {
      var s = sum(a.id, S.mon), c = col(a.id); tot += s.bal; ti += s.inn; to += s.out;
      return '<button class="ac" data-k="acc" data-v="' + esc(a.id) + '" style="--c:' + c[0] + '">' + ico(a.i, 'ic') + '<div class="n">' + esc(a.n) + '</div>' +
        '<div class="b">' + money(s.bal) + '</div><div class="s"><span class="in">+' + money(s.inn) + '</span><span class="out">−' + money(s.out) + '</span></div></button>';
    }).join('');
    var past = S.mon !== 'all' && S.mon < today().slice(0, 7);
    var h = '<div class="hero">' + ico('🐷', 'pig') + ico('🪙', 'cn') + '<small>' + (past ? 'คงเหลือสิ้น' + mTh(S.mon, 1) : 'คงเหลือรวม ' + S.acc.length + ' บัญชี') + '</small><div class="big">' + money(tot) + ' ฿</div>' +
      '<div class="io"><span class="in">รับเข้า +' + money(ti) + '</span><span class="out">ใช้ไป −' + money(to) + '</span></div>' +
      '<div class="upd">' + (S.mon === 'all' ? 'รวมทุกเดือน' : mTh(S.mon, 1)) + (S.upd ? ' · บันทึกล่าสุด ' + dTh(S.upd.slice(0, 10)) + ' ' + S.upd.slice(11, 16) + ' น.' : '') + '</div></div>';
    h += chips() + '<div class="g">' + cards + '</div>';
    if (can()) h += '<button class="add" data-k="new">' + ico('💸') + 'เพิ่มรายการรับ / เบิกจ่าย</button>';
    h += foot();
    return h;
  }
  function accView() {
    var a = accOf(S.cur); if (!a) { S.view = 'home'; return homeView(); }
    var s = sum(a.id, S.mon), c = col(a.id), past = S.mon !== 'all' && S.mon < today().slice(0, 7);
    var h = '<div class="hd" style="--c:' + c[0] + '">' + ico(a.i, 'ic') + '<div><div style="font-weight:700;font-size:14px;color:#7A6A88">' + (past ? 'คงเหลือสิ้น' + mTh(S.mon, 1) : 'ยอดคงเหลือ') + '</div><div class="b">' + money(s.bal) + ' ฿</div></div></div>';
    h += '<div class="tri"><div>' + (S.mon === 'all' ? 'ยอดยกมา' : 'ยกมาต้นเดือน') + '<b>' + money(s.open) + '</b></div><div>รับเข้า<b class="in">+' + money(s.inn) + '</b></div><div>ใช้ไป<b class="out">−' + money(s.out) + '</b></div></div>';
    h += chips();
    var rows = s.rows.slice().reverse();
    if (!rows.length) h += '<div class="li"><div class="empty">' + ico('🧾') + 'ยังไม่มีรายการ' + (S.mon === 'all' ? '' : 'ใน' + mTh(S.mon, 1)) + '</div></div>';
    else h += '<div class="li">' + rows.map(function (r) {
      var t = r.t, p = t.d.split('-').map(Number), tag = t.t === 'in' ? '<span class="tg i">รับ</span>' : '<span class="tg o">เบิก</span>';
      var inner = '<div class="dd" style="--c:' + c[0] + ';--l:' + c[1] + '">' + p[2] + '<small>' + MS[p[1] - 1] + '</small></div><div class="t"><b>' + esc(t.x) + '</b><span>' + tag + esc(t.w ? (t.t === 'in' ? 'จาก ' : 'ผู้เบิก ') + t.w : t.by) + '</span></div>' +
        '<div class="am ' + (t.t === 'in' ? 'in' : 'out') + '">' + (t.t === 'in' ? '+' : '−') + money(t.m) + '<small>เหลือ ' + money(r.b) + '</small></div>';
      return can() ? '<button class="it" data-k="edit" data-v="' + esc(t.id) + '">' + inner + '</button>' : '<div class="it">' + inner + '</div>';
    }).join('') + '</div>';
    if (can()) h += '<button class="add" data-k="new">' + ico('💸') + 'เพิ่มรายการบัญชีนี้</button>';
    h += '<div class="foot">' + (a.od ? 'ยอดยกมา ' + money(a.ob) + ' บาท ณ ' + dTh(a.od, 1) + '<br>' : '') + 'ยอดคงเหลือคำนวณให้อัตโนมัติทุกรายการ' + (can() ? '<br>แตะรายการเพื่อแก้ไขหรือลบ' : '') + '</div>';
    return h;
  }
  function foot() {
    var h = '<div class="foot">';
    if (can()) h += '🔓 ' + esc(S.me) + ' · <button class="lnk" data-k="set">⚙️ ตั้งยอดยกมา' + (S.role === 'adm' ? '/ครูการเงิน' : '') + '</button>' + (S.role === 'fin' ? ' · <button class="lnk" data-k="logout">ออกจากระบบ</button>' : '');
    else h += 'ครูทุกคนดูยอดได้ · <button class="lnk" data-k="login">🔐 ครูการเงิน เข้าสู่ระบบ</button>';
    return h + '</div>';
  }

  // ---------- แผ่นล่าง (ฟอร์ม) ----------
  function sheet(html) {
    var el = document.getElementById('bdSheet');
    if (!html) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'bdSheet'; document.body.appendChild(el); el.addEventListener('click', onClick); el.addEventListener('input', onInput); }
    el.innerHTML = '<div class="pn">' + html + '</div>';
  }
  function formHtml() {
    var f = S.form, a = accOf(f.acc), c = col(f.acc);
    var h = '<div class="ph">' + ico(f.id ? '✏️' : '💸') + (f.id ? 'แก้ไขรายการ' : 'เพิ่มรายการ') + '<button class="x" data-k="shut" aria-label="ปิด">✕</button></div>';
    h += '<div class="ty"><button data-k="ty" data-v="out" class="o ' + (f.t === 'out' ? 'on' : '') + '">' + ico('💸') + 'เบิกจ่าย</button><button data-k="ty" data-v="in" class="i ' + (f.t === 'in' ? 'on' : '') + '">' + ico('📥') + 'รับเข้า</button></div>';
    h += '<label>บัญชี</label><div class="ag">' + S.acc.map(function (x) { var cc = col(x.id); return '<button data-k="fa" data-v="' + esc(x.id) + '" style="--c:' + cc[0] + ';--l:' + cc[1] + '" class="' + (x.id === f.acc ? 'on' : '') + '">' + ico(x.i) + esc(x.n) + '</button>'; }).join('') + '</div>';
    h += '<label for="bdX">รายการ</label><input id="bdX" value="' + esc(f.x) + '" placeholder="' + (f.t === 'in' ? 'เช่น เก็บเงินสมทบประจำเดือน' : 'เช่น ค่าของขวัญครูเกษียณ') + '" autocomplete="off">';
    var sug = recent(f.acc, f.t); if (sug.length && !f.id) h += '<div class="sug">' + sug.map(function (s) { return '<button data-k="sug" data-v="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>';
    h += '<label for="bdM">จำนวนเงิน (บาท)</label><input id="bdM" class="amt" inputmode="decimal" value="' + (f.m ? esc(f.m) : '') + '" placeholder="0" autocomplete="off">';
    h += '<label for="bdW">' + (f.t === 'in' ? 'รับจาก (ไม่ใส่ก็ได้)' : 'ผู้เบิก') + '</label><input id="bdW" list="bdStaff" value="' + esc(f.w) + '" placeholder="พิมพ์ชื่อหรือเลือก" autocomplete="off"><datalist id="bdStaff">' + S.staff.map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>';
    h += '<label for="bdD">วันที่</label><input id="bdD" type="date" value="' + esc(f.d) + '">';
    h += '<div class="pv" id="bdPv">' + preview() + '</div>';
    if (f.err) h += '<div class="er">' + esc(f.err) + '</div>';
    h += '<button class="sv" data-k="save"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'กำลังบันทึก…' : '💾 บันทึก') + '</button>';
    if (f.id) h += '<button class="dl" data-k="del"' + (S.busy ? ' disabled' : '') + '>🗑️ ลบรายการนี้</button>';
    return h;
  }
  function recent(acc, t) {
    var seen = {}, out = [];
    S.tx.filter(function (x) { return x.a === acc && x.t === t; }).sort(function (x, y) { return x.at < y.at ? 1 : -1; }).forEach(function (x) { if (!seen[x.x] && out.length < 4) { seen[x.x] = 1; out.push(x.x); } });
    return out;
  }
  function amt(v) { var n = Number(String(v || '').replace(/[, ]/g, '')); return isFinite(n) ? n : NaN; }
  function preview() {
    var f = S.form, a = accOf(f.acc); if (!a) return '';
    var cur = sum(a.id, 'all').bal, m = amt(f.m) || 0, old = 0;
    if (f.id) { var o = S.tx.filter(function (x) { return x.id === f.id; })[0]; if (o) old = o.t === 'in' ? o.m : -o.m; }
    var nb = cur - old + (f.t === 'in' ? m : -m);
    return 'ยอดคงเหลือ <b>' + esc(a.n) + '</b><br><b>' + money(cur) + ' → <span class="' + (nb < 0 ? 'out' : '') + '">' + money(nb) + ' ฿</span></b>' + (nb < 0 ? ' <span style="color:#D23A4E">(ติดลบ)</span>' : '');
  }
  function grab() { var f = S.form; if (!f) return; f.x = val('bdX'); f.m = val('bdM'); f.w = val('bdW'); f.d = val('bdD') || f.d; }
  function newForm(id) {
    if (id) { var t = S.tx.filter(function (x) { return x.id === id; })[0]; if (!t) return; S.form = { id: t.id, t: t.t, acc: t.a, x: t.x, m: String(t.m), w: t.w, d: t.d, err: '' }; }
    else S.form = { id: '', t: 'out', acc: S.view === 'acc' ? S.cur : (S.acc[0] || {}).id, x: '', m: '', w: '', d: today(), err: '' };
    sheet(formHtml());
  }
  function setHtml(err) {
    var h = '<div class="ph">' + ico('🪙') + 'ตั้งค่างบประมาณ<button class="x" data-k="shut" aria-label="ปิด">✕</button></div>';
    var od = (S.acc.filter(function (a) { return a.od; })[0] || {}).od || '';
    h += '<label for="bdOd">ยอดยกมา ณ วันที่</label><input id="bdOd" type="date" value="' + esc(od) + '"><div class="hint">นับเฉพาะรายการตั้งแต่วันนี้เป็นต้นไป</div>';
    h += '<label>ยอดยกมาของแต่ละบัญชี (บาท)</label>' + S.acc.map(function (a) { return '<div class="ob">' + ico(a.i) + '<span>' + esc(a.n) + '</span><input id="bdOb_' + esc(a.id) + '" inputmode="decimal" value="' + (a.ob ? esc(a.ob) : '') + '" placeholder="0"></div>'; }).join('');
    if (S.role === 'adm') {
      h += '<label for="bdFn" style="margin-top:18px">ชื่อครูการเงิน (ผู้บันทึก)</label><input id="bdFn" value="' + esc(S.fn) + '" list="bdStaff2" placeholder="เช่น ครูสุภาพร"><datalist id="bdStaff2">' + S.staff.map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + '</datalist>';
      h += '<label for="bdPin">รหัสครูการเงิน (ตัวเลข 4–8 หลัก)</label><input id="bdPin" inputmode="numeric" value="' + esc(S.pin) + '"><div class="hint">ส่งรหัสนี้ให้ครูการเงินทางแชทส่วนตัว ครูใส่ครั้งเดียว มือถือจะจำไว้ · ถ้าเปลี่ยนรหัส มือถือเดิมจะต้องใส่ใหม่</div>';
    }
    if (err) h += '<div class="er">' + esc(err) + '</div>';
    h += '<button class="sv" data-k="saveset"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'กำลังบันทึก…' : '💾 บันทึกการตั้งค่า') + '</button>';
    return h;
  }
  function loginHtml(err) {
    return '<div class="ph">' + ico('🔒') + 'ครูการเงิน เข้าสู่ระบบ<button class="x" data-k="shut" aria-label="ปิด">✕</button></div>' +
      '<label for="bdLp">รหัสครูการเงิน</label><input id="bdLp" type="password" inputmode="numeric" autocomplete="off" placeholder="รหัสจากรองฯ">' +
      '<div class="hint">ใส่ครั้งเดียว มือถือเครื่องนี้จะจำไว้ · รองฯ เข้าหน้าแอดมินของแอปแล้วจะแก้ได้เลยไม่ต้องใส่รหัสนี้</div>' +
      (err ? '<div class="er">' + esc(err) + '</div>' : '') + '<button class="sv" data-k="dologin"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'กำลังตรวจ…' : 'เข้าสู่ระบบ') + '</button>';
  }

  // ---------- เหตุการณ์ ----------
  function onInput(ev) { if (S.form && /^bd[MX]$/.test(ev.target.id)) { grab(); var p = document.getElementById('bdPv'); if (p) p.innerHTML = preview(); } }
  function onClick(ev) {
    var el = ev.target.closest && ev.target.closest('[data-k]');
    if (!el) { if (ev.target.id === 'bdSheet') { S.form = null; sheet(''); } return; }
    var k = el.getAttribute('data-k'), v = el.getAttribute('data-v');
    if (k === 'close') return close();
    if (k === 'reload') { toast(ico('🪙') + 'กำลังโหลดยอดล่าสุด…'); return BUD && load(); }
    if (k === 'home') { S.view = 'home'; render(); box.scrollTop = 0; return; }
    if (k === 'acc') { S.view = 'acc'; S.cur = v; render(); box.scrollTop = 0; return; }
    if (k === 'mon') { S.mon = v; return render(); }
    if (k === 'new') return newForm('');
    if (k === 'edit') return newForm(v);
    if (k === 'shut') { S.form = null; return sheet(''); }
    if (k === 'ty') { grab(); S.form.t = v; return sheet(formHtml()); }
    if (k === 'fa') { grab(); S.form.acc = v; return sheet(formHtml()); }
    if (k === 'sug') { grab(); S.form.x = v; sheet(formHtml()); var m = document.getElementById('bdM'); if (m) m.focus(); return; }
    if (k === 'save') return save();
    if (k === 'del') return del();
    if (k === 'login') return sheet(loginHtml(''));
    if (k === 'dologin') return doLogin();
    if (k === 'logout') { lset('bud_pin', ''); S.role = ''; toast('ออกจากระบบแล้ว'); return load(); }
    if (k === 'set') return sheet(setHtml(''));
    if (k === 'saveset') return saveSet();
  }
  function send(o, done, fail) {
    S.busy = true;
    return post(o).then(function (j) {
      S.busy = false;
      if (!j || !j.ok) return fail((j && j.err) || 'บันทึกไม่สำเร็จ');
      take(j); done();
    }).catch(function () { S.busy = false; fail('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'); });
  }
  function save() {
    grab(); var f = S.form, m = amt(f.m);
    if (!f.acc) f.err = 'กรุณาเลือกบัญชี'; else if (!f.x) f.err = 'กรุณาใส่ชื่อรายการ'; else if (!(m > 0)) f.err = 'กรุณาใส่จำนวนเงิน'; else if (!ok(f.d)) f.err = 'กรุณาเลือกวันที่'; else f.err = '';
    if (f.err) return sheet(formHtml());
    S.busy = true; sheet(formHtml());
    send({ a: 'save', id: f.id, acc: f.acc, t: f.t, x: f.x, m: m, w: f.w, d: f.d }, function () {
      var edit = !!f.id; S.form = null; sheet(''); toast(ico('🎉') + (edit ? 'แก้ไขแล้ว' : 'บันทึกแล้ว ทุกคนเห็นยอดใหม่ทันที'));
    }, function (e) { f.err = e; sheet(formHtml()); });
  }
  function del() {
    var f = S.form; if (!f || !f.id) return;
    if (!f.sure) { f.sure = true; f.err = 'กด 🗑️ อีกครั้งเพื่อยืนยันการลบ'; return sheet(formHtml()); }
    S.busy = true; sheet(formHtml());
    send({ a: 'del', id: f.id }, function () { S.form = null; sheet(''); toast('🗑️ ลบรายการแล้ว'); }, function (e) { f.err = e; sheet(formHtml()); });
  }
  function doLogin() {
    var p = val('bdLp'); if (!p) return sheet(loginHtml('กรุณาใส่รหัส'));
    lset('bud_pin', p); S.busy = true; sheet(loginHtml(''));
    post({ a: 'get' }).then(function (j) {
      S.busy = false;
      if (j && j.ok && j.role) { take(j); sheet(''); toast(ico('🎉') + 'สวัสดีค่ะ ' + esc(j.me)); }
      else { lset('bud_pin', ''); sheet(loginHtml('รหัสไม่ถูกต้อง')); }
    }).catch(function () { S.busy = false; lset('bud_pin', ''); sheet(loginHtml('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง')); });
  }
  function saveSet() {
    var od = val('bdOd'), list = S.acc.map(function (a) { var n = amt(val('bdOb_' + a.id)); return { acc: a.id, m: isFinite(n) ? n : 0, d: od }; });
    if (list.some(function (o) { return o.m < 0; })) return sheet(setHtml('ยอดยกมาต้องไม่ติดลบ'));
    var fn = val('bdFn'), pin = val('bdPin'), adm = S.role === 'adm';
    if (adm && pin && !/^\d{4,8}$/.test(pin)) return sheet(setHtml('รหัสครูการเงินต้องเป็นตัวเลข 4–8 หลัก'));
    S.busy = true; sheet(setHtml(''));
    var fail = function (e) { sheet(setHtml(e)); };
    send({ a: 'open', list: list }, function () {
      if (!adm || (fn === S.fn && pin === S.pin)) { sheet(''); return toast(ico('🎉') + 'บันทึกการตั้งค่าแล้ว'); }
      send({ a: 'fin', fn: fn, pin2: pin !== S.pin ? pin : '' }, function () { sheet(''); toast(ico('🎉') + 'บันทึกการตั้งค่าแล้ว'); }, fail);
    }, fail);
  }

  window.SKBud = { open: open, close: close };
})();
