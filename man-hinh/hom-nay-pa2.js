// TAB "HÔM NAY" – bố cục "Bìa tạp chí", nền "Góc nhà" (PA 1 + PA 3 bản nửa, anh Duy duyệt 18/12/2026: "duyệt theo đề xuất" + "Làm PA3 bản nửa").
// Màn đầu = căn phòng có cửa sổ (tranh hinh/game/goc-cua-so.webp, kính trong suốt) + NGOÀI KÍNH là trời theo thời tiết thật (4 cảnh hinh/game/nen-*.webp:
//   mưa → nen-dong, nắng nóng → nen-he, còn lại theo mùa của tháng nkMua(); tối phủ tối) + 1 câu thời tiết lớn (câu đầu của lời nhắc đã duyệt, phần còn lại chữ nhỏ – KHÔNG đổi chữ)
//   + tranh vẽ LOẠI cây gấp nhất (hoặc cây mở bằng mã) + thẻ kính: tên, mã · lần chăm gần nhất, trạng thái, vòng đếm, nút "Đã kiểm tra nước".
// Kéo xuống: dải "Vườn của tôi" (cây khác) → thẻ "Phần nâng cao" (chỉ khi còn ≤ 3 ngày / hết hạn) → gợi ý theo ngày.
// Bước R (anh duyệt 18/12/2026): không 3 nút nhanh, không thẻ Mùa mưa, không thẻ Nhật ký (nhat-ky-cham.js tự bỏ khi thấy .pa2-hn), thẻ gia hạn trong tấm (gon-tab.js gtMoGiaHan).
// KHÔNG nhiều cây trong phòng, KHÔNG bong bóng ngày, KHÔNG chạm cây để chọn (PA 3 bản đủ để sau 15/02/2027). Không điểm/sao/huy hiệu (Hướng B).
// Gắn ở gon-tab.js → gonHomNay (typeof + try: thiếu file này hoặc lỗi thì chạy bố cục cũ). Dùng lại hàm của hom-nay.js / vuon.js / vuon-luoi.js / nang-cao.js / nhat-ky-cham.js, không đổi chúng.
// Chữ MỚI (đã duyệt 17/12, noi-dung/hom-nay.json → "pa2"): "{n} ngày nữa/trễ kiểm tra nước", "Lần chăm gần nhất: …". Mọi chữ khác = chữ đã duyệt. Không lưu tên khách.
const PA2_MAC = { // chữ dự phòng khi hom-nay.json chưa có khóa "pa2" (cùng chữ với hom-nay.json)
  dem_con: 'ngày nữa kiểm tra nước', dem_tre: 'ngày trễ kiểm tra nước',
  lan_cuoi: 'Lần chăm gần nhất: {n} ngày trước', lan_nay: 'Lần chăm gần nhất: hôm nay',
};
// L4 (anh duyệt "Theo đề xuất" 19/12/2026): 3 chữ MỚI + chữ cũ "💬 Hỏi shop" (tab Thêm). Chuyển 3 mục từ tab Thêm (vẫn giữ ở Thêm):
//   ① nút Đặt nhắc trong thẻ cây · ② nút nổi Hỏi shop (tạm ẩn khi thẻ cây ở đáy màn) · ③ bài Thư viện theo thời tiết thay thẻ gợi ý theo ngày · B. thẻ Chụp cây → tab Cây có vấn đề?
const PA2_L4 = { nhac: '📅 Đặt nhắc', hoi: '💬 Hỏi shop', chup: 'Chụp cây – shop xem giúp', chup_phu: 'Dạ cây có dấu hiệu lạ, anh/chị chụp ảnh gửi shop xem giúp ạ.' };
const PA2_TT = { ok: 'Cây đang ổn', sap: 'Sắp tới hẹn kiểm tra nước', tre: 'Đã trễ kiểm tra nước' }; // dự phòng, gốc: vuon.json chi_tiet.tt_*
const pa2Bo = s => String(s || '').replace(/^\p{Extended_Pictographic}️?\s*/u, '');
const pa2Ngat = s => String(s || '').replace(/\s+/g, ' ').replace(/(kiểm) (tra) (nước)/g, '$1 $2 $3'); // giữ "kiểm tra nước" không rớt chữ
/** Tranh vẽ LOẠI cây có sẵn (cùng đường dẫn với vuon-pb.js) – không phải ảnh cây thật của khách. */
const pa2Hinh = k => (typeof vpHinh === 'function' ? vpHinh(k) : '/hinh/game/cay-' + String(k).replace(/^philodendron-/, '') + '.webp');
const pa2Gio = () => +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: 'numeric', hourCycle: 'h23' }).format(new Date());
const pa2Dem = () => { const g = pa2Gio(); return g >= 18 || g < 5; };

/** Vòng đếm: cung xanh/cam/đỏ theo màu trạng thái; day = 0..1 phần còn lại của chu kỳ. giua = phần tử đặt giữa vòng. */
function pa2Vong(mau, day, giua, kich, r) {
  const sz = kich || 44, rr = r || 19, C = 2 * Math.PI * rr, c = sz / 2;
  const o = h('span', { class: 'pa2-vong ' + (mau || ''), 'aria-hidden': 'true' });
  o.innerHTML = '<svg viewBox="0 0 ' + sz + ' ' + sz + '" focusable="false"><circle class="nen" cx="' + c + '" cy="' + c + '" r="' + rr + '"/>'
    + (day > 0.01 ? '<circle class="cung" cx="' + c + '" cy="' + c + '" r="' + rr + '" stroke-dasharray="' + (Math.min(1, day) * C).toFixed(1) + ' ' + C.toFixed(1) + '"/>' : '') + '</svg>';
  if (giua) o.append(giua);
  return o;
}

/** Ảnh nhỏ 1 cây: tranh vẽ loại cây; tranh lỗi → ảnh loại cây cũ (vlAnhNho) / hình lá. */
function pa2Anh(cay, k) {
  const o = h('div', { class: 'pa2-anh' });
  const im = h('img', { src: pa2Hinh(k), alt: '', loading: 'lazy', decoding: 'async' });
  im.onerror = () => { im.remove(); o.append(typeof vlAnhNho === 'function' ? vlAnhNho(cay) : h('span', {}, cay.bieu_tuong || '🌿')); };
  o.append(im);
  return o;
}

/** Thẻ kính của cây chính. x = { c, cay, s (hnTrangThai) }. Có nút "Đã kiểm tra nước" khi tới hẹn/trễ (còn hạn). */
function pa2TheCay(nd, chu, moi, tt, x, conHan) {
  const v = chu.viec, ck = Math.max(1, +x.cay.kiem_tra_ngay || 7), s = x.s;
  const demChu = s.con === 0 ? (chu.tien_do && chu.tien_do.toi_nay) || 'Hôm nay kiểm tra nước' : s.con < 0 ? Math.abs(s.con) + ' ' + moi.dem_tre : s.con + ' ' + moi.dem_con;
  const day = s.t.cuoi === homNay() ? 1 : s.con === 0 ? 0.02 : Math.max(0, Math.min(1, s.con / ck));
  const vong = pa2Vong(s.mau, day, s.con === 0 ? bt('nuoc') : h('b', {}, String(Math.abs(s.con))));
  const bao = h('p', { class: 'bao' });
  const ten = typeof vlTen === 'function' ? vlTen(x.cay) : x.cay.ten;
  // M3: lần chăm gần nhất (lần kiểm tra nước cuối cùng); chưa có lần nào → chữ cũ "Chưa ghi lần kiểm tra nào" (vuon.json chi_tiet.chua_lan)
  const cuoi = s.t.cuoi, n = cuoi ? Math.max(0, hnSoNgay(cuoi, homNay())) : -1;
  const lan = n < 0 ? (moi._chua || 'Chưa ghi lần kiểm tra nào') : n === 0 ? moi.lan_nay : moi.lan_cuoi.replace('{n}', n);
  const the = h('section', { class: 'pa2-bia-the hv-vao', style: '--i:2' },
    h('a', { class: 'pa2-bia-ten', href: '#vuon/' + encodeURIComponent(x.c.ma) }, h('h2', {}, ten), h('span', {}, x.c.ma + ' · ' + lan)),
    // L4 (anh duyệt 19/12): đến hạn hôm nay thì bỏ chip "Sắp tới hẹn…" (dòng "Hôm nay kiểm tra nước" đã đủ ý)
    h('div', { class: 'pa2-dem' }, vong, h('div', {}, s.con === 0 ? '' : h('span', { class: 'pa2-tt ' + s.mau }, h('i', {}), tt[s.mau]), h('span', { class: 'pa2-dem-chu' }, pa2Ngat(demChu)))));
  if (conHan && s.con <= 1 && s.t.cuoi !== homNay()) {
    const nut = h('button', { class: 'ht-nut pa2-ghi', type: 'button' }, bt('nuoc'), pa2Bo(v.nut));
    nut.onclick = async () => {
      nut.disabled = true; bao.className = 'bao'; bao.textContent = '';
      const r = await goiHam('ghi_cham', { p_ma: x.c.ma }, false);
      if (r.ok && r.data && r.data.chu_shop) { bao.className = 'bao xanh'; bao.textContent = '👑 Chế độ chủ shop: bấm thử, không ghi vào nhật ký của khách.'; if (typeof nkSauCham === 'function') nkSauCham(r.data); nut.disabled = false; return; }
      if (r.ok && r.data && r.data.ok) {
        if (typeof nkSauCham === 'function') nkSauCham(r.data);
        nut.replaceChildren(bt('viec'), pa2Bo(v.da_ghi).replace(/^✅\s*/, ''));
        await layVuon(true); setTimeout(() => document.dispatchEvent(new Event('vuon-doi')), 900);
      } else { nut.disabled = false; bao.className = 'bao'; bao.textContent = v.loi; }
    };
    the.append(h('div', { class: 'pa2-cay-nut' }, nut, bao));
  }
  // L4 ①: "📅 Đặt nhắc" (chữ anh duyệt 19/12) → tấm "Nhắc kiểm tra nước" (đúng mục của tab Thêm). Chỉ khi còn hạn, như tab Thêm.
  if (conHan && typeof gtNhacLich === 'function' && typeof taiLichNhac === 'function' && typeof tmTam === 'function' && typeof tcTam === 'function') {
    const nhac = h('button', { class: 'pa2-nhac', type: 'button' }, PA2_L4.nhac);
    nhac.onclick = () => tmTam(true, h('h3', {}, BTT('📅 Lịch nhắc kiểm tra nước')), h('div', { class: 'tm-noi' }, gtNhacLich(nd)));
    the.append(h('div', { class: 'pa2-nhac-hang' }, nhac));
  }
  return the;
}

/** Dải "Vườn của tôi": các cây còn lại (vuốt ngang), bấm vào mở chi tiết cây. */
function pa2DaiVuon(chu, luoi, ds) {
  const nhan = x => x.s.con < 0 ? String(luoi.the_tre || 'Trễ {n} ngày').replace('{n}', -x.s.con) : x.s.con === 0 ? hnNay(chu.viec.o_nay) : String(luoi.the_con || 'Còn {n} ngày').replace('{n}', x.s.con);
  return h('section', { class: 'pa2-vuon hv-vao', style: '--i:2' },
    h('h3', {}, pa2Bo(luoi.tieu_de || 'Vườn của tôi'), h('a', { href: '#vuon', 'aria-label': pa2Bo(luoi.tieu_de || 'Vườn của tôi') }, '›')),
    h('div', { class: 'pa2-dai-cay' }, ds.map(x => h('a', { class: 'pa2-o', href: '#vuon/' + encodeURIComponent(x.c.ma) },
      pa2Anh(x.cay, x.c.cay), h('b', {}, (typeof vlTen === 'function' ? vlTen(x.cay) : x.cay.ten).replace(/^Philodendron /, '')),
      h('span', { class: 'pa2-tt ' + x.s.mau }, h('i', {}), nhan(x))))));
}

/** Tấm "Cây mới về nhà" (20/12/2026, anh duyệt phương án A): chữ ở noi-dung/loi-nhan.json (cay_moi_tieu_de, cay_moi_phu, cay_moi_nut). Bấm nút → form kích hoạt có sẵn (manHinhKichHoat); kích hoạt xong → chào, đọc lại vườn, tấm tự biến mất. */
function pa2TamCayMoi(nd) {
  const L = nd.loiNhan || {};
  if (!L.cay_moi_tieu_de || !L.cay_moi_phu || !L.cay_moi_nut || typeof manHinhKichHoat !== 'function') return '';
  const tam = h('section', { class: 'the pa2-cay-moi' });
  const xong = (han, khoiPhuc) => {
    window.pbVuaKichHoat = Date.now();
    tam.replaceChildren(h('p', { class: 'bao xanh' }, typeof loiChaoKichHoat === 'function' ? loiChaoKichHoat(nd, han, khoiPhuc) : ''));
    Promise.resolve(typeof layVuon === 'function' ? layVuon(true) : null).then(() => setTimeout(() => document.dispatchEvent(new Event('vuon-doi')), 2500)).catch(() => {});
  };
  const moForm = () => tam.replaceChildren(manHinhKichHoat(nd, xong));
  tam.append(h('h3', {}, L.cay_moi_tieu_de), h('p', {}, L.cay_moi_phu), h('button', { class: 'nut', type: 'button', onclick: moForm }, L.cay_moi_nut));
  return tam;
}

/** Thẻ "Phần nâng cao" (giữ chữ). han đọc từ window.pbHanTab do gonThem đặt (cùng lần vẽ tab).
 *  Bước R (anh duyệt 18/12/2026): Hôm nay CHỈ hiện thẻ này khi còn ≤ 3 ngày hoặc đã hết hạn (đủ ngày thì chỉ ở tab Thêm). */
function pa2TheNangCao(nd, conHan) {
  const han = window.pbHanTab; if (!han) return '';
  const n = conHan ? soNgayConLai(han) : 0, voHan = conHan && n > 3650;
  if (conHan && n > 3) return '';
  const tongVong = typeof tongNgayChayThu === 'function' ? tongNgayChayThu(nd) : 7, day = Math.max(0, Math.min(n, tongVong)) / tongVong; // 20/12: mẫu số = tổng ngày đợt chạy thử
  const giua = h('b', {}, h('span', {}, voHan ? '∞' : String(Math.floor(n)), h('small', {}, voHan ? '' : 'ngày')));
  const phu = voHan ? 'Chế độ chủ shop · không giới hạn' : conHan ? ['Còn ' + n + ' ngày · ', h('span', { class: 'pa2-het' }, 'dùng đến hết ' + ngayVN(han))] : 'Đã hết hạn ngày ' + ngayVN(han);
  const xem = conHan
    ? h('button', { class: 'pa2-xem', type: 'button', onclick: () => { try { if (typeof gtMoGoi === 'function') gtMoGoi(nd); } catch (e) { /* bỏ qua */ } } }, 'Xem gói')
    : h('a', { class: 'pa2-xem', href: '#hom-nay/gia-han', onclick: e => { // Bước R: thẻ gia hạn nằm trong tấm "Gói của tôi" (gon-tab.js → gtMoGiaHan); thiếu hàm thì kéo tới thẻ cũ
      e.preventDefault();
      try { if (typeof gtMoGiaHan === 'function' && gtMoGiaHan()) return; } catch (x) { /* về cách cũ */ }
      location.hash = 'hom-nay/gia-han'; const el = document.getElementById('gia-han'); if (el) el.scrollIntoView({ block: 'start' });
    } }, 'Xem gói');
  return h('section', { class: 'pa2-nc hv-vao' + (conHan ? '' : ' het'), style: '--i:3' }, pa2Vong('', day, giua, 52, 24),
    h('div', { class: 'pa2-tx' }, h('div', { class: 'pa2-tx-dau' }, h('b', {}, 'Phần nâng cao'), xem), h('span', {}, ...(Array.isArray(phu) ? phu : [phu]))));
}

/** Cảnh ngoài cửa sổ: 'mua' | 'nong' | '' (theo mùa của tháng). Đổi ảnh trời + lớp đêm. */
function pa2Canh(bia, kieu, ma) {
  const mua = typeof nkMua === 'function' ? nkMua() : 'dong';
  const canh = kieu === 'mua' ? 'dong' : kieu === 'nong' ? 'he' : mua;
  const dem = /_night$/.test(String(ma || '')) || pa2Dem();
  const doi = bia.dataset.troi !== (kieu || '');
  bia.dataset.canh = canh; bia.dataset.troi = kieu || ''; bia.classList.toggle('dem', dem);
  if (doi) bia.dispatchEvent(new Event('pa2-troi')); // L4 ③: thẻ bài theo thời tiết đổi theo
  const troi = bia.querySelector('.pa2-bia-troi');
  if (troi) troi.style.backgroundImage = 'url("/hinh/game/nen-' + canh + '.webp")';
}

/** Câu thời tiết lớn + dòng nhiệt độ (bấm mở 5 ngày). Dùng hàm cũ layThoiTiet/tomTatThoiTiet của hom-nay.js. Câu lớn = câu đầu của lời nhắc đã duyệt, phần còn lại chữ nhỏ (không đổi chữ). */
function pa2ThoiTiet(chu, cau, bia, loiChao) {
  const c = chu.thoi_tiet, khoa = hnKhoa();
  cau.dataset.k = khoa;
  layThoiTiet().then(ts => {
    if (cau.dataset.k !== khoa) return;
    const s = tomTatThoiTiet(ts, chu.nguong);
    if (!s) throw new Error('trong');
    // 1221e: câu nắng/mưa theo cây đang hiện (bia.dataset.cay); cây không có câu riêng / hàm thiếu → câu chung như cũ
    const layLoi = () => {
      try { if (typeof hnLoiTroi === 'function') return String(hnLoiTroi(chu, s, bia.dataset.cay || '')); } catch (e) { /* câu chung */ }
      return String(s.nong ? hnThay(c.nong, { nhiet: s.nongMax }) : s.mua ? c.mua : c.binh_thuong);
    };
    const datLoi = () => {
      const loi = layLoi(), m = loi.match(/^(.+?[.!?])\s+(.+)$/);
      cau.querySelector('h1').textContent = m ? m[1] : loi;
      const phu = cau.querySelector('.pa2-bia-loi'); phu.textContent = m ? m[2] : ''; phu.hidden = !m;
    };
    cau._datLoi = datLoi;
    const thu = n => (n.ngay === homNay() ? 'Hôm nay' : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(n.ngay + 'T12:00:00Z').getUTCDay()]);
    const mo = h('div', { class: 'pa2-mo', hidden: '' },
      h('p', { class: 'nho gt-cao' }, (s.nongMax !== null ? 'Cao nhất ' + s.nongMax + '°C' : '') + ' · mưa ' + s.muaToi + ' mm (' + chu.nguong.gio_toi + ' giờ tới)'),
      h('div', { class: 'hn-ngay' }, s.ngay.map(n => h('div', {},
        h('span', { class: 'nho' }, thu(n)), h('i', {}, hnBieuTuong(n.bt)), h('b', {}, Math.round(n.max) + '°'), h('span', { class: 'nho' }, Math.round(n.min) + '°'),
        h('span', { class: 'hn-mm' }, n.mua >= 0.5 ? Math.round(n.mua) + ' mm' : '')))),
      h('p', { class: 'hn-ghi-cong' }, c.ghi_cong));
    const dong = h('button', { type: 'button', class: 'pa2-bia-nhiet hv-nay', 'aria-expanded': 'false' },
      h('b', {}, s.nhiet + '°'), ncIcThoiTiet(pa2Dem() ? String(s.bt || '').replace(/_day$/, '_night') : s.bt), /* L4: buổi tối không hiện mặt trời */ s.am !== null ? h('span', { class: 'pa2-am' }, bt('nuoc', false, 'bt-nut'), s.am + '%') : '',
      h('span', { class: 'pa2-mui', 'aria-hidden': 'true' }, '›'));
    dong.onclick = () => { const bat = mo.hidden; mo.hidden = !bat; dong.setAttribute('aria-expanded', String(bat)); };
    datLoi();
    cau.querySelector('.pa2-bia-tt').replaceChildren(dong, mo);
    pa2Canh(bia, s.mua ? 'mua' : s.nong ? 'nong' : '', s.bt);
  }).catch(() => {
    if (cau.dataset.k !== khoa) return;
    cau.querySelector('h1').textContent = loiChao;
    const phu = cau.querySelector('.pa2-bia-loi'); phu.textContent = (c && c.loi) || ''; phu.hidden = !phu.textContent;
    cau.querySelector('.pa2-bia-tt').replaceChildren();
  });
}

/** L4 ②: nút cam nổi "💬 Hỏi shop" → tấm nhắn shop (như mục Hỏi shop ở tab Thêm). Nằm trên thanh tab, chừa vùng an toàn.
 *  Không che thẻ cây / nút "Đã kiểm tra nước": thẻ cây lọt vào dải đáy 170px thì nút tạm ẩn, cuộn xuống là hiện. Vườn trống: ẩn (nút "＋ Thêm cây" đã mở nhắn shop). */
function pa2NutHoi(nd, ma) {
  if (typeof tmTam !== 'function' || typeof tcTam !== 'function' || typeof nutLienHe !== 'function') return null;
  const f = h('button', { class: 'pa2-hoi an', type: 'button' }, PA2_L4.hoi);
  f.onclick = () => { try { tmTam(false, h('h3', {}, BTT(PA2_L4.hoi)), h('div', { class: 'tm-noi' }, nutLienHe(nd.lienHe, ma, ''))); } catch (e) { /* bỏ qua */ } };
  let io = null;
  f.gan = the => { // the = thẻ cây (null = vườn trống)
    if (io) { io.disconnect(); io = null; }
    if (!the) { f.classList.add('an', 'trong'); return; }
    f.classList.remove('trong'); // 26/12: 'trong' = vườn trống, nút Hỏi shop không dùng → nút Góp ý (gop-y.js) không cần nhường chỗ
    if (!('IntersectionObserver' in window)) { f.classList.remove('an'); return; }
    io = new IntersectionObserver(es => es.forEach(e => f.classList.toggle('an', e.isIntersecting)), { rootMargin: '-' + Math.max(0, innerHeight - 170) + 'px 0px 0px 0px' });
    io.observe(the);
  };
  return f;
}

/** L4 B: thẻ trắng lớn "📸 Chụp cây – shop xem giúp" → tab Cây có vấn đề? (màn có sẵn). Cam chỉ ở ô biểu tượng nền cam nhạt (nút cam đặc duy nhất là Hỏi shop). */
function pa2TheChup() {
  return h('a', { class: 'pa2-chup hv-vao', href: '#van-de', hidden: '' },
    h('span', { class: 'pa2-chup-ic', 'aria-hidden': 'true' }, '📸'), h('span', { class: 'pa2-chup-tx' }, h('b', {}, PA2_L4.chup), h('small', {}, PA2_L4.chup_phu)),
    h('span', { class: 'pa2-chup-mui', 'aria-hidden': 'true' }, '›'));
}

/** L4 ③: trời mưa / nắng nóng → bài Thư viện có sẵn (huong-dan.json: mua-mua-nha-trang / mua-nang-nong-nha-trang), đúng chỗ thẻ gợi ý theo ngày.
 *  Chữ = tên bài (bỏ phần ngoặc) + câu giới thiệu đã duyệt. Bấm → mở Thư viện đúng bài. Không có bài → '' (giữ thẻ cũ). */
let _pa2Hd = null;
function pa2BaiTroi(troi) {
  const ma = troi === 'mua' ? 'mua-mua-nha-trang' : troi === 'nong' ? 'mua-nang-nong-nha-trang' : '';
  if (!ma) return Promise.resolve('');
  _pa2Hd = _pa2Hd || fetch('/noi-dung/huong-dan.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => { _pa2Hd = null; return {}; });
  return _pa2Hd.then(j => {
    const b = ((j && j.bai) || []).find(x => x.ma === ma);
    if (!b || !b.tieu_de || !b.gioi_thieu) return '';
    const det = h('details', { class: 'the gt-goiy hm-goiy pa2-bai-troi' }, h('summary', {}, h('span', { class: 'gt-ic', 'aria-hidden': 'true' }, b.bieu_tuong || ''),
      h('span', { class: 'gt-tx' }, h('b', {}, String(b.tieu_de).replace(/\s*\(.*\)$/, '')), h('small', {}, b.gioi_thieu)), h('span', { class: 'gt-mui', 'aria-hidden': 'true' }, '›')));
    det.querySelector('summary').onclick = e => { e.preventDefault(); if (typeof tcMoThuVien === 'function') tcMoThuVien(troi === 'mua' ? 'mùa mưa' : 'nắng nóng'); else location.hash = 'them'; };
    return det;
  });
}

/** Màn Hôm nay mới. Trả về phần tử gốc (thay manHinhHomNay). conHan = còn hạn nâng cao/gói. */
function pa2ManHinh(nd, ma, conHan) {
  hnKieu(); if (typeof vlKieu === 'function') vlKieu();
  const vung = h('div', { class: 'hom-nay pa2-hn' });
  const bia = h('section', { class: 'pa2-bia' });
  bia.innerHTML = '<div class="pa2-bia-troi" aria-hidden="true"></div><div class="pa2-bia-phong" aria-hidden="true"></div>'
    + '<div class="pa2-bia-tren"><span class="tc-logo"><i><img src="/icon/bieu-tuong-trang.png?v=1112c" alt=""></i><span><b>Pb Garden 79</b></span></span>'
    + (typeof ctNut === 'function' ? '' : '<span class="tc-chip">Nha Trang</span>') + '</div>';
  if (typeof ctNut === 'function') bia.querySelector('.pa2-bia-tren').append(ctNut());
  const cau = h('div', { class: 'pa2-bia-cau hv-vao', style: '--i:1' }, h('small', {}), h('h1', {}), h('p', { class: 'pa2-bia-loi', hidden: '' }), h('div', { class: 'pa2-bia-tt' }));
  const giua = h('div', { class: 'pa2-bia-giua' });
  const theVung = h('div', { class: 'pa2-bia-vung' });
  bia.append(cau, giua, theVung);
  pa2Canh(bia, '', '');
  const viec = h('div', { style: 'display:contents' }), goiY = h('div', {});
  const chup = pa2TheChup(), hoi = pa2NutHoi(nd, ma);
  vung.append(bia, h('div', { class: 'man-than hn-than hm-than pa2-than' }, chup, viec, goiY));
  if (hoi) { vung.append(hoi); vung.classList.add('pa2-co-hoi'); }
  // L4 ③: thẻ gợi ý = bài theo thời tiết (mưa/nắng nóng) hoặc thẻ gợi ý theo ngày như cũ; thẻ "Ngày thứ 3 – chụp ảnh gửi shop" trùng ý thẻ B → bỏ khi có thẻ B
  let dsGoiY = [], lanGoiY = 0;
  const veGoiY = () => {
    const lan = ++lanGoiY, ds = dsGoiY;
    if (!ds.length) { goiY.replaceChildren(); return; }
    pa2BaiTroi(bia.dataset.troi).catch(() => '').then(bai => {
      if (lan !== lanGoiY) return;
      if (bai) { goiY.replaceChildren(bai); return; }
      if (typeof gonGoiY !== 'function') return;
      gonGoiY(nd, ds, ma).then(el => {
        if (lan !== lanGoiY) return;
        if (el && !chup.hidden && /chụp ảnh gửi shop/.test(el.textContent || '')) el = '';
        goiY.replaceChildren(el || ''); if (el && el.classList) el.classList.add('tc-hien'); hmHien(vung);
      }).catch(() => {});
    });
  };
  bia.addEventListener('pa2-troi', veGoiY);
  Promise.all([hnChu(), typeof vlChu === 'function' ? vlChu() : Promise.resolve({})]).then(([chu, vc]) => {
    const gio = pa2Gio();
    const loiChao = String(gio < 11 ? chu.chao.sang : gio < 18 ? chu.chao.chieu : chu.chao.toi).replace(/\s*\p{Extended_Pictographic}️?\s*$/u, '');
    cau.querySelector('small').textContent = hnThu(homNay()) + ', ' + ngayVN(homNay()) + ' · ' + loiChao;
    cau.querySelector('h1').textContent = loiChao;
    pa2ThoiTiet(chu, cau, bia, loiChao);
    const luoi = vc.luoi || {}, ct = vc.chi_tiet || {};
    const moi = Object.assign({}, PA2_MAC, chu.pa2 || {}, { _chua: ct.chua_lan });
    const tt3 = { ok: ct.tt_ok || PA2_TT.ok, sap: ct.tt_sap || PA2_TT.sap, tre: ct.tt_tre || PA2_TT.tre };
    const ve = () => (vung.isConnected || !theVung.firstChild ? layVuon() : Promise.reject(document.removeEventListener('vuon-doi', ve))).then(ds => {
      const loiVuon = !!(ds && ds.loi); // 20/12/2026 (lỗi 3): layVuon lỗi (cờ .loi) → báo chưa tải được, KHÔNG báo "chưa có cây"
      ds = ds.filter(c => nd.cay[c.cay]);
      if (ma && !ds.some(c => c.ma === ma) && typeof laMaXem === 'function' && laMaXem(ma)) ds.push({ ma, cay: nd.combo[ma].cay, kich_hoat: homNay(), ngay_cham: [] });
      const xs = ds.map(c => ({ c, cay: nd.cay[c.cay], s: hnTrangThai(c, nd.cay[c.cay]) }))
        .sort((a, b) => (b.c.ma === ma) - (a.c.ma === ma) || a.s.con - b.s.con); // cây đang mở bằng ?c= lên đầu, rồi cây gấp nhất
      try { bia.dataset.cay = xs.length ? String(xs[0].c.cay || '') : ''; if (typeof cau._datLoi === 'function') cau._datLoi(); } catch (e) { /* câu chung */ } // 1221e: câu nắng/mưa theo cây đang hiện
      // 20/12/2026 (Đợt 2, việc A): mở ?c=<mã> mà mã có trong combo nhưng chưa có trong vườn → tấm 'Cây mới về nhà' (dùng lại manHinhKichHoat)
      let tamMoi = ''; try { tamMoi = !loiVuon && ma && nd.combo && nd.combo[ma] && !(typeof laMaXem === 'function' && laMaXem(ma)) && !ds.some(c => c.ma === ma) && !(typeof docPhienGoc === 'function' && (docPhienGoc() || {}).chu) ? pa2TamCayMoi(nd) : ''; } catch (e) { tamMoi = ''; }
      if (!xs.length && loiVuon && nd.loiNhan && nd.loiNhan.he_thong_cham) {
        giua.replaceChildren();
        theVung.replaceChildren(h('section', { class: 'pa2-bia-the pa2-trong' }, h('p', {}, nd.loiNhan.he_thong_cham),
          h('button', { class: 'ht-nut vien', type: 'button', onclick: () => location.reload() }, 'Thử lại')));
      } else if (!xs.length) {
        giua.replaceChildren();
        theVung.replaceChildren(...[tamMoi, h('section', { class: 'pa2-bia-the pa2-trong' }, h('p', {}, luoi.trong || 'Dạ vườn mình chưa có cây nào ạ. Anh/chị quét mã QR trên thẻ chăm để thêm cây nha.'),
          // 26/12/2026: chữ bảo quét QR thì nút mở màn quét QR (tcQuet, trang-chu.js); thiếu hàm → như cũ mở nhắn shop
          h('a', { class: 'ht-nut vien', href: (nd.lienHe && nd.lienHe.messenger) || '#', target: '_blank', rel: 'noopener',
            onclick: e => { if (typeof tcQuet === 'function') { e.preventDefault(); tcQuet(); } } }, '＋ ' + (luoi.them_cay || 'Thêm cây')))].filter(Boolean));
      } else {
        const x0 = xs[0], im = h('img', { class: 'pa2-bia-cay', src: pa2Hinh(x0.c.cay), alt: '', decoding: 'async', fetchpriority: 'high' });
        im.onerror = () => { im.remove(); }; // tranh lỗi → chỉ còn cảnh phòng (thẻ kính vẫn đủ thông tin)
        giua.replaceChildren(h('a', { href: '#vuon/' + encodeURIComponent(x0.c.ma), 'aria-label': x0.cay.ten }, im));
        theVung.replaceChildren(...[tamMoi, pa2TheCay(nd, chu, moi, tt3, x0, conHan)].filter(Boolean));
      }
      viec.replaceChildren(...[xs.length > 1 ? pa2DaiVuon(chu, luoi, xs.slice(1)) : '', pa2TheNangCao(nd, conHan)].filter(Boolean));
      chup.hidden = !xs.length;
      if (xs.length) chup.href = '#van-de/' + encodeURIComponent(xs[0].c.ma);
      if (hoi) hoi.gan(xs.length ? theVung.querySelector('.pa2-bia-the') : null);
      hmHien(vung);
      dsGoiY = ds; veGoiY();
    }).catch(() => {});
    ve();
    document.addEventListener('vuon-doi', ve);
    document.addEventListener('tinh-doi', function doi() {
      if (!vung.isConnected) return document.removeEventListener('tinh-doi', doi);
      pa2ThoiTiet(chu, cau, bia, loiChao);
    });
    const vuaKH = window.pbVuaKichHoat && Date.now() - window.pbVuaKichHoat < 15000; window.pbVuaKichHoat = 0;
    if (typeof ctHoiLanDau === 'function') { if (vuaKH) setTimeout(ctHoiLanDau, 3500); else ctHoiLanDau(); }
  }).catch(() => { /* chữ chưa tải: vẫn còn cảnh nền */ });
  return vung;
}
