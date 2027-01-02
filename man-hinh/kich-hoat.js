// Màn hình KÍCH HOẠT: SĐT anh đã duyệt + mã in kín trên thẻ + tích đồng ý. Kiểm tra ở máy chủ (hàm kich_hoat).
// 27/11: thêm chế độ "Khôi phục trên máy này" (hàm khoi_phuc, supabase/16_khoi_phuc_may.sql) cho khách đã kích hoạt
// nhưng máy mất phiên (Safari xóa dữ liệu, đổi máy/trình duyệt). kich_hoat cũng tự khôi phục khi mã đã dùng + đúng SĐT.
// khiXong(han, khoiPhuc): khoiPhuc = true khi máy chủ báo là khôi phục (lời chào khác).
/** 29/12/2026 (anh chọn "Làm cả hai"): câu tạm khóa có số phút còn lại (loi-nhan.json → tam_khoa_phut).
 *  den = giờ hết khóa máy chủ trả về. Không đọc được → '' (dùng câu dự phòng tam_khoa). */
function pbCauTamKhoa(ln, den) {
  try {
    const t = typeof den === 'string' ? Date.parse(den) : NaN;
    if (!ln || typeof ln.tam_khoa_phut !== 'string' || !Number.isFinite(t)) return '';
    const phut = Math.min(15, Math.max(1, Math.ceil((t - Date.now()) / 60000)));
    const gio = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(t));
    return ln.tam_khoa_phut.replace('{X}', String(phut)).replace('{gio}', gio);
  } catch (e) { return ''; }
}

function manHinhKichHoat(nd, khiXong, khoiPhucTruoc) {// khoiPhucTruoc = true → mở sẵn ở chế độ Khôi phục (trang chủ máy trống, 20/12/2026)
  const sdt = h('input', { type: 'tel', inputmode: 'numeric', autocomplete: 'tel', placeholder: 'Số điện thoại đăng ký với shop', maxlength: '20' });
  const maKH = h('input', { type: 'text', autocomplete: 'one-time-code', placeholder: 'Mã kích hoạt trong ô vàng', maxlength: '20' });
  const dongY = h('input', { type: 'checkbox' });
  const uuDai = h('input', { type: 'checkbox' });
  const bao = h('p', { class: 'bao', role: 'alert' });
  const nut = h('button', { class: 'nut' }, 'Mở phần nâng cao');
  const tieuDe = h('h3', {}, '🔓 Mở phần nâng cao – ' + chuMienPhi(nd)); // 20/12: chữ hạn lấy từ goi.json (chay_thu.chu); tiêu đề dài có thể xuống 2 dòng trên iPhone nhỏ
  const MO_TA = 'Dạ phần nâng cao có: lịch nhắc kiểm tra nước (thêm vào lịch điện thoại), nhật ký cây, gửi ảnh nhờ shop xem bệnh, ưu đãi thành viên ạ.'; // anh duyệt 03/12/2026
  const moTa = h('p', { class: 'nho' }, MO_TA);
  // 1214f (N2, anh duyệt 14/12/2026): cạnh ô tích chỉ 1 câu ngắn; "Xem đầy đủ" (ngoài label, không tự tích ô) mở toàn văn dong-y.md
  const ln = nd.loiNhan || {};
  const ngan = !!ln.dong_y_ngan;
  // 22/12/2026 (anh duyệt "Duyệt cả hai, cho tải ngay"): "Xem đầy đủ" → 5 mục RÚT GỌN (loi-nhan.json → dong_y_gon); cuối có "Chi tiết ›" mở TOÀN VĂN dong-y.md (từng mục gập, chữ y nguyên).
  // Thiếu khóa / sai dạng → quay về toàn văn như trước. Tab Quyền riêng tư của máy đã kích hoạt không dùng nhánh này.
  const toanVan = () => (typeof dongYKhoi === 'function' ? dongYKhoi(nd, true) : h('p', { class: 'nho' }, nd.dongY)); // true → từng mục gập (chữ y nguyên)
  const gon = Array.isArray(ln.dong_y_gon) && ln.dong_y_gon.length && ln.dong_y_gon.every(m => m && typeof m.tieu_de === 'string' && typeof m.y === 'string') ? ln.dong_y_gon : null;
  if (gon && !document.getElementById('kieu-dong-y-ct')) {
    const st = document.createElement('style'); st.id = 'kieu-dong-y-ct';
    st.textContent = '.dong-y-ct{margin:4px 0 0}.dong-y-ct>summary{color:var(--pb-rung,#0e5a2c);text-decoration:underline;cursor:pointer;min-height:44px;display:flex;align-items:center;list-style:none;font-weight:700}.dong-y-ct>summary::-webkit-details-marker{display:none}.dong-y-gon p{margin:0 0 10px}';
    document.head.append(st);
  }
  const noiDungDu = gon
    ? h('div', { class: 'dong-y-gon' }, ...gon.map(m => h('p', { class: 'nho' }, h('strong', {}, m.tieu_de), h('br'), m.y)),
      h('details', { class: 'gon dong-y-ct' }, h('summary', {}, ln.dong_y_chi_tiet || 'Chi tiết ›'), toanVan()))
    : toanVan();
  const oDongY = h('div', {}, h('label', { class: 'tich' }, dongY, h('span', {}, ngan ? ln.dong_y_ngan : nd.dongY)),
    ngan ? h('details', { class: 'gon dong-y-du' }, h('summary', {}, ln.dong_y_xem_du || 'Xem đầy đủ'), noiDungDu) : '');
  const oUuDai = h('label', { class: 'tich' }, uuDai, h('span', {}, 'Nhận ưu đãi và tin chăm cây từ Pb Garden 79 (không bắt buộc).'));
  // nút dạng chữ gạch chân (kiểu nằm luôn ở đây để không phải sửa giao-dien.css)
  const doiChe = h('button', { type: 'button', style: 'background:none;border:0;padding:4px 0;min-height:44px;font:inherit;color:var(--xanh-dam);text-decoration:underline;cursor:pointer;text-align:left' });
  let khoiPhuc = !!khoiPhucTruoc;

  // 0 = +84 (26/11): "+84 9xx xxx xxx", "849xxxxxxxx", "0084…" → "09xxxxxxxx" trước khi gửi máy chủ (ví dụ dạng mẫu, không ghi số thật – an-ninh 29/12)
  const chuanSdt = v => { let s = String(v || '').replace(/[^0-9]/g, '').replace(/^00/, ''); if (/^84\d{9}$/.test(s)) s = '0' + s.slice(2); return s; };
  const chuNut = () => (khoiPhuc ? 'Khôi phục' : 'Mở phần nâng cao');

  const veChe = () => {
    bao.textContent = '';
    tieuDe.textContent = khoiPhuc ? '🔁 Khôi phục trên máy này' : '🔓 Mở phần nâng cao – ' + chuMienPhi(nd);
    moTa.textContent = khoiPhuc
      ? (typeof ln.khoi_phuc_gon === 'string' && ln.khoi_phuc_gon.trim() ? ln.khoi_phuc_gon // 22/12/2026: bản rút gọn anh duyệt; thiếu khóa → câu cũ
        : 'Dạ nếu anh/chị đã kích hoạt rồi mà đổi máy, đổi trình duyệt hoặc lâu ngày không mở nên trang hỏi lại, anh/chị nhập đúng số điện thoại và mã kích hoạt trong ô vàng trên thẻ để mở lại ạ. Hạn dùng vẫn giữ nguyên.')
      : MO_TA;
    oDongY.style.display = oUuDai.style.display = khoiPhuc ? 'none' : ''; // đã đồng ý lúc kích hoạt lần đầu
    nut.textContent = chuNut();
    doiChe.textContent = khoiPhuc ? '← Kích hoạt thẻ mới' : 'Đã kích hoạt trước đây? Khôi phục trên máy này';
  };
  doiChe.onclick = () => { khoiPhuc = !khoiPhuc; veChe(); };

  nut.onclick = async () => {
    bao.textContent = '';
    if (!maKH.value.trim()) { bao.textContent = 'Dạ anh/chị nhập mã kích hoạt trong ô vàng trên thẻ giúp shop ạ.'; maKH.focus(); return; }
    // 29/12/2026 (anh chọn B): khách gõ số thẻ (C + 3 số) vào ô mã kích hoạt → nhắc ngay, không gọi máy chủ (không tính lần nhập sai)
    const soThe = maKH.value.trim();
    if (/^c\d{3}$/i.test(soThe)) {
      bao.textContent = (typeof ln.nham_so_the === 'string' && ln.nham_so_the.trim() ? ln.nham_so_the
        : 'Dạ {so} là số thẻ ạ. Anh/chị nhập giúp shop mã kích hoạt 8 ký tự trong ô vàng trên thẻ ạ.').replace('{so}', soThe.toUpperCase());
      maKH.focus(); return;
    }
    nut.disabled = true; nut.textContent = 'Đang kiểm tra…';
    const r = khoiPhuc
      ? await goiHam('khoi_phuc', { p_sdt: chuanSdt(sdt.value), p_ma: maKH.value.trim() }, true)
      : await goiHam('kich_hoat', { p_sdt: chuanSdt(sdt.value), p_ma: maKH.value.trim(), p_dong_y: dongY.checked, p_dong_y_uu_dai: uuDai.checked }, true);
    nut.disabled = false; nut.textContent = chuNut();
    const d = r.data || {};
    if (r.ok && d.ok) return khiXong(d.han, !!d.khoi_phuc);
    bao.textContent = (d.loi === 'tam_khoa' && pbCauTamKhoa(nd.loiNhan, d.den)) || nd.loiNhan[d.loi] ||(typeof chuShopLoi === 'function' && chuShopLoi(d.loi)) || nd.loiNhan.loi_mang;
  };

  veChe();
  return h('section', { class: 'the mo-khoa' },
    tieuDe, moTa,
    h('label', {}, 'Số điện thoại', h('span', { class: 'nho' }, ' (0… hoặc +84… đều được)'), sdt),
    h('label', {}, 'Mã kích hoạt', h('span', { class: 'nho' }, ' (8 ký tự trong ô vàng, không phải số thẻ C…)'), maKH),
    oDongY, oUuDai,
    bao, nut, h('p', { class: 'nho' }, doiChe));
}
