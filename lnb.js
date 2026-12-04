/* 🔗 ผูกบัญชี LINE — ร.ร.วัดแสนเกษม
 * ครูกดลิงก์ผูกบัญชี (https://liff.line.me/<LIFF_ID>) ใน LINE → เลือกชื่อตัวเองครั้งเดียว → ระบบจำว่า LINE นี้คือครูคนไหน
 * ครั้งต่อไปที่เปิดแอปผ่านลิงก์นี้ แอปรู้ชื่อเองทันที (ไม่ต้องเลือกชื่อ)
 * แอดมิน: การ์ด "🔗 ผูกบัญชี LINE" ในแท็บแก้ไข (Admin) บอกว่าใครผูกแล้ว/ยังไม่ผูก
 * LINE userId เก็บเฉพาะในชีต "LINE ผูกบัญชี" ไม่ส่งมาที่หน้าแอป
 */
(function () {
  var LIFF_ID = '';   // ← LIFF ID จาก LINE Developers (เช่น 2001234567-AbCdEfGh)
  var LB = '';        // ← URL เว็บแอปของ Apps Script "ผูกบัญชี LINE" (ลงท้าย /exec)
  var OA = 'https://lin.ee/6RZ2Ksr';
  var q = location.search;
  var ON = /[?&]lb=1\b/.test(q) || /[?&]liff\.state=/.test(q) || /[?&]liffClientId=/.test(q);
  var ST = null, STt = 0, P = null;

  function get(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function link() { return 'https://liff.line.me/' + LIFF_ID; }
  function post(o) { return fetch(LB, { method: 'POST', body: JSON.stringify(o) }).then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) throw new Error(j.err || 'ไม่สำเร็จ'); return j; }); }
  function toast(m) {
    var t = document.getElementById('asgToast');
    if (!t) { t = document.createElement('div'); t.id = 'lnbToast'; t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111827;color:#fff;padding:10px 16px;border-radius:12px;z-index:200;max-width:90vw;font-size:15px'; document.body.appendChild(t); }
    t.textContent = m; t.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(function () { t.style.display = 'none'; }, 3500);
  }
  function status(force) {
    if (!LB) return Promise.reject(new Error('ยังไม่ได้ตั้งค่า'));
    if (ST && !force && Date.now() - STt < 60000) return Promise.resolve(ST);
    return post({ a: 'st' }).then(function (j) { ST = j.L || []; STt = Date.now(); return ST; });
  }

  var CSS = '#lnbBox{display:none;position:fixed;inset:0;background:rgba(15,23,42,.6);z-index:150;align-items:center;justify-content:center;padding:14px;box-sizing:border-box}' +
    '.lnb-c{background:#fff;color:#111;border-radius:20px;padding:18px 16px;width:100%;max-width:420px;max-height:92vh;overflow:auto;box-sizing:border-box;text-align:center;box-shadow:0 12px 40px rgba(0,0,0,.3)}' +
    '.lnb-hd{margin:-18px -16px 14px;padding:16px;border-radius:20px 20px 0 0;background:linear-gradient(135deg,#06C755,#04A847);color:#fff;font-size:19px;font-weight:800}' +
    '.lnb-hd small{display:block;font-size:13.5px;font-weight:400;opacity:.95;margin-top:2px}' +
    '.lnb-me{display:flex;align-items:center;gap:12px;justify-content:center;background:#F0FDF4;border:1px solid #BBF7D0;border-radius:14px;padding:10px;margin-bottom:12px}' +
    '.lnb-me img{width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid #06C755}.lnb-me b{font-size:16.5px;color:#14532D;overflow-wrap:anywhere}.lnb-me small{display:block;font-size:12.5px;color:#15803D}' +
    '.lnb-c label{display:block;text-align:left;font-weight:700;font-size:15px;margin:4px 0 6px}' +
    '.lnb-c select{display:block;width:100%;padding:11px;border:1.5px solid #CBD5E1;border-radius:12px;font:inherit;font-size:16px;background:#fff;color:#111;box-sizing:border-box}' +
    '.lnb-go{display:block;width:100%;margin-top:14px;padding:13px;border:0;border-radius:14px;background:#06C755;color:#fff;font:inherit;font-size:17px;font-weight:800;cursor:pointer}' +
    '.lnb-go:disabled{opacity:.6}.lnb-2{display:block;width:100%;margin-top:8px;padding:11px;border:1.5px solid #06C755;border-radius:14px;background:#fff;color:#047857;font:inherit;font-size:15.5px;font-weight:700;text-decoration:none;box-sizing:border-box;cursor:pointer}' +
    '.lnb-n{font-size:12.5px;color:#64748B;margin-top:10px}.lnb-ok{font-size:46px;line-height:1;margin:4px 0 6px}' +
    '.lnb-st{display:flex;gap:8px;margin:8px 0}.lnb-st div{flex:1;border-radius:12px;padding:8px 4px;text-align:center;font-size:13px}.lnb-st b{display:block;font-size:22px}' +
    '.lnb-ls{font-size:14px;line-height:1.6;margin-top:6px;overflow-wrap:anywhere}.lnb-ls b{font-size:14px}' +
    '.lnb-cp{display:flex;gap:6px;align-items:center;margin-top:8px;font-size:13px}.lnb-cp code{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:#F1F5F9;border-radius:8px;padding:6px 8px}' +
    '.lnb-cp button{border:0;border-radius:99px;background:#06C755;color:#fff;padding:6px 12px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}';
  function css() { if (document.getElementById('lnbCss')) return; var s = document.createElement('style'); s.id = 'lnbCss'; s.textContent = CSS; document.head.appendChild(s); }
  function box(html) {
    css(); var w = document.getElementById('lnbBox');
    if (!w) { w = document.createElement('div'); w.id = 'lnbBox'; document.body.appendChild(w); }
    w.innerHTML = '<div class="lnb-c">' + html + '</div>'; w.style.display = 'flex'; return w;
  }
  function meCard() {
    var pf = (P && P.pf) || {};
    return '<div class="lnb-me">' + (pf.pictureUrl ? '<img src="' + esc(pf.pictureUrl) + '" alt="">' : '<span style="font-size:40px">👤</span>') +
      '<div style="text-align:left"><small>บัญชี LINE ของคุณ</small><b>' + esc(pf.displayName || 'LINE') + '</b></div></div>';
  }
  function home() { location.replace(location.pathname); }

  // ---------- ครู: หน้าผูกบัญชี ----------
  function openBind() {
    box('<div class="lnb-hd">🔗 ผูกบัญชี LINE<small>ทำครั้งเดียว ครั้งต่อไปแอปจะรู้ว่าเป็นคุณเอง</small></div>' + meCard() + '<div class="lnb-n">⏳ กำลังโหลดรายชื่อ…</div>');
    status(true).then(function (L) {
      var me = get('asg_me'), free = L.filter(function (x) { return !x.b; });
      box('<div class="lnb-hd">🔗 ผูกบัญชี LINE<small>ทำครั้งเดียว ครั้งต่อไปแอปจะรู้ว่าเป็นคุณเอง</small></div>' + meCard() +
        '<label for="lnbN">ฉันคือ</label><select id="lnbN"><option value="">— เลือกชื่อของคุณ —</option>' +
        free.map(function (x) { return '<option' + (x.n === me ? ' selected' : '') + '>' + esc(x.n) + '</option>'; }).join('') + '</select>' +
        '<button class="lnb-go" data-lnb="go">✅ ผูกบัญชี</button>' +
        '<div class="lnb-n">🔒 ใช้เพื่อให้ระบบรู้ว่า LINE นี้เป็นของใคร ไม่เผยแพร่ข้อมูล<br>ไม่พบชื่อ? อาจมีคนผูกชื่อนี้ไปแล้ว กรุณาแจ้งรองฯ</div>');
    }).catch(function (e) { box('<div class="lnb-hd">🔗 ผูกบัญชี LINE</div><div class="lnb-n">โหลดรายชื่อไม่สำเร็จ (' + esc(e.message) + ')</div><button class="lnb-2" data-lnb="retry">ลองใหม่</button>'); });
  }
  function done(n, fresh) {
    box('<div class="lnb-hd">' + (fresh ? 'ผูกบัญชีเรียบร้อย' : 'ผูกบัญชีแล้ว') + '</div><div class="lnb-ok">✅</div>' +
      '<div style="font-size:17px;font-weight:700;margin-bottom:4px">' + esc(n) + '</div>' + meCard() +
      (P && P.fr === false ? '<div class="lnb-n" style="color:#B45309;font-size:14px">ยังไม่ได้เพิ่ม LINE "Admin รองฯณพิชญา" เป็นเพื่อน กดปุ่มด้านล่างเพื่อรับการแจ้งเตือน</div><a class="lnb-2" href="' + OA + '" target="_blank" rel="noopener">➕ เพิ่มเพื่อน LINE OA</a>' : '') +
      '<button class="lnb-go" data-lnb="home">📱 เปิดแอปโรงเรียน</button>');
  }
  function boot() {
    if (!ON || !LIFF_ID || !LB) return;
    css(); box('<div class="lnb-hd">🔗 กำลังเชื่อม LINE…</div><div class="lnb-n">⏳ รอสักครู่</div>');
    var s = document.createElement('script'); s.src = 'https://static.line-scdn.net/liff/edge/2/sdk.js';
    s.onerror = function () { box('<div class="lnb-hd">เชื่อม LINE ไม่สำเร็จ</div><div class="lnb-n">โหลดระบบ LINE ไม่ได้ ลองใหม่อีกครั้ง</div><button class="lnb-go" data-lnb="home">เปิดแอปตามปกติ</button>'); };
    s.onload = function () {
      liff.init({ liffId: LIFF_ID }).then(function () {
        if (!liff.isLoggedIn()) { liff.login({ redirectUri: location.origin + location.pathname + '?lb=1' }); return; }
        var idt = liff.getIDToken();
        return Promise.all([liff.getProfile(), liff.getFriendship().catch(function () { return { friendFlag: null }; })]).then(function (a) {
          P = { pf: a[0], fr: a[1].friendFlag, idt: idt };
          return post({ a: 'me', idt: idt, fr: P.fr });
        }).then(function (j) {
          if (j.n) { put('asg_me', j.n); if (P.fr === false) done(j.n, false); else { toast('✅ สวัสดีค่ะ ' + j.n); home(); } }
          else openBind();
        });
      }).catch(function (e) { box('<div class="lnb-hd">เชื่อม LINE ไม่สำเร็จ</div><div class="lnb-n">' + esc(e && e.message || e) + '</div><button class="lnb-go" data-lnb="home">เปิดแอปตามปกติ</button>'); });
    };
    document.head.appendChild(s);
  }
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('[data-lnb]'); if (!el) return;
    ev.preventDefault(); var a = el.getAttribute('data-lnb');
    if (a === 'home') return home();
    if (a === 'retry') return openBind();
    if (a === 'cp') { var t = link(), ok = function () { toast('✅ คัดลอกลิงก์ผูกบัญชีแล้ว'); }; if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { prompt('คัดลอกลิงก์', t); }); else prompt('คัดลอกลิงก์', t); return; }
    if (a === 'go') {
      var n = document.getElementById('lnbN').value; if (!n) return toast('กรุณาเลือกชื่อของคุณ');
      el.disabled = true; el.textContent = '⏳ กำลังผูกบัญชี…';
      post({ a: 'bind', idt: liff.getIDToken(), n: n, fr: P.fr }).then(function () { put('asg_me', n); ST = null; done(n, true); })
        .catch(function (e) { el.disabled = false; el.textContent = '✅ ผูกบัญชี'; toast(e.message || 'ผูกบัญชีไม่สำเร็จ'); });
    }
  });

  // ---------- แอดมิน: การ์ดสรุป (asg.js เรียกเมื่อเข้าโหมดแอดมินแล้ว) ----------
  function admFill() {
    var el = document.getElementById('lnbAdm'); if (!el) return;
    if (!LB || !LIFF_ID) { el.innerHTML = '<b>🔗 ผูกบัญชี LINE</b> <span class="asg-s">ยังไม่ได้ตั้งค่า (รอ LIFF ID และ URL สคริปต์)</span>'; return; }
    status().then(function (L) {
      var b = L.filter(function (x) { return x.b; }), no = L.filter(function (x) { return !x.b; }), nf = b.filter(function (x) { return !x.f; });
      el.innerHTML = '<b>🔗 ผูกบัญชี LINE</b> <span class="asg-s">ข้อมูลอยู่ในแผ่น "LINE ผูกบัญชี"</span>' +
        '<div class="lnb-st"><div style="background:#DCFCE7;color:#166534"><b>' + b.length + '</b>ผูกแล้ว</div><div style="background:#FEE2E2;color:#991B1B"><b>' + no.length + '</b>ยังไม่ผูก</div><div style="background:#F1F5F9;color:#334155"><b>' + L.length + '</b>ทั้งหมด</div></div>' +
        (no.length ? '<div class="lnb-ls"><b>ยังไม่ผูก:</b> ' + no.map(function (x) { return esc(x.n); }).join(', ') + '</div>' : '<div class="asg-ok">✅ ผูกครบทุกคนแล้ว</div>') +
        (nf.length ? '<div class="lnb-ls" style="color:#B45309"><b>ผูกแล้วแต่ยังไม่เป็นเพื่อน OA:</b> ' + nf.map(function (x) { return esc(x.n); }).join(', ') + '</div>' : '') +
        '<div class="lnb-cp">ลิงก์ส่งครู <code>' + esc(link()) + '</code><button data-lnb="cp">📋 คัดลอก</button></div>';
    }).catch(function (e) { el.innerHTML = '<b>🔗 ผูกบัญชี LINE</b> <span class="asg-s">โหลดไม่สำเร็จ (' + esc(e.message) + ')</span>'; });
  }
  window.lnbAdm = function () { css(); setTimeout(admFill, 0); return '<div class="asg-card" id="lnbAdm" style="border-left-color:#06C755"><b>🔗 ผูกบัญชี LINE</b> <span class="asg-s">⏳ กำลังโหลด…</span></div>'; };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
