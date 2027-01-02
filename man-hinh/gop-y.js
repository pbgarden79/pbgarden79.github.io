// NÚT GÓP Ý (anh chọn 1A 2B 3A 4A, 25/12/2026; thiết kế: TroLyAI\BAO_CAO_TUAN_PHIEN\de-xuat-nut-gop-y-2512.md). Chỉ trong đợt chạy thử.
// Nút nổi "Góp ý" (cam đất, chớp sáng–tối ~1 lần/giây, tắt khi máy bật "giảm chuyển động") ở góc phải dưới, trên thanh tab, mọi tab và trang đầu, kể cả máy chưa kích hoạt.
// Bấm → khung: 3 mặt (Dễ dùng · Bình thường · Khó dùng) + ô viết (không bắt buộc, ≤ 1.000 ký tự) + Gửi. KHÔNG có ảnh chụp màn hình.
// Gửi bằng hàm Supabase ghi_gop_y (supabase/49_gop_y.sql, khóa công khai, chỉ ghi). Tự kèm: tab đang xem, ?v=, loại máy; máy đã kích hoạt thì máy chủ tự gắn mã thẻ (KHÔNG SĐT, KHÔNG tên).
// Công tắc + chữ khách: noi-dung/gop-y.json ("bat": false = tắt, không sửa code). Thiếu file / lỗi → không hiện nút, app chạy như cũ. Tự khởi động khi trang tải xong (không cần sửa file khác).
// Phụ thuộc (thiếu thì bỏ qua, không lỗi): h() (app.js), homNay() (app.js), docPhien/goiHam (ket-noi/phien.js), sbFetch (ket-noi/supabase.js).
const GY_MAY_KHOA = 'pb_gy_may';
let _gyChu = null, _gyMo = false;

function gyNap() {
  if (!_gyChu) _gyChu = fetch('/noi-dung/gop-y.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => null);
  return _gyChu;
}

/** Trong khoảng ngày chạy thử (giờ Việt Nam) và công tắc đang bật. */
function gyDangBat(c) {
  if (!c || c.bat !== true || !c.chu) return false;
  const t = typeof homNay === 'function' ? homNay() : '';
  if (!t) return true;
  return (!c.tu_ngay || t >= c.tu_ngay) && (!c.den_ngay || t <= c.den_ngay);
}

/** Mã ngẫu nhiên của máy (để giới hạn 5 góp ý/giờ/máy); không nối với SĐT hay tên. */
function gyMay() {
  try {
    let m = localStorage.getItem(GY_MAY_KHOA);
    if (m && /^[A-Za-z0-9-]{8,64}$/.test(m)) return m;
    m = (crypto && crypto.randomUUID) ? crypto.randomUUID() : 'gy-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
    localStorage.setItem(GY_MAY_KHOA, m);
    return m;
  } catch (e) { return 'tam-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
}

/** Tab đang xem: máy đã kích hoạt theo địa chỉ # (hom-nay, vuon, van-de, them…), trang đầu = 'trang-dau'. */
function gyTab() {
  try {
    const t = (location.hash || '').replace(/^#/, '').split(/[/?&]/)[0].toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 30);
    return t || (document.body.classList.contains('co-tab') ? 'hom-nay' : 'trang-dau');
  } catch (e) { return ''; }
}

function gyLoaiMay() {
  const ua = navigator.userAgent || '';
  if (/iPhone|iPod/.test(ua)) return 'iphone';
  if (/iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'ipad';
  if (/Android/.test(ua)) return 'android';
  return 'may-tinh';
}

/** Số ?v= đang chạy: lấy từ dòng script của index.html (đã được đổi mỗi lần tải). */
function gyPhienBan() {
  try {
    const s = [...document.scripts].map(x => x.src || '').find(u => /\/app\.js\?v=/.test(u)) || '';
    return (s.match(/\?v=([a-z0-9]+)/i) || [])[1] || '';
  } catch (e) { return ''; }
}

function gyKieu() {
  if (document.getElementById('kieu-gop-y')) return;
  const s = document.createElement('style');
  s.id = 'kieu-gop-y';
  s.textContent = '.gy-nut{all:unset;box-sizing:border-box;position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:45;display:flex;align-items:center;gap:6px;min-height:48px;padding:0 16px;border-radius:999px;background:var(--pb-cam-chu,#a54d29);color:#fff;font-size:16px;font-weight:800;cursor:pointer;-webkit-tap-highlight-color:transparent;box-shadow:0 8px 20px -6px rgba(90,40,15,.6);animation:gyChop 1s ease-in-out infinite}'
    + 'body.co-tab .gy-nut{bottom:calc(68px + 14px + env(safe-area-inset-bottom))}'
    + 'body.gy-co-hoi .gy-nut{bottom:calc(92px + 52px + 12px + env(safe-area-inset-bottom))}body.gy-co-hoi.co-tab{padding-bottom:calc(168px + env(safe-area-inset-bottom))}'
    + '.gy-nut:active{transform:scale(.95)}.gy-nut.dung{animation:none}.gy-nut.an{visibility:hidden;animation:none;pointer-events:none}.gy-nut span{font-size:20px;line-height:1}'
    + '.gy-chu{font-style:normal}.gy-nut.nho{width:48px;padding:0;gap:0;justify-content:center}.gy-nut.nho .gy-chu{display:none}'
    + '@keyframes gyChop{0%,100%{opacity:1}50%{opacity:.38}}'
    + '.gy-lop{position:fixed;inset:0;z-index:80;background:rgba(6,21,12,.5);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .2s}.gy-lop.mo{opacity:1}'
    + '.gy-tam{box-sizing:border-box;width:100%;max-width:520px;max-height:92vh;overflow-y:auto;overscroll-behavior:contain;background:var(--pb-kem,#fbf8f1);border-radius:24px 24px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));transform:translateY(24px);transition:transform .25s}.gy-lop.mo .gy-tam{transform:none}'
    + '.gy-tam h2{margin:0 0 6px;font-size:22px;color:var(--pb-rung,#0e5a2c)}.gy-tam p{margin:0 0 12px;line-height:1.5}'
    + '.gy-mat{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:8px 0 12px}'
    + '.gy-m{all:unset;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;min-height:92px;padding:10px 4px;border-radius:18px;background:var(--pb-mat,#fff);border:2px solid var(--pb-vien,#e8e4d8);cursor:pointer;text-align:center;font-size:16px;font-weight:700;-webkit-tap-highlight-color:transparent}'
    + '.gy-m span{font-size:34px;line-height:1}.gy-m[aria-pressed="true"]{background:var(--pb-nen-xanh,#edf5e8);border-color:var(--pb-la,#4fa82e);color:var(--pb-rung,#0e5a2c)}.gy-m:active{transform:scale(.96)}'
    + '.gy-viet{box-sizing:border-box;width:100%;min-height:120px;padding:12px;border-radius:16px;border:2px solid var(--pb-vien,#e8e4d8);font:inherit;font-size:16px;line-height:1.45;background:#fff;color:var(--pb-chu,#1c2a1f);resize:vertical}'
    + '.gy-dem{text-align:right;font-size:13px;color:var(--pb-chu-phu,#5a6a5c);margin:2px 2px 8px}.gy-rieng{font-size:15px;color:var(--pb-chu-phu,#5a6a5c);line-height:1.45;margin:0 0 12px}'
    + '.gy-gui{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;border-radius:16px;background:var(--pb-rung,#0e5a2c);color:#fff;font-size:18px;font-weight:800;cursor:pointer;-webkit-tap-highlight-color:transparent}.gy-gui[disabled]{opacity:.55;cursor:default}.gy-gui:active{transform:scale(.98)}'
    + '.gy-dong{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:100%;min-height:48px;margin-top:6px;color:var(--pb-rung,#0e5a2c);font-weight:700;cursor:pointer}'
    + '.gy-tb{margin:0 0 12px;padding:10px 12px;border-radius:12px;line-height:1.5}.gy-tb.loi{background:var(--tre-nen,#fde7e6);color:var(--tre,#c62828)}.gy-tb.xong{background:var(--ok-nen,#e3f2e1);color:var(--ok,#2e7d3c)}.gy-tb.nhac{background:var(--sap-nen,#fdf0d8);color:#8a5a00}'
    + '@media (prefers-reduced-motion: reduce){.gy-nut{animation:none}.gy-lop,.gy-tam{transition:none}}';
  document.head.append(s);
}

function gyDong(lop, tuLichSu) {
  _gyMo = false;
  lop.classList.remove('mo');
  setTimeout(() => lop.remove(), 220);
  const nut = document.querySelector('.gy-nut'); if (nut) nut.classList.remove('dung');
  if (!tuLichSu) { try { if (history.state && history.state.gy) history.back(); } catch (e) { /* bỏ qua */ } }
}

function gyMoKhung(C) {
  if (_gyMo || typeof h !== 'function') return;
  _gyMo = true;
  let mat = 0, dangGui = false;
  const nut = document.querySelector('.gy-nut'); if (nut) nut.classList.add('dung');
  const mats = [[3, '😀', C.mat_de], [2, '😐', C.mat_vua], [1, '😕', C.mat_kho]].map(([v, e, t]) => {
    const b = h('button', { class: 'gy-m', type: 'button', 'aria-pressed': 'false', onclick: () => { mat = v; mats.forEach(x => x.b.setAttribute('aria-pressed', String(x.v === v))); tb.replaceChildren(); tb.hidden = true; } },
      h('span', { 'aria-hidden': 'true' }, e), t);
    return { v, b };
  });
  const viet = h('textarea', { class: 'gy-viet', maxlength: '1000', rows: '4', placeholder: C.o_viet, 'aria-label': C.o_viet });
  const dem = h('div', { class: 'gy-dem', 'aria-hidden': 'true' }, '0/1000');
  viet.addEventListener('input', () => { dem.textContent = viet.value.length + '/1000'; });
  const tb = h('div', { class: 'gy-tb', role: 'status', hidden: '' });
  const bao = (loai, chu) => { tb.className = 'gy-tb ' + loai; tb.textContent = chu; tb.hidden = false; };
  const gui = h('button', { class: 'gy-gui', type: 'button' }, C.gui);
  const dong = h('button', { class: 'gy-dong', type: 'button' }, C.dong);
  const tam = h('div', { class: 'gy-tam', role: 'dialog', 'aria-modal': 'true', 'aria-label': C.tieu_de },
    h('h2', {}, C.tieu_de), h('p', {}, C.gioi_thieu), h('div', { class: 'gy-mat', role: 'group', 'aria-label': C.tieu_de }, ...mats.map(x => x.b)),
    viet, dem, h('p', { class: 'gy-rieng' }, C.rieng_tu), tb, gui, dong);
  const lop = h('div', { class: 'gy-lop' }, tam);
  lop.addEventListener('click', e => { if (e.target === lop && !dangGui) gyDong(lop); });
  dong.onclick = () => gyDong(lop);
  document.addEventListener('keydown', function esc(e) { if (!lop.isConnected) return document.removeEventListener('keydown', esc); if (e.key === 'Escape' && !dangGui) gyDong(lop); });
  window.addEventListener('popstate', function lui() { if (!lop.isConnected) return window.removeEventListener('popstate', lui); if (!(history.state && history.state.gy)) gyDong(lop, true); });
  try { history.pushState({ gy: 1 }, ''); } catch (e) { /* bỏ qua */ }
  gui.onclick = async () => {
    if (dangGui) return;
    if (!mat) { bao('nhac', C.chua_chon); return; }
    dangGui = true; gui.disabled = true; gui.textContent = C.dang_gui; tb.hidden = true;
    const kq = await gyGui(mat, viet.value.trim());
    dangGui = false;
    if (kq === 'ok') {
      gui.hidden = true; viet.disabled = true; mats.forEach(x => { x.b.disabled = true; });
      bao('xong', C.xong); dong.focus();
    } else { gui.disabled = false; gui.textContent = C.gui; bao('loi', kq === 'qua_nhieu' ? C.qua_nhieu : C.loi); }
  };
  document.body.append(lop);
  requestAnimationFrame(() => { lop.classList.add('mo'); });
}

/** Trả 'ok' | 'qua_nhieu' | 'loi'. Máy đã kích hoạt gửi kèm phiên (máy chủ tự gắn mã thẻ, không nhận SĐT); chưa kích hoạt gửi bằng khóa công khai. */
async function gyGui(mat, noiDung) {
  const tham = { p_mat: mat, p_noi_dung: noiDung.slice(0, 1000), p_tab: gyTab(), p_phien_ban: gyPhienBan(), p_loai_may: gyLoaiMay(), p_may: gyMay() };
  try {
    let r = null;
    if (typeof docPhien === 'function' && docPhien() && typeof goiHam === 'function') r = await goiHam('ghi_gop_y', tham, false);
    if ((!r || !r.ok) && typeof sbFetch === 'function') r = await sbFetch('/rest/v1/rpc/ghi_gop_y', { method: 'POST', body: tham });
    if (r && r.ok && r.data && r.data.ok) return 'ok';
    if (r && r.data && r.data.loi === 'qua_nhieu') return 'qua_nhieu';
    return 'loi';
  } catch (e) { return 'loi'; }
}

/** Nút Góp ý KHÔNG che nút "Đây là cây gì?" (yêu cầu anh) và nút "Kích hoạt ngay" ở trang cây: khi chồng nhau trên màn hình thì Góp ý tạm ẩn, hết chồng thì hiện lại. */
function gyNhuong() {
  try {
    // 1229e: thêm nút "Kích hoạt ngay" (.hd-lan-dau .nut) — dải nhắc mở ngoài Zalo/Facebook đẩy nút này xuống đúng chỗ nút Góp ý
    const n = document.querySelector('.gy-nut'), cgDs = [...document.querySelectorAll('.cg-nut-trang, .hd-lan-dau .nut, .cq-vong .cq-nut')]; // 31/12: thêm các nút tròn của thẻ cây (màn thấp 375×667 bị đè 9px)
    if (!n) return;
    document.body.classList.toggle('gy-co-hoi', !!document.querySelector('.pa2-hoi:not(.trong)')); // 26/12: có nút Hỏi shop thì Góp ý nằm trên nó, chừa đáy cho thẻ cây
    n.classList.remove('an', 'nho');
    // 27/12 (1227b): trang đầu (Cửa vườn) lần mở đầu — nút Góp ý đè dòng "Cây có vấn đề? Hỏi shop miễn phí" / "hoặc gõ mã": thu thành nút tròn ở góc phải (hết chồng); cuộn xuống thì trở lại như cũ
    const chu = [...document.querySelectorAll('.tc-a-benh,.tc-a-go')], chong = m => { const r0 = n.getBoundingClientRect(); return chu.some(cg => { const b = cg.getBoundingClientRect(); return b.width > 0 && r0.left < b.right + m && r0.right > b.left - m && r0.top < b.bottom + m && r0.bottom > b.top - m; }); };
    let vanChong = false;
    if (chong(6)) { n.classList.add('nho'); vanChong = chong(0); } // thu tròn rồi mà vẫn chồng (máy rất cao) → tạm ẩn như nút Đây là cây gì?
    const a = n.getBoundingClientRect();
    n.classList.toggle('an', vanChong || cgDs.some(cg => { const b = cg.getBoundingClientRect(); return b.width > 0 && a.left < b.right + 8 && a.right > b.left - 8 && a.top < b.bottom + 8 && a.bottom > b.top - 8; }));
  } catch (e) { /* bỏ qua */ }
}

function gyDung(C) {
  if (typeof h !== 'function' || document.querySelector('.gy-nut')) return;
  gyKieu();
  const b = h('button', { class: 'gy-nut', type: 'button', 'aria-label': C.nut_nhan || C.nut, onclick: () => gyMoKhung(C) }, h('span', { 'aria-hidden': 'true' }, '💬'), h('em', { class: 'gy-chu' }, C.nut));
  document.body.append(b);
  let cho = 0;
  const lich = () => { if (!cho) cho = requestAnimationFrame(() => { cho = 0; gyNhuong(); }); };
  window.addEventListener('scroll', lich, { passive: true }); window.addEventListener('resize', lich); setInterval(lich, 1500); lich(); // setInterval: nội dung trang đầu hiện dần sau khi tải
}

function gyKhoiDong() {
  gyNap().then(c => { if (gyDangBat(c)) gyDung(c.chu); }).catch(() => {});
}
// tự khởi động khi trang tải xong (app.js đã có h()); thiếu hàm nào cũng không lỗi
(function () {
  try {
    const chay = () => setTimeout(gyKhoiDong, 300);
    if (document.readyState === 'complete') chay(); else window.addEventListener('load', chay);
  } catch (e) { /* không có nút cũng không sao */ }
})();
