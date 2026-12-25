/* bud.js — 💰 งบประมาณโรงเรียน · โรงเรียนวัดแสนเกษม (v2 · 9 ธ.ค. 2569)
 * ข้อมูล: Apps Script "งบประมาณโรงเรียน" (ไฟล์ชีต งบประมาณโรงเรียน วัดแสนเกษม)
 * เมนูย่อย: 8 บัญชีเงิน · สมุดบัญชีธนาคาร · ค่าอาหารรายเดือน · รายงานประจำเดือน (ดาวน์โหลด PDF)
 * ครูทุกคนดูยอดได้ · แอดมิน = รองฯ (รหัสผู้บริหาร) + ครูการเงิน (รหัสครูการเงิน) เพิ่ม/แก้/ลบได้
 * ยอดคงเหลือ = ยอดยกมา + รับเข้า − เบิกจ่าย (นับรายการตั้งแต่วันที่ยกมา) คำนวณในแอปทุกครั้ง */
(function () {
  var BUD = 'https://script.google.com/macros/s/AKfycbzqfKI02fX2b0r7VjJQsP_GoSjnKtyGsz8MQZ7iZiiyY0c0nnUPvDuXq5qWD4fDNfCX/exec'; // เว็บแอป Apps Script "งบประมาณโรงเรียน" (ติดตั้ง 9 ธ.ค. 69)
  var START = '2026-11'; // เปิดภาคเรียน พ.ย. 2569
  var I3D = 'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets/';
  var IC = {
    '🎁': 'Wrapped gift/3D/wrapped_gift_3d.png', '🏦': 'Bank/3D/bank_3d.png', '🎓': 'Graduation cap/3D/graduation_cap_3d.png',
    '🪷': 'Lotus/3D/lotus_3d.png', '💚': 'Green heart/3D/green_heart_3d.png', '⚽': 'Soccer ball/3D/soccer_ball_3d.png',
    '📚': 'Books/3D/books_3d.png', '🛒': 'Shopping cart/3D/shopping_cart_3d.png', '🍱': 'Bento box/3D/bento_box_3d.png',
    '📒': 'Ledger/3D/ledger_3d.png', '🖨️': 'Printer/3D/printer_3d.png', '📄': 'Page facing up/3D/page_facing_up_3d.png',
    '💰': 'Money bag/3D/money_bag_3d.png', '🐷': 'Pig face/3D/pig_face_3d.png', '🪙': 'Coin/3D/coin_3d.png', '💸': 'Money with wings/3D/money_with_wings_3d.png',
    '💵': 'Dollar banknote/3D/dollar_banknote_3d.png', '🔒': 'Locked/3D/locked_3d.png', '🎉': 'Party popper/3D/party_popper_3d.png', '🧾': 'Receipt/3D/receipt_3d.png',
    '✏️': 'Pencil/3D/pencil_3d.png', '📥': 'Inbox tray/3D/inbox_tray_3d.png', '💳': 'Credit card/3D/credit_card_3d.png'
  };
  // สีประจำบัญชี [สีเข้ม, พื้นอ่อน]
  var COL = { A1: ['#E07B00', '#FFF4E5'], A2: ['#2577BD', '#EBF6FE'], A3: ['#6E4BC9', '#F4EFFE'], A4: ['#B08600', '#FFF9E2'], A5: ['#1E8C62', '#EAFBF3'], A6: ['#C93D7C', '#FEEFF5'], A7: ['#0E7C86', '#E6F8F9'], A8: ['#B4532A', '#FDF0EA'] };
  var MS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  var MF = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  var S = { acc: [], tx: [], bank: [], fm: [], fp: [], role: '', me: '', pin: '', fn: '', view: 'home', cur: '', mon: '', rmon: '', fmon: '', form: null, login: false, err: '', loading: false, busy: false, upd: '' };
  var box, ovf = '';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lget(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lset(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  function sget(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function today() { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); }
  function ok(d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d || '')); }
  function dTh(d, full) { if (!ok(d)) return '—'; var p = d.split('-').map(Number); return p[2] + ' ' + (full ? MF : MS)[p[1] - 1] + ' ' + (full ? p[0] + 543 : String(p[0] + 543).slice(2)); }
  function mTh(m, full) { if (m === 'all') return 'ทั้งหมด'; var p = m.split('-').map(Number); return (full ? MF : MS)[p[1] - 1] + ' ' + String(p[0] + 543).slice(full ? 0 : 2); }
  function money(n) { n = Math.round((Number(n) || 0) * 100) / 100; return (n < 0 ? '−' : '') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }
  function ico(e, c) { var p = IC[e]; return p ? '<img class="' + (c || '') + '" src="' + I3D + encodeURI(p) + '" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode(\'' + e + '\'))">' : esc(e); }
  function val(id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; }
  function toast(m) { var t = document.getElementById('bdToast'); if (!t) return; t.innerHTML = m; t.style.display = 'flex'; clearTimeout(toast.h); toast.h = setTimeout(function () { t.style.display = 'none'; }, 3000); }
  function sset(k, v) { try { if (v) sessionStorage.setItem(k, v); else sessionStorage.removeItem(k); } catch (e) {} }
  function cred() { var o = {}; var pw = sget('asg_pw') || sget('bud_pw'), pin = lget('bud_pin'); if (pw) o.pw = pw; if (pin) o.pin = pin; return o; }
  function post(o) {
    var c = cred(); for (var k in c) o[k] = c[k];
    return fetch(BUD, { method: 'POST', body: JSON.stringify(o) }).then(function (r) { return r.json(); });
  }
  function can() { return S.role === 'fin' || S.role === 'adm'; }
  function accOf(id) { for (var i = 0; i < S.acc.length; i++) if (S.acc[i].id === id) return S.acc[i]; return null; }
  function col(id) { return COL[id] || ['#0A7F45', '#EAFBF3']; }
  function amt(v) { var n = Number(String(v == null ? '' : v).replace(/[, ]/g, '')); return String(v == null ? '' : v).trim() === '' ? NaN : isFinite(n) ? n : NaN; }
  function addM(m, k) { var p = m.split('-').map(Number), x = p[0] * 12 + p[1] - 1 + k; return Math.floor(x / 12) + '-' + ('0' + (x % 12 + 1)).slice(-2); }

  // ---------- คำนวณ ----------
  function sorted(id) { // รายการที่นับยอด เรียงเก่า→ใหม่ พร้อมยอดคงเหลือหลังแต่ละรายการ
    var a = accOf(id), bal = a ? a.ob : 0;
    return S.tx.filter(function (t) { return t.a === id && (!a.od || t.d >= a.od); })
      .sort(function (x, y) { return x.d < y.d ? -1 : x.d > y.d ? 1 : (x.at < y.at ? -1 : x.at > y.at ? 1 : 0); })
      .map(function (t) { bal += t.t === 'in' ? t.m : -t.m; return { t: t, b: bal }; });
  }
  function sum(id, mon) { // {bal(สิ้นช่วง), open(ต้นช่วง), inn, out, rows(ในช่วง)}
    var a = accOf(id), L = sorted(id), o = { bal: a ? a.ob : 0, open: a ? a.ob : 0, inn: 0, out: 0, rows: [] };
    L.forEach(function (r) {
      var m = r.t.d.slice(0, 7), inM = mon === 'all' || m === mon;
      if (mon !== 'all' && m < mon) o.open = r.b;
      if (inM) { o.rows.push(r); if (r.t.t === 'in') o.inn += r.t.m; else o.out += r.t.m; }
      if (mon === 'all' || m <= mon) o.bal = r.b;
    });
    if (mon !== 'all') o.bal = o.open + o.inn - o.out;
    return o;
  }
  function mlist() { // เดือนตั้งแต่เปิดภาคเรียนถึงเดือนล่าสุดที่มีข้อมูล
    var last = today().slice(0, 7), first = START, L = [];
    S.tx.forEach(function (t) { if (ok(t.d)) { var m = t.d.slice(0, 7); if (m > last) last = m; if (m < first) first = m; } });
    S.acc.forEach(function (a) { if (ok(a.od) && a.od.slice(0, 7) < first) first = a.od.slice(0, 7); });
    for (var m = first; m <= last && L.length < 60; m = addM(m, 1)) L.push(m);
    return L;
  }
  function months() { return mlist().slice(-6); }
  function fmlist() { // ค่าอาหาร: ปุ่มเดือนหน้าขึ้นตั้งแต่วันที่ 25 (ครูจ่ายล่วงหน้า)
    var td = today(), L = mlist(), nx = Number(td.slice(8, 10)) >= 25 ? addM(td.slice(0, 7), 1) : td.slice(0, 7);
    S.fp.forEach(function (x) { if (/^\d{4}-\d{2}$/.test(x.mo || '') && x.mo > nx) nx = x.mo; });
    while (L[L.length - 1] < nx) L.push(addM(L[L.length - 1], 1));
    return L.slice(-6);
  }
  function foodOf(mo) { // {rows:[{p, pay}], paid, cash, tr, tot, due}
    var o = { rows: [], paid: 0, cash: 0, tr: 0, tot: 0, due: 0, skip: 0, n: 0 };
    S.fm.forEach(function (p) {
      var pay = S.fp.filter(function (x) { return x.mo === mo && x.n === p.n && x.h; })[0] || null;
      o.rows.push({ p: p, pay: pay });
      if (pay && !(pay.m > 0)) { o.skip++; return; } // 0 บาท = ไม่เก็บเดือนนี้ ไม่นับรวม
      o.n++; o.due += p.r;
      if (pay) { o.paid++; o.tot += pay.m; if (pay.h === 'โอน') o.tr += pay.m; else o.cash += pay.m; }
    });
    return o;
  }

  var CSS = '#bdBox,#bdSheet,#bdToast{color-scheme:light}#bdBox{position:fixed;inset:0;z-index:200;overflow-y:auto;-webkit-overflow-scrolling:touch;background:linear-gradient(180deg,#FFF6E0,#FDF2F8 40%,#EEF6FF);font-family:Sarabun,"Noto Sans Thai",sans-serif;color:#2B2440;padding:env(safe-area-inset-top,0px) 0 calc(24px + env(safe-area-inset-bottom,0px))}' +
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
    '@media (max-width:350px){#bdBox .ac .b{font-size:18px}#bdBox .hero .big{font-size:27px}#bdSheet .ob{grid-template-columns:30px 1fr 100px}}' +
    '#bdBox .sec{font-weight:800;font-size:16px;color:#5B21B6;margin:16px 2px 2px;display:flex;align-items:center;gap:6px}' +
    '#bdBox .mn{display:grid;grid-template-columns:1fr;gap:10px;margin-top:8px}' +
    '#bdBox .mi{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:0;border-radius:20px;padding:12px 14px;font:inherit;color:#fff;cursor:pointer;box-shadow:0 5px 14px rgba(80,60,120,.18);min-width:0}' +
    '#bdBox .mi img{width:46px;height:46px;flex:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.2))}#bdBox .mi b{display:block;font-size:17px;font-weight:800;text-shadow:0 1px 3px rgba(0,0,0,.25)}#bdBox .mi small{display:block;font-size:13px;opacity:.95;overflow-wrap:anywhere}' +
    '#bdBox .mi .t{flex:1;min-width:0}#bdBox .mi .r{font-size:22px;flex:none;opacity:.85}' +
    '#bdBox .m1{background:linear-gradient(135deg,#4F7CFF,#3B5BDB)}#bdBox .m2{background:linear-gradient(135deg,#FF8FA3,#E8578A)}#bdBox .m3{background:linear-gradient(135deg,#20B486,#0C8A6A)}' +
    '#bdBox .bk{background:#fff;border-radius:18px;padding:11px 13px;margin-top:9px;box-shadow:0 3px 10px rgba(80,60,120,.08);display:flex;gap:10px;align-items:center;width:100%;border:0;font:inherit;color:inherit;text-align:left}#bdBox button.bk{cursor:pointer}' +
    '#bdBox .bk .lg{width:42px;height:42px;border-radius:12px;flex:none;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:13px;line-height:1.1;text-align:center}' +
    '#bdBox .bk .t{flex:1;min-width:0}#bdBox .bk .t b{display:block;font-size:14.5px;overflow-wrap:anywhere;line-height:1.3}#bdBox .bk .t span{font-size:12px;color:#7A6A88}' +
    '#bdBox .bk .am{font-size:16px}#bdBox .na{color:#A79BB5;font-weight:700;font-size:13px}' +
    '#bdBox .fs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}#bdBox .fs div{background:#fff;border-radius:14px;padding:7px 6px;font-size:12px;color:#7A6A88;text-align:center}#bdBox .fs b{display:block;font-size:16px;color:#2B2440}' +
    '#bdBox .bar{height:12px;border-radius:8px;background:#F1ECF6;overflow:hidden;margin-top:10px}#bdBox .bar i{display:block;height:100%;background:linear-gradient(90deg,#FF8FA3,#E8578A);border-radius:8px}' +
    '#bdBox .pill.z{background:#EEEAF2;color:#7A6A88}#bdBox .fp{display:flex;align-items:center;gap:10px;padding:9px 12px;border-bottom:1px solid #F1ECF6;width:100%;background:none;border-left:0;border-right:0;border-top:0;font:inherit;color:inherit;text-align:left}#bdBox .fp:last-child{border-bottom:0}#bdBox button.fp{cursor:pointer}' +
    '#bdBox .fp .no{width:26px;flex:none;color:#A79BB5;font-weight:700;text-align:center}#bdBox .fp .t{flex:1;min-width:0}#bdBox .fp .t b{display:block;font-size:14.5px;overflow-wrap:anywhere}#bdBox .fp .t span{font-size:12px;color:#7A6A88}' +
    '#bdBox .pill{flex:none;border-radius:99px;padding:3px 10px;font-size:12.5px;font-weight:800;white-space:nowrap}#bdBox .pill.c{background:#E1F6EC;color:#13865A}#bdBox .pill.tr{background:#E3EEFF;color:#2E5BCC}#bdBox .pill.n{background:#FDE7EA;color:#D23A4E}' +
    '#bdBox .sub{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:2px solid #C9B6F2;background:#fff;color:#6E4BC9;border-radius:16px;padding:10px;font:inherit;font-weight:800;font-size:15px;cursor:pointer;margin-top:10px}#bdBox .sub img{width:26px;height:26px}' +
    '#bdBox .it .q{display:inline-block;background:#EAFBF3;color:#1E8C62;border-radius:8px;padding:0 6px;font-size:11.5px;font-weight:800;margin-left:4px}' +
    '#bdBox .doc{background:#fff;border-radius:16px;padding:16px 14px;margin-top:10px;box-shadow:0 3px 10px rgba(80,60,120,.08);color:#1F1A2E;font-size:13.5px}' +
    '#bdBox .doc .h2c{font-size:18px;font-weight:800;text-align:center;margin:0;line-height:1.4;color:#1F1A2E}#bdBox .doc .h3c{font-size:15px;font-weight:800;margin:16px 0 6px;color:#3A2350;border-left:5px solid var(--c,#6E4BC9);padding-left:8px}#bdBox .doc .bc{text-align:center;color:#5E566E;font-size:13px}' +
    '#bdBox .doc table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:12.5px}#bdBox .doc th,#bdBox .doc td{border:1px solid #DDD3EA;padding:4px 5px;vertical-align:top;overflow-wrap:anywhere}#bdBox .doc th,#bdBox .doc td{color:#1F1A2E!important;background:#fff!important;position:static!important;text-align:left;white-space:normal}#bdBox .doc th{background:#F4EFFE!important;font-weight:800}' +
    '#bdBox .doc td.bn,#bdBox .doc th.bn{text-align:right;white-space:nowrap}#bdBox .doc tr.tt td{font-weight:800;background:#FFF8E6!important}#bdBox .doc .none{color:#7A6A88;font-size:12.5px;margin:2px 0 0 13px}' +
    '#bdBox .doc .sig{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:26px;text-align:center;font-size:13px;line-height:1.9}' +
    '#bdBox .doc .sig{margin-top:58px!important}#bdBox .doc .sig .dt{position:relative;display:inline-block}#bdBox .doc .sig .sg{position:absolute;left:50%;bottom:1px;transform:translateX(-50%);object-fit:contain;object-position:center bottom;pointer-events:none}' +
    '#bdBox .doc .sig .sf{width:112px;height:62px}#bdBox .doc .sig .sd{width:124px;height:42px}' +
    '#bdBox .qrc{display:flex;align-items:center;gap:14px;background:#fff;border-radius:18px;padding:12px 14px;margin:10px 0;box-shadow:0 2px 10px rgba(80,60,120,.08)}#bdBox .qrc img{width:132px;height:132px;flex:none;image-rendering:pixelated;border-radius:8px}#bdBox .qrc div{display:flex;flex-direction:column;gap:3px;min-width:0}#bdBox .qrc b{font-size:15px;color:#2E3A8C}#bdBox .qrc span{font-size:13px;color:#5A4E6A}#bdBox .qrc small{font-size:12px;color:#9A8FA8}' +
    '#bdBox .rtop{display:flex;gap:8px;align-items:center;margin-top:8px}#bdBox .rtop select{flex:1;min-width:0;font:inherit;font-size:16px;border:1.5px solid #E2D8EE;border-radius:12px;padding:9px 10px;background:#fff;color:#2B2440}' +
    '#bdBox .pdf{flex:none;border:0;background:linear-gradient(135deg,#E8578A,#C93D7C);color:#fff;border-radius:14px;padding:10px 14px;font:inherit;font-weight:800;font-size:15px;cursor:pointer;display:flex;align-items:center;gap:6px}#bdBox .pdf img{width:24px;height:24px}' +
    '#bdSheet .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}#bdSheet textarea{font:inherit;font-size:16px;width:100%;border:1.5px solid #E2D8EE;border-radius:12px;padding:10px 12px;background:#fff;color:#2B2440;resize:vertical}' +
    '#bdSheet .ty .on.c{border-color:#13865A;background:#E1F6EC;color:#13865A}#bdSheet .ty .on.tr{border-color:#2E5BCC;background:#E3EEFF;color:#2E5BCC}' +
    '@media print{@page{size:A4;margin:12mm}html,body{overflow:visible!important;height:auto!important;background:#fff!important}body>*:not(#bdBox){display:none!important}' +
    '#bdBox{position:static!important;overflow:visible!important;background:#fff!important;padding:0!important}#bdBox .w{max-width:none!important;padding:0!important}#bdBox .np{display:none!important}' +
    '#bdBox .doc{box-shadow:none!important;padding:0!important;margin:0!important;font-size:12.5pt;font-family:"TH SarabunPSK","Sarabun",sans-serif}#bdBox .doc table{font-size:11.5pt}#bdBox .doc .h3c{break-after:avoid}#bdBox .doc tr{break-inside:avoid}#bdBox .doc .sig{break-inside:avoid}}' +
    '@media (max-width:350px){#bdBox .doc table{font-size:11.5px}#bdBox .mi b{font-size:16px}}';


  function ensure() {
    if (!document.getElementById('bdCss')) { var st = document.createElement('style'); st.id = 'bdCss'; st.textContent = CSS; document.head.appendChild(st); }
    if (!document.getElementById('bdToast')) { var t = document.createElement('div'); t.id = 'bdToast'; document.body.appendChild(t); }
    box = document.getElementById('bdBox');
    if (!box) { box = document.createElement('div'); box.id = 'bdBox'; document.body.appendChild(box); box.addEventListener('click', onClick); box.addEventListener('change', onChange); }
  }
  function open() {
    ensure(); box.style.display = '';
    ovf = document.body.style.overflow; document.body.style.overflow = 'hidden';
    S.view = 'home'; S.mon = today().slice(0, 7); S.fmon = S.mon; S.rmon = S.mon;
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
    S.acc = j.acc || []; S.tx = j.tx || []; S.bank = j.bank || []; S.fm = j.fm || []; S.fp = j.fp || [];
    if ((j.role || '') !== S.role) S.sig = null; // สิทธิ์เปลี่ยน → ขอลายเซ็นใหม่
    S.role = j.role || ''; S.me = j.me || ''; S.pin = j.pin || ''; S.fn = j.fn || '';
    if (!S.role && lget('bud_pin') && !sget('asg_pw')) lset('bud_pin', ''); // รหัสถูกเปลี่ยน
    S.upd = S.tx.reduce(function (m, t) { return t.at > m ? t.at : m; }, '');
    render();
  }

  var TT = { home: ['💰', 'งบประมาณโรงเรียน'], bank: ['📒', 'สมุดบัญชีธนาคาร'], food: ['🍱', 'ค่าอาหารรายเดือน'], rep: ['📄', 'รายงานประจำเดือน'] };
  function render() {
    if (!box) return;
    var a = S.view === 'acc' ? accOf(S.cur) : null, tt = a ? [a.i, a.n] : (TT[S.view] || TT.home);
    var h = '<div class="w"><div class="top np">' + (S.view !== 'home' ? '<button class="x" data-k="home" aria-label="กลับ">‹</button>' : '<button class="x" data-k="close" aria-label="ปิด">✕</button>');
    h += '<div class="ttl">' + ico(tt[0]) + '<span>' + esc(tt[1]) + '</span></div><button class="x" data-k="reload" aria-label="รีเฟรช" style="font-size:17px">🔄</button></div>';
    if (!BUD) h += '<div class="empty">' + ico('🐷') + '<b>เมนูงบประมาณกำลังติดตั้ง</b><br>อีกไม่นานเปิดใช้ได้ค่ะ</div>';
    else if (S.err && !S.acc.length) h += '<div class="empty">' + ico('🐷') + esc(S.err) + '</div>';
    else if (S.loading && !S.acc.length) h += '<div class="empty">' + ico('🪙') + 'กำลังโหลดยอดล่าสุด…</div>';
    else h += S.view === 'acc' ? accView() : S.view === 'bank' ? bankView() : S.view === 'food' ? foodView() : S.view === 'rep' ? repView() : homeView();
    h += '</div>';
    box.innerHTML = h;
  }
  function chips(key, list) {
    var cur = S[key];
    return '<div class="chips np">' + list.map(function (m) { return '<button data-k="mon" data-f="' + key + '" data-v="' + m + '" class="' + (cur === m ? 'on' : '') + '">' + mTh(m) + '</button>'; }).join('') +
      (key === 'mon' ? '<button data-k="mon" data-f="mon" data-v="all" class="' + (cur === 'all' ? 'on' : '') + '">ทั้งหมด</button>' : '') + '</div>';
  }
  function homeView() {
    var tot = 0, ti = 0, to = 0, cards = S.acc.map(function (a) {
      var s = sum(a.id, S.mon), c = col(a.id); tot += s.bal; ti += s.inn; to += s.out;
      return '<button class="ac" data-k="acc" data-v="' + esc(a.id) + '" style="--c:' + c[0] + '">' + ico(a.i, 'ic') + '<div class="bn">' + esc(a.n) + '</div>' +
        '<div class="b">' + money(s.bal) + '</div><div class="s"><span class="in">+' + money(s.inn) + '</span><span class="out">−' + money(s.out) + '</span></div></button>';
    }).join('');
    var past = S.mon !== 'all' && S.mon < today().slice(0, 7);
    var h = '<div class="hero">' + ico('🐷', 'pig') + ico('🪙', 'cn') + '<small>' + (past ? 'คงเหลือสิ้น' + mTh(S.mon, 1) : 'คงเหลือรวม ' + S.acc.length + ' บัญชี') + '</small><div class="big">' + money(tot) + ' ฿</div>' +
      '<div class="io"><span class="in">รับเข้า +' + money(ti) + '</span><span class="out">ใช้ไป −' + money(to) + '</span></div>' +
      '<div class="upd">' + (S.mon === 'all' ? 'รวมทุกเดือน' : mTh(S.mon, 1)) + (S.upd ? ' · บันทึกล่าสุด ' + dTh(S.upd.slice(0, 10)) + ' ' + S.upd.slice(11, 16) + ' น.' : '') + '</div></div>';
    var bk = S.bank.reduce(function (o, b) { if (b.m == null) o.na++; else o.t += b.m; return o; }, { t: 0, na: 0 });
    var fd = foodOf(today().slice(0, 7));
    h += '<div class="mn">' +
      '<button class="mi m3" data-k="go" data-v="rep">' + ico('📄') + '<div class="t"><b>รายงานประจำเดือน</b><small>สรุปทุกบัญชี · ดาวน์โหลด PDF ใช้ในที่ประชุม</small></div><span class="r">›</span></button>' +
      '<button class="mi m1" data-k="go" data-v="bank">' + ico('📒') + '<div class="t"><b>สมุดบัญชีธนาคาร</b><small>' + S.bank.length + ' เล่ม · รวม ' + money(bk.t) + ' ฿' + (bk.na ? ' · ยังไม่ระบุยอด ' + bk.na + ' เล่ม' : '') + '</small></div><span class="r">›</span></button>' +
      '<button class="mi m2" data-k="go" data-v="food">' + ico('🍱') + '<div class="t"><b>ค่าอาหารรายเดือน</b><small>' + mTh(today().slice(0, 7), 1) + ' จ่ายแล้ว ' + fd.paid + '/' + fd.n + ' คน · ' + money(fd.tot) + ' ฿</small></div><span class="r">›</span></button></div>';
    h += '<div class="sec">' + ico('💰', '').replace('<img ', '<img style="width:24px;height:24px" ') + 'บัญชีเงิน ' + S.acc.length + ' บัญชี</div>';
    h += chips('mon', months()) + '<div class="g">' + cards + '</div>';
    if (can()) h += '<button class="add" data-k="new">' + ico('💸') + 'เพิ่มรายการรับ / เบิกจ่าย</button>';
    h += foot();
    return h;
  }
  function txLine(r, c, edit) {
    var t = r.t, p = t.d.split('-').map(Number), tag = t.t === 'in' ? '<span class="tg i">รับ</span>' : '<span class="tg o">เบิก</span>';
    var inner = '<div class="dd" style="--c:' + c[0] + ';--l:' + c[1] + '">' + p[2] + '<small>' + MS[p[1] - 1] + '</small></div><div class="t"><b>' + esc(t.x) + (t.q ? '<span class="q">' + esc(t.q) + '</span>' : '') + '</b><span>' + tag + esc(t.w ? (t.t === 'in' ? 'จาก ' : 'ผู้เบิก ') + t.w : t.by) + '</span></div>' +
      '<div class="am ' + (t.t === 'in' ? 'in' : 'out') + '">' + (t.t === 'in' ? '+' : '−') + money(t.m) + '<small>เหลือ ' + money(r.b) + '</small></div>';
    return edit ? '<button class="it" data-k="edit" data-v="' + esc(t.id) + '">' + inner + '</button>' : '<div class="it">' + inner + '</div>';
  }
  function accView() {
    var a = accOf(S.cur); if (!a) { S.view = 'home'; return homeView(); }
    var s = sum(a.id, S.mon), c = col(a.id), past = S.mon !== 'all' && S.mon < today().slice(0, 7);
    var h = '<div class="hd" style="--c:' + c[0] + '">' + ico(a.i, 'ic') + '<div><div style="font-weight:700;font-size:14px;color:#7A6A88">' + (past ? 'คงเหลือสิ้น' + mTh(S.mon, 1) : 'ยอดคงเหลือ') + '</div><div class="b">' + money(s.bal) + ' ฿</div>' + (a.note ? '<div style="font-size:12px;color:#7A6A88">' + esc(a.note) + '</div>' : '') + '</div></div>';
    h += '<div class="tri"><div>' + (S.mon === 'all' ? 'ยอดยกมา' : 'ยกมาต้นเดือน') + '<b>' + money(s.open) + '</b></div><div>รับเข้า<b class="in">+' + money(s.inn) + '</b></div><div>ใช้ไป<b class="out">−' + money(s.out) + '</b></div></div>';
    h += chips('mon', months());
    var rows = s.rows.slice().reverse();
    if (!rows.length) h += '<div class="li"><div class="empty">' + ico('🧾') + 'ยังไม่มีรายการ' + (S.mon === 'all' ? '' : 'ใน' + mTh(S.mon, 1)) + '</div></div>';
    else h += '<div class="li">' + rows.map(function (r) { return txLine(r, c, can()); }).join('') + '</div>';
    if (can()) h += '<button class="add" data-k="new">' + ico('💸') + 'เพิ่มรายการบัญชีนี้</button>';
    h += '<div class="foot">' + (a.od ? 'ยอดยกมา ' + money(a.ob) + ' บาท ณ ' + dTh(a.od, 1) + '<br>' : '') + 'ยอดคงเหลือคำนวณให้อัตโนมัติทุกรายการ' + (can() ? '<br>แตะรายการเพื่อแก้ไขหรือลบ' : '') + '</div>';
    return h;
  }
  var BKC = { 'กรุงไทย': '#1BA5E1', 'ออมสิน': '#EB198D', 'กรุงเทพ': '#1E4598', 'กสิกร': '#138F2D', 'ไทยพาณิชย์': '#4E2E7F', 'ธ.ก.ส.': '#3C9A3A', 'กรุงศรี': '#E8B500' };
  function bankView() {
    var t = 0, na = 0; S.bank.forEach(function (b) { if (b.m == null) na++; else t += b.m; });
    var h = '<div class="hd" style="--c:#3B5BDB">' + ico('📒', 'ic') + '<div><div style="font-weight:700;font-size:14px;color:#7A6A88">รวมยอดคงเหลือ ' + S.bank.length + ' เล่ม</div><div class="b">' + money(t) + ' ฿</div>' + (na ? '<div style="font-size:12px;color:#D23A4E;font-weight:700">ยังไม่ระบุยอด ' + na + ' เล่ม</div>' : '') + '</div></div>';
    h += S.bank.map(function (b) {
      var bc = BKC[b.bk] || '#7A6A88';
      var inner = '<div class="lg" style="background:' + bc + '">' + esc(b.bk.slice(0, 7)) + '</div><div class="t"><b>' + esc(b.n) + '</b><span>' + esc(b.bk + (b.br ? ' ' + b.br : '')) + (b.no ? ' · ' + esc(b.no) : '') + (b.d ? ' · ณ ' + dTh(b.d) : '') + (b.note ? ' · ' + esc(b.note) : '') + '</span></div>' +
        '<div class="am">' + (b.m == null ? '<span class="na">ยังไม่ระบุ</span>' : money(b.m)) + '</div>';
      return can() ? '<button class="bk" data-k="bedit" data-v="' + esc(b.id) + '">' + inner + '</button>' : '<div class="bk">' + inner + '</div>';
    }).join('');
    if (can()) h += '<button class="add" data-k="bnew">' + ico('📒') + 'เพิ่มสมุดบัญชีธนาคาร</button>';
    h += '<div class="foot">' + (can() ? 'แตะสมุดแต่ละเล่มเพื่ออัปเดตยอดคงเหลือ' : 'เลขบัญชีแสดงเฉพาะแอดมิน') + '</div>';
    return h;
  }
  function foodView() {
    var mo = S.fmon, f = foodOf(mo), pc = f.n ? Math.round(f.paid * 100 / f.n) : 0;
    var h = chips('fmon', fmlist());
    h += '<div class="hd" style="--c:#E8578A">' + ico('🍱', 'ic') + '<div style="flex:1;min-width:0"><div style="font-weight:700;font-size:14px;color:#7A6A88">ค่าอาหาร' + mTh(mo, 1) + '</div><div class="b">' + money(f.tot) + ' ฿</div><div style="font-size:12.5px;color:#7A6A88">จ่ายแล้ว ' + f.paid + ' จาก ' + f.n + ' คน' + (f.skip ? ' (ไม่เก็บ ' + f.skip + ')' : '') + ' · ควรได้ ' + money(f.due) + ' ฿</div><div class="bar"><i style="width:' + pc + '%"></i></div></div></div>';
    h += '<div class="fs"><div>เงินสด<b class="in">' + money(f.cash) + '</b></div><div>โอน<b style="color:#2E5BCC">' + money(f.tr) + '</b></div><div>ยังไม่จ่าย<b class="out">' + (f.n - f.paid) + ' คน</b></div></div>';
    if (!S.qr) qrLoad();
    if (S.qr && S.qr.img) h += '<div class="qrc"><img src="' + S.qr.img + '" alt="QR พร้อมเพย์ค่าอาหาร"><div><b>📲 สแกนจ่ายค่าอาหาร</b><span>พร้อมเพย์ · กรุงไทย</span><span>' + esc(S.qr.nm || '') + '</span><small>โอนแล้วแจ้งครูการเงิน</small></div></div>';
    h += '<div class="li">' + f.rows.map(function (r, i) {
      var p = r.pay, z = p && !(p.m > 0), pill = z ? '<span class="pill z">ไม่เก็บ</span>' : p ? '<span class="pill ' + (p.h === 'โอน' ? 'tr' : 'c') + '">' + esc(p.h) + '</span>' : '<span class="pill n">ยังไม่จ่าย</span>';
      var inner = '<span class="no">' + (i + 1) + '</span><div class="t"><b>' + esc(r.p.nk || r.p.n) + '</b><span>' + (z ? '0 ฿ · ไม่เก็บเดือนนี้' : p ? 'จ่าย ' + money(p.m) + ' ฿ · ' + dTh(p.d) : esc(r.p.nk ? r.p.n : '') + ' · ' + money(r.p.r) + ' ฿') + '</span></div>' + pill;
      return can() ? '<button class="fp" data-k="fpay" data-v="' + i + '">' + inner + '</button>' : '<div class="fp">' + inner + '</div>';
    }).join('') + '</div>';
    if (can()) {
      if (f.tot > 0) h += '<button class="sub" data-k="f2a">' + ico('📥') + 'บันทึกยอด ' + money(f.tot) + ' ฿ เข้าบัญชีสัมมนา</button>';
      h += '<button class="sub" data-k="fadd" style="border-color:#F3B5BF;color:#C93D7C">➕ เพิ่มชื่อผู้จ่ายค่าอาหาร</button>';
    }
    h += '<div class="foot">' + (can() ? 'แตะชื่อเพื่อบันทึกว่าจ่ายแล้ว (เงินสด/โอน) หรือแก้ไข' : 'ครูการเงินเป็นผู้บันทึก') + '</div>';
    return h;
  }
  function repView() {
    var mo = S.rmon, L = mlist().slice().reverse();
    var h = '<div class="rtop np"><select data-k="rmon" aria-label="เลือกเดือน">' + L.map(function (m) { return '<option value="' + m + '"' + (m === mo ? ' selected' : '') + '>' + mTh(m, 1) + '</option>'; }).join('') + '</select><button class="pdf" data-k="pdf">' + ico('🖨️') + 'PDF</button></div>';
    h += '<div class="doc"><div class="bc">โรงเรียนวัดแสนเกษม สำนักงานเขตหนองจอก กรุงเทพมหานคร</div><div class="h2c">รายงานการเงิน ประจำเดือน' + mTh(mo, 1) + '</div><div class="bc">ข้อมูล ณ วันที่ ' + dTh(today(), 1) + '</div>';
    var T = { o: 0, i: 0, x: 0, b: 0 }, quiet = [], det = '';
    h += '<div class="h3c">1. สรุปยอดเงินแต่ละบัญชี (บาท)</div><table><colgroup><col style="width:27%"><col><col><col><col></colgroup><tr><th>บัญชี</th><th class="bn">ยกมา</th><th class="bn">รับ</th><th class="bn">จ่าย</th><th class="bn">คงเหลือ</th></tr>';
    S.acc.forEach(function (a) {
      var s = sum(a.id, mo); T.o += s.open; T.i += s.inn; T.x += s.out; T.b += s.bal;
      h += '<tr><td>' + esc(a.n) + '</td><td class="bn">' + money(s.open) + '</td><td class="bn">' + money(s.inn) + '</td><td class="bn">' + money(s.out) + '</td><td class="bn">' + money(s.bal) + '</td></tr>';
      if (!s.rows.length) { quiet.push(a.n); return; }
      det += '<div style="font-weight:800;margin:10px 0 4px;color:' + col(a.id)[0] + '">' + esc(a.n) + '</div><table><colgroup><col style="width:16%"><col style="width:44%"><col style="width:20%"><col style="width:20%"></colgroup><tr><th>วันที่</th><th>รายการ</th><th class="bn">รับ/จ่าย</th><th class="bn">คงเหลือ</th></tr>' +
        s.rows.map(function (r) { var t = r.t; return '<tr><td>' + dTh(t.d) + '</td><td>' + esc(t.x) + (t.q ? ' (' + esc(t.q) + ')' : '') + (t.w ? '<br><small>' + (t.t === 'in' ? 'จาก ' : 'ผู้เบิก ') + esc(t.w) + '</small>' : '') + '</td><td class="bn">' + (t.t === 'in' ? '+' : '−') + money(t.m) + '</td><td class="bn">' + money(r.b) + '</td></tr>'; }).join('') + '</table>';
    });
    h += '<tr class="tt"><td>รวม</td><td class="bn">' + money(T.o) + '</td><td class="bn">' + money(T.i) + '</td><td class="bn">' + money(T.x) + '</td><td class="bn">' + money(T.b) + '</td></tr></table>';
    h += '<div class="h3c">2. รายละเอียดรายรับ-รายจ่าย</div>' + (det || '<div class="none">ไม่มีรายการในเดือนนี้</div>') + (quiet.length && det ? '<div class="none" style="margin-top:6px">ไม่มีความเคลื่อนไหว: ' + esc(quiet.join(', ')) + '</div>' : '');
    var f = foodOf(mo), un = f.rows.filter(function (r) { return !r.pay; }).map(function (r) { return r.p.nk || r.p.n; }), sk = f.rows.filter(function (r) { return r.pay && !(r.pay.m > 0); }).map(function (r) { return r.p.nk || r.p.n; });
    h += '<div class="h3c">3. ค่าอาหารครูประจำเดือน</div><div style="margin-left:13px;line-height:1.7">จ่ายแล้ว ' + f.paid + ' จาก ' + f.n + ' คน รวม <b>' + money(f.tot) + '</b> บาท (เงินสด ' + money(f.cash) + ' · โอน ' + money(f.tr) + ')' + (un.length ? '<br>ยังไม่จ่าย: ' + esc(un.join(', ')) : '<br>จ่ายครบทุกคน') + (sk.length ? '<br>ไม่เก็บเดือนนี้: ' + esc(sk.join(', ')) : '') + '</div>';
    if (can() && !S.sig) sigLoad();
    var sg = S.sig || {}, dots = function (src, c) { return '<span class="dt">....................................' + (src ? '<img class="sg ' + c + '" src="' + src + '" alt="ลายเซ็น">' : '') + '</span>'; };
    h += '<div class="sig"><div>ลงชื่อ ' + dots(sg.fin, 'sf') + '<br>(' + esc(S.fn || '....................................') + ')<br>ครูการเงิน ผู้รายงาน</div><div>ลงชื่อ ' + dots(sg.dir, 'sd') + '<br>(นางสาวกาญจนา ทับทิมศรี)<br>ผู้อำนวยการสถานศึกษา โรงเรียนวัดแสนเกษม</div></div></div>';
    h += '<div class="foot np">กด PDF แล้วเลือก <b>บันทึกเป็น PDF</b> · ถ้าเปิดจาก LINE ให้กด ⋯ เปิดใน Chrome/Safari ก่อน</div>';
    return h;
  }
  function foot() {
    var h = '<div class="foot">';
    if (can()) h += '🔓 ' + esc(S.me) + ' · <button class="lnk" data-k="set">⚙️ ตั้งยอดยกมา' + (S.role === 'adm' ? '/ครูการเงิน' : '/เปลี่ยนรหัส') + '</button>' + (S.role === 'fin' || sget('bud_pw') ? ' · <button class="lnk" data-k="logout">ออกจากระบบ</button>' : '');
    else h += 'ครูทุกคนดูยอดได้ · <button class="lnk" data-k="login">🔐 ครูการเงิน/ผู้บริหาร เข้าสู่ระบบ</button>';
    return h + '</div>';
  }

  // ---------- แผ่นล่าง (ฟอร์ม) ----------
  function sheet(html) {
    var el = document.getElementById('bdSheet');
    if (!html) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.id = 'bdSheet'; document.body.appendChild(el); el.addEventListener('click', onClick); el.addEventListener('input', onInput); }
    el.innerHTML = '<div class="pn">' + html + '</div>';
  }
  function head(e, t) { return '<div class="ph">' + ico(e) + esc(t) + '<button class="x" data-k="shut" aria-label="ปิด">✕</button></div>'; }
  function tail(f, delTxt) {
    var h = f.err ? '<div class="er">' + esc(f.err) + '</div>' : '';
    h += '<button class="sv" data-k="save"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'กำลังบันทึก…' : '💾 บันทึก') + '</button>';
    if (delTxt) h += '<button class="dl" data-k="del"' + (S.busy ? ' disabled' : '') + '>' + delTxt + '</button>';
    return h;
  }
  function formHtml() {
    var f = S.form;
    if (f.kind === 'bank') return bankForm();
    if (f.kind === 'food') return foodForm();
    if (f.kind === 'fmem') return memForm();
    var a = accOf(f.acc) || {}, out = f.t === 'out';
    var h = head(f.id ? '✏️' : '💸', f.id ? 'แก้ไขรายการ' : 'เพิ่มรายการ');
    h += '<div class="ty"><button data-k="ty" data-v="out" class="o ' + (out ? 'on' : '') + '">' + ico('💸') + 'เบิกจ่าย</button><button data-k="ty" data-v="in" class="i ' + (!out ? 'on' : '') + '">' + ico('📥') + 'รับเข้า</button></div>';
    h += '<label>บัญชี</label><div class="ag">' + S.acc.map(function (x) { var cc = col(x.id); return '<button data-k="fa" data-v="' + esc(x.id) + '" style="--c:' + cc[0] + ';--l:' + cc[1] + '" class="' + (x.id === f.acc ? 'on' : '') + '">' + ico(x.i) + esc(x.n) + '</button>'; }).join('') + '</div>';
    h += '<label for="bdX">' + (a.q && out ? 'ซื้ออะไร' : 'รายการ') + '</label><input id="bdX" value="' + esc(f.x) + '" placeholder="' + (!out ? 'เช่น รับเงินปันผลจากสหการ' : a.q ? 'เช่น น้ำดื่ม / กระดาษทิชชู' : 'เช่น ค่าของขวัญครูเกษียณ') + '" autocomplete="off">';
    var sug = recent(f.acc, f.t); if (sug.length && !f.id) h += '<div class="sug">' + sug.map(function (s) { return '<button data-k="sug" data-v="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div>';
    if (out) h += '<label for="bdQ">' + (a.q ? 'จำนวนที่ซื้อ' : 'จำนวน/หน่วย (ไม่ใส่ก็ได้)') + '</label><input id="bdQ" value="' + esc(f.q) + '" placeholder="เช่น 2 แพ็ค / 10 ขวด" autocomplete="off">';
    h += '<label for="bdM">จำนวนเงิน (บาท)</label><input id="bdM" class="amt" inputmode="decimal" value="' + (f.m ? esc(f.m) : '') + '" placeholder="0" autocomplete="off">';
    h += '<label for="bdW">' + (!out ? 'รับจาก (ไม่ใส่ก็ได้)' : a.q ? 'ผู้เบิก' : 'ผู้เบิก (ไม่ใส่ก็ได้)') + '</label><input id="bdW" list="bdStaff" value="' + esc(f.w) + '" placeholder="พิมพ์ชื่อหรือเลือก" autocomplete="off"><datalist id="bdStaff">' + S.fm.map(function (p) { return '<option value="' + esc(p.nk ? p.nk : p.n) + '">' + esc(p.n) + '</option>'; }).join('') + '</datalist>';
    h += '<label for="bdD">' + (out ? 'วันที่เบิก' : 'วันที่รับ') + '</label><input id="bdD" type="date" value="' + esc(f.d) + '">';
    h += '<div class="pv" id="bdPv">' + preview() + '</div>';
    return h + tail(f, f.id ? '🗑️ ลบรายการนี้' : '');
  }
  function bankForm() {
    var f = S.form, h = head(f.id ? '✏️' : '📒', f.id ? 'อัปเดตสมุดบัญชี' : 'เพิ่มสมุดบัญชีธนาคาร');
    h += '<div class="two"><div><label for="bdBk">ธนาคาร</label><input id="bdBk" list="bdBks" value="' + esc(f.bk) + '" placeholder="เช่น กรุงไทย"><datalist id="bdBks">' + Object.keys(BKC).map(function (k) { return '<option value="' + k + '">'; }).join('') + '</datalist></div>' +
      '<div><label for="bdBr">สาขา</label><input id="bdBr" value="' + esc(f.br) + '" placeholder="หนองจอก"></div></div>';
    h += '<label for="bdN">ชื่อบัญชี</label><input id="bdN" value="' + esc(f.n) + '" autocomplete="off">';
    h += '<label for="bdNo">เลขที่บัญชี</label><input id="bdNo" value="' + esc(f.no) + '" inputmode="numeric" autocomplete="off">';
    h += '<div class="two"><div><label for="bdM">ยอดคงเหลือ (บาท)</label><input id="bdM" class="amt" inputmode="decimal" value="' + esc(f.m) + '" placeholder="ยังไม่ระบุ"></div><div><label for="bdD">ณ วันที่</label><input id="bdD" type="date" value="' + esc(f.d) + '"></div></div>';
    h += '<label for="bdNt">หมายเหตุ (ไม่ใส่ก็ได้)</label><input id="bdNt" value="' + esc(f.note) + '" autocomplete="off">';
    h += '<div class="hint">ดูยอดจากสมุดบัญชีเล่มจริง แล้วใส่ยอดล่าสุดพร้อมวันที่ปรับสมุด</div>';
    return h + tail(f, f.id ? '🗑️ ลบสมุดเล่มนี้' : '');
  }
  function foodForm() {
    var f = S.form, h = head('🍱', (f.nk || f.n) + ' · ' + mTh(f.mo, 1));
    h += '<div class="hint" style="margin-top:0">' + esc(f.n) + '</div>';
    h += '<label>จ่ายโดย</label><div class="ty"><button data-k="fh" data-v="cash" class="c ' + (f.h === 'cash' ? 'on' : '') + '">' + ico('💵') + 'เงินสด</button><button data-k="fh" data-v="transfer" class="tr ' + (f.h === 'transfer' ? 'on' : '') + '">' + ico('💳') + 'โอน</button></div>';
    h += '<div class="two"><div><label for="bdM">จำนวนเงิน (บาท)</label><input id="bdM" class="amt" inputmode="decimal" value="' + esc(f.m) + '"></div><div><label for="bdD">วันที่จ่าย</label><input id="bdD" type="date" value="' + esc(f.d) + '"></div></div>';
    h += '<div class="hint">ไม่เก็บเดือนนี้ (เช่น ครูเพิ่งบรรจุ) ใส่ 0 บาท ระบบจะไม่นับรวมเงิน</div>';
    h += tail(f, f.paid ? '↩️ ยกเลิก (ยังไม่จ่าย)' : '');
    h += '<div class="foot" style="margin-top:10px"><button class="lnk" data-k="foff" style="color:#D23A4E">เอาชื่อนี้ออกจากรายชื่อค่าอาหาร</button></div>';
    return h;
  }
  function memForm() {
    var f = S.form, h = head('🍱', 'เพิ่มชื่อผู้จ่ายค่าอาหาร');
    h += '<label for="bdN">ชื่อ-นามสกุล</label><input id="bdN" value="' + esc(f.n) + '" autocomplete="off">';
    h += '<div class="two"><div><label for="bdNk">ชื่อเล่น</label><input id="bdNk" value="' + esc(f.nk) + '" placeholder="เช่น ครูแอ๋ว"></div><div><label for="bdM">ค่าอาหาร/เดือน</label><input id="bdM" class="amt" inputmode="decimal" value="' + esc(f.m) + '"></div></div>';
    return h + tail(f, '');
  }
  function recent(acc, t) {
    var seen = {}, out = [];
    S.tx.filter(function (x) { return x.a === acc && x.t === t; }).sort(function (x, y) { return x.at < y.at ? 1 : -1; }).forEach(function (x) { if (!seen[x.x] && out.length < 4) { seen[x.x] = 1; out.push(x.x); } });
    return out;
  }
  function preview() {
    var f = S.form, a = accOf(f.acc); if (!a) return '';
    var cur = sum(a.id, 'all').bal, m = amt(f.m) || 0, old = 0;
    if (f.id) { var o = S.tx.filter(function (x) { return x.id === f.id; })[0]; if (o) old = o.t === 'in' ? o.m : -o.m; }
    var nb = cur - old + (f.t === 'in' ? m : -m);
    return 'ยอดคงเหลือ <b>' + esc(a.n) + '</b><br><b>' + money(cur) + ' → <span class="' + (nb < 0 ? 'out' : '') + '">' + money(nb) + ' ฿</span></b>' + (nb < 0 ? ' <span style="color:#D23A4E">(ติดลบ)</span>' : '');
  }
  function grab() {
    var f = S.form; if (!f) return;
    var g = function (k, id) { var e = document.getElementById(id); if (e) f[k] = String(e.value || '').trim(); };
    g('x', 'bdX'); g('q', 'bdQ'); g('m', 'bdM'); g('w', 'bdW'); g('d', 'bdD'); g('bk', 'bdBk'); g('br', 'bdBr'); g('n', 'bdN'); g('no', 'bdNo'); g('note', 'bdNt'); g('nk', 'bdNk');
  }
  function newForm(id, pre) {
    if (id) { var t = S.tx.filter(function (x) { return x.id === id; })[0]; if (!t) return; S.form = { id: t.id, t: t.t, acc: t.a, x: t.x, q: t.q || '', m: String(t.m), w: t.w, d: t.d, err: '' }; }
    else S.form = { id: '', t: 'out', acc: S.view === 'acc' ? S.cur : (S.acc[0] || {}).id, x: '', q: '', m: '', w: '', d: today(), err: '' };
    if (pre) for (var k in pre) S.form[k] = pre[k];
    sheet(formHtml());
  }
  function setHtml(err) {
    var h = head('🪙', 'ตั้งค่างบประมาณ');
    var od = (S.acc.filter(function (a) { return a.od; })[0] || {}).od || '2026-11-02';
    h += '<label for="bdOd">ยอดยกมา ณ วันที่</label><input id="bdOd" type="date" value="' + esc(od) + '"><div class="hint">เปิดภาคเรียน 2 พ.ย. 2569 · นับเฉพาะรายการตั้งแต่วันนี้เป็นต้นไป</div>';
    h += '<label>ยอดยกมาของแต่ละบัญชี (บาท · ติดลบใส่ − ข้างหน้า)</label>' + S.acc.map(function (a) { return '<div class="ob">' + ico(a.i) + '<span>' + esc(a.n) + '</span><input id="bdOb_' + esc(a.id) + '" inputmode="text" value="' + (a.ob ? esc(a.ob) : '') + '" placeholder="0"></div>'; }).join('');
    if (S.role === 'adm') {
      h += '<label for="bdFn" style="margin-top:18px">ชื่อครูการเงิน (ผู้บันทึก)</label><input id="bdFn" value="' + esc(S.fn) + '" placeholder="เช่น ครูอรณิชา อินต๊ะสอน">';
      h += '<label for="bdPin">รหัสครูการเงิน (ตัวเลข 4–8 หลัก)</label><input id="bdPin" inputmode="numeric" value="' + esc(S.pin) + '"><div class="hint">ส่งรหัสนี้ให้ครูการเงินทางแชทส่วนตัว ครูใส่ครั้งเดียว มือถือจะจำไว้ · ถ้าเปลี่ยนรหัส มือถือเดิมจะต้องใส่ใหม่</div>';
    }
    if (S.role === 'fin') h += '<label for="bdMyPin" style="margin-top:18px">เปลี่ยนรหัสของฉัน (ไม่เปลี่ยนให้เว้นว่าง)</label><input id="bdMyPin" type="password" inputmode="numeric" autocomplete="new-password" placeholder="รหัสใหม่ ตัวเลข 4–8 หลัก"><input id="bdMyPin2" type="password" inputmode="numeric" autocomplete="new-password" placeholder="พิมพ์รหัสใหม่อีกครั้ง" style="margin-top:6px">';
    if (err) h += '<div class="er">' + esc(err) + '</div>';
    h += '<button class="sv" data-k="saveset"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'กำลังบันทึก…' : '💾 บันทึกการตั้งค่า') + '</button>';
    return h;
  }
  function loginHtml(err) {
    return head('🔒', 'เข้าสู่ระบบ') +
      '<label for="bdLp">รหัสครูการเงิน หรือรหัสผู้บริหาร</label><input id="bdLp" type="password" autocomplete="off" placeholder="ใส่รหัส">' +
      '<div class="hint">ครูการเงิน: ใส่ครั้งเดียว มือถือจะจำไว้ · ผู้บริหาร: ใส่รหัสผู้บริหารของแอป ใช้ได้จนกว่าจะปิดแอป</div>' +
      (err ? '<div class="er">' + esc(err) + '</div>' : '') + '<button class="sv" data-k="dologin"' + (S.busy ? ' disabled' : '') + '>' + (S.busy ? 'กำลังตรวจ…' : 'เข้าสู่ระบบ') + '</button>';
  }

  // ---------- เหตุการณ์ ----------
  function onInput(ev) { if (S.form && !S.form.kind && /^bd[MX]$/.test(ev.target.id)) { grab(); var p = document.getElementById('bdPv'); if (p) p.innerHTML = preview(); } }
  function onChange(ev) { var el = ev.target; if (el.getAttribute && el.getAttribute('data-k') === 'rmon') { S.rmon = el.value; render(); } }
  function onClick(ev) {
    var el = ev.target.closest && ev.target.closest('[data-k]');
    if (!el) { if (ev.target.id === 'bdSheet') { S.form = null; sheet(''); } return; }
    var k = el.getAttribute('data-k'), v = el.getAttribute('data-v');
    if (k === 'rmon') return;
    if (k === 'close') return close();
    if (k === 'reload') { toast(ico('🪙') + 'กำลังโหลดยอดล่าสุด…'); return BUD && load(); }
    if (k === 'home') { S.view = 'home'; render(); box.scrollTop = 0; return; }
    if (k === 'acc') { S.view = 'acc'; S.cur = v; render(); box.scrollTop = 0; return; }
    if (k === 'go') { S.view = v; render(); box.scrollTop = 0; return; }
    if (k === 'mon') { S[el.getAttribute('data-f') || 'mon'] = v; return render(); }
    if (k === 'pdf') return pdf();
    if (k === 'new') return newForm('');
    if (k === 'edit') return newForm(v);
    if (k === 'bnew' || k === 'bedit') {
      var b = k === 'bedit' ? S.bank.filter(function (x) { return x.id === v; })[0] : null;
      S.form = b ? { kind: 'bank', id: b.id, bk: b.bk, br: b.br, n: b.n, no: b.no, m: b.m == null ? '' : String(b.m), d: b.d || today(), note: b.note, err: '' } : { kind: 'bank', id: '', bk: '', br: 'หนองจอก', n: '', no: '', m: '', d: today(), note: '', err: '' };
      return sheet(formHtml());
    }
    if (k === 'fpay') {
      var r = foodOf(S.fmon).rows[Number(v)]; if (!r) return;
      S.form = { kind: 'food', mo: S.fmon, n: r.p.n, nk: r.p.nk, paid: !!r.pay, h: r.pay ? (r.pay.h === 'โอน' ? 'transfer' : 'cash') : 'cash', m: String(r.pay ? r.pay.m : r.p.r), d: (r.pay && r.pay.d) || today(), err: '' };
      return sheet(formHtml());
    }
    if (k === 'fh') { grab(); S.form.h = v; return sheet(formHtml()); }
    if (k === 'fadd') { S.form = { kind: 'fmem', n: '', nk: '', m: '400', err: '' }; return sheet(formHtml()); }
    if (k === 'foff') return foodOff();
    if (k === 'f2a') { var f = foodOf(S.fmon); return newForm('', { t: 'in', acc: 'A3', x: 'รับเงินค่าอาหาร ' + mTh(S.fmon), m: String(f.tot), w: 'ครู ' + f.paid + ' คน' }); }
    if (k === 'shut') { S.form = null; return sheet(''); }
    if (k === 'ty') { grab(); S.form.t = v; return sheet(formHtml()); }
    if (k === 'fa') { grab(); S.form.acc = v; return sheet(formHtml()); }
    if (k === 'sug') { grab(); S.form.x = v; sheet(formHtml()); var m = document.getElementById('bdM'); if (m) m.focus(); return; }
    if (k === 'save') return save();
    if (k === 'del') return del();
    if (k === 'login') return sheet(loginHtml(''));
    if (k === 'dologin') return doLogin();
    if (k === 'logout') { lset('bud_pin', ''); sset('bud_pw', ''); S.role = ''; S.sig = null; toast('ออกจากระบบแล้ว'); return load(); }
    if (k === 'set') return sheet(setHtml(''));
    if (k === 'saveset') return saveSet();
  }
  // ลายเซ็น: ขอจากสคริปต์เฉพาะตอนเข้าสู่ระบบแล้ว (รูปไม่อยู่ในไฟล์สาธารณะ)
  function qrLoad() {
    S.qr = { busy: 1 };
    post({ a: 'qr' }).then(function (j) { S.qr = j && j.ok ? { img: j.img || '', nm: j.nm || '' } : {}; if (S.view === 'food') render(); }).catch(function () { S.qr = {}; });
  }
  function sigLoad() {
    S.sig = { busy: 1 };
    post({ a: 'sig' }).then(function (j) { S.sig = j && j.ok ? { fin: j.fin || '', dir: j.dir || '' } : {}; if (S.view === 'rep') render(); }).catch(function () { S.sig = {}; });
  }
  function pdf() {
    var t = document.title; document.title = 'รายงานการเงิน_' + mTh(S.rmon, 1).replace(' ', '_');
    setTimeout(function () { try { window.print(); } catch (e) { toast('เครื่องนี้พิมพ์ไม่ได้ ลองเปิดใน Chrome/Safari'); } document.title = t; }, 50);
  }
  function send(o, done, fail) {
    S.busy = true;
    return post(o).then(function (j) {
      S.busy = false;
      if (!j || !j.ok) return fail((j && j.err) || 'บันทึกไม่สำเร็จ');
      take(j); done();
    }).catch(function () { S.busy = false; fail('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'); });
  }
  function bad(f, e) { f.err = e; sheet(formHtml()); }
  function finish(msg) { S.form = null; sheet(''); toast(ico('🎉') + msg); }
  function save() {
    grab(); var f = S.form, m = amt(f.m), o;
    if (f.kind === 'bank') {
      if (!f.bk || !f.n) return bad(f, 'กรุณาใส่ธนาคารและชื่อบัญชี');
      if (f.m !== '' && !isFinite(m)) return bad(f, 'ยอดคงเหลือไม่ถูกต้อง');
      o = { a: 'bank', id: f.id, bk: f.bk, br: f.br, n: f.n, no: f.no, m: f.m === '' ? '' : m, d: f.d, note: f.note };
    } else if (f.kind === 'food') {
      if (!isFinite(m) || m < 0) return bad(f, 'กรุณาใส่จำนวนเงิน (ไม่เก็บใส่ 0)'); if (!ok(f.d)) return bad(f, 'กรุณาเลือกวันที่');
      o = { a: 'food', mo: f.mo, n: f.n, h: f.h, m: m, d: f.d };
    } else if (f.kind === 'fmem') {
      if (!f.n) return bad(f, 'กรุณาใส่ชื่อ-นามสกุล');
      o = { a: 'fmem', n: f.n, nk: f.nk, r: isFinite(m) && m > 0 ? m : 400 };
    } else {
      var a = accOf(f.acc) || {}, out = f.t === 'out';
      if (!f.acc) f.err = 'กรุณาเลือกบัญชี'; else if (!f.x) f.err = 'กรุณาใส่ชื่อรายการ'; else if (a.q && out && !f.q) f.err = 'กรุณาใส่จำนวนที่ซื้อ';
      else if (!(m > 0)) f.err = 'กรุณาใส่จำนวนเงิน'; else if (a.q && out && !f.w) f.err = 'กรุณาใส่ชื่อผู้เบิก'; else if (!ok(f.d)) f.err = 'กรุณาเลือกวันที่'; else f.err = '';
      if (f.err) return sheet(formHtml());
      o = { a: 'save', id: f.id, acc: f.acc, t: f.t, x: f.x, q: out ? f.q : '', m: m, w: f.w, d: f.d };
    }
    f.err = ''; S.busy = true; sheet(formHtml());
    var edit = !!f.id || f.paid;
    send(o, function () { finish(edit ? 'แก้ไขแล้ว' : 'บันทึกแล้ว ทุกคนเห็นยอดใหม่ทันที'); }, function (e) { bad(f, e); });
  }
  function del() {
    var f = S.form; if (!f) return;
    if (!f.sure) { f.sure = true; return bad(f, 'กดปุ่มด้านล่างอีกครั้งเพื่อยืนยัน'); }
    S.busy = true; sheet(formHtml());
    var o = f.kind === 'bank' ? { a: 'bank', id: f.id, del: 1 } : f.kind === 'food' ? { a: 'food', mo: f.mo, n: f.n, h: '' } : { a: 'del', id: f.id };
    send(o, function () { finish(f.kind === 'food' ? 'ยกเลิกแล้ว' : 'ลบแล้ว'); }, function (e) { bad(f, e); });
  }
  function foodOff() {
    var f = S.form; if (!f) return;
    if (!f.sureOff) { f.sureOff = true; return bad(f, 'กด "เอาชื่อนี้ออก" อีกครั้งเพื่อยืนยัน (ประวัติการจ่ายเดิมยังอยู่)'); }
    S.busy = true; sheet(formHtml());
    send({ a: 'fmem', n: f.n, off: 1 }, function () { finish('เอาชื่อออกแล้ว'); }, function (e) { bad(f, e); });
  }
  function doLogin() {
    var p = val('bdLp'); if (!p) return sheet(loginHtml('กรุณาใส่รหัส'));
    var oldPin = lget('bud_pin'), ok = function (j) { S.busy = false; take(j); sheet(''); toast(ico('🎉') + 'สวัสดีค่ะ ' + esc(j.me)); };
    S.busy = true; sheet(loginHtml(''));
    lset('bud_pin', p); // 1) ลองเป็นรหัสครูการเงิน
    post({ a: 'get' }).then(function (j) {
      if (j && j.ok && j.role) return ok(j);
      lset('bud_pin', oldPin); sset('bud_pw', p); // 2) ลองเป็นรหัสผู้บริหาร (จำไว้จนปิดแอป)
      return post({ a: 'get' }).then(function (k) {
        if (k && k.ok && k.role === 'adm') return ok(k);
        sset('bud_pw', ''); S.busy = false; sheet(loginHtml('รหัสไม่ถูกต้อง'));
      });
    }).catch(function () { S.busy = false; lset('bud_pin', oldPin); sset('bud_pw', ''); sheet(loginHtml('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง')); });
  }
  function saveSet() {
    var od = val('bdOd'), list = [], bad1 = '';
    S.acc.forEach(function (a) { var s = val('bdOb_' + a.id).replace(/−/g, '-'), n = s === '' ? 0 : amt(s); if (!isFinite(n)) bad1 = 'ยอดยกมาของ ' + a.n + ' ไม่ถูกต้อง'; list.push({ acc: a.id, m: n, d: od }); });
    if (bad1) return sheet(setHtml(bad1));
    var fn = val('bdFn'), pin = val('bdPin'), adm = S.role === 'adm';
    if (adm && pin && !/^\d{4,8}$/.test(pin)) return sheet(setHtml('รหัสครูการเงินต้องเป็นตัวเลข 4–8 หลัก'));
    var my = val('bdMyPin'), my2 = val('bdMyPin2');
    if (my && !/^\d{4,8}$/.test(my)) return sheet(setHtml('รหัสใหม่ต้องเป็นตัวเลข 4–8 หลัก'));
    if (my !== my2) return sheet(setHtml('รหัสใหม่ทั้งสองช่องไม่ตรงกัน'));
    S.busy = true; sheet(setHtml(''));
    var fail = function (e) { sheet(setHtml(e)); };
    send({ a: 'open', list: list }, function () {
      if (my) return send({ a: 'mypin', pin2: my }, function () { lset('bud_pin', my); sheet(''); toast(ico('🎉') + 'เปลี่ยนรหัสแล้ว ใช้รหัสใหม่ครั้งต่อไป'); }, fail);
      if (!adm || (fn === S.fn && pin === S.pin)) { sheet(''); return toast(ico('🎉') + 'บันทึกการตั้งค่าแล้ว'); }
      send({ a: 'fin', fn: fn, pin2: pin !== S.pin ? pin : '' }, function () { sheet(''); toast(ico('🎉') + 'บันทึกการตั้งค่าแล้ว'); }, fail);
    }, fail);
  }

  window.SKBud = { open: open, close: close };
})();
