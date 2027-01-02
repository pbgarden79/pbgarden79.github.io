// ĐIỀU HƯỚNG: đọc mã cây trên QR → nạp nội dung → chọn màn hình. Không chứa nội dung chữ (xem noi-dung/).
// Địa chỉ QR: https://pbgarden79.github.io/c/C001  (404.html chuyển thành /?c=C001)

/** Tạo phần tử an toàn: chữ luôn qua textContent, không chèn HTML thô. */
function h(tag, attrs, ...con) {
  const el = document.createElement(tag);
  Object.entries(attrs || {}).forEach(([k, v]) => {
    if (k === 'onclick') el.onclick = v; else if (v !== undefined && v !== null) el.setAttribute(k, v);
  });
  con.flat().forEach(c => { if (c === '' || c === null || c === undefined) return; el.append(typeof c === 'string' ? document.createTextNode(c) : c); });
  return el;
}

// Biểu tượng nét thay emoji đầu tiêu đề/nút (bieu-tuong.js). Thiếu file → giữ nguyên chuỗi có emoji.
function BTT(chu, kieu) { return typeof btT === 'function' ? btT(chu, kieu) : chu; }

/** 20/12/2026: chữ hạn miễn phí đợt chạy thử lấy từ noi-dung/goi.json → chay_thu.chu (mốc cố định 15/02/2027), cùng 1 nguồn cho mọi chỗ. */
function chuMienPhi(nd) { const c = nd && nd.goi && nd.goi.chay_thu; return (c && c.chu) || 'miễn phí'; }
/** Tổng ngày đợt chạy thử (bat_dau → het_ngay trong goi.json) = mẫu số vòng đếm ngày; thiếu dữ liệu thì 7. */
function tongNgayChayThu(nd) { const c = nd && nd.goi && nd.goi.chay_thu; const d = c ? Math.round((Date.parse(c.het_ngay + 'T12:00:00Z') - Date.parse(c.bat_dau + 'T12:00:00Z')) / 864e5) : 0; return d > 7 ? d : 7; }

function homNay() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date()); }

// Tải 1 file nội dung. Đứt mạng (TypeError, "Load failed" trên Safari) hoặc máy chủ 5xx → tự thử lại tối đa 2 lần, cách ~1 giây.
// 404 hoặc JSON hỏng → báo ngay, không thử lại. Lỗi luôn ghi kèm tên file để biết file nào đứt.
async function layNoiDungMotFile(f) {
  for (let lan = 0; ; lan++) {
    try {
      const r = await fetch('noi-dung/' + f, { cache: 'no-cache' });
      if (!r.ok) { const e = new Error('HTTP ' + r.status); e.thuLai = r.status >= 500; throw e; }
      return f.endsWith('.json') ? await r.json() : await r.text();
    } catch (e) {
      const dut = e instanceof TypeError || e.thuLai === true;
      if (!dut || lan >= 2) { try { e.message = f + ': ' + e.message; } catch (_) {} throw e; }
      await new Promise(xong => setTimeout(xong, 1000));
    }
  }
}

async function napNoiDung() {
  const lay = layNoiDungMotFile;
  const [cay, combo, goi, loiNhan, lienHe, dongY, sauBan] = await Promise.all(
    ['cay.json', 'combo.json', 'goi.json', 'loi-nhan.json', 'lien-he.json', 'dong-y.md', 'sau-ban.json'].map(lay));
  // 1214f (V6): dong-y.md có 5 tiêu đề dạng **…** → nd.dongY bỏ dấu ** (chỗ cũ hiện chữ thường), dongYKhoi() vẽ tiêu đề đậm
  return { cay, combo, goi, loiNhan, lienHe, dongY: dongY.trim().replace(/\*\*/g, ''), dongYGoc: dongY.trim(), sauBan };
}

/** Toàn văn dong-y.md: mỗi đoạn 1 khối, dòng **…** đầu đoạn thành tiêu đề đậm. Chữ qua textContent, không chèn HTML. */
function dongYKhoi(nd, gap) {
  const goc = nd.dongYGoc || nd.dongY || '';
  if (gap && !document.getElementById('kieu-dong-y-gap')) {
    const st = document.createElement('style'); st.id = 'kieu-dong-y-gap';
    st.textContent = '.dong-y-muc>summary{border-top:1px solid var(--pb-vien,#e8e4d8);display:flex;align-items:center;justify-content:space-between;min-height:44px;font-weight:700;color:var(--pb-chu,#1f2a1f);cursor:pointer;list-style:none}'
      + '.dong-y-muc>summary::-webkit-details-marker{display:none}.dong-y-muc>summary::after{content:"›";font-size:20px;color:var(--nhat);transition:transform .2s}.dong-y-muc[open]>summary::after{transform:rotate(90deg)}'
      + '@media (prefers-reduced-motion:reduce){.dong-y-muc>summary::after{transition:none}}';
    document.head.append(st);
  }
  return h('div', { class: 'dong-y' }, goc.split(/\r?\n\s*\r?\n/).map(doan => {
    const dong = doan.split(/\r?\n/), m = /^\*\*(.+)\*\*$/.exec(dong[0].trim());
    // 22/12/2026 (gọn trang cây): gap = true → mỗi mục có tiêu đề đậm là 1 dòng gập, bấm mới mở đoạn của mục đó. CHỮ KHÔNG ĐỔI (chữ pháp lý). Chỉ màn Kích hoạt gọi gap; tab Quyền riêng tư (đã kích hoạt) giữ như cũ.
    if (gap && m) return h('details', { class: 'gon dong-y-muc' }, h('summary', {}, m[1]), h('p', { class: 'nho' }, dong.slice(1).join(' ')));
    return h('p', { class: 'nho' }, m ? [h('strong', {}, m[1]), h('br', {}), dong.slice(1).join(' ')] : doan.replace(/\*\*/g, ''));
  }));
}

/** Thẻ nhập mã cây in trên thẻ chăm (trang chủ, và tab Thêm). */
function theNhapMa(nd, tieuDe) {
  const o = h('input', { type: 'text', placeholder: 'Ví dụ: C001', maxlength: '10', autocapitalize: 'characters' });
  const di = () => { const v = o.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v) location.href = '/?c=' + v; };
  o.onkeydown = e => { if (e.key === 'Enter') di(); };
  return h('section', { class: 'the' }, h('h2', {}, BTT(tieuDe || '🌿 Cây của bạn')),
    h('p', {}, 'Quét mã QR trên thẻ chăm, hoặc nhập số thẻ in ngay dưới mã QR:'),
    h('label', {}, 'Số thẻ', o), h('button', { class: 'nut', onclick: di }, 'Xem cách chăm'), tieuDe ? '' : nutLienHe(nd.lienHe));
}

// DẢI NHẮC "MỞ BẰNG SAFARI/CHROME" (29/12/2026, anh chọn "Làm cả hai"): trình duyệt trong Zalo/Facebook/Messenger/Instagram giữ phiên riêng.
// Cách nhận diện theo cai-app.js + bao-loi.js. Chữ: loi-nhan.json → mo_trong_app (+ mo_trong_app_da_kh khi đã kích hoạt); thiếu khóa → không hiện.
const PB_AN_DAI_KHOA = 'pb_an_dai_mo_ngoai';
let _pbAnDai = false; // dự phòng khi trình duyệt chặn sessionStorage
/** Tên app đang chứa trình duyệt; '' = Safari/Chrome thường (không hiện dải). */
function pbTrongApp(ua) {
  const u = String(ua || '');
  if (/Zalo/i.test(u)) return 'Zalo';
  if (/Instagram/i.test(u)) return 'Instagram';
  if (/MessengerForiOS|FBAN\/Messenger|FB_IAB\/(Messenger|Orca)/i.test(u)) return 'Messenger';
  if (/FBAN|FBAV|FB_IAB/i.test(u)) return 'Facebook';
  if (/\bLine\//i.test(u)) return 'Line'; // cai-app.js cũng coi Line là trình duyệt trong app; nói đúng tên app (kiem-dinh 29/12)
  return '';
}
/** Đặt dải ngay trước <main id="app"> để không mất khi trang vẽ lại. Gọi lại được (thay dải cũ). */
function pbDaiMoNgoai(nd, daKichHoat) {
  try {
    const cu = document.getElementById('pb-mo-ngoai');
    if (cu) cu.remove();
    const app = pbTrongApp(navigator.userAgent), ln = (nd && nd.loiNhan) || {};
    if (!app || _pbAnDai || typeof ln.mo_trong_app !== 'string' || !ln.mo_trong_app.trim()) return;
    try { if (sessionStorage.getItem(PB_AN_DAI_KHOA) === '1') return; } catch (e) { /* bỏ qua */ }
    if (!document.getElementById('kieu-mo-ngoai')) {
      const st = document.createElement('style'); st.id = 'kieu-mo-ngoai';
      st.textContent = '.pb-mo-ngoai{margin:8px;padding:10px 14px;background:#fdf0d8;border:1px solid #b26200;border-radius:12px;font-size:16px;line-height:1.45}.pb-mo-ngoai p{margin:0 0 6px}'
        + '.pb-mo-ngoai button{display:block;margin-left:auto;min-height:44px;min-width:88px;padding:0 16px;font:inherit;font-weight:700;color:inherit;background:#fff;border:1px solid #b26200;border-radius:12px;cursor:pointer}';
      document.head.append(st);
    }
    const hop = h('div', { class: 'pb-mo-ngoai', id: 'pb-mo-ngoai', role: 'note' },
      h('p', {}, ln.mo_trong_app.replace('{app}', app)),
      daKichHoat && typeof ln.mo_trong_app_da_kh === 'string' ? h('p', {}, ln.mo_trong_app_da_kh) : '',
      h('button', { type: 'button', onclick: () => {
        _pbAnDai = true;
        try { sessionStorage.setItem(PB_AN_DAI_KHOA, '1'); } catch (e) { /* bỏ qua */ }
        hop.remove();
      } }, 'Để sau'));
    document.getElementById('app').before(hop);
  } catch (e) { /* dải nhắc hỏng thì bỏ qua, app chạy như cũ */ }
}

async function khoiDong() {
  const goc = document.getElementById('app');
  const nd = await napNoiDung();
  pbDaiMoNgoai(nd, false); // đã kích hoạt thì veTrangTab() vẽ lại có thêm câu 2
  const ts = new URLSearchParams(location.search);
  try { ['pb_game', 'pb_game_truoc'].forEach(k => localStorage.removeItem(k)); } catch (e) { /* bỏ qua */ } // hướng B (06/12/2026): xóa dữ liệu cây ảo cũ trên máy khách
  let ma =(ts.get('c') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const cayXem = ts.get('cay'); // chủ shop xem thử từng loại cây đang bán (ket-noi/chu-shop.js) → mã ảo XEM-<loại cây>
  if (!ma && cayXem && (docPhienGoc() || {}).chu && nd.cay[cayXem] && nd.cay[cayXem].ten) {
    ma = 'XEM-' + cayXem;
    nd.combo[ma] = { cay: cayXem, goi: '👑 Xem thử (chủ shop)', chau: '', gia_the: '' };
  }
  if (ma && !nd.combo[ma]) { // combo mới tạo từ Telegram: hỏi Supabase mã này là cây gì (chỉ loại cây + gói, không dữ liệu khách)
    const r = await sbFetch('/rest/v1/rpc/combo_cong_khai', { method: 'POST', body: { p_ma: ma } });
    if (r.ok && r.data && r.data.cay) nd.combo[ma] = { cay: r.data.cay, goi: r.data.goi || '', chau: '', gia_the: '' };
    else if (!r.ok && (r.status === 0 || r.status >= 500)) throw new Error('supabase combo_cong_khai ' + r.status); // máy chủ hỏng ≠ mã sai → màn dự phòng
  }
  if (ma && (!nd.combo[ma] || !nd.cay[nd.combo[ma].cay])) {
    goc.textContent = '';
    document.body.classList.add('ma-sai'); // rà soát V4: màn lỗi không hiện thẻ "Cài app" (CSS body.ma-sai .vo-cai-app)
    goc.append(h('section', { class: 'the' }, h('h2', {}, 'Pb Garden 79'), h('p', {}, nd.loiNhan.khong_thay_ma), nutLienHe(nd.lienHe),
      h('button', { class: 'nut phu', type: 'button', style: 'min-height:44px;margin-top:10px', onclick: () => { try { location.href = '/'; } catch (e) { location.reload(); } } }, 'Về trang chủ')), // 20/12/2026 (anh duyệt 'Đồng ý'): nút về trang chủ ở màn không thấy mã
      theNhapMa(nd, '🔎 Xem cây khác')); // rà soát V4: ô nhập lại mã (chữ có sẵn, đã duyệt)
    return;
  }
  // Đã có phiên trên máy này → hỏi hạn dùng. Có hạn (còn hoặc hết) = đã kích hoạt → khung 4 tab; chưa → trang cũ.
  const r = docPhien() ? await goiHam('han_su_dung', {}, false) : null;
  let han = r && r.ok ? r.data : null;
  // CÔNG TẮC THỬ (03/12/2026, anh yêu cầu): chủ shop đã đăng nhập mở /?thu=het-han → xem app như máy khách ĐÃ HẾT HẠN
  // (hạn = hôm qua) để thử thẻ gia hạn. Chỉ đổi cách hiển thị trên máy chủ shop; chọn gói/báo chuyển khoản bị chặn (het-han.js).
  if (han && ts.get('thu') === 'het-han' && (docPhienGoc() || {}).chu && !xemNhuKhach()) {
    han = new Date(Date.parse(homNay() + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10);
    window.pbThuHetHan = true;
  }
  if (han && typeof khungTab === 'function') { _pbNhom = 'da_kich_hoat'; veTrangTab(goc, nd, ma, han); pbDem('app'); return; }
  _pbNhom = r && !r.ok ? null : 'chua'; // hỏi hạn dùng lỗi → không biết nhóm → không đếm
  veTrangCu(goc, nd, ma, han);
  pbDem('app');
  // Supabase chậm/hỏng khi hỏi hạn dùng → vẫn hiện trang cũ, kèm 1 dòng báo phần nâng cao tạm chưa hiện (Dự phòng 2)
  // 20/12/2026 (lỗi 2): kèm nút "Thử lại" (tải lại trang; phiên trên máy được giữ nguyên, không tạo phiên mới)
  if (r && !r.ok && (r.status === 0 || r.status >= 500) && nd.loiNhan.he_thong_cham) goc.prepend(h('p', { class: 'bao' }, nd.loiNhan.he_thong_cham), h('button', { class: 'nut phu', type: 'button', onclick: () => location.reload() }, 'Thử lại'));
}

/** Lời chào sau khi kích hoạt (kèm hạn) hoặc khôi phục trên máy này (hạn giữ nguyên, supabase/16). */
function loiChaoKichHoat(nd, han, khoiPhuc) {
  return khoiPhuc && nd.loiNhan.khoi_phuc_xong ? nd.loiNhan.khoi_phuc_xong : nd.loiNhan.kich_hoat_xong + ' ' + ngayVN(han) + '.';
}

/** Máy ĐÃ kích hoạt: khung 4 tab (khung-tab.js). Các tab chưa có màn mới thì dùng tạm màn đang có (bước 2–4 sẽ làm lại). */
function veTrangTab(goc, nd, ma, han, loiChao) {
  const conHan = han >= homNay();
  const t = khungTab(goc).vung;
  pbDaiMoNgoai(nd, true); // máy đã kích hoạt (kể cả vừa kích hoạt/khôi phục xong)
  if (loiChao) window.pbVuaKichHoat = Date.now(); // 1214f: mốc giờ, hom-nay.js chỉ tính trong 15 giây. Rà soát V1: vừa kích hoạt/khôi phục → hom-nay.js dời tấm hỏi tỉnh ~3,5 giây
  const daKichHoat = (hanMoi, khoiPhuc) => { layVuon(true); veTrangTab(goc, nd, ma, hanMoi, loiChaoKichHoat(nd, hanMoi, khoiPhuc)); };
  if (loiChao) t['hom-nay'].append(h('p', { class: 'bao xanh' }, loiChao));
  // Gợi ý cài app ra màn hình chính (ít bị mất phiên): chỉ khi thẻ "Cài app" của cai-app.js đang hiện cuối trang
  if (loiChao && nd.loiNhan.goi_y_cai_app && document.querySelector('.cai-app')) t['hom-nay'].append(h('p', { class: 'bao xanh' }, nd.loiNhan.goi_y_cai_app));

  // HÔM NAY (man-hinh/hom-nay.js: chào + thời tiết + việc hôm nay + tiến độ), rồi nhắc sau bán + trang cây khi mở bằng mã (?c=)
  const coHomNay = typeof manHinhHomNay === 'function';
  // GỌN TAB (08/12/2026, man-hinh/gon-tab.js): Hôm nay chỉ 3 khối, Thêm gom nhóm. Thiếu gon-tab.js thì dùng cách ghép cũ bên dưới.
  const gon = coHomNay && typeof gonHomNay === 'function' && typeof gonThem === 'function';
  if (coHomNay && !gon) t['hom-nay'].append(manHinhHomNay(nd, ma, conHan));
  // QUÀ CHĂM CÂY (Bước 6, 05/12/2026): thẻ riêng ngay dưới "Việc hôm nay", KHÔNG nằm trong game (man-hinh/qua-thuong.js)
  if (!gon && typeof qtThe === 'function') t['hom-nay'].append(qtThe(nd, conHan));
  // Thẻ gia hạn (03/12/2026, sửa lỗi 1 BAO_CAO_LOI_0312): có id="gia-han" để nút "Xem cách gia hạn" (#hom-nay/gia-han) kéo tới.
  // "Nhập mã của cây mới" → form kích hoạt hiện thay thẻ, có nút quay lại danh sách gói (lỗi 5).
  const theGiaHan = () => {
    const vungHH = h('div', { id: 'gia-han' });
    const veGoi = () => { vungHH.replaceChildren(manHinhHetHan(nd, han, () => {
      const lui = nd.loiNhan.xem_lai_goi ? h('button', { class: 'nut phu', type: 'button', onclick: veGoi }, nd.loiNhan.xem_lai_goi) : '';
      vungHH.replaceChildren(manHinhKichHoat(nd, daKichHoat), lui);
    })); };
    veGoi();
    return vungHH;
  };
  if (gon) gonHomNay(t['hom-nay'], nd, ma, conHan, theGiaHan); // đầu xanh + việc hôm nay + gợi ý theo ngày (+ quà nếu bật, + thẻ gia hạn nếu hết hạn)
  else if (ma) {
    const phan = h('div', {});
    phan.append(manHinhSauBan(nd, ma)); // mốc ngày 3/7 + chấm sao: hiện cả khi đã hết hạn
    if (conHan) phan.append(manHinhCham(nd, ma), manHinhNangCao(nd, ma, han));
    else phan.append(theGiaHan());
    if (coHomNay) t['hom-nay'].append(phan.firstChild, manHinhCoBan(nd, ma), phan); // sau bán lên trước trang cây
    else t['hom-nay'].append(manHinhCoBan(nd, ma), phan);
  } else {
    if (!coHomNay) t['hom-nay'].append(manHinhVuon(nd, ''), theNhapMa(nd));
    // Mở app từ biểu tượng ngoài màn hình (start_url "/", không có ?c=) mà đã hết hạn → vẫn có thẻ chọn gói (máy chủ tự lấy combo gần nhất)
    if (!conHan) t['hom-nay'].append(theGiaHan());
  }
  // Bấm "Xem cách gia hạn" ở tab Thêm / Cây có vấn đề? → sang Hôm nay rồi kéo tới thẻ gia hạn
  const keoGiaHan = () => { if (location.hash === '#hom-nay/gia-han') setTimeout(() => { const el = document.getElementById('gia-han'); if (el) el.scrollIntoView({ block: 'start' }); }, 80); };
  window.removeEventListener('hashchange', window._pbKeoGiaHan || keoGiaHan);
  window._pbKeoGiaHan = keoGiaHan;
  window.addEventListener('hashchange', keoGiaHan);
  keoGiaHan();
  // NHẬT KÝ CHĂM CÂY (hướng B, man-hinh/nhat-ky-cham.js): thẻ nhật ký ở đầu Hôm nay + màn nhật ký (#hom-nay/nhat-ky). Thiếu file thì bỏ qua.
  if (typeof nkGanHomNay === 'function') nkGanHomNay(t['hom-nay'], nd, conHan);
  // AI XEM ẢNH (08/12/2026): thẻ "🩺 Shop đã trả lời ảnh cây …" ở ĐẦU Hôm nay + chấm đỏ tab Cây có vấn đề? (man-hinh/van-de-tab.js). Thiếu file thì bỏ qua.
  if (typeof hoiAnhMoiHomNay === 'function') hoiAnhMoiHomNay(t['hom-nay']);

  // VƯỜN (man-hinh/vuon-luoi.js: lưới thẻ cây + Chi tiết cây, cần hom-nay.js; thiếu file thì dùng kệ cũ ở vuon.js)
  t.vuon.append(typeof manHinhVuonLuoi === 'function' && typeof hnTrangThai === 'function' ? manHinhVuonLuoi(nd, ma, conHan) : manHinhVuon(nd, ma));

  // CÂY CÓ VẤN ĐỀ? (bước 4: man-hinh/van-de-tab.js chọn cây → lưới dấu hiệu → kết quả; cần vuon-luoi.js + hom-nay.js.
  // Thiếu file thì dùng màn cũ van-de.js: cần biết cây nào → trang chủ thì nhắc chọn cây trong vườn)
  if (typeof manHinhVanDeTab === 'function' && typeof vlAnhNho === 'function' && typeof hnTrangThai === 'function')
    t['van-de'].append(manHinhVanDeTab(nd, ma, conHan));
  else if (ma && typeof manHinhVanDe === 'function') t['van-de'].append(manHinhVanDe(nd, ma, conHan));
  else t['van-de'].append(h('section', { class: 'the' }, h('h3', {}, BTT('🩺 Cây có vấn đề?')),
    h('p', { class: 'nho' }, 'Dạ anh/chị chọn cây đang gặp vấn đề trong vườn bên dưới để xem dấu hiệu và cách xử lý ạ.')), manHinhVuon(nd, ''));

  // THÊM: gói của tôi, thư viện, hỏi shop, xem cây khác, quyền riêng tư
  if (typeof gonThem === 'function') gonThem(t.them, nd, ma, han, conHan);
  else {
  const goi = h('section', { class: 'the' }, h('h3', {}, BTT('⭐ Gói của tôi')),
    h('p', { class: 'han' + (conHan ? '' : ' den-han') }, conHan
      ? ['Còn ', h('span', { class: 'han-so' }, String(soNgayConLai(han))), ' ngày · dùng đến hết ' + ngayVN(han)] // số ngày cỡ 24 xanh rừng (đợt 4 nhóm 7), chữ giữ nguyên
      : 'Đã hết hạn ngày ' + ngayVN(han)));
  if (!conHan) goi.append(h('a', { class: 'nut', href: '#hom-nay/gia-han' }, 'Xem cách gia hạn'));
  t.them.append(goi);
  if (typeof theThuVien === 'function') t.them.append(theThuVien(conHan));
  t.them.append(h('section', { class: 'the' }, h('h3', {}, BTT('💬 Hỏi shop')), nutLienHe(nd.lienHe, ma, ma && nd.combo[ma].cay)),
    theNhapMa(nd, '🔎 Xem cây khác'),
    h('section', { class: 'the' }, h('details', { class: 'gon' }, h('summary', {}, BTT('🔒 Quyền riêng tư')),
      theXoaDuLieu(nd), dongYKhoi(nd))));
  }
}

/** Nút "Xóa dữ liệu của tôi" (mục Quyền riêng tư, 01/12/2026): xóa tên, đồng ý lưu, nhật ký chăm, đánh giá,
 * ảnh đã hỏi shop, yêu cầu gia hạn (xoa_du_lieu_cua_toi, supabase/20). Giữ mã cây + gói đang dùng. */
function theXoaDuLieu(nd) {
  const bao = h('p', { class: 'bao' });
  const nut = h('button', { class: 'nut phu', type: 'button' }, nd.loiNhan.xoa_nut);
  nut.onclick = async () => {
    // PB-63 (0102b): tài khoản chưa có thẻ thật (gồm tài khoản thử đã nhập mã nâng cao) bấm xóa là mất hẳn tài khoản
    // → dùng câu cảnh báo / câu xong anh đã duyệt 31/12 trong noi-dung/tai-khoan.json. Không hỏi được máy chủ thì chưa xóa.
    let thu = null;
    if (typeof tkTrangThai === 'function' && typeof tkChu === 'function') {
      nut.disabled = true;
      const tt = await tkTrangThai(true).catch(() => ({ loi: true }));
      if (tt && tt.co && !tt.da_kich_hoat) thu = await tkChu().catch(() => null);
      nut.disabled = false;
      if (!tt || tt.loi || (tt.co && !tt.da_kich_hoat && !(thu && thu.xoa_canh_bao_choi_thu))) {
        bao.className = 'bao'; bao.textContent = nd.loiNhan.loi_mang; return;
      }
    }
    if (!confirm(thu ? thu.xoa_canh_bao_choi_thu : nd.loiNhan.xoa_canh_bao)) return;
    nut.disabled = true; bao.className = 'bao xanh'; bao.textContent = nd.loiNhan.xoa_dang_xoa;
    const r = await goiHam('xoa_du_lieu_cua_toi', {}, false);
    if (r.ok && r.data && r.data.ok) {
      if (typeof _tkXoaMay === 'function') _tkXoaMay(); // xóa luôn góc cây / cây ở nhà đã lưu trên máy, kẻo lần sau tự đẩy lại lên
      try { localStorage.removeItem('pb_hoi_anh_nho'); } catch (e) { /* bỏ qua */ } // PB-63: xóa luôn ảnh nhỏ của các lần đã gửi shop (chỉ nằm trên máy)
      bao.textContent = (thu && thu.xoa_xong_choi_thu) || nd.loiNhan.xoa_xong;
      nut.remove();
      setTimeout(() => location.reload(), 1800);
    } else {
      bao.className = 'bao';
      bao.textContent = (r.data && nd.loiNhan[r.data.loi]) || nd.loiNhan.loi_mang;
      nut.disabled = false;
    }
  };
  return h('div', { class: 'xoa-du-lieu' }, nut, bao);
}

/** Máy CHƯA kích hoạt: giữ nguyên trang cũ (cách chăm cơ bản + nút mở phần nâng cao). */
function veTrangCu(goc, nd, ma, han) {
  goc.textContent = '';
  if (!ma) { // vào thẳng trang chủ (không quét QR) → cho nhập mã cây in trên thẻ
    // 1215a: bật trang chủ "Cửa vườn" (anh chọn hướng A 08/12, anh "Bật Cửa vườn 15/12"); thiếu trang-chu.js thì dùng trang cũ bên dưới
    if (typeof veTrangChu === 'function') return veTrangChu(goc, nd);
    if (docPhien()) goc.append(manHinhVuon(nd, '')); // có phiên: hiện vườn trước ô nhập mã
    goc.append(theNhapMa(nd));
    if (typeof gcTheTrangChu === 'function') { // Bước 6: thẻ Góc cây cho mọi người (man-hinh/goc-cay.js)
      const g = gcTheTrangChu(nd), nutG = Array.from(g.querySelectorAll('button')); // kiểu B: chỉ "Xem cách chăm" là nút chính → 2 nút này thành nút phụ cạnh nhau
      nutG.forEach(b => b.classList.add('phu'));
      if (nutG.length) { const hang = h('div', { class: 'hang-nut' }); nutG[0].before(hang); hang.append(...nutG); }
      goc.append(g);
    }
    if (typeof theThuVien === 'function') goc.append(theThuVien()); // thư viện hướng dẫn (man-hinh/thu-vien.js)
    return;
  }
  if (docPhien()) goc.append(manHinhVuon(nd, ma));
  // Kiểu B: ảnh + tên → thẻ "Phần nâng cao" (khe .cb-khe) → cách chăm + nguồn + Hỏi shop → Cây có vấn đề? → Thư viện
  const cb = manHinhCoBan(nd, ma, true), thanCb = cb.querySelector('.cb-than');
  goc.append(cb);
  const vung = h('div', {});
  cb.querySelector('.cb-khe').append(vung);

  const hienKichHoat = () => { vung.textContent = ''; vung.append(manHinhKichHoat(nd, (hanMoi, khoiPhuc) => {
    layVuon(true); // vừa kích hoạt → đọc lại vườn (bản cũ chưa có cây này)
    if (typeof khungTab === 'function') return veTrangTab(goc, nd, ma, hanMoi, loiChaoKichHoat(nd, hanMoi, khoiPhuc));
    vung.textContent = ''; vung.append(h('p', { class: 'bao xanh' }, loiChaoKichHoat(nd, hanMoi, khoiPhuc)), manHinhSauBan(nd, ma), manHinhCham(nd, ma), manHinhNangCao(nd, ma, hanMoi));
    vung.dispatchEvent(new Event('kich-hoat-xong'));
  })); };

  if (han) vung.append(manHinhSauBan(nd, ma)); // mốc ngày 3/7 + chấm sao: hiện cả khi đã hết hạn
  if (han && han >= homNay()) vung.append(manHinhCham(nd, ma), manHinhNangCao(nd, ma, han));
  else if (han) vung.append(manHinhHetHan(nd, han, hienKichHoat));
  else vung.append(h('section', { class: 'the mo-khoa' },
    // anh chốt 05/12: không thêm nhãn; chỉ tô cam đoạn "miễn phí đến hết 15/02/2027" (chữ lấy từ goi.json → chay_thu.chu)
    h('h3', {}, typeof bt === 'function'
      ? h('span', { class: 'bt-t' }, bt('sao'), h('span', {}, 'Phần nâng cao – ', h('span', { class: 'cam-chu' }, chuMienPhi(nd))))
      : '⭐ Phần nâng cao – ' + chuMienPhi(nd)),
    // 22/12/2026 (gọn trang cây): câu đã duyệt "Nhắc lịch kiểm tra nước, gửi ảnh nhờ shop khám bệnh, ưu đãi thành viên." tách thành 3 dòng ngắn có biểu tượng (chữ giữ nguyên)
    h('ul', { class: 'mk-ds' }, ...[['🔔', 'Lịch nhắc kiểm tra nước (thêm vào lịch điện thoại của anh/chị)'], ['📷', 'Gửi ảnh nhờ shop khám bệnh'], ['🎁', 'Ưu đãi thành viên']].map(([ic, ch]) => h('li', {}, h('span', { 'aria-hidden': 'true' }, ic), ch))),
    h('button', { class: 'nut', onclick: hienKichHoat }, BTT('🔓 Nhập mã kích hoạt', 'nut'))));
  // 1214f (N3, anh duyệt 14/12/2026): máy CHƯA kích hoạt → dải hướng dẫn ngay màn đầu (dưới tên cây), nút mở luôn form kích hoạt
  if (!han && nd.loiNhan.huong_dan_lan_dau) {
    // BẢN 2 (22/12/2026): dải ngắn không ngụ ý có cây (khóa huong_dan_lan_dau_ngan trong loi-nhan.json); thiếu khóa → câu đã duyệt 14/12 như cũ
    const dai = h('div', { class: 'hd-lan-dau' }, h('p', {}, (nd.loiNhan.huong_dan_lan_dau_ngan || nd.loiNhan.huong_dan_lan_dau).replace('{mien_phi}', chuMienPhi(nd))),
      h('button', { class: 'nut', type: 'button', onclick: () => { hienKichHoat(); setTimeout(() => vung.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60); } },
        BTT(nd.loiNhan.nut_kich_hoat_ngay || '🔓 Kích hoạt ngay', 'nut')));
    const chu = cb.querySelector('.cq-chu');
    if (chu) chu.append(dai); else (thanCb || cb).prepend(dai); // trong .cq-chu: giữ khoảng đệm dưới cho 5 nút tròn + dòng ghi ảnh
  }
  if (typeof manHinhVanDe === 'function') { // "Cây có vấn đề?" ngay dưới cách chăm (man-hinh/van-de.js); vừa kích hoạt xong thì hiện đủ
    let vd = manHinhVanDe(nd, ma, !!(han && han >= homNay()));
    thanCb.append(vd);
    vung.addEventListener('kich-hoat-xong', () => { const moi = manHinhVanDe(nd, ma, true); vd.replaceWith(moi); vd = moi; });
  }
  if (typeof theThuVien === 'function') { // thư viện hướng dẫn: bài khóa mở khi còn hạn; vừa kích hoạt xong thì vẽ lại
    let tv = theThuVien(!!(han && han >= homNay()));
    goc.append(tv);
    vung.addEventListener('kich-hoat-xong', () => { const moi = theThuVien(true); tv.replaceWith(moi); tv = moi; });
  }
  if (!han) { try { gonTrangChua(goc, thanCb); } catch (e) { /* lỗi gọn thì giữ trang như cũ */ } }
  if (!han) { try { hangNutChuaKH(thanCb, (nd.cay || {})[((nd.combo || {})[ma] || {}).cay]); } catch (e) { /* lỗi thì giữ trang như cũ */ } }
}

/** 22/12/2026 (anh qua CEO: "thêm hàng nút Chăm sóc · Môi trường vào trang đó"): CHỈ máy CHƯA kích hoạt. Dùng lại kiểu .vl-seg của Cây nhà tôi (vlKieu, vuon-luoi.js), chữ tab lấy CT_CHU.
 *  Chăm sóc = cách chăm + nguồn như cũ; Môi trường = cay.json → moi_truong nguyên văn. Cây chưa có moi_truong (hoặc thiếu vlKieu) → KHÔNG vẽ hàng nút, trang giữ như cũ. Không chữ mới. */
function hangNutChuaKH(thanCb, cay) {
  const mt = cay && cay.moi_truong;
  if (!thanCb || typeof vlKieu !== 'function' || typeof CT_CHU === 'undefined' || !mt || !Array.isArray(mt.muc) || !mt.muc.length) return;
  vlKieu();
  const cham = thanCb.querySelector('.cq-cham');
  if (!cham) return;
  const pMt = h('div', { class: 'vl-ph', hidden: '' });
  mt.muc.forEach(x => {
    const ng = Array.isArray(x.nguon) ? x.nguon.filter(n => n && /^https:\/\//.test(n.link || '')) : [];
    pMt.append(h('section', { class: 'mt-hang' }, h('b', {}, x.tieu_de), h('p', {}, x.y),
      ...(ng.length ? [h('p', { class: 'nho mt-nguon' }, h('span', {}, 'Nguồn:'), ...ng.map(n => h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)))] : [])));
  });
  if (mt.ghi_chu_nguon) pMt.append(h('p', { class: 'nho' }, mt.ghi_chu_nguon));
  pMt.style.order = '4';
  const tieuDe = thanCb.querySelector('.kt-muc'), nguon = thanCb.querySelector('.cq-nguon'), vong = thanCb.querySelector('.cq-vong');
  if (tieuDe) tieuDe.style.display = 'none'; // tên tab "Chăm sóc" thay cho tiêu đề "Cách chăm cây này"
  const PH = [{ id: 'cham', ten: CT_CHU.cham, els: [cham, nguon] }, { id: 'mt', ten: CT_CHU.mt, els: [pMt] }];
  const seg = h('div', { class: 'vl-seg vn-seg', role: 'tablist', style: '--n:2' }, h('i', {}));
  seg.style.order = '3';
  const chon = id => {
    seg.style.setProperty('--vi', String(Math.max(0, PH.findIndex(x => x.id === id))));
    PH.forEach(x => { x.els.forEach(e => { if (e) e.hidden = x.id !== id; }); x.nut.setAttribute('aria-selected', String(x.id === id)); });
  };
  PH.forEach(x => { x.nut = h('button', { type: 'button', role: 'tab', class: 'hv-nay', onclick: () => chon(x.id) }, x.ten); seg.append(x.nut); });
  if (vong) vong.querySelectorAll('.cq-nut').forEach(b => b.addEventListener('click', () => { if (cham.hidden) chon('cham'); }, true)); // 4 nút tròn nhảy tới thẻ cách chăm → về tab Chăm sóc trước
  thanCb.append(seg, pMt);
  chon('cham');
}

/** 22/12/2026 (anh nhắn CEO 21/12 "Chữ nhiều bị rối… rút ngắn gọn, đúng trọng tâm"): CHỈ máy CHƯA kích hoạt (han rỗng).
 *  Thứ tự: ảnh+tên → cách chăm (đã gập ở co-ban.js) → Cây có vấn đề? → Hỏi shop → thẻ nâng cao GỘP → Thư viện → cài app (gập ở cai-app.js) → chân trang.
 *  Bỏ các dòng/thẻ "khóa" lặp (đã gộp vào 1 thẻ nâng cao): câu khóa ở Cây có vấn đề?, khung 🔒 và bài khóa ở Thư viện. Không viết chữ mới. */
function gonTrangChua(goc, thanCb) {
  if (!goc || !thanCb) return;
  if (!document.getElementById('kieu-gon-chua')) {
    const st = document.createElement('style'); st.id = 'kieu-gon-chua';
    st.textContent = '.mk-ds{list-style:none;margin:6px 0 12px;padding:0;display:flex;flex-direction:column;gap:2px}.mk-ds li{display:flex;align-items:center;gap:10px;min-height:36px;font-size:16px;color:inherit}.mk-ds li span{flex:none;width:28px;text-align:center;font-size:20px}'
      + '.cb-khe .mo-khoa:not(:has(label)) > .mk-ds{padding:0 20px}' // 25/12: thẻ nâng cao nền tối, 3 biểu tượng không sát mép (cùng lề 20px với tiêu đề và nút)
      + '.cq-the p{font-size:16px}.cq-them{margin-top:6px;padding-top:6px;border-top:1px dashed #e3e8dc}.cq-them p{margin:0 0 6px}'
      + '.cb-khe .mo-khoa>.nut{text-wrap:balance;line-height:1.3;padding-left:12px;padding-right:12px}' // nút "Nhập mã kích hoạt": không rớt lẻ chữ ở 360px
      + '.cq .cq-than{gap:2px}footer{line-height:1.7;padding-top:22px;padding-bottom:calc(30px + env(safe-area-inset-bottom))}'; // chân trang: giữ chữ, thoáng hơn
    document.head.append(st);
  }
  const vdEl = thanCb.querySelector('.the.van-de'), hoiEl = thanCb.querySelector('.cq-hoi'), kheEl = thanCb.querySelector('.cb-khe');
  if (vdEl) vdEl.style.order = '6'; // sau cách chăm (4) + nguồn (5)
  if (hoiEl) hoiEl.style.order = '7';
  if (kheEl) kheEl.style.order = '8'; // thẻ nâng cao gộp sau Hỏi shop
  const bo = () => {
    goc.querySelectorAll('.cb .vd-khoa, .tva-khoa, .tva-the.khoa').forEach(e => e.remove());
    // BẢN 2: Thư viện ở trang cây chỉ hiện bài mùa đang tới (khung trời) + 2 bài đầu + dòng "Xem tất cả bài ›" mở màn Thư viện đầy đủ (tcMoThuVien, trang-chu.js). Chỉ trong trang cây máy chưa kích hoạt.
    goc.querySelectorAll('.thu-vien .tva-luoi').forEach(luoi => {
      if (luoi.dataset.gon) return;
      const the = Array.from(luoi.children).filter(x => x.classList && x.classList.contains('tva-the'));
      if (the.length <= 2) return;
      luoi.dataset.gon = '1';
      the.slice(2).forEach(x => x.remove());
      const tc = h('button', { type: 'button', class: 'nut phu tv-tat-ca', onclick: () => { if (typeof tcMoThuVien === 'function') tcMoThuVien(); } }, 'Xem tất cả bài ›');
      tc.style.gridColumn = '1 / -1';
      luoi.append(tc);
    });
  };
  bo();
  new MutationObserver(bo).observe(goc, { childList: true, subtree: true }); // Cây có vấn đề? + Thư viện tải xong mới vẽ (và vẽ lại khi quay về danh sách)
}

// ĐẾM KHÁCH QUAY LẠI 4 TUẦN (Bước 6, 05/12/2026, anh duyệt): mỗi máy, mỗi tuần, mỗi chỗ ('app' = mở app, 'goc' = mở Góc cây)
// gửi 1 lần: tuần đầu của máy (thứ Hai, máy tự nhớ theo từng nhóm) + chỗ + nhóm (đã / chưa kích hoạt).
// KHÔNG gửi mã máy, tên, SĐT → máy chủ chỉ cộng số đếm (supabase/29_dem_quay_lai.sql). Chủ shop không tính. Lỗi thì bỏ qua im lặng.
const PB_DEM_KHOA = 'pb_dem';
let _pbNhom = null; // 'da_kich_hoat' | 'chua'; null = chưa biết (chưa đọc xong tài khoản) → không đếm
function pbThuHai(iso) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); }
async function pbDem(man) {
  try {
    const nhom = _pbNhom;
    if (!nhom || (docPhienGoc() || {}).chu || typeof SB === 'undefined') return;
    let st = {};
    try { st = JSON.parse(localStorage.getItem(PB_DEM_KHOA) || '{}') || {}; } catch (e) { st = {}; }
    st.dau = st.dau || {}; st.gui = st.gui || {};
    const tuan = pbThuHai(homNay()), khoa = nhom + '|' + man;
    if (!st.dau[nhom]) st.dau[nhom] = tuan;
    if (st.gui[khoa] === tuan) return;
    st.gui[khoa] = tuan; // đánh dấu trước để bấm nhiều lần không gửi trùng
    try { localStorage.setItem(PB_DEM_KHOA, JSON.stringify(st)); } catch (e) { return; } // không lưu được trên máy → không đếm (tránh đếm trùng)
    const token = nhom === 'da_kich_hoat' && typeof layToken === 'function' ? await layToken(false).catch(() => null) : null;
    const r = await fetch(SB.url + '/rest/v1/rpc/ghi_quay_lai', {
      method: 'POST', keepalive: true,
      headers: { apikey: SB.key, 'Content-Type': 'application/json', Authorization: 'Bearer ' + (token || SB.key) },
      body: JSON.stringify({ p_tuan_dau: st.dau[nhom], p_nhom: nhom, p_man: man }),
    });
    if (!r.ok) { delete st.gui[khoa]; localStorage.setItem(PB_DEM_KHOA, JSON.stringify(st)); } // lần mở sau gửi lại
  } catch (e) { /* đếm không được thì thôi, không ảnh hưởng app */ }
}

if (typeof pbPhieu === 'function') pbPhieu('vao_app'); // đo phễu ẩn danh (ket-noi/phieu-do.js): mở app bất kỳ trang nào, kèm ?nguon=

// Dự phòng 2 (27/11): xong → báo bao-loi.js trang đã hiện; hỏng → màn dự phòng (cách chăm cơ bản / Hỏi shop / Tải lại) + báo lỗi về shop
khoiDong().then(() => { if (window.pbDaVe) pbDaVe(); }, e => {
  if (window.pbDuPhong) return pbDuPhong('khoi_dong', e && (e.message || String(e)));
  document.getElementById('app').textContent = 'Dạ trang chưa tải được ạ. Anh/chị kiểm tra mạng rồi tải lại giúp shop nhé ạ.';
});
