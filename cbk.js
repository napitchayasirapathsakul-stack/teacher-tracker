/* cbk.js — 💻 สอนด้วย Chromebook ผ่าน Google Classroom · โรงเรียนวัดแสนเกษม (v1 · 14 ธ.ค. 2569)
 * ข้อมูล: Apps Script "Chromebook ป.5" (ไฟล์ชีต Chromebook ป.5 วัดแสนเกษม)
 * ของฉัน: ครูเห็นวัน/คาบที่ฝ่ายวิชาการกำหนด (แก้ไม่ได้) · ส่งแผนก่อนสอน · ส่งหลักฐานหลังสอน (ภาพครบ 5 ภาพ)
 * ติดตาม: ทุกคนเห็นสถานะ ยังไม่ส่ง / ส่งแผนแล้ว / ส่งหลักฐานครบ · ดาวน์โหลดแผน A4 (TH Sarabun New) + หน้าแนบท้ายภาพ/ใบงาน
 * แอดมิน (รหัสผู้บริหารเดิมของแอป): เพิ่ม/แก้/ลบ ครู ชั้น วัน คาบ */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbxDgT0arqWwuuE55mRctJobodwDVQnqy2i1N7isvQOIfavJIRbq8h7DMiU3fAiKHgIY/exec'; // เว็บแอป Apps Script "Chromebook ป.5" (บัญชีรองฯ ติดตั้ง 15 ธ.ค. 69)
  var SCHOOL = 'โรงเรียนวัดแสนเกษม', AREA = 'สำนักงานเขตหนองจอก กรุงเทพมหานคร';
  var DEP = ['นางสาวณพิชญา ศิราภัทธสกุล', 'รองผู้อำนวยการสถานศึกษา ฝ่ายวิชาการ'];
  var DIR = ['นางสาวกาญจนา ทับทิมศรี', 'ผู้อำนวยการโรงเรียนวัดแสนเกษม'];
  var PT = { 1: '08.30–09.30', 2: '09.30–10.30', 3: '10.30–11.30', 4: '12.30–13.30', 5: '13.30–14.30', 6: '14.30–15.30' };
  var TEA = ['นางเกษร จันทะเวช', 'นางสาวอรณิชา อินต๊ะสอน', 'นายภูวนาท สีราชเลา', 'นายวรปรัชญ์ วัฒนศิลป์', 'นายวีรพล สุขดิบ', 'นายมงคลพิพัฒน์ ปิ่นแก้ว', 'นางสาวทัศนา นพพลกรัง', 'นายธันวา ทับอินทร์', 'นายเจษฎากรณ์ ขะพินิจ', 'นางสาวศิญาภัสร์ บวรรังสีพัชร์', 'นางสุภาพร พิลึก', 'นางจุฑามาศ อาจวิชิต', 'นางสาววรีรัตน์ มลิวัลย์', 'นางสาวนันทนา กรินตา', 'นางสาวนาตยา พุ่มทอง'];
  var LIM = { u: 200, l: 300, o: 2000, ac: 5000, m: 2000, r: 2000 }; // แผนยาวได้ (รองฯ 14 ธ.ค. 69) ไม่บีบให้เหลือ 1 หน้า
  var DN = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'], DS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
  var MS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  var MF = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  var FONT = 'https://cdn.jsdelivr.net/npm/font-th-sarabun-new@1.0.0/fonts/';
  var S = { list: [], adm: false, tab: 'me', loading: false, err: '', busy: false, f: null };
  var box, sh, ovf = '';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function br(s) { return esc(s).replace(/\n/g, '<br>'); }
  function lget(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sget(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function today() { return new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); }
  function dObj(d) { var p = d.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])); }
  function dTh(d, full) { if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return '—'; var p = d.split('-').map(Number), w = dObj(d).getUTCDay(); return full ? 'วัน' + DN[w] + 'ที่ ' + p[2] + ' ' + MF[p[1] - 1] + ' ' + (p[0] + 543) : DS[w] + ' ' + p[2] + ' ' + MS[p[1] - 1] + ' ' + String(p[0] + 543).slice(2); }
  function monEnd(d) { var p = d.split('-').map(Number); var e = new Date(Date.UTC(p[0], p[1], 0)); return e.toISOString().slice(0, 10); }
  function nm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function core(s) { return nm(s).replace(/^(ครู|นางสาว|นาง|นาย|น\.ส\.)\s*/, '').split(' ')[0]; }
  function same(a, b) { return !!nm(a) && core(a) === core(b); }
  function me() { var c = lget('cb_me'); if (c) return c === '-' ? '' : c; return lget('asg_me') || lget('push_nm') || ''; } // cb_me = ชื่อที่เลือกในเมนูนี้ ('-' = ไม่ใช่ครูผู้สอน)
  function mine() { var m = me(); return m ? S.list.filter(function (x) { return same(m, x.t); }) : []; }
  function st(x) { return x.ea && x.im.length >= 5 && (x.wk || []).length ? 2 : x.pa ? 1 : 0; }
  var STN = ['ยังไม่ส่ง', 'ส่งแผนแล้ว', 'ส่งหลักฐานครบ'], STC = ['n', 'p', 'c'];
  function byId(id) { for (var i = 0; i < S.list.length; i++) if (S.list[i].id === id) return S.list[i]; return null; }
  function img(id, w) { return 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w' + (w || 600); }
  function toast(m) { var t = document.getElementById('cbToast'); if (!t) return; t.textContent = m; t.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(function () { t.style.display = 'none'; }, 3200); }
  function post(o) {
    var pw = sget('asg_pw'); if (pw) o.pw = pw;
    return fetch(API, { method: 'POST', body: JSON.stringify(o) }).then(function (r) { return r.json(); });
  }

  var CSS = '#cbBox,#cbSheet,#cbToast,#cbPrint{color-scheme:light}' +
    '#cbBox{position:fixed;inset:0;z-index:200;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;background:linear-gradient(180deg,#E8F1FF,#F3ECFF 45%,#EFFBF6);font-family:Sarabun,"Noto Sans Thai",sans-serif;color:#1F2A44;padding:env(safe-area-inset-top,0px) 0 calc(28px + env(safe-area-inset-bottom,0px))}' +
    '#cbBox *,#cbSheet *{box-sizing:border-box}#cbBox .w{max-width:560px;margin:0 auto;padding:0 14px}' +
    '#cbBox .top{display:flex;align-items:center;gap:8px;padding:12px 0 6px}#cbBox .x{border:0;background:#fff;border-radius:50%;width:40px;height:40px;font-size:20px;cursor:pointer;box-shadow:0 2px 6px rgba(40,60,120,.15);color:#1F2A44;flex:none}' +
    '#cbBox .ttl{flex:1;min-width:0;font-weight:800;font-size:19px}#cbBox .ttl small{display:block;font-weight:600;font-size:12.5px;color:#56617A}' +
    '#cbBox .seg{display:grid;grid-template-columns:1fr 1fr;background:#fff;border-radius:16px;padding:4px;margin:8px 0 4px;box-shadow:0 2px 8px rgba(40,60,120,.08)}#cbBox .seg button{border:0;background:none;border-radius:12px;padding:9px 4px;font:inherit;font-weight:800;font-size:15px;color:#56617A;cursor:pointer}#cbBox .seg .on{background:linear-gradient(135deg,#3B82F6,#6366F1);color:#fff}' +
    '#cbBox .card{background:#fff;border-radius:20px;padding:14px;margin-top:10px;box-shadow:0 3px 12px rgba(40,60,120,.09)}' +
    '#cbBox .hero{background:linear-gradient(135deg,#2563EB,#7C3AED);color:#fff;border-radius:22px;padding:16px;margin-top:10px;box-shadow:0 8px 20px rgba(79,70,229,.25)}#cbBox .hero small{font-size:13px;font-weight:700;opacity:.92}#cbBox .hero .d{font-size:24px;font-weight:800;line-height:1.25;margin:2px 0}#cbBox .hero .p{font-size:15.5px;font-weight:700}#cbBox .hero .lk{display:inline-block;margin-top:8px;background:rgba(255,255,255,.2);border-radius:99px;padding:3px 10px;font-size:12.5px;font-weight:700}' +
    '#cbBox .step{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-bottom:1px dashed #E3E8F2}#cbBox .step:last-child{border-bottom:0}#cbBox .step .n{flex:none;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;background:#EEF2FF;color:#4F46E5}#cbBox .step.ok .n{background:#DCFCE7;color:#15803D}#cbBox .step .b{flex:1;min-width:0}#cbBox .step .b b{display:block;font-size:15.5px}#cbBox .step .b small{color:#56617A;font-size:13px}' +
    '#cbBox .btn,#cbSheet .btn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;border:0;border-radius:14px;padding:11px 12px;font:inherit;font-weight:800;font-size:15.5px;cursor:pointer;margin-top:8px;color:#fff;background:linear-gradient(135deg,#3B82F6,#6366F1)}' +
    '#cbBox .btn.g,#cbSheet .btn.g{background:linear-gradient(135deg,#10B981,#059669)}#cbBox .btn.o,#cbSheet .btn.o{background:#fff;color:#4F46E5;border:2px solid #C7D2FE}#cbBox .btn.pk{background:linear-gradient(135deg,#F472B6,#DB2777)}#cbBox .btn[disabled],#cbSheet .btn[disabled]{opacity:.45;cursor:default}' +
    '#cbBox .sum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}#cbBox .sum div{background:#fff;border-radius:16px;padding:10px 6px;text-align:center;box-shadow:0 2px 8px rgba(40,60,120,.08)}#cbBox .sum b{display:block;font-size:24px;line-height:1.1}#cbBox .sum small{font-size:12px;font-weight:700;color:#56617A}' +
    '#cbBox .sum .n b{color:#DC2626}#cbBox .sum .p b{color:#D97706}#cbBox .sum .c b{color:#059669}' +
    '#cbBox .row{display:flex;gap:10px;align-items:center;width:100%;text-align:left;border:0;background:#fff;border-radius:16px;padding:10px 12px;margin-top:8px;font:inherit;color:inherit;cursor:pointer;box-shadow:0 2px 8px rgba(40,60,120,.07)}' +
    '#cbBox .row .dt{flex:none;width:58px;text-align:center;background:#EEF2FF;border-radius:12px;padding:4px 2px;color:#3730A3;font-weight:800;font-size:12.5px;line-height:1.25}#cbBox .row .dt b{display:block;font-size:20px}' +
    '#cbBox .row .b{flex:1;min-width:0}#cbBox .row .b b{display:block;font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#cbBox .row .b small{display:block;color:#56617A;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.cbpill{flex:none;border-radius:99px;padding:3px 9px;font-size:12px;font-weight:800;white-space:nowrap}.cbpill.n{background:#FEE2E2;color:#B91C1C}.cbpill.p{background:#FEF3C7;color:#B45309}.cbpill.c{background:#D1FAE5;color:#047857}' +
    '#cbBox .note{font-size:13px;color:#56617A;margin-top:8px;line-height:1.5}#cbBox .err{background:#FEE2E2;color:#B91C1C;border-radius:14px;padding:10px 12px;margin-top:10px;font-weight:700}' +
    '#cbBox select,#cbSheet select,#cbSheet input,#cbSheet textarea{font:inherit;font-size:16px;width:100%;border:1.5px solid #D6DEEE;border-radius:12px;padding:10px 12px;background:#fff;color:#1F2A44}#cbSheet textarea{resize:vertical;min-height:72px}' +
    '#cbSheet{position:fixed;inset:0;z-index:210;background:rgba(15,23,42,.45);display:flex;align-items:flex-end;justify-content:center;font-family:Sarabun,"Noto Sans Thai",sans-serif;color:#1F2A44}' +
    '#cbSheet .pn{background:#fff;width:100%;max-width:560px;max-height:92vh;overflow-y:auto;overflow-x:hidden;border-radius:22px 22px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom,0px))}' +
    '#cbSheet h3{margin:0 0 4px;font-size:18px}#cbSheet .hd{display:flex;align-items:center;gap:8px}#cbSheet .hd h3{flex:1;min-width:0}#cbSheet .hd button{border:0;background:#F1F5F9;border-radius:50%;width:36px;height:36px;font-size:18px;cursor:pointer;color:#1F2A44}' +
    '#cbSheet label{display:block;font-weight:800;font-size:14.5px;margin:12px 0 4px}#cbSheet label small{font-weight:600;color:#64748B}#cbSheet .cnt{text-align:right;font-size:12px;color:#64748B}#cbSheet .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    '#cbBox .hero .btn.o{background:rgba(255,255,255,.95);border:0;color:#4338CA;margin-top:10px}#cbBox .lkc b{display:block;font-size:15.5px}#cbBox .lkc small{display:block;color:#56617A;font-size:13px;margin-top:2px}' +
    '#cbBox .nms{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}#cbBox .nm{border:2px solid #E0E7FF;background:#fff;border-radius:14px;padding:9px 8px;font:inherit;color:#1F2A44;cursor:pointer;text-align:left;min-width:0}#cbBox .nm b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#cbBox .nm small{display:block;font-size:12px;color:#56617A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#cbBox .nm.on{border-color:#6366F1;background:#EEF2FF}#cbBox .nm.nx{grid-column:1/-1;text-align:center;background:#F8FAFC}' +
    '#cbSheet .op.sel{border-color:#6366F1;background:#EEF2FF;box-shadow:0 0 0 2px #6366F1 inset}#cbSheet #cbPickOk{position:sticky;bottom:0;z-index:2}#cbSheet .pko{background:#fff;box-shadow:0 -6px 12px rgba(40,60,120,.12);border-top:2px solid #E0E7FF;margin:10px -2px 0;padding:10px 2px 4px;text-align:center;font-size:15px;line-height:1.5}#cbSheet .pko b{font-size:17px;color:#3730A3}' +
    '#cbBox .ann,#cbSheet .ann{background:linear-gradient(135deg,#FEF3C7,#FDE68A);color:#92400E;border:2px solid #F59E0B;border-radius:14px;padding:9px 12px;margin-top:10px;font-weight:800;font-size:15px;text-align:center}' +
    '#cbBox .whob{display:flex;align-items:center;gap:8px;width:100%;margin-top:10px;border:2px solid #C7D2FE;background:#fff;border-radius:14px;padding:9px 12px;font:inherit;color:#1F2A44;cursor:pointer;text-align:left}#cbBox .whob span{flex:none;font-weight:800;font-size:15px}#cbBox .whob select{flex:1;min-width:0;border:0;background:#EEF2FF;border-radius:10px;padding:8px 6px;font:inherit;font-weight:700;font-size:15px;color:#1F2A44}' +
    '#cbSheet .note{font-size:13px;color:#56617A;margin-top:8px;line-height:1.5}#cbSheet .og{font-weight:800;font-size:14.5px;color:#3730A3;margin:12px 0 2px}#cbSheet .op{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;width:100%;text-align:left;border:2px solid #E0E7FF;background:#fff;border-radius:14px;padding:9px 12px;margin-top:6px;font:inherit;color:#1F2A44;cursor:pointer}#cbSheet .op span{flex:1;min-width:0;font-size:14px;color:#56617A}#cbSheet .op i{font-style:normal;font-size:12.5px;font-weight:700;color:#15803D}#cbSheet .op i.by{color:#B91C1C}#cbSheet .op[disabled]{opacity:.55;cursor:default;background:#F8FAFC}#cbSheet .op.cur{opacity:1;border-color:#86EFAC;background:#F0FDF4}' +
    '#cbSheet .lock{background:#F1F5F9;border-radius:14px;padding:10px 12px;font-size:14px;line-height:1.6;margin-top:6px}#cbSheet .msg{color:#B91C1C;font-weight:700;margin-top:10px;min-height:20px}' +
    '#cbSheet .ph{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px}#cbSheet .ph button{position:relative;aspect-ratio:4/3;border:2px dashed #C7D2FE;border-radius:12px;background:#F8FAFF center/cover no-repeat;font:inherit;font-size:13px;font-weight:700;color:#6366F1;cursor:pointer;padding:0}#cbSheet .ph button.on{border-style:solid;border-color:#10B981}#cbSheet .ph button i{position:absolute;top:3px;right:3px;width:22px;height:22px;border-radius:50%;background:rgba(15,23,42,.65);color:#fff;font-style:normal;font-size:13px;line-height:22px}' +
    '#cbSheet .fl .fi{display:flex;align-items:center;gap:8px;background:#F8FAFF;border:1.5px solid #C7D2FE;border-radius:12px;padding:8px 10px;margin-top:6px}#cbSheet .fl .fi b{flex:1;min-width:0;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#cbSheet .fl .fi button{border:0;background:#E2E8F0;border-radius:50%;width:28px;height:28px;cursor:pointer;color:#1F2A44;flex:none}#cbSheet .fl .add{width:100%;margin-top:6px;border:2px dashed #C7D2FE;background:#F8FAFF;border-radius:12px;padding:10px;font:inherit;font-weight:700;color:#4F46E5;cursor:pointer}#cbSheet .kv{font-size:14px;line-height:1.65}#cbSheet .kv b{color:#334155}#cbSheet .kv p{margin:6px 0}#cbSheet .thumbs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px}#cbSheet .thumbs img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;background:#EEF2FF}' +
    '#cbToast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:230;background:#1F2A44;color:#fff;border-radius:14px;padding:10px 16px;font-family:Sarabun,sans-serif;font-weight:700;display:none;max-width:90vw;text-align:center}' +
    '@font-face{font-family:"TH Sarabun New";src:local("TH Sarabun New"),url(' + FONT + 'THSarabunNew-webfont.woff) format("woff");font-weight:400}@font-face{font-family:"TH Sarabun New";src:local("TH Sarabun New Bold"),url(' + FONT + 'THSarabunNew_bold-webfont.woff) format("woff");font-weight:700}' +
    '#cbPrint{position:fixed;left:-9999px;top:0;width:190mm;background:#fff;color:#000}' +
    '#cbPrint .doc{width:190mm;font-family:"TH Sarabun New","TH SarabunPSK",sans-serif;font-size:16pt;line-height:1.12;color:#000}' +
    '#cbPrint .hd{display:flex;align-items:center;gap:3mm;border-bottom:.5mm solid #000;padding-bottom:1.5mm}#cbPrint .hd img{width:15mm;height:15mm;object-fit:contain}#cbPrint .hd div{flex:1;text-align:center}#cbPrint .hd b{display:block;font-size:1.02em}#cbPrint .hd span{display:block}' +
    '#cbPrint table{width:100%;border-collapse:collapse;margin-top:1.5mm;table-layout:fixed}#cbPrint td{border:.25mm solid #000;padding:.6mm 1.5mm .2mm;line-height:1.2;vertical-align:top;overflow-wrap:anywhere}#cbPrint td b{font-weight:700}' +
    '#cbPrint h4{font-size:1em;margin:1.6mm 0 .3mm;font-weight:700}#cbPrint p{margin:0 0 0 5mm;white-space:pre-wrap;overflow-wrap:anywhere}' +
    '#cbPrint h4{break-after:avoid}#cbPrint .sg{break-inside:avoid}#cbPrint .ax{break-before:page;page-break-before:always;font-size:15pt;padding-top:3mm}#cbPrint .axh{text-align:center;border-bottom:.5mm solid #000;padding-bottom:1.5mm;margin-bottom:2mm}#cbPrint .axh b{display:block;font-size:1.15em}' +
    '#cbPrint .ag{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:3mm}#cbPrint .ag figure{margin:0;min-width:0}#cbPrint .ag figure div{height:var(--ah,74mm);border:.25mm solid #999;overflow:hidden;background:#fff}#cbPrint .ag img{width:100%;height:100%;object-fit:cover;display:block}#cbPrint .ag .ct img{object-fit:contain}#cbPrint .ag figcaption{text-align:center;font-size:.9em;margin-top:.5mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#cbPrint .sg{display:grid;grid-template-columns:repeat(3,1fr);gap:1mm;margin-top:6mm;text-align:center;line-height:1.3;font-size:.84em}#cbPrint .sg div{white-space:nowrap;min-width:0}' +
    '@media print{@page{size:A4;margin:10mm}html,body{background:#fff!important;height:auto!important;overflow:visible!important;margin:0!important;padding:0!important}body.cbprinting>*:not(#cbPrint){display:none!important}body.cbprinting #cbPrint{position:static!important;left:auto!important}}';

  function ensure() {
    if (!document.getElementById('cbCss')) { var s = document.createElement('style'); s.id = 'cbCss'; s.textContent = CSS; document.head.appendChild(s); }
    if (!document.getElementById('cbToast')) { var t = document.createElement('div'); t.id = 'cbToast'; document.body.appendChild(t); }
    box = document.getElementById('cbBox');
    if (!box) { box = document.createElement('div'); box.id = 'cbBox'; document.body.appendChild(box); box.addEventListener('click', onClick); box.addEventListener('change', onChange); }
  }
  function open() {
    ensure(); box.style.display = '';
    ovf = document.body.style.overflow; document.body.style.overflow = 'hidden';
    S.tab = 'me'; S.first = true;
    render(); load();
  }
  function close() { sheet(''); if (box) { box.style.display = 'none'; box.innerHTML = ''; } document.body.style.overflow = ovf; }
  function load() {
    if (!API) { S.err = 'ระบบยังไม่ได้เชื่อมกับข้อมูล (รอติดตั้ง)'; return render(); }
    S.loading = true; S.err = ''; render();
    return post({ a: 'get' }).then(take).catch(function () { S.loading = false; S.err = 'โหลดข้อมูลไม่สำเร็จ ลองกด 🔄 อีกครั้ง'; render(); });
  }
  function take(j) {
    S.loading = false;
    if (!j || !j.ok) { S.err = (j && j.err) || 'โหลดข้อมูลไม่สำเร็จ'; return render(); }
    S.list = j.list || []; S.adm = !!j.adm; S.lock = !!j.lock; S.err = ''; if (j.sync) S.sync = j.sync;
    if (S.first) { S.first = false; if ((me() && !mine().length) || (S.adm && !lget('cb_me'))) S.tab = 'all'; } // ผู้บริหารที่ยังไม่เลือกชื่อในเมนูนี้ → เปิดหน้าติดตาม
    render();
  }

  // ---------- หน้าหลัก ----------
  function render() {
    if (!box) return;
    var h = '<div class="w"><div class="top"><button class="x" data-k="close" aria-label="ปิด">←</button><div class="ttl">💻 สอนด้วย Chromebook<small>ป.5 · Google Classroom · ภาคเรียนที่ 2/2569</small></div><button class="x" data-k="reload" aria-label="รีเฟรช">🔄</button></div>' +
      '<div class="seg"><button data-k="tab:me" class="' + (S.tab === 'me' ? 'on' : '') + '">👤 ของฉัน</button><button data-k="tab:all" class="' + (S.tab === 'all' ? 'on' : '') + '">📋 ติดตาม</button></div>';
    if (S.err) h += '<div class="err">' + esc(S.err) + '</div>';
    if (S.loading && !S.list.length) h += '<div class="card" style="text-align:center">กำลังโหลด…</div>';
    else h += (S.tab === 'me' ? ann() + meHtml() : allHtml());
    box.innerHTML = h + '</div>';
  }
  var DUE_TXT = '📢 เลือกวันสอนภายในวันที่ 25 ธ.ค. 2569 เท่านั้น';
  function ann() { return S.lock ? '' : '<div class="ann">' + DUE_TXT + '</div>'; }
  // ช่องเลือกชื่อด้านบน: สลับชื่อได้ทันที
  function whoSel(m) {
    return '<label class="whob"><span>👤 ชื่อ</span><select id="cbWho">' + (m ? '' : '<option value="">— เลือกชื่อ —</option>') +
      S.list.map(function (x) { return '<option value="' + esc(x.t) + '"' + (same(m, x.t) ? ' selected' : '') + '>' + esc(x.s) + ' · ' + esc(x.sj) + '</option>'; }).join('') +
      '<option value="-">ไม่ใช่ครูผู้สอน (ดูภาพรวม)</option></select></label>';
  }
  function meHtml() {
    var m = me(), L = mine();
    var pick = '<div class="card"><b>แตะชื่อของฉัน</b><div class="note" style="margin-top:2px">เลือกครั้งเดียว เครื่องนี้จะจำไว้ · เปลี่ยนได้ที่ลิงก์ "เปลี่ยนชื่อ" ด้านล่าง</div><div class="nms">' +
      S.list.map(function (x) { return '<button class="nm' + (same(m, x.t) ? ' on' : '') + '" data-k="setme:' + esc(x.t) + '"><b>' + esc(x.s) + '</b><small>' + esc(x.sj) + '</small></button>'; }).join('') +
      '<button class="nm nx" data-k="setme:-"><b>ไม่ใช่ครูผู้สอน</b><small>ผู้บริหาร/ดูภาพรวม</small></button></div></div>';
    if (!m || S.picking) return pick;
    if (!L.length) return '<div class="card">ยังไม่มีคาบ Chromebook ของ <b>' + esc(m) + '</b><div class="note">ฝ่ายวิชาการจะกำหนดวันและคาบให้ ดูภาพรวมได้ที่แท็บ 📋 ติดตาม</div></div>' + pick;
    return whoSel(m) + L.map(function (x) {
      var s = st(x), due = monEnd(x.d), late = !x.pa && today() >= x.d;
      return '<div class="hero"><small>' + (S.lock ? '🔒 วันสอนของฉัน (ฝ่ายวิชาการล็อกแล้ว)' : '📅 วันสอนของฉัน · เปลี่ยนได้จนกว่าฝ่ายวิชาการจะล็อก') + '</small><div class="d">' + dTh(x.d, 1) + '</div><div class="p">คาบ ' + esc(x.p) + ' (' + (PT[x.p] || '') + ' น.) · ' + esc(x.c) + ' · ' + esc(x.sj) + '</div>' +
        (x.nt ? '<div class="p" style="font-weight:600;font-size:14px;opacity:.95">' + esc(x.nt) + '</div>' : '') + '<span class="lk">สถานะ: ' + STN[s] + '</span>' +
        (!S.lock && !x.ea ? '<button class="btn o" data-k="chd:' + x.id + '">🔄 เปลี่ยนวัน/คาบ</button>' : '') + '</div>' +
        '<div class="card">' +
        '<div class="step' + (x.pa ? ' ok' : '') + '"><span class="n">' + (x.pa ? '✓' : '1') + '</span><div class="b"><b>ส่งแผนก่อนสอน</b><small>' + (x.pa ? 'ส่งแล้ว ' + dTh(x.pa.slice(0, 10)) + ' · หน่วย ' + esc(x.u) : (late ? '⚠️ เลยวันสอนแล้ว รีบส่งนะคะ' : 'ส่งก่อน ' + dTh(x.d))) + '</small>' +
        '<button class="btn' + (x.pa ? ' o' : '') + '" data-k="plan:' + x.id + '">📝 ' + (x.pa ? 'ดู/แก้แผน' : 'กรอกแผนก่อนสอน') + '</button></div></div>' +
        '<div class="step' + (s === 2 ? ' ok' : '') + '"><span class="n">' + (s === 2 ? '✓' : '2') + '</span><div class="b"><b>ส่งหลักฐานหลังสอน</b><small>' + (s === 2 ? 'ส่งแล้ว ' + dTh(x.ea.slice(0, 10)) + ' · ภาพ 5 ภาพ + ใบงาน' + ((x.dc || []).length ? ' + เอกสาร ' + x.dc.length + ' ไฟล์' : '') : 'ผลที่เกิดกับนักเรียน + ภาพกิจกรรม/ผลงาน 5 ภาพ + ใบงาน 1 ไฟล์ · ภายใน ' + dTh(due)) + '</small>' +
        '<button class="btn g" data-k="ev:' + x.id + '"' + (x.pa ? '' : ' disabled') + '>📸 ' + (s === 2 ? 'ดู/แก้หลักฐาน' : 'ส่งหลักฐาน') + '</button>' + (x.pa ? '' : '<small>ส่งแผนก่อน จึงส่งหลักฐานได้</small>') + '</div></div>' +
        '<div class="step' + (s === 2 ? ' ok' : '') + '"><span class="n">' + (s === 2 ? '✓' : '3') + '</span><div class="b"><b>ดาวน์โหลดแผน A4</b><small>แผนพร้อมช่องลงนาม + หน้าแนบท้าย ภาพกิจกรรม/ผลงาน และใบงาน</small>' +
        '<button class="btn pk" data-k="pdf:' + x.id + '"' + (x.pa ? '' : ' disabled') + '>⬇️ ดาวน์โหลดแผน</button></div></div></div>';
    }).join('');
  }
  function allHtml() {
    var c = [0, 0, 0]; S.list.forEach(function (x) { c[st(x)]++; });
    var h = '<div class="sum"><div class="n"><b>' + c[0] + '</b><small>ยังไม่ส่ง</small></div><div class="p"><b>' + c[1] + '</b><small>ส่งแผนแล้ว</small></div><div class="c"><b>' + c[2] + '</b><small>ส่งหลักฐานครบ</small></div></div>';
    if (S.adm) h += '<button class="btn" data-k="slot:">➕ เพิ่มครู / กำหนดวันและคาบ</button>' +
      '<div class="card lkc"><b>' + (S.lock ? '🔒 ล็อกตารางแล้ว' : '🔓 ครูยังเปลี่ยนวัน/คาบเองได้') + '</b><small>' + (S.lock ? 'ครูเปลี่ยนวันเองไม่ได้ (แอดมินยังแก้ได้) · ลงตารางรายวันให้ระบบสอนแทนรู้แล้ว' : 'ครูเลือกได้เฉพาะคาบ ป.5 ในตารางสอนของตัวเอง และไม่ชนกับคนอื่น') + '</small>' +
      (S.sync ? '<small style="color:' + (S.sync.ok ? '#15803D' : '#B91C1C') + ';font-weight:700">📅 ' + esc(S.sync.msg) + (S.sync.errs && S.sync.errs.length ? ' · ' + esc(S.sync.errs.join(' / ')) : '') + '</small>' : '') +
      '<button class="btn ' + (S.lock ? 'o' : 'g') + '" data-k="lock:' + (S.lock ? '0' : '1') + '">' + (S.lock ? '🔓 ปลดล็อกให้ครูเปลี่ยนวัน' : '🔒 ล็อกตาราง (ยืนยันวันสอน)') + '</button></div>';
    else if (S.lock) h += '<div class="note">🔒 ฝ่ายวิชาการล็อกตารางแล้ว</div>';
    if (!S.list.length && !S.loading) h += '<div class="card">ยังไม่มีกำหนดการ</div>';
    h += S.list.map(function (x) {
      var s = st(x), p = x.d.split('-').map(Number);
      return '<button class="row" data-k="see:' + x.id + '"><span class="dt">' + (x.d ? DS[dObj(x.d).getUTCDay()] + '<b>' + p[2] + '</b>' + MS[p[1] - 1] : '—') + '</span><span class="b"><b>' + esc(x.s) + '</b><small>' + esc(x.c) + ' คาบ ' + esc(x.p) + ' · ' + esc(x.sj) + '</small></span><span class="cbpill ' + STC[s] + '">' + STN[s] + '</span></button>';
    }).join('');
    h += '<div class="note">แตะชื่อครูเพื่อดูรายละเอียดและดาวน์โหลดแผน' + (S.adm ? ' · แอดมินแตะเพื่อแก้วัน/คาบ' : '') + '</div>';
    if (!S.adm) h += '<div class="note">ฝ่ายวิชาการ: เข้าสู่ระบบ admin ที่หน้าแรกของแอปก่อน จึงจะกำหนดวัน/คาบได้</div>';
    return h;
  }
  function uniq(a) { var o = [], k = {}; a.forEach(function (v) { if (v && !k[v]) { k[v] = 1; o.push(v); } }); return o; }

  // ---------- แผ่นล่าง ----------
  function sheet(html) {
    sh = document.getElementById('cbSheet');
    if (!html) { if (sh) sh.remove(); S.f = null; return; }
    if (!sh) { sh = document.createElement('div'); sh.id = 'cbSheet'; document.body.appendChild(sh); sh.addEventListener('click', onClick); sh.addEventListener('change', onChange); sh.addEventListener('input', onInput); }
    sh.innerHTML = '<div class="pn">' + html + '</div>';
  }
  function head(t) { return '<div class="hd"><h3>' + t + '</h3><button data-k="shx" aria-label="ปิด">✕</button></div>'; }
  function lockInfo(x) { return '<div class="lock">🔒 <b>' + esc(x.s) + '</b> · ' + esc(x.sj) + '<br>' + esc(x.c) + ' · ' + dTh(x.d, 1) + ' คาบ ' + esc(x.p) + ' (' + (PT[x.p] || '') + ' น.)</div>'; }
  function ta(id, lab, v, hint) { return '<label for="' + id + '">' + lab + (hint ? ' <small>' + hint + '</small>' : '') + '</label><textarea id="' + id + '" maxlength="' + LIM[id.slice(2)] + '">' + esc(v) + '</textarea><div class="cnt" data-c="' + id + '">' + String(v || '').length + '/' + LIM[id.slice(2)] + '</div>'; }

  function planForm(x) {
    S.f = { k: 'plan', id: x.id };
    sheet(head('📝 แผนก่อนสอน') + lockInfo(x) +
      '<label for="cbu">ชื่อหน่วยการเรียนรู้</label><input id="cbu" maxlength="' + LIM.u + '" value="' + esc(x.u) + '">' +
      '<label for="cbl">ลิงก์ห้อง Google Classroom</label><input id="cbl" type="url" inputmode="url" placeholder="https://classroom.google.com/…" maxlength="' + LIM.l + '" value="' + esc(x.l) + '">' +
      ta('cbo', 'จุดประสงค์การเรียนรู้', x.o, '1–3 ข้อ') + ta('cbac', 'กิจกรรมโดยย่อ', x.ac, 'ขั้นนำ สอน สรุป') + ta('cbm', 'การวัดและประเมินผล', x.m, 'วิธี/เครื่องมือ/เกณฑ์') +
      '<div class="msg" id="cbMsg"></div><button class="btn" data-k="saveplan">💾 ' + (x.pa ? 'บันทึกการแก้ไข' : 'ส่งแผน') + '</button>');
  }
  // หลักฐาน 3 กลุ่ม: ภาพกิจกรรม/ผลงาน 5 ภาพ (บังคับ) · ใบงาน 1 ไฟล์ (บังคับ) · เอกสารที่เกี่ยวข้อง ไม่เกิน 3 ไฟล์ (ไม่บังคับ)
  var GR = {
    ph: { n: 5, min: 5, t: '📷 ภาพกิจกรรม/ผลงานนักเรียน', h: 'ต้องครบ 5 ภาพ · แตะช่องเพื่อเลือก/เปลี่ยน', acc: 'image/*' },
    wk: { n: 1, min: 1, t: '📄 ใบงาน', h: '1 ไฟล์ (บังคับ) · ภาพ หรือ PDF/Word', acc: 'image/*,.pdf,.doc,.docx,.ppt,.pptx' },
    dc: { n: 3, min: 0, t: '📎 เอกสารที่เกี่ยวข้อง', h: 'ไม่เกิน 3 ไฟล์ (ไม่บังคับ)', acc: '' }
  };
  var MAXB = 10 * 1024 * 1024;
  function evForm(x) {
    var mk = function (a, n) { var o = (a || []).slice(0, n).map(function (f) { return typeof f === 'string' ? { id: f } : { id: f.id, n: f.n }; }); while (o.length < n) o.push(null); return o; };
    S.f = { k: 'ev', id: x.id, ph: mk(x.im, 5), wk: mk(x.wk, 1), dc: mk(x.dc, 3) };
    var g = function (k, extra) { return '<label>' + GR[k].t + ' <small>' + GR[k].h + '</small></label>' + (extra || '') + '<div class="' + (k === 'ph' ? 'ph' : 'fl') + '" id="cbG_' + k + '"></div>' + (k === 'ph' ? '<div class="cnt" id="cbN_ph"></div>' : ''); };
    sheet(head('📸 หลักฐานหลังสอน') + lockInfo(x) +
      ta('cbr', 'ผลที่เกิดกับนักเรียน', x.r, 'สั้น ๆ') +
      '<div class="lock">📌 ผอ. ขอเป็นร่องรอยการใช้ Chromebook และผลงานการบูรณาการของครู เช่น ภาพนักเรียนทำกิจกรรม ใบงาน ชิ้นงาน งานที่ส่งใน Google Classroom ที่หลากหลาย</div>' +
      g('ph') + g('wk') + g('dc') +
      '<input type="file" id="cbFile" hidden>' +
      '<div class="msg" id="cbMsg"></div><button class="btn g" data-k="saveev" id="cbSaveEv">📤 ส่งหลักฐาน</button>');
    drawPh();
  }
  function okEv() { return S.f.ph.filter(Boolean).length === 5 && S.f.wk.filter(Boolean).length >= 1; }
  function fico(n) { return /\.pdf$/i.test(n || '') ? '📕' : /\.docx?$/i.test(n || '') ? '📘' : /\.pptx?$/i.test(n || '') ? '📙' : /\.(jpe?g|png|gif|webp|heic)$/i.test(n || '') ? '🖼️' : '📄'; }
  function drawPh() {
    var f = S.f, el = document.getElementById('cbG_ph');
    if (el) {
      el.innerHTML = f.ph.map(function (p, i) {
        var src = p ? (p.d || img(p.id, 400)) : '';
        return '<button type="button" data-k="ph:ph.' + i + '" class="' + (p ? 'on' : '') + '"' + (src ? ' style="background-image:url(\'' + src + '\')"' : '') + '>' + (p ? '<i data-k="phx:ph.' + i + '">✕</i>' : '➕ ภาพ ' + (i + 1)) + '</button>';
      }).join('');
      document.getElementById('cbN_ph').textContent = 'เลือกแล้ว ' + f.ph.filter(Boolean).length + '/5 ภาพ';
    }
    ['wk', 'dc'].forEach(function (k) {
      var e = document.getElementById('cbG_' + k); if (!e) return;
      var L = f[k].filter(Boolean), free = f[k].indexOf(null);
      e.innerHTML = L.map(function (p) { var i = f[k].indexOf(p); return '<div class="fi"><span>' + fico(p.n) + '</span><b>' + esc(p.n || 'ไฟล์ที่ส่งแล้ว') + '</b><button type="button" data-k="phx:' + k + '.' + i + '" aria-label="ลบ">✕</button></div>'; }).join('') +
        (free >= 0 ? '<button type="button" class="add" data-k="ph:' + k + '.' + free + '">➕ เลือกไฟล์' + (k === 'wk' ? 'ใบงาน' : '') + '</button>' : '');
    });
    var b = document.getElementById('cbSaveEv'); if (b) b.disabled = !okEv();
  }
  function files(t, a) { a = a || []; return a.length ? '<p><b>' + t + ':</b></p>' + a.map(function (f) { return '<p style="margin:2px 0 2px 8px">' + fico(f.n) + ' <a href="https://drive.google.com/file/d/' + encodeURIComponent(f.id) + '/view" target="_blank" rel="noopener">' + esc(f.n || 'เปิดไฟล์') + '</a></p>'; }).join('') : ''; }
  function seeSheet(x) {
    var s = st(x);
    var h = head('<span class="cbpill ' + STC[s] + '">' + STN[s] + '</span> ' + esc(x.s)) + lockInfo(x) + '<div class="kv">';
    if (x.nt) h += '<p>📌 ' + esc(x.nt) + '</p>';
    if (x.pa) h += '<p><b>หน่วย:</b> ' + esc(x.u) + '</p><p><b>Google Classroom:</b> <a href="' + esc(x.l) + '" target="_blank" rel="noopener" style="overflow-wrap:anywhere">' + esc(x.l) + '</a></p><p><b>จุดประสงค์:</b><br>' + br(x.o) + '</p><p><b>กิจกรรม:</b><br>' + br(x.ac) + '</p><p><b>การวัดผล:</b><br>' + br(x.m) + '</p>';
    else h += '<p>ยังไม่ได้ส่งแผน</p>';
    if (x.ea) h += '<p><b>ผลที่เกิดกับนักเรียน:</b><br>' + br(x.r) + '</p><p><b>ภาพกิจกรรม/ผลงาน:</b></p><div class="thumbs">' + x.im.map(function (id) { return '<a href="https://drive.google.com/file/d/' + encodeURIComponent(id) + '/view" target="_blank" rel="noopener"><img loading="lazy" src="' + img(id, 400) + '" alt=""></a>'; }).join('') + '</div>' + files('📄 ใบงาน', x.wk) + files('📎 เอกสารที่เกี่ยวข้อง', x.dc);
    h += '</div>';
    if (x.pa) h += '<button class="btn pk" data-k="pdf:' + x.id + '">⬇️ ดาวน์โหลดแผน A4</button>';
    if (S.adm) h += '<button class="btn o" data-k="slot:' + x.id + '">✏️ แก้ครู/วัน/คาบ</button>';
    sheet(h);
  }
  // ครูเปลี่ยนวัน/คาบเอง: ตัวเลือกมาจากคาบ ป.5 ในตารางสอนของครู (ระบบตารางสอน)
  function pickSheet(x) {
    S.f = { k: 'pick', id: x.id };
    sheet(head('🔄 เปลี่ยนวัน/คาบ') + '<div class="ann">' + DUE_TXT + '</div>' + lockInfo(x) + '<div class="note">เลือกได้เฉพาะคาบ ' + esc(x.c) + ' ในตารางสอนของครู ช่วง ม.ค. 2570 · คาบที่ครูท่านอื่นจองแล้วเลือกไม่ได้</div><div id="cbOpts"><div class="note" style="text-align:center;padding:14px">กำลังโหลดตัวเลือก…</div></div><div class="msg" id="cbMsg"></div><div id="cbPickOk"></div>');
    post({ a: 'opts', id: x.id }).then(function (j) {
      var e = document.getElementById('cbOpts'); if (!e || !S.f || S.f.id !== x.id) return;
      if (!j || !j.ok) { e.innerHTML = ''; return msg((j && j.err) || 'โหลดตัวเลือกไม่สำเร็จ'); }
      var O = j.opts || [], last = '', h = '';
      if (!O.length) h = '<div class="note">ไม่พบคาบ ' + esc(x.c) + ' ในตารางสอนของครู ติดต่อฝ่ายวิชาการ</div>';
      O.forEach(function (o) {
        if (o.d !== last) { h += '<div class="og">' + dTh(o.d, 1) + '</div>'; last = o.d; }
        var cur = o.d === x.d && String(o.p) === String(x.p);
        h += '<button class="op' + (cur ? ' cur' : '') + '" data-k="pk:' + o.d + '|' + o.p + '"' + (o.by || cur ? ' disabled' : '') + '><b>คาบ ' + esc(o.p) + '</b> <span>' + (PT[o.p] || '') + ' น. · ' + esc(o.sj) + '</span>' +
          (cur ? '<i>✓ วันปัจจุบัน</i>' : o.by ? '<i class="by">' + esc(o.by) + ' จองแล้ว</i>' : '') + '</button>';
      });
      e.innerHTML = h;
    }).catch(function () { var e = document.getElementById('cbOpts'); if (e) e.innerHTML = ''; msg('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'); });
  }
  function slotForm(x) {
    x = x || { id: '', t: '', s: '', sj: '', c: 'ป.5', d: '', p: '', nt: '' };
    S.f = { k: 'slot', id: x.id };
    var tl = uniq(TEA.concat(S.list.map(function (y) { return y.t; })));
    sheet(head(x.id ? '✏️ แก้กำหนดการ' : '➕ กำหนดวันและคาบ') +
      '<label for="cbt">ครู</label><select id="cbt"><option value="">— เลือกครู —</option>' + tl.map(function (t) { return '<option' + (t === x.t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' +
      '<label for="cbsj">วิชา</label><input id="cbsj" maxlength="60" value="' + esc(x.sj) + '">' +
      '<div class="two"><div><label for="cbc">ชั้น</label><select id="cbc">' + ['ป.4', 'ป.5', 'ป.6'].map(function (c) { return '<option' + (c === x.c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
      '<div><label for="cbp">คาบ</label><select id="cbp"><option value="">—</option>' + [1, 2, 3, 4, 5, 6].map(function (p) { return '<option value="' + p + '"' + (String(p) === String(x.p) ? ' selected' : '') + '>คาบ ' + p + ' · ' + PT[p].slice(0, 5) + '</option>'; }).join('') + '</select></div></div>' +
      '<label for="cbd">วันที่สอน</label><input id="cbd" type="date" value="' + esc(x.d) + '">' +
      '<label for="cbnt">หมายเหตุ <small>ไม่บังคับ</small></label><input id="cbnt" maxlength="120" value="' + esc(x.nt) + '">' +
      '<div class="msg" id="cbMsg"></div><button class="btn" data-k="saveslot">💾 บันทึก</button>' + (x.id ? '<button class="btn o" data-k="delslot" style="color:#B91C1C;border-color:#FECACA">🗑️ ลบรายการนี้</button>' : ''));
  }

  // ---------- เหตุการณ์ ----------
  function onChange(ev) {
    var t = ev.target;
    if (t.id === 'cbWho' && t.value) { lset('cb_me', t.value); S.picking = false; S.tab = t.value === '-' ? 'all' : 'me'; toast('เปลี่ยนชื่อแล้ว'); return render(); }
    if (t.id === 'cbMe') { if (t.value) { lset('cb_me', t.value); S.picking = false; if (t.value === '-') S.tab = 'all'; toast('บันทึกแล้ว'); } render(); }
    if (t.id === 'cbFile') addFiles(t.files, t.getAttribute('data-i')), t.value = '';
  }
  function onInput(ev) { var t = ev.target, c = sh && sh.querySelector('[data-c="' + t.id + '"]'); if (c) c.textContent = t.value.length + '/' + LIM[t.id.slice(2)]; }
  function onClick(ev) {
    var el = ev.target.closest('[data-k]'); if (!el) return;
    if (el.tagName === 'A') ev.preventDefault();
    var k = el.getAttribute('data-k'), a = k.split(':')[0], v = k.slice(a.length + 1);
    if (a === 'close') return close();
    if (a === 'reload') return load();
    if (a === 'tab') { S.tab = v; return render(); }
    if (a === 'setme') { lset('cb_me', v); S.picking = false; S.tab = v === '-' ? 'all' : 'me'; toast('บันทึกแล้ว'); return render(); }
    if (a === 'chg') { S.picking = true; S.tab = 'me'; return render(); }
    if (a === 'shx') return sheet('');
    if (a === 'plan') return planForm(byId(v));
    if (a === 'ev') return evForm(byId(v));
    if (a === 'see') return seeSheet(byId(v));
    if (a === 'slot') return slotForm(v ? byId(v) : null);
    if (a === 'pdf') return pdf(byId(v));
    if (a === 'chd') return pickSheet(byId(v));
    if (a === 'pk') { // แตะเลือกก่อน แล้วต้องกดยืนยันอีกครั้ง (กันกดผิด)
      var q3 = v.split('|'); S.f.sel = v;
      sh.querySelectorAll('.op').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-k') === 'pk:' + v); });
      document.getElementById('cbPickOk').innerHTML = '<div class="pko"><div>เปลี่ยนวันสอนเป็น<br><b>' + dTh(q3[0], 1) + '</b><br>คาบ ' + esc(q3[1]) + ' (' + (PT[q3[1]] || '') + ' น.)</div>' +
        '<button class="btn g" data-k="pkok">✅ ยืนยันเปลี่ยนวัน</button><button class="btn o" data-k="pkno">ยกเลิก</button></div>';
      return;
    }
    if (a === 'pkno') { S.f.sel = ''; sh.querySelectorAll('.op').forEach(function (b) { b.classList.remove('sel'); }); document.getElementById('cbPickOk').innerHTML = ''; return; }
    if (a === 'pkok') { var q4 = String(S.f.sel || '').split('|'); if (q4.length === 2) send({ a: 'pick', id: S.f.id, n: me(), d: q4[0], p: q4[1] }, 'เปลี่ยนวันสอนแล้ว'); return; }
    if (a === 'lock') { if (confirm(v === '1' ? 'ล็อกตาราง? ครูจะเปลี่ยนวันเองไม่ได้' : 'ปลดล็อกให้ครูเปลี่ยนวันเองได้?')) lockSend(v === '1'); return; }
    if (a === 'phx') { ev.stopPropagation(); var q = v.split('.'); S.f[q[0]][+q[1]] = null; return drawPh(); }
    if (a === 'ph') { var fi = document.getElementById('cbFile'), q2 = v.split('.'); fi.setAttribute('data-i', v); fi.accept = GR[q2[0]].acc; fi.multiple = q2[0] !== 'wk' && !S.f[q2[0]][+q2[1]]; return fi.click(); }
    if (a === 'saveplan') return savePlan();
    if (a === 'saveev') return saveEv();
    if (a === 'saveslot') return saveSlot();
    if (a === 'delslot') { if (confirm('ลบรายการนี้?')) send({ a: 'del', id: S.f.id }, 'ลบแล้ว'); return; }
  }
  function msg(m) { var e = document.getElementById('cbMsg'); if (e) e.textContent = m; }
  function val(id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; }
  function send(o, done) {
    if (S.busy) return; S.busy = true; msg('');
    var b = sh && sh.querySelectorAll('.btn'); if (b) b.forEach(function (x) { x.disabled = true; });
    toast('กำลังบันทึก…');
    return post(o).then(function (j) {
      S.busy = false;
      if (!j || !j.ok) { if (b) b.forEach(function (x) { x.disabled = false; }); return msg((j && j.err) || 'บันทึกไม่สำเร็จ'); }
      take(j); sheet(''); toast('✅ ' + done);
    }).catch(function () { S.busy = false; if (b) b.forEach(function (x) { x.disabled = false; }); msg('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'); });
  }
  function lockSend(on) {
    toast('กำลังบันทึก…');
    post({ a: 'lock', on: on }).then(function (j) { if (!j || !j.ok) return toast((j && j.err) || 'บันทึกไม่สำเร็จ'); take(j); toast((on ? '🔒 ล็อกตารางแล้ว' : '🔓 ปลดล็อกแล้ว') + (j.sync ? ' · ' + j.sync.msg : '')); }).catch(function () { toast('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'); });
  }
  function savePlan() {
    var o = { a: 'plan', id: S.f.id, n: me(), u: val('cbu'), l: val('cbl'), o: val('cbo'), ac: val('cbac'), m: val('cbm') };
    if (!o.u || !o.l || !o.o || !o.ac || !o.m) return msg('กรอกให้ครบทุกช่อง');
    if (!/^https?:\/\//i.test(o.l)) return msg('ลิงก์ต้องขึ้นต้นด้วย https://');
    send(o, 'ส่งแผนแล้ว');
  }
  function saveEv() {
    var r = val('cbr'), f = S.f;
    if (!r) return msg('กรอกผลที่เกิดกับนักเรียน');
    if (f.ph.filter(Boolean).length !== 5) return msg('ต้องแนบภาพกิจกรรม/ผลงานให้ครบ 5 ภาพ');
    if (!f.wk.filter(Boolean).length) return msg('ต้องแนบใบงาน 1 ไฟล์');
    var keep = function (a) { return a.filter(function (p) { return p && p.id; }).map(function (p) { return p.id; }); };
    var neu = function (a) { return a.filter(function (p) { return p && p.d; }).map(function (p) { return { n: p.n || 'ไฟล์', m: p.m || 'image/jpeg', b: p.d.split(',')[1] }; }); };
    send({ a: 'ev', id: f.id, n: me(), r: r, keep: keep(f.ph), files: neu(f.ph).map(function (o) { return o.b; }), wk: { keep: keep(f.wk), add: neu(f.wk) }, dc: { keep: keep(f.dc), add: neu(f.dc) } }, 'ส่งหลักฐานแล้ว');
  }
  function saveSlot() {
    var t = val('cbt'), o = { a: 'slot', id: S.f.id, t: t, s: 'ครู' + core(t), sj: val('cbsj'), c: val('cbc'), d: val('cbd'), p: val('cbp'), nt: val('cbnt') };
    if (!o.t || !o.sj || !o.d || !o.p) return msg('เลือกครู วิชา วันที่ และคาบให้ครบ');
    send(o, 'บันทึกกำหนดการแล้ว');
  }
  function addFiles(files, at) {
    var q = String(at).split('.'), k = q[0], G = S.f[k], slots = []; at = +q[1];
    var L = Array.prototype.slice.call(files || []);
    if (k === 'ph') L = L.filter(function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png|heic|webp)$/i.test(f.name); });
    if (!L.length) return;
    if (!G[at]) slots.push(at);
    for (var i = 0; i < G.length; i++) if (slots.indexOf(i) < 0 && !G[i]) slots.push(i);
    if (G[at]) slots = [at];
    if (L.length > slots.length) toast('เลือกได้อีก ' + slots.length + ' ไฟล์');
    toast('กำลังเตรียมไฟล์…');
    L.slice(0, slots.length).reduce(function (p, f, j) {
      return p.then(function () {
        var isImg = /^image\//.test(f.type) && !/gif/.test(f.type);
        if (!isImg && f.size > MAXB) { toast(f.name + ' ใหญ่เกิน 10 MB'); return; }
        return (isImg ? shrink(f).then(function (d) { return { d: d, n: f.name.replace(/\.[^.]+$/, '') + '.jpg', m: 'image/jpeg' }; }) : raw(f).then(function (d) { return { d: d, n: f.name, m: f.type || 'application/octet-stream' }; }))
          .then(function (o) { G[slots[j]] = o; drawPh(); });
      });
    }, Promise.resolve()).catch(function () { toast('อ่านไฟล์ไม่ได้ ลองเลือกไฟล์อื่น'); });
  }
  function raw(f) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(f); }); }
  function shrink(f) {
    return new Promise(function (ok, no) {
      var r = new FileReader();
      r.onload = function () {
        var im = new Image();
        im.onload = function () { var k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.8)); };
        im.onerror = no; im.src = r.result;
      };
      r.onerror = no; r.readAsDataURL(f);
    });
  }

  // ---------- แผน A4 (ยาวกี่หน้าก็ได้) + หน้าแนบท้าย ภาพ/ใบงาน ----------
  function docHtml(x) {
    var ims = x.im.slice(0, 5), wk = (x.wk || [])[0], dcs = (x.dc || []).slice(0, 3);
    var cell = function (l, v) { return '<td><b>' + l + '</b> ' + esc(v) + '</td>'; };
    return '<div class="doc"><div class="hd"><img src="logo.png" alt=""><div><b>แผนการจัดการเรียนรู้โดยใช้ Chromebook ผ่าน Google Classroom</b><span>' + SCHOOL + ' ' + AREA + '</span><span>ภาคเรียนที่ 2 ปีการศึกษา 2569</span></div><img src="logo.png" alt="" style="visibility:hidden"></div>' +
      '<table><tr>' + cell('ครูผู้สอน', x.t) + cell('วิชา', x.sj) + '</tr><tr>' + cell('ชั้น/ห้อง', x.c) + cell('วันที่สอน', dTh(x.d, 1).replace(/^วัน/, '') + ' คาบ ' + x.p + ' (' + (PT[x.p] || '') + ' น.)') + '</tr>' +
      '<tr><td colspan="2"><b>ชื่อหน่วยการเรียนรู้</b> ' + esc(x.u) + '</td></tr><tr><td colspan="2"><b>ลิงก์ห้อง Google Classroom</b> ' + esc(x.l) + '</td></tr></table>' +
      '<h4>1. จุดประสงค์การเรียนรู้</h4><p>' + esc(x.o) + '</p><h4>2. กิจกรรมการเรียนรู้โดยย่อ</h4><p>' + esc(x.ac) + '</p><h4>3. การวัดและประเมินผล</h4><p>' + esc(x.m) + '</p>' +
      '<h4>4. ผลที่เกิดกับนักเรียน</h4><p>' + (x.r ? esc(x.r) : '……………………………………………………………………………………') + '</p>' +
      '<h4>5. หลักฐานประกอบ (แนบท้ายแผน)</h4><p>' + (ims.length ? 'ภาพกิจกรรม/ผลงานนักเรียน ' + ims.length + ' ภาพ · ใบงาน ' + (wk ? 1 : 0) + ' ไฟล์' + (dcs.length ? ' · เอกสารที่เกี่ยวข้อง ' + dcs.length + ' ไฟล์' : '') : 'รอส่งหลักฐานหลังสอน') + '</p>' +
      '<div class="sg">' + [[x.t, 'ครูผู้สอน'], DEP, DIR].map(function (p) { return '<div>ลงชื่อ ....................................<br>(' + esc(p[0]) + ')<br>' + esc(p[1]).replace(' ฝ่าย', '<br>ฝ่าย') + '</div>'; }).join('') + '</div></div>' + annex(x, ims, wk, dcs);
  }
  function annex(x, ims, wk, dcs) {
    if (!ims.length && !wk) return '';
    var box = function (id, cap, ct) { return '<figure><div' + (ct ? ' class="ct"' : '') + '>' + (id ? '<img src="' + img(id, 1200) + '" alt="">' : '') + '</div><figcaption>' + cap + '</figcaption></figure>'; };
    return '<div class="doc ax"><div class="axh"><b>เอกสารแนบท้ายแผน · หลักฐานการจัดการเรียนรู้ด้วย Chromebook</b><span>' + esc(x.t) + ' · ' + esc(x.sj) + ' · ' + esc(x.c) + ' · ' + dTh(x.d) + ' คาบ ' + esc(x.p) + '</span></div>' +
      '<div class="ag">' + ims.map(function (id, i) { return box(id, 'ภาพกิจกรรม/ผลงานนักเรียนที่ ' + (i + 1)); }).join('') + (wk ? box(wk.id, 'ใบงาน: ' + esc(wk.n.replace(/\.[^.]+$/, '')), 1) : '') + '</div>' +
      (dcs.length ? '<h4>เอกสารที่เกี่ยวข้อง</h4>' + dcs.map(function (f, i) { return '<p>' + (i + 1) + ') ' + esc(f.n) + ' — https://drive.google.com/file/d/' + esc(f.id) + '</p>'; }).join('') : '') + '</div>';
  }
  function fit(pr) {
    var max = 275 * 96 / 25.4, n;
    var ax = pr.querySelector('.ax'), ah = 74; if (!ax) return;
    ax.style.setProperty('--ah', ah + 'mm');
    for (n = 0; n < 20 && ax.scrollHeight > max && ah > 40; n++) { ah -= 3; ax.style.setProperty('--ah', ah + 'mm'); }
  }
  function pdf(x) {
    if (!x || !x.pa) return toast('ยังไม่ได้ส่งแผน');
    var pr = document.getElementById('cbPrint'); if (!pr) { pr = document.createElement('div'); pr.id = 'cbPrint'; document.body.appendChild(pr); }
    pr.innerHTML = docHtml(x); toast('กำลังเตรียมแผน…');
    var ims = Array.prototype.slice.call(pr.querySelectorAll('img'));
    var wait = ims.map(function (im) { return im.complete ? Promise.resolve() : new Promise(function (ok) { im.onload = im.onerror = ok; }); });
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('15pt "TH Sarabun New"'), document.fonts.load('bold 15pt "TH Sarabun New"')]).catch(function () {}) : Promise.resolve();
    Promise.race([Promise.all(wait.concat([fonts])), new Promise(function (ok) { setTimeout(ok, 9000); })]).then(function () {
      fit(pr);
      var t = document.title; document.title = 'แผน_Chromebook_' + x.s + '_' + x.sj;
      document.body.classList.add('cbprinting');
      setTimeout(function () {
        try { window.print(); } catch (e) { toast('เครื่องนี้พิมพ์ไม่ได้ ลองเปิดใน Chrome/Safari'); }
        setTimeout(function () { document.body.classList.remove('cbprinting'); document.title = t; }, 500);
      }, 80);
    });
  }

  window.SKCbk = { open: open, close: close, _doc: docHtml, _fit: fit };
})();
