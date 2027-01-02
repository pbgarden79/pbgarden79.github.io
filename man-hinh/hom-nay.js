// MÀN "HÔM NAY" (bước 2 giao diện chuyên nghiệp, 27/11/2026) – tab đầu tiên khi máy đã kích hoạt (app.js → veTrangTab).
// Gồm: lời chào · thẻ thời tiết Nha Trang (MET Norway, miễn phí, không khóa) · "Việc hôm nay" (cây tới/quá hạn kiểm tra nước,
// nút "Đã kiểm tra nước" gọi ghi_cham) · thanh tiến độ "Cây về nhà X ngày". Câu chữ: noi-dung/hom-nay.json.
// Dữ liệu vườn: layVuon() + trangThaiCham() ở man-hinh/vuon.js. Không gửi dữ liệu khách ra ngoài: thời tiết chỉ gửi MET Norway tọa độ ĐIỂM ĐẠI DIỆN của tỉnh khách chọn (mặc định Nha Trang), không phải vị trí của khách.

const HN_TOA_DO = { lat: 12.24, lon: 109.19 }; // Nha Trang (giống Apps Script 00_Config.gs) = tỉnh dự phòng
// 14/12/2026 (đợt 1214b): khách chọn tỉnh ở man-hinh/chon-tinh.js (máy chỉ lưu MÃ tỉnh; tọa độ tra từ noi-dung/tinh-thanh.json qua ctTinh). Thiếu file đó → vẫn Nha Trang như cũ.
const hnKhoa = () => (typeof ctKhoa === 'function' ? ctKhoa() : 'moi:khanh-hoa'); // khóa lựa chọn theo MÃ (không phải tọa độ)
let _hnChu = null, _hnXong = null;
/** Bản hom-nay.json đã tải xong (đồng bộ), chưa tải thì null → nơi gọi dùng câu chung. */
const hnChuNgay = () => _hnXong;
/** Câu riêng cho cây gắn bảng gỗ (hom-nay.json → cay_rieng). khoa = khóa loại cây (nếu biết), cay = đối tượng cây (dự phòng theo đầu tên). Không có → null → dùng câu chung. */
function hnRieng(chu, khoa, cay) {
  try {
    const R = chu && chu.cay_rieng; if (!R) return null;
    if (khoa && R[khoa] && typeof R[khoa] === 'object') return R[khoa];
    const ten = cay && cay.ten ? String(cay.ten) : '';
    if (ten) for (const k of Object.keys(R)) { const e = R[k]; if (e && typeof e === 'object' && e.ten && ten.indexOf(e.ten) === 0) return e; }
  } catch (e) { /* dùng câu chung */ }
  return null;
}
/** Câu thời tiết (nắng nóng / mưa / bình thường) theo cây đang hiện; khoaCay rỗng hoặc cây không có câu riêng → câu chung. */
function hnLoiTroi(chu, s, khoaCay) {
  const c = chu.thoi_tiet, r = hnRieng(chu, khoaCay);
  return s.nong ? hnThay((r && r.nong) || c.nong, { nhiet: s.nongMax }) : s.mua ? ((r && r.mua) || c.mua) : c.binh_thuong;
}
/** Báo cho thẻ thời tiết biết cây đang hiện (khóa loại cây) rồi vẽ lại câu nếu dự báo đã về. Lỗi gì cũng bỏ qua. */
function hnDoiLoi(the, khoaCay) {
  try {
    the.dataset.cay = khoaCay || '';
    if (typeof the._datLoi === 'function') the._datLoi();
  } catch (e) { /* giữ câu cũ */ }
}
function hnChu() {
  if (!_hnChu) _hnChu = layNoiDungMotFile('hom-nay.json').then(c => { _hnXong = c; return c; }).catch(e => { _hnChu = null; throw e; }); // 20/12: có thử lại 2 lần; lỗi thì xóa bộ nhớ để lần sau tải lại
  return _hnChu;
}
const hnThay = (s, o) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : ''));
const hnSoNgay = (tu, den) => Math.round((Date.parse(den + 'T12:00:00Z') - Date.parse(tu + 'T12:00:00Z')) / 864e5);

/** Màn Hôm nay. ma = mã cây đang mở (?c=) hoặc ''. conHan = còn hạn nâng cao/gói. */
// Kiểu "Bầu trời Nha Trang" (màn 2, tiền tố CSS hm-): đầu màn = bầu trời theo thời tiết + giờ thật + 3 lớp đồi trượt khác tốc độ khi cuộn;
// Việc hôm nay = chân dung cây tròn trong vòng nước lớn. Mọi chức năng/dữ liệu giữ nguyên. Đồ chung: ktLa (hieu-ung.js), tcChieuSau/tcHienDan (trang-chu.js) gọi qua typeof.
function manHinhHomNay(nd, ma, conHan) {
  hnKieu();
  const vung = h('div', { class: 'hom-nay' });
  const dau = h('section', { class: 'man-xanh hm-dau' });
  const chao = h('div', { class: 'hm-chao hv-vao' });
  const tt = h('div', { class: 'hm-tt hv-vao', style: '--i:1' }, h('p', { class: 'nho' }, 'Đang tải thời tiết…'));
  const viec = h('div', {}), goiY = h('div', {}); // "mỗi tab một việc, mỗi thẻ một ý" (08/12/2026): Hôm nay = đầu trời + Việc hôm nay + gợi ý theo ngày (nhật ký chăm cây nối sau, nhat-ky-cham.js)
  // Bầu trời + 3 lớp đồi + lá trôi (data-sau = độ sâu khi cuộn); trời đổi theo thời tiết thật khi theThoiTiet chạy xong (hmTroi)
  const la = o => (typeof ktLa === 'function' ? ktLa(o) : '');
  const doi = (k, d, c) => '<div class="hm-doi" data-sau="' + k + '" style="bottom:' + c + 'px"><svg viewBox="0 0 400 120" preserveAspectRatio="none"><path class="' + (k === .18 ? 'd1' : k === .1 ? 'd2' : 'd3') + '" d="' + d + '"/></svg></div>';
  dau.innerHTML = '<div class="hm-troi"></div>'
    + doi(.18, 'M0 70 C60 30 110 40 160 62 S260 20 320 44 S390 50 400 40 V120 H0Z', 60)
    + doi(.1, 'M0 86 C70 60 120 72 190 80 S300 56 400 74 V120 H0Z', 26)
    + doi(0, 'M0 96 C80 82 150 92 220 96 S340 84 400 92 V120 H0Z', -2)
    + la({ x: -22, y: 210, w: 54, mau: '#b7ec8f', sau: .12, mo: .45, t: 11 })
    + la({ x: -30, y: 190, w: 70, mau: '#4fa82e', sau: -.1, mo: .7, ben: 'right', r0: -26, r1: -14 })
    + '<div class="hm-tren"><span class="tc-logo"><i><img src="/icon/bieu-tuong-trang.png?v=1112c" alt=""></i><span><b>Pb Garden 79</b></span></span>'
    + (typeof ctNut === 'function' ? '' : '<span class="tc-chip"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (typeof BT_NET !== 'undefined' ? BT_NET.ghim : '') + '</svg>Nha Trang</span>') + '</div>';
  if (typeof ctNut === 'function') dau.querySelector('.hm-tren').append(ctNut()); // nút tên tỉnh (bấm để đổi) thay chip cố định
  dau.append(chao, tt, h('div', { class: 'hm-cho' }));
  hmTroi(dau, ''); // trời tạm theo giờ; có thời tiết thật thì đổi (theThoiTiet)
  // thẻ mùa ("Mùa mưa Nha Trang"…) là kiến thức riêng Nha Trang → chỉ hiện khi tỉnh đang xem là Khánh Hòa (anh duyệt 14/12/2026)
  const theMua = () => (typeof hdmTheMua === 'function' && (typeof ctLaKhanhHoa !== 'function' || ctLaKhanhHoa())) ? hdmTheMua() : '';
  const muaBox = h('div', { style: 'display:contents' }, theMua());
  vung.append(dau, h('div', { class: 'man-than hn-than hm-than' }, viec, goiY, muaBox));
  if (typeof tcChieuSau === 'function') tcChieuSau(vung);
  hnChu().then(chu => {
    const gio = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: 'numeric', hourCycle: 'h23' }).format(new Date());
    const loiChao = String(gio < 11 ? chu.chao.sang : gio < 18 ? chu.chao.chieu : chu.chao.toi).replace(/\s*\p{Extended_Pictographic}️?\s*$/u, ''); // 🌿 đã có logo ngay trên
    chao.append(h('p', {}, hnThu(homNay()) + ', ' + ngayVN(homNay())), h('h2', {}, loiChao));
    theThoiTiet(chu, tt);
    const ve = () => (vung.isConnected || !viec.firstChild ? layVuon() : Promise.reject(document.removeEventListener('vuon-doi', ve))).then(ds => {
      const loiVuon = !!(ds && ds.loi); // 20/12 (C3): layVuon lỗi mạng/máy chủ → câu đã duyệt he_thong_cham, không báo 'chưa có cây cần kiểm'
      ds = ds.filter(c => nd.cay[c.cay]);
      try { hnDoiLoi(tt, ((ds.find(c => c.ma === ma) || ds[0]) || {}).cay); } catch (e) { /* câu chung */ } // câu nắng/mưa theo cây đang hiện
      // chủ shop xem thử loại cây chưa có combo → thẻ giả (không ghi gì), giống manHinhCham
      if (ma && !ds.some(c => c.ma === ma) && typeof laMaXem === 'function' && laMaXem(ma))
        ds.push({ ma, cay: nd.combo[ma].cay, kich_hoat: homNay(), ngay_cham: [] });
      viec.replaceChildren(loiVuon && !ds.length && nd.loiNhan && nd.loiNhan.he_thong_cham ? h('p', { class: 'nho' }, nd.loiNhan.he_thong_cham) : theViecHomNay(nd, chu, ds, conHan));
      hmHien(vung);
      if (typeof gonGoiY === 'function') gonGoiY(nd, ds, ma).then(el => { goiY.replaceChildren(el || ''); if (el && el.classList) el.classList.add('tc-hien'); hmHien(vung); }).catch(() => {}); // thẻ gợi ý theo ngày (gon-tab.js)
    }).catch(() => {}); // màn đã bị thay (vẽ lại khung tab) → thôi nghe
    ve();
    document.addEventListener('vuon-doi', ve); // vừa bấm "Đã kiểm tra nước" ở đâu đó → vẽ lại
    // khách đổi tỉnh (chon-tinh.js): lấy dự báo nơi mới, đổi trời, đổi/ẩn thẻ mùa
    document.addEventListener('tinh-doi', function doi() {
      if (!vung.isConnected) return document.removeEventListener('tinh-doi', doi);
      tt.replaceChildren(h('p', { class: 'nho' }, 'Đang tải thời tiết…'));
      theThoiTiet(chu, tt);
      muaBox.replaceChildren(theMua());
      dau.classList.remove('mt-troi-doi'); void dau.offsetWidth; dau.classList.add('mt-troi-doi'); // trời chuyển cảnh nhẹ
    });
    // lần đầu mở app: hỏi tỉnh (1 lần, sau màn mở đầu). Vừa kích hoạt xong (rà soát V1) → chờ ~3,5 giây cho khách đọc lời chào trước
    // 1214f: cờ là mốc giờ (app.js), chỉ tính trong 15 giây và luôn xóa ngay → không treo cờ nếu lần vẽ đầu lỗi thời tiết
    const vuaKH = window.pbVuaKichHoat && Date.now() - window.pbVuaKichHoat < 15000; window.pbVuaKichHoat = 0;
    if (typeof ctHoiLanDau === 'function') { if (vuaKH) setTimeout(ctHoiLanDau, 3500); else ctHoiLanDau(); }
  }).catch(() => { tt.remove(); });
  return vung;
}

/** Hiện dần phần tử .tc-hien khi cuộn tới (trang-chu.js); không có hàm đó thì hiện luôn (không để phần tử tàng hình). */
function hmHien(goc) {
  if (typeof tcHienDan === 'function') tcHienDan(goc);
  else goc.querySelectorAll('.tc-hien').forEach(e => e.classList.add('da'));
}

/** Bầu trời: kiểu theo mã MET (mưa / u ám / đêm / nắng) và giờ VN. Chỉ transform/opacity; Giảm chuyển động xử lý ở CSS. */
function hmTroi(dau, ma) {
  if (!dau) return;
  ma = String(ma || '');
  const gio = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: 'numeric', hourCycle: 'h23' }).format(new Date());
  const k = /rain|shower|sleet|thunder|drizzle/.test(ma) ? 'mua' : (/_night$/.test(ma) || gio >= 18 || gio < 5) ? 'dem' : /^(cloudy|fog)/.test(ma) ? 'may' : 'nang';
  dau.dataset.troi = k;
  let lop = '';
  if (k === 'nang') lop = '<div class="hm-mat"></div><div class="hm-may" style="top:118px;right:-40px;--t:14s"></div>';
  if (k === 'may') lop = '<div class="hm-may" style="top:50px;right:-20px;--t:16s;opacity:.7"></div><div class="hm-may" style="top:112px;right:30px;--t:22s;opacity:.55"></div><div class="hm-may" style="top:170px;right:-50px;--t:18s;opacity:.4"></div>';
  if (k === 'mua') { lop = '<div class="hm-may" style="top:60px;right:-30px;--t:16s;opacity:.3"></div>'; for (let i = 0; i < 22; i++) lop += '<i class="hm-giot" style="left:' + ((i * 4.7 + (i % 3) * 2) % 100) + '%;animation-delay:' + (-(i * .137) % 1.1).toFixed(2) + 's;animation-duration:' + (.9 + (i % 4) * .12).toFixed(2) + 's"></i>'; }
  if (k === 'dem') { lop = '<div class="hm-trang"></div>'; for (let i = 0; i < 14; i++) lop += '<i class="hm-sao" style="left:' + ((i * 37) % 96 + 2) + '%;top:' + ((i * 53) % 46 + 4) + '%;animation-delay:' + (-i * .7) + 's"></i>'; }
  const t = dau.querySelector('.hm-troi');
  if (t) t.innerHTML = lop;
}

/** Vòng nước lớn quanh chân dung cây (cùng màu/quy tắc ncVong; lớp kt-vong của giao-dien.css). r = bán kính trong khung 2r+6. Thêm kt-day lên phần tử cha để vòng đầy lại. */
function hmVong(s, cay, r) {
  const C = 2 * Math.PI * r, sz = r * 2 + 6, c = sz / 2, ck = Math.max(1, +cay.kiem_tra_ngay || 7);
  const day = s.t.cuoi === homNay() ? 1 : Math.max(0, Math.min(1, s.con / ck));
  const o = document.createElement('span');
  o.className = 'hm-vong'; o.setAttribute('aria-hidden', 'true');
  o.innerHTML = '<svg class="kt-vong ' + s.mau + '" viewBox="0 0 ' + sz + ' ' + sz + '" focusable="false"><circle class="nen" cx="' + c + '" cy="' + c + '" r="' + r + '"/><circle class="day" cx="' + c + '" cy="' + c + '" r="' + r + '"/>'
    + (day > .01 ? '<circle class="cung" cx="' + c + '" cy="' + c + '" r="' + r + '" transform="rotate(-90 ' + c + ' ' + c + ')" stroke-dasharray="' + (day * C).toFixed(1) + ' ' + C.toFixed(1) + '"/>' : '') + '</svg>';
  return o;
}

/** Chấm trang dưới hàng thẻ ảnh vuốt ngang: chấm "đang" chạy theo thẻ đang ở giữa. */
function hnGanCham(goc) {
  const bang = goc.querySelector('.c-bang'), cham = goc.querySelector('.c-cham-cham');
  if (!bang || !cham) return;
  bang.addEventListener('scroll', () => {
    const t = bang.firstElementChild, k = Math.round(bang.scrollLeft / ((t ? t.offsetWidth : 1) + 12));
    cham.querySelectorAll('i').forEach((d, j) => d.classList.toggle('dang', j === k));
  }, { passive: true });
}

/** Trạng thái 1 cây cho Hôm nay: số ngày tới hạn (âm = trễ), màu ok/sap/tre. */
function hnTrangThai(c, cay) {
  const t = trangThaiCham(c, cay), con = hnSoNgay(homNay(), t.toi);
  return { t, con, mau: con < 0 ? 'tre' : con <= 1 ? 'sap' : 'ok', veNha: Math.max(0, hnSoNgay(c.kich_hoat, homNay())) };
}

// 1214f (L4, anh duyệt 14/12/2026): tới hẹn đúng ngày → mọi chỗ ghi "Hôm nay" (viết hoa chữ đầu, chữ gốc hom-nay.json → o_nay không đổi)
const hnNay = s => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };

/** Ô đếm ngày (xanh/cam/đỏ). */
function oDemNgay(chu, s) {
  return h('div', { class: 'hn-o ' + s.mau },
    s.con === 0 ? h('b', {}, typeof bt === 'function' ? bt('nuoc', false, 'bt-nut') : '💧') : h('b', { 'data-dem': String(Math.abs(s.con)) }, String(Math.abs(s.con))),
    h('span', {}, s.con === 0 ? hnNay(chu.viec.o_nay) : s.con < 0 ? chu.viec.o_tre : chu.viec.o_con));
}

/** Nhãn trạng thái "N ngày nữa / hôm nay / N ngày trễ" (cùng chữ với ô đếm, màu ok/sap/tre). */
function hnNhan(chu, s) {
  const v = chu.viec;
  return h('span', { class: 'hn-nhan ' + s.mau }, s.con === 0 ? hnNay(v.o_nay) : Math.abs(s.con) + ' ' + (s.con < 0 ? v.o_tre : v.o_con));
}

/** Ảnh cây nhỏ vuông (ảnh thật nếu có, không thì biểu tượng trên nền xanh nhạt). */
function hnAnh(cay) {
  if (typeof vlKieu === 'function') vlKieu();
  return h('div', { class: 'hn-anh' }, typeof vlAnhNho === 'function' ? vlAnhNho(cay) : h('span', {}, cay.bieu_tuong || '🌿'));
}

/** "Việc hôm nay": cây tới hạn hôm nay/ngày mai hoặc đã trễ.
 *  Kiểu "Bầu trời Nha Trang" (10/12/2026): cây đầu tiên = CHÂN DUNG tròn 192px trong vòng nước lớn đè lên đồi, tên + dòng 💧 của chính cây đó (cay.json), nút giọt 76px có vòng sáng thở;
 *  các cây còn lại (nếu có) = dải thẻ tròn vuốt ngang, mỗi thẻ có vòng nước + nút giọt riêng. Bấm → giọt rơi hóa ✓, vòng nước đầy lại. */
const HT_VIEC = { nhac: 'Dạ kiểm tra nước giúp cây nhé ạ.' }; // chữ anh duyệt 07/12/2026
function theViecHomNay(nd, chu, ds, conHan) {
  const v = chu.viec, bo = s => String(s || '').replace(/^\p{Extended_Pictographic}️?\s*/u, '');
  const can = ds.map(c => ({ c, cay: nd.cay[c.cay], s: hnTrangThai(c, nd.cay[c.cay]) }))
    .filter(x => x.s.con <= 1 && x.s.t.cuoi !== homNay()).sort((a, b) => a.s.con - b.s.con);
  if (!can.length) return h('section', { class: 'the hm-trong' }, h('h3', {}, BTT(v.tieu_de)), h('p', { class: 'nho' }, v.khong_viec));
  const baoChung = h('p', { class: 'bao' });
  const nhanNgay = x => x.s.con === 0 ? hnNay(v.o_nay) : Math.abs(x.s.con) + ' ' + (x.s.con < 0 ? v.o_tre : v.o_con);
  /** Nút giọt nước: gọi ghi_cham (chỉ khi còn hạn); khi xong giọt rơi → ✓, vòng đầy lại (kt-day trên hop) + báo "đã ghi". lon = nút 76px của chân dung. */
  const lamNut = (x, khiXong, lon, hop) => {
    const nut = h('button', { class: (lon ? 'hm-giot-to' : 'hm-giot-nho') + ' hv-nay', type: 'button', 'aria-label': String(v.nut).replace(/^\S+\s/, '') }, h('span', { class: 'nc-ic' }, bt('nuoc')));
    nut.onclick = async () => {
      nut.disabled = true; baoChung.className = 'bao'; baoChung.textContent = '';
      const r = await goiHam('ghi_cham', { p_ma: x.c.ma }, false);
      const xong = () => { if (typeof banGiot === 'function') banGiot(nut); nut.classList.add('xong'); ncXong(nut, null); if (hop) hop.classList.add('kt-day'); khiXong(); };
      if (r.ok && r.data && r.data.chu_shop) { xong(); baoChung.className = 'bao xanh'; baoChung.textContent = '👑 Chế độ chủ shop: bấm thử, không ghi vào nhật ký của khách.'; if (typeof nkSauCham === 'function') nkSauCham(r.data); return; }
      if (r.ok && r.data && r.data.ok) { xong(); if (typeof nkSauCham === 'function') nkSauCham(r.data); await layVuon(true); setTimeout(() => document.dispatchEvent(new Event('vuon-doi')), 1400); }
      else { nut.disabled = false; baoChung.className = 'bao'; baoChung.textContent = v.loi; }
    };
    return nut;
  };
  const ghiCong = cay => { const a = cay.anh; return a && a.tac_gia && a.giay_phep !== 'ảnh của shop' ? h('p', { class: 'ht-nguon' }, a.tac_gia + ' (' + a.giay_phep + ')') : ''; };
  const anhCay = (x, uuTien) => typeof vlAnhNho === 'function' ? vlAnhNho(x.cay, uuTien) : h('div', { class: 'vl-anh' }, h('span', {}, x.cay.bieu_tuong || '🌿'));
  if (typeof vlKieu === 'function') vlKieu();

  // — chân dung: cây đầu tiên —
  const x0 = can[0], dong0 = (x0.cay.cham || []).find(d => String(d).startsWith('💧')); // dòng 💧 của chính cây đó trong cay.json (không thêm chữ mới)
  const hop0 = h('div', { class: 'hm-chan' }, hmVong(x0.s, x0.cay, 44),
    h('a', { href: '#vuon/' + encodeURIComponent(x0.c.ma), 'aria-label': x0.cay.ten }, anhCay(x0, true)), // nằm ngay màn đầu → tải ngay, không lazy
    h('span', { class: 'kt-tt ' + x0.s.mau }, h('i', {}), nhanNgay(x0)));
  const nho0 = h('p', { class: 'hm-nho' }, bo(v.nut));
  const noi = h('section', { class: 'hm-viec hv-vao', style: '--i:1' }, hop0,
    h('small', { class: 'hm-nhom' }, bo(v.tieu_de)), h('h3', {}, vlTen(x0.cay)),
    h('div', { class: 'hm-ma' }, x0.c.ma + (x0.s.t.cuoi ? ' · lần cuối ' + ngayVN(x0.s.t.cuoi) : '')),
    h('div', { class: 'hm-cau' }, bt('nuoc'), h('p', {}, h('b', {}, HT_VIEC.nhac), dong0 ? bo(dong0) : '')));
  if (conHan) noi.append(lamNut(x0, () => { nho0.textContent = v.da_ghi; nho0.classList.add('ok'); }, true, hop0), nho0);
  noi.append(ghiCong(x0.cay), baoChung);
  if (!conHan) noi.append(h('p', { class: 'vd-khoa' }, v.het_han));
  const goc = h('div', { class: 'ht-viec' }, noi);

  // — các cây còn lại: dải thẻ tròn vuốt ngang —
  if (can.length > 1) {
    goc.append(h('div', { class: 'kt-muc tc-hien' }, h('h3', {}, hnThay(v.co_viec, { so: can.length }))));
    const dai = h('div', { class: 'hm-dai tc-hien' });
    can.slice(1).forEach(x => {
      const nhan = h('span', { class: 'hn-nhan ' + x.s.mau }, nhanNgay(x));
      const the = h('div', { class: 'hm-o' },
        h('div', { class: 'hm-av' }, hmVong(x.s, x.cay, 21), h('a', { href: '#vuon/' + encodeURIComponent(x.c.ma), 'aria-label': x.cay.ten }, anhCay(x))),
        h('b', {}, vlTen(x.cay)), nhan, ghiCong(x.cay));
      if (conHan) the.append(h('br'), lamNut(x, () => { nhan.className = 'hn-nhan ghi'; nhan.textContent = bo(v.da_ghi); }, false, the));
      dai.append(the);
    });
    goc.append(dai);
  }
  return goc;
}

/** Thanh tiến độ "Cây về nhà X ngày" + lần kiểm tra nước tới. tatCa = trang chủ (mọi cây, tối đa 6). */
function theTienDo(nd, chu, ds, tatCa) {
  if (!ds.length) return '';
  const td = chu.tien_do, the = h('section', { class: 'the' }, h('h3', {}, BTT(td.tieu_de)));
  ds.slice(0, 6).forEach(c => {
    const cay = nd.cay[c.cay], s = hnTrangThai(c, cay);
    const daQua = cay.kiem_tra_ngay - Math.max(0, s.con); // số ngày đã qua trong chu kỳ kiểm tra nước
    const phan = Math.min(100, Math.max(4, Math.round(daQua / cay.kiem_tra_ngay * 100)));
    const thanh = h('div', { class: 'hn-thanh ' + s.mau, role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(phan) }, h('i', {}));
    thanh.firstChild.style.width = phan + '%';
    the.append(h('div', { class: 'hn-td' },
      h('div', { class: 'hn-td-dau' }, hnAnh(cay), h('b', {}, (tatCa ? c.ma + ' · ' : '') + (/^C7\d{3}$/.test(c.ma) ? cay.ten : hnThay(s.veNha === 0 && td.dong_moi ? td.dong_moi : td.dong, { n: s.veNha }))), // PB-63 A: thẻ thử (C7xxx) chỉ hiện tên cây, không nói "về nhà" // ngày đầu: "mới về nhà hôm nay" (lỗi 9)
        hnNhan(chu, s)),
      thanh,
      // 07/12/2026: bỏ dòng "Lần kiểm tra nước tới: {n} ngày nữa" (đã có chip "{n} ngày nữa" ở trên)
      s.con > 0 ? '' : h('p', { class: 'nho' }, s.con === 0 ? td.toi_nay : hnThay(td.toi_tre, { n: -s.con }))));
  });
  if (tatCa && ds.length > 6) the.append(h('a', { href: '#vuon', class: 'nho' }, td.xem_vuon));
  return the;
}

// ───────────── Thời tiết (MET Norway locationforecast, lưu tạm trên máy 30 phút để đỡ gọi nhiều) ─────────────
async function layThoiTiet() {
  const KHOA = 'pb_thoi_tiet';
  let t = { lat: HN_TOA_DO.lat, lon: HN_TOA_DO.lon, khoa: 'moi:khanh-hoa' };
  if (typeof ctTinh === 'function') { try { t = await ctTinh(); } catch (e) { /* giữ Nha Trang */ } } // tọa độ điểm đại diện tra từ tinh-thanh.json (không lưu trên máy)
  const k = t.khoa; // khóa lưu tạm theo MÃ tỉnh: đổi tỉnh thì không hiện số của nơi cũ
  try { const c = JSON.parse(localStorage.getItem(KHOA) || 'null'); if (c && c.k === k && Date.now() - c.luc < 30 * 60e3) return c.ts; } catch (e) { /* bỏ qua */ }
  const r = await fetch('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=' + (+t.lat).toFixed(2) + '&lon=' + (+t.lon).toFixed(2),
    { referrerPolicy: 'strict-origin-when-cross-origin' }); // MET nhận diện trang qua địa chỉ gốc (trình duyệt không cho đặt User-Agent)
  if (!r.ok) throw new Error('met ' + r.status);
  const ts = ((await r.json()).properties || {}).timeseries || [];
  try { localStorage.setItem(KHOA, JSON.stringify({ luc: Date.now(), k, ts })); } catch (e) { /* đầy bộ nhớ: bỏ qua */ }
  return ts;
}

const hnNgayGio = iso => { // giờ UTC của MET → ngày + giờ VN
  const d = new Date(Date.parse(iso) + 7 * 36e5);
  return { ngay: d.toISOString().slice(0, 10), gio: d.getUTCHours() };
};

/** Gom dữ liệu: bây giờ, 12 giờ tới (nóng/mưa), 5 ngày. */
function tomTatThoiTiet(ts, nguong) {
  const bayGio = Date.now() - 36e5;
  const ds = ts.filter(t => Date.parse(t.time) >= bayGio);
  if (!ds.length) return null;
  const ngay = {}, toi = [];
  ds.forEach((t, i) => {
    const { ngay: n, gio } = hnNgayGio(t.time), d = t.data || {}, nhiet = (d.instant || {}).details.air_temperature;
    const sau = ds[i + 1], buoc = sau ? Math.round((Date.parse(sau.time) - Date.parse(t.time)) / 36e5) : 0;
    const mua = buoc === 1 ? ((d.next_1_hours || {}).details || {}).precipitation_amount
      : buoc === 6 ? ((d.next_6_hours || {}).details || {}).precipitation_amount : undefined;
    const o = ngay[n] || (ngay[n] = { ngay: n, max: -99, min: 99, mua: 0, bt: '' });
    o.max = Math.max(o.max, nhiet); o.min = Math.min(o.min, nhiet); if (mua) o.mua += mua;
    const ky = ((d.next_6_hours || d.next_1_hours || {}).summary || {}).symbol_code;
    if (ky && (!o.bt || (gio >= 9 && gio <= 15 && !o.btTrua))) { o.bt = ky; if (gio >= 9 && gio <= 15) o.btTrua = true; }
    if (Date.parse(t.time) < Date.now() + nguong.gio_toi * 36e5 && buoc === 1) toi.push({ nhiet, mua: mua || 0 });
  });
  const dau = ds[0].data, cacNgay = Object.values(ngay).slice(0, 5);
  return {
    nhiet: Math.round(dau.instant.details.air_temperature),
    am: dau.instant.details.relative_humidity != null ? Math.round(dau.instant.details.relative_humidity) : null,
    bt: ((dau.next_1_hours || dau.next_6_hours || {}).summary || {}).symbol_code || '',
    nongMax: toi.length ? Math.round(Math.max(...toi.map(x => x.nhiet))) : null,
    nong: toi.some(x => x.nhiet >= nguong.nong_c),
    mua: toi.some(x => x.mua >= nguong.mua_mm_gio),
    muaToi: Math.round(toi.reduce((s, x) => s + x.mua, 0) * 10) / 10,
    ngay: cacNgay,
  };
}

/** Mã biểu tượng MET (clearsky_day, rainshowers_night…) → hình. */
function hnBieuTuong(k) {
  k = String(k).replace(/_(day|night|polartwilight)$/, '');
  if (/thunder/.test(k)) return '⛈️';
  if (/snow|sleet/.test(k)) return '🌨️';
  if (/showers/.test(k) || k === 'lightrain') return '🌦️';
  if (/rain/.test(k)) return '🌧️';
  if (k === 'fog') return '☁️'; // 🌫️ hiện thành ô xám mờ trên nền xanh → dùng ☁️ (chip nhiệt độ dùng nét riêng: ncIcThoiTiet)
  if (k === 'cloudy') return '☁️';
  if (k === 'partlycloudy') return '⛅';
  if (k === 'fair') return '🌤️';
  return k ? '☀️' : '🌿';
}

function hnThu(iso) { return ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][new Date(iso + 'T12:00:00Z').getUTCDay()]; }

function theThoiTiet(chu, the) {
  const c = chu.thoi_tiet, khoa = hnKhoa();
  the.dataset.k = khoa; // khách đổi tỉnh liên tiếp: kết quả của lần gọi cũ về muộn thì bỏ
  layThoiTiet().then(ts => {
    if (the.dataset.k !== khoa) return;
    const s = tomTatThoiTiet(ts, chu.nguong);
    if (!s) throw new Error('trong');
    const loi = hnLoiTroi(chu, s, the.dataset.cay);
    the._datLoi = () => { const l = hnLoiTroi(chu, s, the.dataset.cay); the.querySelectorAll('.hm-nhac,.hn-nhac').forEach(p => { p.textContent = l; }); };
    // Bầu trời Nha Trang (10/12/2026): số độ to 68px + độ ẩm (nơi = chip "Nha Trang" ở đầu) + dải 4 ngày dạng kính; chạm dải để mở chi tiết (5 ngày, mưa, lời nhắc, ghi công).
    const thu = n => (n.ngay === homNay() ? 'Hôm nay' : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(n.ngay + 'T12:00:00Z').getUTCDay()]);
    const mo = h('div', { class: 'hm-mo', hidden: '' },
      h('p', { class: 'nho gt-cao' }, (s.nongMax !== null ? 'Cao nhất ' + s.nongMax + '°C' : '') + ' · mưa ' + s.muaToi + ' mm (' + chu.nguong.gio_toi + ' giờ tới)'),
      s.nong || s.mua ? '' : h('p', { class: 'hn-nhac' }, loi),
      h('div', { class: 'hn-ngay' }, s.ngay.map(n => h('div', {},
        h('span', { class: 'nho' }, thu(n)), h('i', {}, hnBieuTuong(n.bt)), h('b', {}, Math.round(n.max) + '°'), h('span', { class: 'nho' }, Math.round(n.min) + '°'),
        h('span', { class: 'hn-mm' }, n.mua >= 0.5 ? Math.round(n.mua) + ' mm' : '')))),
      h('p', { class: 'hn-ghi-cong' }, c.ghi_cong));
    const du = h('button', { type: 'button', class: 'hm-du hv-nay', 'aria-expanded': 'false' },
      ...s.ngay.filter(n => n.ngay !== homNay()).slice(0, 4).map(n => h('span', { class: 'hm-d' }, thu(n), ncIcThoiTiet(n.bt), h('b', {}, Math.round(n.max) + '°'))),
      h('span', { class: 'gt-mui', 'aria-hidden': 'true' }, '›'));
    du.onclick = () => { const bat = mo.hidden; mo.hidden = !bat; du.setAttribute('aria-expanded', String(bat)); du.classList.toggle('mo', bat); };
    the.replaceChildren(
      h('div', { class: 'hm-do' },
        h('b', {}, h('span', { 'data-dem': String(s.nhiet) }, String(s.nhiet)), h('sup', {}, '°')),
        h('span', {}, h('i', {}, ncIcThoiTiet(s.bt)), s.am !== null ? h('i', {}, bt('nuoc', false, 'bt-nut hm-i'), s.am + '%') : '')),
      du,
      s.nong || s.mua ? h('p', { class: 'hm-nhac' + (s.nong ? ' nong' : ' mua') }, loi) : '', // nắng nóng / mưa: lời nhắc luôn hiện (có ích cho việc tưới)
      s.nong || s.mua ? (c.xem_them ? h('p', { class: 'hm-xem' }, c.xem_them) : '') : '',
      mo);
    if (typeof demSo === 'function') demSo(the);
    hmTroi(the.closest('.man-xanh'), s.bt);
  }).catch(() => { if (the.dataset.k === khoa) the.replaceChildren(h('h3', {}, BTT(hnThay(c.tieu_de, { tinh: typeof ctNhan === 'function' && ctNhan() ? ctNhan() : 'Nha Trang' }))), h('p', { class: 'nho' }, c.loi)); });
}

// ───────────── Đợt A giao diện (08/12/2026): vòng nước · giọt rơi hóa ✓ · đầu xanh theo trời · chữ chào dính biểu tượng ─────────────
// Tiền tố nc-. Chỉ animate transform/opacity, 200–300 ms; "Giảm chuyển động" → bỏ chuyển động (chỉ đổi màu/hiện thẳng). Không đổi chữ khách thấy.

/** Giữ 2 từ cuối + biểu tượng dính nhau ("anh/chị 🌿") để 🌿 không rớt xuống dòng riêng. Trả mảng con cho h(). */
function ncDinh(chu) {
  const m = String(chu).match(/^(.*\S)\s+(\S+\s+\S+)$/);
  return m ? [m[1] + ' ', h('span', { class: 'nc-dinh' }, m[2].replace(/\s+/, ' '))] : [chu]; // khoảng trắng giữa 2 từ cuối = NBSP
}

/** Biểu tượng nét cho thời tiết (mã MET) – thay emoji trong chip nhiệt độ. */
function ncIcThoiTiet(ma) {
  if (typeof bt !== 'function') return hnBieuTuong(ma);
  const dem = /_night$/.test(ma), k = String(ma).replace(/_(day|night|polartwilight)$/, '');
  const ten = !k ? 'la' : /thunder|rain|shower|sleet|snow/.test(k) ? 'mua' : k === 'fog' ? 'suong' : k === 'cloudy' ? 'may'
    : (k === 'partlycloudy' || k === 'fair') ? (dem ? 'may' : 'nangmay') : dem ? 'trang' : 'nang';
  return bt(ten, false, 'nc-ic-tt');
}

/** Vòng nước: đầy lúc vừa kiểm nước, vơi dần theo số ngày tới hẹn (s = hnTrangThai, dùng số đã có). lop = nc-quanh (quanh nút) / nc-quanh-anh / nc-huy. */
function ncVong(s, cay, lop) {
  const C = 2 * Math.PI * 21, ck = Math.max(1, +cay.kiem_tra_ngay || 7);
  const day = s.t.cuoi === homNay() ? 1 : Math.max(0, Math.min(1, s.con / ck));
  const o = document.createElement('span');
  o.className = 'nc-vong ' + s.mau + (lop ? ' ' + lop : '');
  o.setAttribute('aria-hidden', 'true');
  o.innerHTML = '<svg viewBox="0 0 48 48" focusable="false"><circle class="nc-v-nen" cx="24" cy="24" r="21"/><circle class="nc-v-full" cx="24" cy="24" r="21"/>'
    + (day > 0.01 ? '<circle class="nc-v-cung" cx="24" cy="24" r="21" transform="rotate(-90 24 24)" stroke-dasharray="' + (day * C).toFixed(1) + ' ' + C.toFixed(1) + '"/>' : '') + '</svg>';
  return o;
}

/** Bấm nút giọt: giọt rơi → hóa ✓ → vòng nước đầy lại. Giảm chuyển động: hiện ✓ thẳng. */
function ncXong(nut, vong) {
  const ic = nut.querySelector('.nc-ic');
  if (vong) vong.classList.add('nc-day');
  if (!ic) return;
  const hien = () => { ic.replaceChildren(bt('viec')); ic.classList.remove('nc-roi'); ic.classList.add('nc-hien'); };
  if (typeof hvGiam === 'function' && hvGiam()) return hien();
  ic.classList.add('nc-roi');
  setTimeout(hien, 220);
}

/** Đầu xanh "sống" theo thời tiết đang hiện: mưa = vài giọt mờ rơi chậm · nắng = vệt sáng nhẹ · đêm = tối dịu. ma = mã MET hiện ở chip. */
function ncTroi(xanh, ma) {
  if (!xanh) return;
  ma = String(ma || '');
  const gio = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: 'numeric', hourCycle: 'h23' }).format(new Date());
  const kieu = /rain|shower|sleet|thunder|drizzle/.test(ma) ? 'mua' : (/_night$/.test(ma) || gio >= 18 || gio < 5) ? 'dem'
    : /^(clearsky|fair|partlycloudy)/.test(ma) ? 'nang' : '';
  xanh.querySelectorAll('.nc-troi').forEach(e => e.remove());
  if (!kieu) return;
  const d = h('div', { class: 'nc-troi nc-troi-' + kieu, 'aria-hidden': 'true' });
  if (kieu === 'mua') for (let i = 0; i < 7; i++) {
    const g = h('i', {});
    g.style.left = (6 + i * 14 + (i % 2) * 3) + '%'; g.style.animationDelay = (-i * 0.9) + 's'; g.style.animationDuration = (3.6 + (i % 3) * 0.7) + 's';
    d.append(g);
  }
  if (kieu === 'dem') for (let i = 0; i < 5; i++) {
    const g = h('i', {});
    g.style.left = (12 + i * 19) + '%'; g.style.top = (10 + (i * 37) % 60) + '%'; g.style.animationDelay = (-i * 1.3) + 's';
    d.append(g);
  }
  xanh.prepend(d);
}

function ncKieu() {
  if (document.getElementById('kieu-nc')) return;
  const s = document.createElement('style');
  s.id = 'kieu-nc';
  s.textContent = '.nc-dinh{white-space:nowrap}'
    // chip nhiệt độ: biểu tượng nét + dấu ° sát số
    + '.c-kinh>span.lon{gap:0}.c-kinh .nc-ic-tt{display:inline-flex;width:26px;height:26px;margin-right:7px}.c-kinh .nc-ic-tt svg{width:26px;height:26px;stroke-width:1.7}'
    // vòng nước
    + '.nc-vong{display:block;position:absolute;pointer-events:none;inset:0}.nc-vong svg{display:block;width:100%;height:100%;overflow:visible}'
    + '.nc-vong circle{fill:none;stroke-width:3;stroke-linecap:round}'
    + '.nc-v-nen{stroke:rgba(110,130,110,.28)}.nc-v-cung{stroke:#5fae3a;transition:opacity 240ms ease}.sap .nc-v-cung,.nc-vong.sap .nc-v-cung{stroke:#f0a63c}.tre .nc-v-cung,.nc-vong.tre .nc-v-cung{stroke:#e0533d}'
    + '.nc-vong.tre .nc-v-nen{stroke:rgba(224,83,61,.35)}'
    + '.nc-v-full{stroke:#5fae3a;opacity:0;transform-box:fill-box;transform-origin:center;transform:scale(.9);transition:opacity 260ms ease,transform 260ms var(--dc-nay,ease)}'
    + '.nc-day .nc-v-full{opacity:1;transform:none}.nc-day .nc-v-cung{opacity:0}.nc-vong.nc-day .nc-v-nen{stroke:rgba(110,130,110,.28)}'
    + '.nc-quanh{inset:-14px}.nc-quanh circle{stroke-width:2.6}'
    + '.nc-av{position:relative;flex:none;width:84px;height:84px}.nc-av .gt-anh{position:absolute;left:9px;top:9px;width:66px;height:66px;border-radius:50%}'
    + '.nc-huy{inset:auto 8px 8px auto;width:42px;height:42px;display:grid;place-items:center;border-radius:50%;background:rgba(255,255,255,.94);box-shadow:0 2px 8px rgba(0,0,0,.25);z-index:2}'
    + '.nc-huy svg{position:absolute;inset:2px;width:38px;height:38px}.nc-huy .bt{position:relative;width:auto;height:auto;background:none;color:var(--pb-nuoc,#2f7fc1)}.nc-huy .bt svg{position:static;width:18px;height:18px}'
    // giọt rơi → ✓
    + '.nc-ic{display:grid;place-items:center;position:relative;z-index:1}'
    + '.nc-roi{animation:ncRoi 220ms cubic-bezier(.5,0,1,.6) forwards}@keyframes ncRoi{to{transform:translateY(16px) scale(.75);opacity:0}}'
    + '.nc-hien{animation:ncHien 260ms var(--dc-nay,ease) both}@keyframes ncHien{from{transform:scale(.4);opacity:0}}'
    // đầu xanh theo trời
    + '.man-xanh.c-xanh>div.nc-troi{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;border-radius:inherit}'
    + '.nc-troi-mua i{position:absolute;top:-14px;width:5px;height:9px;border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:rgba(190,225,255,.5);opacity:0;animation:ncMua 4s linear infinite}'
    + '@keyframes ncMua{0%{opacity:0;transform:translateY(0)}15%{opacity:.5}85%{opacity:.35}100%{opacity:0;transform:translateY(250px)}}'
    + '.nc-troi-nang::before{content:"";position:absolute;right:-70px;top:-90px;width:280px;height:280px;border-radius:50%;background:radial-gradient(circle,rgba(255,228,150,.55),rgba(255,228,150,0) 68%);animation:ncNang 9s ease-in-out infinite alternate}'
    + '@keyframes ncNang{from{opacity:.65;transform:scale(.96)}to{opacity:1;transform:scale(1.08)}}'
    + '.nc-troi-nang::after{content:"";position:absolute;left:-60%;top:0;width:55%;height:100%;background:linear-gradient(105deg,transparent,rgba(255,255,255,.11),transparent);animation:ncVet 14s ease-in-out infinite}'
    + '@keyframes ncVet{from{transform:translateX(0)}to{transform:translateX(420%)}}'
    + '.nc-troi-dem{background:linear-gradient(180deg,rgba(5,16,38,.42),rgba(5,16,38,.14))}'
    + '.nc-troi-dem i{position:absolute;width:3px;height:3px;border-radius:50%;background:#e8f1ff;opacity:.15;animation:ncSao 5s ease-in-out infinite alternate}'
    + '@keyframes ncSao{to{opacity:.7}}'
    + '@media (prefers-reduced-motion:reduce){.nc-troi i,.nc-troi::before,.nc-troi::after,.nc-roi,.nc-hien{animation:none!important}.nc-troi-mua i{display:none}.nc-troi-dem i{opacity:.4}.nc-troi-nang::after{display:none}'
    + '.nc-v-full,.nc-v-cung{transition:none!important}.nc-v-full{transform:none}}';
  document.head.append(s);
}

/** Kiểu riêng của màn Hôm nay (để ở đây cho khỏi sửa giao-dien.css). Dùng biến màu trạng thái --ok/--sap/--tre (bước 1). */
function hnKieu() {
  ncKieu();
  if (document.getElementById('kieu-hom-nay')) return;
  const s = document.createElement('style');
  s.id = 'kieu-hom-nay';
  s.textContent = '.hn-chao h2{margin:8px 0 0;color:#fff}.hn-chao p{margin:2px 0 0;color:#cfe5d2}'
    + '.hn-tt{margin-top:14px}.hn-tt>p.nho{color:#cfe5d2}'
    + '.hn-tt h3{display:flex;align-items:center;gap:8px;margin:0 0 4px;font-size:14px;font-weight:600;color:#d8ecd9}'
    + '.hn-tt h3 .bt{width:28px;height:28px;background:rgba(255,255,255,.14);color:#fff}.hn-tt h3 .bt svg{width:18px;height:18px}'
    + '.hn-tt-dau{display:flex;align-items:center;gap:10px;flex-wrap:wrap}'
    + '.hn-tt-bt{font-size:40px;line-height:1}.hn-tt-do{font-size:56px;font-weight:800;letter-spacing:-.03em;line-height:1;color:#fff}'
    + '.hn-tt-dau .nho{flex-basis:100%;color:#cfe5d2}'
    + '.hn-nhac{font-size:14px;background:rgba(255,255,255,.12);color:#eaf5e4;border-radius:12px;padding:10px 12px;margin:10px 0 0}'
    + '.hn-nhac.nong{background:rgba(255,196,92,.22);color:#ffe9bd}.hn-nhac.mua{background:rgba(150,200,255,.2);color:#e0eeff}'
    + '.hn-tt .nho{color:#cfe5d2}'
    + '.hn-ngay{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:12px;text-align:center}'
    + '.hn-ngay>div{display:flex;flex-direction:column;align-items:center;gap:1px;background:rgba(255,255,255,.10);border-radius:12px;padding:8px 2px;color:#cfe5d2}'
    + '.hn-ngay b{color:#fff;font-size:15px}.hn-ngay i{font-style:normal;font-size:22px;line-height:1.3}.hn-ngay .nho{font-size:12px;color:#cfe5d2}'
    + '.hn-mm{font-size:11px;color:#cfe5ff;min-height:12px}'
    + '.hn-ghi-cong{font-size:11px;color:#a9c9ae;text-align:right;margin:8px 0 0}'
    + '.hn-viec{border-top:1px solid var(--vien);padding-top:12px;margin-top:10px}'
    + '.hn-dong{display:flex;align-items:center;gap:12px}'
    + '.hn-ten{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:2px}'
    + '.hn-anh{flex:none;width:64px;height:64px;border-radius:14px;overflow:hidden}.hn-anh .vl-anh{width:100%;height:100%;aspect-ratio:auto;border-radius:0}.hn-anh .vl-anh>span:first-child{font-size:28px}'
    + '.hn-nhan{display:inline-block;font-size:12px;font-weight:700;padding:2px 10px;border-radius:999px;white-space:nowrap;background:var(--ok-nen);color:var(--ok);margin-top:4px}'
    + '.hn-nhan.sap{background:var(--sap-nen);color:var(--sap)}.hn-nhan.tre{background:var(--tre-nen);color:var(--tre)}'
    + '.hn-o{flex:none;width:56px;height:56px;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:var(--ok-nen);color:var(--ok)}'
    + '.hn-o b{font-size:20px;line-height:1.1}.hn-o span{font-size:10px;line-height:1.1}'
    + '.hn-o.sap{background:var(--sap-nen);color:#8a5a00}.hn-o.tre{background:var(--tre-nen);color:var(--tre)}'
    + '.nut.hn-nut{width:100%;margin-top:10px;min-height:48px;font-size:16px}'
    + '.hn-td{margin-top:12px}.hn-td-dau{display:flex;align-items:center;gap:10px;font-size:14px}.hn-td-dau b{flex:1;min-width:0}'
    + '.hn-td-dau .hn-anh{width:40px;height:40px;border-radius:10px}.hn-td-dau .hn-anh .vl-anh>span:first-child{font-size:20px}.hn-td-dau .hn-nhan{margin:0}'
    + '.hn-thanh{height:6px;border-radius:6px;background:#eeece4;overflow:hidden;margin:8px 0 4px}'
    + '.hn-thanh i{display:block;height:100%;border-radius:6px;background:var(--ok)}'
    + '.hn-thanh.sap i{background:var(--sap)}.hn-thanh.tre i{background:var(--tre)}'
    // ── gọn tab (08/12/2026): dải dự báo 4 ngày + hàng việc hôm nay ──
    + '.gt-du{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;margin-top:12px;padding:9px 12px;border-radius:14px;background:rgba(0,0,0,.2);color:#fff;font-size:12.5px;-webkit-tap-highlight-color:transparent}'
    + '.gt-du b{font-weight:700}.gt-mui{margin-left:auto;font-size:18px;line-height:1;transition:transform var(--td-vua) var(--dc-ra)}.gt-du.mo .gt-mui{transform:rotate(90deg)}'
    + '.gt-du-mo{margin-top:10px}.gt-du-mo[hidden]{display:none}.gt-cao{margin:0 0 6px}'
    + '.gt-viec{display:flex;align-items:center;gap:12px;border-top:1px solid var(--vien);padding-top:12px;margin-top:12px}'
    + '.gt-anh{flex:none;width:76px;height:76px;border-radius:18px;overflow:hidden;display:block}.gt-anh .vl-anh{width:100%;height:100%;aspect-ratio:auto;border-radius:0}'
    + '.gt-ten{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:2px}.gt-ten b{font-size:16px;line-height:1.25}'
    + '.gt-chip{margin-top:4px;background:var(--ok-nen);color:var(--ok)}.gt-chip.sap{background:var(--sap-nen);color:var(--sap)}.gt-chip.tre{background:var(--tre-nen);color:var(--tre)}.gt-chip.ghi{background:var(--pb-la,#5fae3a);color:#fff}'
    + '.gt-giot{all:unset;box-sizing:border-box;flex:none;position:relative;width:58px;height:58px;border-radius:50%;background:var(--pb-rung,#0e5a2c);color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 0 0 7px rgba(14,90,44,.12);-webkit-tap-highlight-color:transparent}'
    + '.gt-giot .bt{background:none;color:inherit;width:auto;height:auto}.gt-giot svg{width:28px;height:28px}'
    + '.gt-giot.xong{background:var(--pb-la,#5fae3a);box-shadow:none}.gt-giot[disabled]{cursor:default}'
    + '.gt-chi{margin:4px 0 0}.gt-chi>summary{display:inline-flex;width:28px;height:28px;border-radius:50%;background:var(--pb-nen-xanh,#edf5e8);color:var(--pb-rung,#0e5a2c);font-size:15px;align-items:center;justify-content:center;list-style:none;cursor:pointer}.gt-chi>summary::after{display:none!important}.gt-chi>summary::-webkit-details-marker{display:none}';
  document.head.append(s);
}
