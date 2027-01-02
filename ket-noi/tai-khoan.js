// TÀI KHOẢN SỐ ĐIỆN THOẠI + PIN cho người chưa có thẻ (làm 03/12/2026, mở lại theo PB-63, anh duyệt 31/12/2026).
// • Tạo tài khoản: SĐT + PIN 4 số khách tự đặt (dang_ky_pin) · vào lại: dang_nhap_pin · đổi PIN: doi_pin · quên PIN: Hỏi shop (anh đặt lại trong /chu).
// • PIN không bao giờ lưu trên máy khách; máy chủ chỉ giữ bản băm. Không lưu tên khách.
// • ĐỒNG BỘ DỮ LIỆU: máy vẫn là bản làm việc (localStorage pb_goc, pb_mua, pb_cay_nha). Sau mỗi lần lưu, màn hình gọi
//   tkDanhDau(khoa) → 3 giây sau đẩy lên tài khoản (game_luu_ghi). Mở Cửa vườn: tkSanSang() kéo bản mới hơn về (game_luu_doc).
//   Vào bằng PIN trên máy khác: bản trên tài khoản THẮNG, bản cũ của máy giữ dự phòng ở pb_<khóa>_truoc.
//   Dùng cho cả khách đã kích hoạt (anh duyệt câu 5). Mốc từng khóa ở 'pb_dong_bo' = { khoa: { luc, gui }, _co }.
// Câu chữ: noi-dung/tai-khoan.json. Lời đồng ý riêng cho tài khoản: khóa dong_y_tk (anh duyệt nguyên văn 31/12/2026).

const TK_KHOA = { goc: 'pb_goc', // hướng B (06/12/2026): bỏ khóa 'game' (cây ảo), ngừng đồng bộ
 mua: 'pb_mua', cay_nha: 'pb_cay_nha' };
const TK_META = 'pb_dong_bo';
let _tkC = null, _tkTT = null, _tkHen = null, _tkDangDay = false;

function tkChu() {
  if (!_tkC) _tkC = layNoiDungMotFile('tai-khoan.json').catch(e => { _tkC = null; throw e; }); // 20/12: có thử lại 2 lần; lỗi thì xóa bộ nhớ để lần sau tải lại
  return _tkC;
}
const tkThay = (s, o) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : ''));
const _tkMeta = () => { try { return JSON.parse(localStorage.getItem(TK_META)) || {}; } catch (e) { return {}; } };
const _tkGhiMeta = m => { try { localStorage.setItem(TK_META, JSON.stringify(m)); } catch (e) { /* chế độ riêng tư */ } };
function _tkDocMay(k) {
  try { const v = localStorage.getItem(TK_KHOA[k]); return v === null ? null : k === 'mua' ? v : JSON.parse(v); } catch (e) { return null; }
}
function _tkGhiMay(k, v) {
  try {
    if (v === null || v === undefined || (k === 'mua' && v === 'tu-dong')) localStorage.removeItem(TK_KHOA[k]);
    else localStorage.setItem(TK_KHOA[k], k === 'mua' ? String(v) : JSON.stringify(v));
  } catch (e) { /* bỏ qua */ }
}
/** Xóa dữ liệu tài khoản trên máy này (thoát / xóa tài khoản). */
function _tkXoaMay() {
  try { Object.values(TK_KHOA).forEach(k => localStorage.removeItem(k)); localStorage.removeItem(TK_META); } catch (e) { /* bỏ qua */ }
}

/** Màn hình gọi sau mỗi lần lưu trên máy (góc cây, đổi mùa, cây ở nhà). */
function tkDanhDau(k) {
  if (!TK_KHOA[k]) return;
  const m = _tkMeta();
  m[k] = { luc: Date.now(), gui: false };
  _tkGhiMeta(m);
  if (m._co) { clearTimeout(_tkHen); _tkHen = setTimeout(tkDay, 3000); }
}

/** Đẩy các khóa chưa gửi lên tài khoản. Mất mạng → để lần sau (mốc vẫn gui: false). */
async function tkDay() {
  clearTimeout(_tkHen); _tkHen = null;
  if (_tkDangDay) { _tkHen = setTimeout(tkDay, 3000); return; }
  if (!_tkMeta()._co || typeof docPhien !== 'function' || !docPhien()) return;
  _tkDangDay = true;
  let keo = false;
  try {
    for (const k of Object.keys(TK_KHOA)) {
      const x = _tkMeta()[k];
      if (!x || x.gui) continue;
      let v = _tkDocMay(k);
      if (v === null && k === 'mua') v = 'tu-dong';
      if (v === null) continue;
      const r = await goiHam('game_luu_ghi', { p_khoa: k, p_du_lieu: v, p_luc: x.luc }, false).catch(() => null);
      const d = r && r.data;
      if (r && r.ok && d && d.ok) {
        const m = _tkMeta(); // khách có thể vừa bấm tiếp trong lúc gửi → chỉ đánh dấu đã gửi nếu mốc chưa đổi
        if (m[k] && m[k].luc === x.luc) { m[k].gui = true; _tkGhiMeta(m); }
        if (d.moi_hon) keo = true;
      } else {
        if (d && d.loi === 'chua_co_tai_khoan') { const m = _tkMeta(); m._co = false; _tkGhiMeta(m); }
        break;
      }
    }
  } finally { _tkDangDay = false; }
  if (keo) await tkKeoVe(false);
}

/** Còn khóa nào có dữ liệu trên máy mà chưa gửi lên tài khoản không (hỏi trước khi Thoát). */
function _tkConChuaGui() {
  const m = _tkMeta();
  return Object.keys(TK_KHOA).some(k => m[k] && m[k].gui === false && (_tkDocMay(k) !== null || k === 'mua'));
}
/** Thoát: đẩy hết phần chưa lưu lên tài khoản TRƯỚC, xong mới được xóa trên máy. Trả true nếu đã lên đủ. */
async function _tkDayHet() {
  for (let i = 0; i < 25 && _tkDangDay; i++) await new Promise(ok => setTimeout(ok, 200)); // lượt đẩy đang chạy dở → chờ tối đa 5 giây
  await tkDay();
  return !_tkConChuaGui();
}

/** Kéo dữ liệu từ tài khoản về máy. mayChuThang = true (vừa vào bằng PIN): khóa nào tài khoản có thì lấy bản tài khoản.
 *  Không thì bản sửa sau thắng. Trả true nếu dữ liệu trên máy vừa đổi. */
async function tkKeoVe(mayChuThang) {
  if (typeof docPhien !== 'function' || !docPhien()) return false;
  const r = await goiHam('game_luu_doc', {}, false).catch(() => null);
  if (!r || !r.ok || !r.data || typeof r.data !== 'object') return false;
  const m = _tkMeta();
  let doi = false;
  Object.keys(TK_KHOA).forEach(k => {
    const s = r.data[k], x = m[k], v = _tkDocMay(k);
    if (s && (mayChuThang || !x || v === null || s.luc > x.luc)) {
      const giong = JSON.stringify(v) === JSON.stringify(s.d);
      if (!giong) {
        if (v !== null) { try { localStorage.setItem(TK_KHOA[k] + '_truoc', localStorage.getItem(TK_KHOA[k])); } catch (e) { /* bỏ qua */ } }
        _tkGhiMay(k, s.d); doi = true;
      }
      m[k] = { luc: s.luc, gui: true };
    } else if (v !== null && (!s || !x || x.luc > s.luc)) {
      m[k] = { luc: (x && x.luc) || Date.now(), gui: false }; // máy có bản mới hơn / tài khoản chưa có → đẩy lên
    }
  });
  _tkGhiMeta(m);
  tkDay();
  return doi;
}

/** Tài khoản của máy này: { co, cuoi, da_kich_hoat, co_pin, phai_doi_pin, cay[], chu_shop }. Không tạo phiên mới. */
function tkTrangThai(moi) {
  if (typeof docPhien !== 'function' || !docPhien()) return Promise.resolve({ co: false });
  if (moi || !_tkTT) {
    _tkTT = goiHam('tai_khoan_cua_toi', {}, false).then(r => {
      if (!(r.ok && r.data && r.data.ok)) return { co: false, loi: true };
      const m = _tkMeta(); m._co = !!r.data.co; _tkGhiMeta(m);
      return r.data;
    }).catch(() => ({ co: false, loi: true }));
  }
  return _tkTT;
}

/** Mở Cửa vườn: hỏi tài khoản + kéo bản mới về, tối đa 4 giây (mất mạng vẫn dùng bản trên máy). */
function tkSanSang() {
  const lam = tkTrangThai(true).then(tt => (tt.co ? tkKeoVe(false) : false)).catch(() => false);
  return Promise.race([lam, new Promise(ok => setTimeout(() => ok(false), 4000))]);
}

// ───── Giao diện ─────
const _tkChuanSdt = v => { let s = String(v || '').replace(/[^0-9]/g, '').replace(/^00/, ''); if (/^84\d{9}$/.test(s)) s = '0' + s.slice(2); return s; };
const _tkPinYeu = p => /^(\d)\1{3}$/.test(p) || '0123456789'.includes(p) || '9876543210'.includes(p);
const _tkGio = s => { try { return new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }).format(new Date(s)); } catch (e) { return ''; } };
function _tkLoi(C, nd, d) {
  const loi = d && d.loi;
  if (loi === 'tam_khoa') return tkThay(C.tam_khoa, { gio: _tkGio(d.den) });
  return C[loi] || (nd.loiNhan || {})[loi] || (typeof chuShopLoi === 'function' && chuShopLoi(loi)) || (nd.loiNhan || {}).loi_mang || 'Lỗi mạng.';
}
const _tkO = (attrs) => h('input', Object.assign({ type: 'password', inputmode: 'numeric', pattern: '[0-9]*', maxlength: '4', autocomplete: 'off' }, attrs || {}));
const _tkLinkShop = (nd, ref) => { const m = (nd.lienHe || {}).messenger || ''; return m ? m + (m.includes('?') ? '&' : '?') + 'ref=' + ref : '#'; };
// Báo sau khi tải lại trang (tạo / vào / đổi PIN / thoát xong)
const _tkBaoSau = t => { try { sessionStorage.setItem('pb_tk_bao', t); } catch (e) { /* bỏ qua */ } };
const _tkTaiLai = () => location.reload();

/** Lớp phủ chứa 1 mẫu nhập: che = 'tao' | 'vao' | 'doi'. batBuoc: đổi PIN tạm (không có nút Để sau). */
async function tkMoForm(nd, che, batBuoc) {
  const C = await tkChu();
  tkKieu();
  const nen = h('div', { class: 'tk-lop', role: 'dialog', 'aria-modal': 'true' });
  const dong = () => nen.remove();
  const bao = h('p', { class: 'bao', role: 'alert' });
  const nut = h('button', { class: 'nut', type: 'submit' });
  const huy = batBuoc ? '' : h('button', { class: 'nut phu', type: 'button', onclick: dong }, C.nut_huy);
  const form = h('form', { class: 'the tk-hop' });
  const sdt = h('input', { type: 'tel', inputmode: 'numeric', autocomplete: 'tel', maxlength: '20' });
  const pin1 = _tkO(), pin2 = _tkO(), pinCu = _tkO();
  const dongY = h('input', { type: 'checkbox' });
  let lam;

  if (che === 'tao') {
    pin1.autocomplete = pin2.autocomplete = 'new-password';
    nut.textContent = C.nut_tao_xac_nhan;
    form.append(h('h3', {}, C.tao_tieu_de),
      h('label', {}, C.nhan_sdt, h('span', { class: 'nho' }, ' (0… hoặc +84… đều được)'), sdt),
      h('label', {}, C.nhan_pin, pin1), h('label', {}, C.nhan_pin2, pin2),
      h('p', { class: 'nho' }, C.goi_y_pin),
      h('label', { class: 'tich' }, dongY, h('span', {}, C.dong_y_tk || nd.dongY))); // lời đồng ý RIÊNG cho tài khoản (PB-63 3A, anh duyệt nguyên văn 31/12/2026); thiếu khóa → lời đồng ý chung
    lam = async () => {
      const p = pin1.value.trim();
      if (!/^\d{4}$/.test(p)) return C.pin_dang_sai;
      if (p !== pin2.value.trim()) return C.pin_khong_khop;
      if (_tkPinYeu(p)) return C.pin_yeu;
      if (!dongY.checked) return C.can_dong_y;
      const r = await goiHam('dang_ky_pin', { p_sdt: _tkChuanSdt(sdt.value), p_pin: p, p_dong_y: true }, true);
      if (!(r.ok && r.data && r.data.ok)) return _tkLoi(C, nd, r.data);
      // tài khoản mới trống → đẩy TẤT CẢ dữ liệu đang có trên máy lên
      const m = _tkMeta(); m._co = true;
      Object.keys(TK_KHOA).forEach(k => { if (_tkDocMay(k) !== null) m[k] = { luc: (m[k] && m[k].luc) || Date.now(), gui: false }; });
      _tkGhiMeta(m);
      await tkDay();
      _tkBaoSau(C.tao_xong);
      return true;
    };
  } else if (che === 'vao') {
    nut.textContent = C.nut_vao_xac_nhan;
    form.append(h('h3', {}, C.vao_tieu_de),
      h('label', {}, C.nhan_sdt, sdt), h('label', {}, C.nhan_pin.replace(/\s*\(.*\)$/, ''), pin1),
      h('p', { class: 'nho' }, C.vao_ghi_chu));
    lam = async () => {
      const p = pin1.value.trim();
      if (!/^\d{4}$/.test(p)) return C.pin_dang_sai;
      const r = await goiHam('dang_nhap_pin', { p_sdt: _tkChuanSdt(sdt.value), p_pin: p }, true);
      if (!(r.ok && r.data && r.data.ok)) return _tkLoi(C, nd, r.data);
      const m = _tkMeta(); m._co = true; _tkGhiMeta(m);
      await tkKeoVe(true); // tài khoản thắng; bản cũ trên máy giữ ở pb_<khóa>_truoc
      if (r.data.phai_doi_pin) { dong(); tkMoForm(nd, 'doi', true); return ''; } // PB-63 A: vừa vào bằng PIN tạm → đặt PIN mới NGAY (tài khoản đã mở nâng cao tải lại sẽ vào khung 4 tab, không còn thẻ tài khoản để nhắc)
      _tkBaoSau(C.vao_xong);
      return true;
    };
    form.append(h('p', { class: 'nho' }, h('a', { href: _tkLinkShop(nd, 'QUEN_PIN'), target: '_blank', rel: 'noopener' }, C.nut_quen_pin), ' · ' + C.quen_pin_ghi_chu));
  } else {
    nut.textContent = C.nut_doi_xac_nhan;
    form.append(h('h3', {}, C.doi_pin_tieu_de), batBuoc ? h('p', { class: 'bao xanh' }, C.doi_pin_bat_buoc) : h('label', {}, C.nhan_pin_cu, pinCu),
      h('label', {}, C.nhan_pin_moi, pin1), h('label', {}, C.nhan_pin2, pin2), h('p', { class: 'nho' }, C.goi_y_pin));
    pin1.autocomplete = pin2.autocomplete = 'new-password';
    lam = async () => {
      const p = pin1.value.trim();
      if (!/^\d{4}$/.test(p)) return C.pin_dang_sai;
      if (p !== pin2.value.trim()) return C.pin_khong_khop;
      if (_tkPinYeu(p)) return C.pin_yeu;
      const r = await goiHam('doi_pin', { p_pin_cu: pinCu.value.trim(), p_pin_moi: p }, false);
      if (!(r.ok && r.data && r.data.ok)) return _tkLoi(C, nd, r.data);
      _tkBaoSau(C.doi_pin_xong);
      return true;
    };
  }

  form.append(bao, h('div', { class: 'tk-hai-nut' }, nut, huy));
  form.onsubmit = async e => {
    e.preventDefault();
    bao.className = 'bao'; bao.textContent = '';
    nut.disabled = true;
    let kq;
    try { kq = await lam(); } catch (x) { kq = (nd.loiNhan || {}).loi_mang; }
    nut.disabled = false;
    if (kq === true) return _tkTaiLai();
    bao.textContent = kq || '';
  };
  nen.append(form);
  nen.onclick = e => { if (e.target === nen && !batBuoc) dong(); };
  document.body.append(nen);
  setTimeout(() => (che === 'doi' ? (batBuoc ? pin1 : pinCu) : sdt).focus(), 50);
}

/** Thẻ "🔐 Tài khoản của tôi". boVuon = true (Cửa vườn): không kèm nút "Cây nhà tôi". Chưa hỏi được máy chủ → không hiện thẻ. */
function tkThe(nd, boVuon) {
  tkKieu();
  const the = h('section', { class: 'the tk-the' });
  (async () => {
    const [C, tt] = await Promise.all([tkChu(), tkTrangThai(false)]);
    let baoSau = '';
    try { baoSau = sessionStorage.getItem('pb_tk_bao') || ''; sessionStorage.removeItem('pb_tk_bao'); } catch (e) { /* bỏ qua */ }
    const con = [h('h3', {}, BTT(C.tieu_de))];
    if (baoSau) con.push(h('p', { class: 'bao xanh' }, baoSau));
    if (tt.loi) return the.remove(); // chưa hỏi được máy chủ → không mời tạo tài khoản nhầm cho máy đã có tài khoản
    const nutVuon = !boVuon && typeof vpNut === 'function' ? vpNut(nd) : '';
    if (tt.chu_shop) {
      con.push(h('p', { class: 'nho' }, C.chu_shop), nutVuon);
    } else if (!tt.co) {
      con.push(h('p', {}, C.moi),
        h('div', { class: 'tk-hai-nut' },
          h('button', { class: 'nut', type: 'button', onclick: () => tkMoForm(nd, 'tao') }, C.nut_tao),
          h('button', { class: 'nut phu', type: 'button', onclick: () => tkMoForm(nd, 'vao') }, C.nut_vao)), nutVuon);
    } else {
      con.push(h('p', { class: 'tk-dang' }, tkThay(C.da_vao, { cuoi: tt.cuoi })),
        h('p', { class: 'nho' }, tt.da_kich_hoat ? C.da_kich_hoat : C.moi_kich_hoat), nutVuon);
      if (!tt.da_kich_hoat && C.nc_ten && !(tt.cay || []).length) con.push(tkMaNangCao(nd, C)); // PB-63 A (02/01/2027): ô "Mã nâng cao" cho tài khoản chưa có thẻ
      const phu = h('div', { class: 'tk-phu' });
      if (tt.co_pin) phu.append(h('button', { type: 'button', onclick: () => tkMoForm(nd, 'doi') }, C.nut_doi_pin));
      if (!tt.da_kich_hoat) {
        phu.append(h('button', { type: 'button', onclick: async () => {
          if (!confirm(C.hoi_thoat)) return;
          if (!(await _tkDayHet())) return alert((nd.loiNhan || {}).loi_mang || ''); // phần chưa lưu chưa lên được → chưa thoát, dữ liệu trên máy giữ nguyên
          const r = await goiHam('thoat_may_nay', {}, false).catch(() => null);
          if (!(r && r.ok && r.data && r.data.ok)) return alert(_tkLoi(C, nd, r && r.data));
          _tkXoaMay(); _tkTaiLai();
        } }, C.nut_thoat));
        // Quyền riêng tư: lời đồng ý + xóa hẳn tài khoản chưa có thẻ (khách đã có thẻ dùng nút ở tab Thêm như cũ)
        const baoXoa = h('p', { class: 'bao' });
        const nutXoa = h('button', { class: 'nut phu', type: 'button' }, C.xoa_nut);
        nutXoa.onclick = async () => {
          if (!confirm(C.xoa_canh_bao_choi_thu)) return;
          nutXoa.disabled = true;
          const r = await goiHam('xoa_du_lieu_cua_toi', {}, false).catch(() => null);
          if (r && r.ok && r.data && r.data.ok) { _tkXoaMay(); _tkBaoSau(C.xoa_xong_choi_thu); return _tkTaiLai(); }
          nutXoa.disabled = false; baoXoa.textContent = _tkLoi(C, nd, r && r.data);
        };
        con.push(phu, h('details', { class: 'gon' }, h('summary', {}, C.quyen_rieng_tu), h('p', { class: 'nho' }, C.dong_y_tk || nd.dongY), nutXoa, baoXoa));
      } else con.push(phu);
      if (tt.phai_doi_pin) tkMoForm(nd, 'doi', true); // vừa vào bằng PIN tạm → bắt đặt PIN mới
    }
    the.replaceChildren(...con.filter(Boolean));
    if (baoSau) { try { the.scrollIntoView({ block: 'center' }); } catch (e) { /* bỏ qua */ } } // thẻ nằm cuối Cửa vườn → vừa tạo / vào / thoát xong thì cuộn tới câu báo
  })().catch(() => the.remove());
  return the;
}

/** PB-63 A (anh duyệt 02/01/2027): ô "Mã nâng cao" trong thẻ tài khoản. Nhập mã shop gửi + chọn 1 loại cây muốn xem thử + tích đồng ý
 *  → máy chủ (nhap_ma_nang_cao, supabase/51) mở phần nâng cao đến hết đợt dùng thử. Sai 5 lần: máy chủ khóa 15 phút theo máy. */
function tkMaNangCao(nd, C) {
  const ma = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', maxlength: '12', class: 'tk-nc-ma', 'aria-label': C.nc_ten });
  const cay = h('select', { class: 'tk-nc-cay', 'aria-label': C.nc_chon_cay }, h('option', { value: '' }, '—'));
  Object.keys(nd.cay || {}).filter(k => nd.cay[k] && nd.cay[k].ten).sort((a, b) => nd.cay[a].ten.localeCompare(nd.cay[b].ten, 'vi'))
    .forEach(k => cay.append(h('option', { value: k }, nd.cay[k].ten.replace(/\s*\([^)]*\)\s*$/, '')))); // bỏ phần trong ngoặc cuối tên để không bị cắt chữ ở màn 375
  const dongY = h('input', { type: 'checkbox' });
  const bao = h('p', { class: 'bao', role: 'alert' });
  const nut = h('button', { class: 'nut', type: 'submit' }, C.nc_nut);
  const form = h('form', { class: 'tk-nc' },
    h('h4', {}, C.nc_ten), h('p', { class: 'nho' }, C.nc_goi_y), ma,
    h('label', {}, C.nc_chon_cay, cay),
    h('label', { class: 'tich' }, dongY, h('span', {}, C.nc_dong_y)),
    bao, nut);
  form.onsubmit = async e => {
    e.preventDefault();
    bao.className = 'bao'; bao.textContent = '';
    const v = ma.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    if (v.length !== 8) { bao.textContent = C.sai_ma_nc; return; }
    if (!cay.value) { bao.textContent = C.nc_chon_cay; return; }
    if (!dongY.checked) { bao.textContent = C.nc_can_dong_y || C.nc_dong_y; return; }
    nut.disabled = true;
    let r = null;
    try { r = await goiHam('nhap_ma_nang_cao', { p_ma: v, p_loai_cay: cay.value, p_dong_y: true }, false); } catch (x) { r = null; }
    const d = r && r.data;
    if (r && r.ok && d && d.ok) {
      bao.className = 'bao xanh'; bao.textContent = C.nc_xong;
      try { bao.scrollIntoView({ block: 'center' }); } catch (x) { /* bỏ qua */ }
      setTimeout(_tkTaiLai, 2500); // tải lại → app hỏi hạn dùng → vào khung 4 tab
      return;
    }
    nut.disabled = false;
    const loi = d && d.loi;
    if (loi === 'tam_khoa') {
      const phut = Math.max(1, Math.ceil((Date.parse(d.den) - Date.now()) / 60000)) || 15;
      bao.textContent = tkThay(C.nc_tam_khoa, { phut });
    } else if (loi === 'da_mo') _tkTaiLai(); // tài khoản đã mở nâng cao ở máy khác → tải lại để vào khung 4 tab
    else bao.textContent = (loi && C[loi]) || (loi === 'het_dot' && C.sai_ma_nc) || (nd.loiNhan || {})[loi] || (nd.loiNhan || {}).loi_mang || '';
  };
  return form;
}

let _tkKieu = false;
function tkKieu() {
  if (_tkKieu) return; _tkKieu = true;
  document.head.append(h('style', {}, `
.tk-the h3 { margin-top: 0; }
.tk-dang { font-weight: 700; color: var(--xanh-dam); margin: 4px 0; }
.tk-hai-nut { display: grid; gap: 8px; margin-top: 8px; }
.tk-phu { display: flex; flex-wrap: wrap; gap: 6px 16px; margin: 8px 0 2px; }
.tk-phu button { background: none; border: 0; padding: 4px 0; min-height: 44px; font: inherit; color: var(--xanh-dam); text-decoration: underline; cursor: pointer; }
.tk-lop { position: fixed; inset: 0; z-index: 80; background: rgba(0,0,0,.45); display: flex; align-items: flex-end; justify-content: center; overflow-y: auto; }
.tk-hop { width: 100%; max-width: 480px; margin: 0; border-radius: 18px 18px 0 0; padding-bottom: 28px; max-height: 92vh; overflow-y: auto; }
@media (min-width: 560px) { .tk-lop { align-items: center; } .tk-hop { border-radius: 18px; } }
.tk-hop input[type=password] { display: block; width: 100%; box-sizing: border-box; min-height: 48px; margin-top: 4px; padding: 11px 12px; letter-spacing: 8px; font-size: 20px; font-family: inherit;
  border: 1.5px solid #d9dfd0; border-radius: var(--bo-vua, 10px); background: var(--pb-mat, #fff); } /* ô PIN cùng kiểu ô số điện thoại (giao-dien.css), cao ≥ 44px */
.tk-hop input[type=password]:focus { outline: none; border-color: var(--pb-la); box-shadow: 0 0 0 4px rgba(79, 168, 46, .18); }
.tk-the details.gon > summary { padding: 12px 0; } /* dòng bấm cao ≥ 44px */
.tk-nc { margin: 12px 0 4px; padding-top: 12px; border-top: 1px solid #d9dfd0; display: grid; gap: 8px; }
.tk-nc h4 { margin: 0; font-size: 16px; color: var(--xanh-dam); }
.tk-nc p { margin: 0; }
.tk-nc-ma, .tk-nc-cay { display: block; width: 100%; box-sizing: border-box; min-height: 48px; margin-top: 4px; padding: 11px 12px; font-size: 18px; font-family: inherit;
  border: 1.5px solid #d9dfd0; border-radius: var(--bo-vua, 10px); background: var(--pb-mat, #fff); } /* cùng kiểu ô PIN ở trên */
.tk-nc-ma { letter-spacing: 3px; text-transform: uppercase; }
.tk-nc-cay { font-size: 16px; text-overflow: ellipsis; }
.tk-nc .bao:empty { display: none; }
.tk-nc .tich { margin: 0; }
.tk-nc-ma:focus, .tk-nc-cay:focus { outline: none; border-color: var(--pb-la); box-shadow: 0 0 0 4px rgba(79, 168, 46, .18); }
`));
}
