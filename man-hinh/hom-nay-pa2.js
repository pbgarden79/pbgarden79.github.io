// TAB "HÔM NAY" BỐ CỤC MỚI – PA2, lần 1 (anh Duy duyệt 17/12/2026, xem DE_XUAT_TAB_HOM_NAY_PA2.md + BAO_CAO_TUAN_PHIEN\duyet-chu-hom-nay-pa2-1712.md).
// Thứ tự: đầu xanh (lời chào + 1 dải thời tiết) → thẻ cây của khách (ảnh, tên, trạng thái, đếm ngày) + "Lần chăm gần nhất" → dải "Vườn của tôi" (nhiều cây)
//   → thẻ "Phần nâng cao" → 3 nút nhanh (3 hàng dọc) → các thẻ cũ giữ nguyên thứ tự (gợi ý theo ngày, Mùa mưa, nhật ký chăm cây do nkGanHomNay nối vào .hn-than).
// Gắn ở gon-tab.js → gonHomNay (có kiểm typeof + try: thiếu file này hoặc lỗi thì chạy bố cục cũ). Dùng lại hàm của hom-nay.js / vuon.js / vuon-luoi.js / nang-cao.js, không đổi chúng.
// CHỮ MỚI duy nhất (3 dòng, noi-dung/hom-nay.json → "pa2", anh duyệt nguyên văn 17/12): M1 "{n} ngày nữa kiểm tra nước", M2 "{n} ngày trễ kiểm tra nước", M3 "Lần chăm gần nhất: {n} ngày trước" / "…: hôm nay". Mọi chữ khác = chữ đã duyệt.
// Giữ chữ liền: khoảng trắng không ngắt (U+00A0) trong "kiểm tra nước", "Mùa mưa … hơn ạ.". Không lưu tên khách. Không gửi dữ liệu mới ra ngoài (thời tiết = hàm cũ của hom-nay.js).
const PA2_MAC = { // chữ dự phòng khi hom-nay.json chưa có khóa "pa2" (cùng chữ với hom-nay.json)
  dem_con: 'ngày nữa kiểm tra nước', dem_tre: 'ngày trễ kiểm tra nước',
  lan_cuoi: 'Lần chăm gần nhất: {n} ngày trước', lan_nay: 'Lần chăm gần nhất: hôm nay',
};
const PA2_TT = { ok: 'Cây đang ổn', sap: 'Sắp tới hẹn kiểm tra nước', tre: 'Đã trễ kiểm tra nước' }; // dự phòng, gốc: vuon.json chi_tiet.tt_*
const pa2Bo = s => String(s || '').replace(/^\p{Extended_Pictographic}️?\s*/u, '');
const pa2Ngat = s => String(s || '').replace(/\s+/g, ' ').replace(/(kiểm) (tra) (nước)/g, '$1 $2 $3'); // giữ "kiểm tra nước" không rớt chữ

/** Vòng đếm: cung xanh/cam/đỏ theo màu trạng thái; day = 0..1 phần còn lại của chu kỳ. giua = phần tử đặt giữa vòng. */
function pa2Vong(mau, day, giua, kich, r) {
  const sz = kich || 44, rr = r || 19, C = 2 * Math.PI * rr, c = sz / 2;
  const o = h('span', { class: 'pa2-vong ' + (mau || ''), 'aria-hidden': 'true' });
  o.innerHTML = '<svg viewBox="0 0 ' + sz + ' ' + sz + '" focusable="false"><circle class="nen" cx="' + c + '" cy="' + c + '" r="' + rr + '"/>'
    + (day > 0.01 ? '<circle class="cung" cx="' + c + '" cy="' + c + '" r="' + rr + '" stroke-dasharray="' + (Math.min(1, day) * C).toFixed(1) + ' ' + C.toFixed(1) + '"/>' : '') + '</svg>';
  if (giua) o.append(giua);
  return o;
}

/** Ảnh cây: ảnh loại cây (vlAnhNho) hoặc hình lá. */
function pa2Anh(cay, uuTien) {
  return h('div', { class: 'pa2-anh' }, typeof vlAnhNho === 'function' ? vlAnhNho(cay, uuTien) : h('span', {}, cay.bieu_tuong || '🌿'));
}
function pa2GhiCong(cay) { const a = cay.anh; return a && a.tac_gia && a.giay_phep !== 'ảnh của shop' ? h('p', { class: 'ht-nguon pa2-nguon' }, a.tac_gia + ' (' + a.giay_phep + ')') : ''; }

/** Thẻ cây lớn của khách + dòng "Lần chăm gần nhất". x = { c, cay, s (hnTrangThai) }. Có nút "Đã kiểm tra nước" khi tới hẹn/trễ (còn hạn). */
function pa2TheCay(nd, chu, moi, tt, x, conHan, ghiXong) {
  const v = chu.viec, ck = Math.max(1, +x.cay.kiem_tra_ngay || 7), s = x.s;
  const demChu = s.con === 0 ? 'Hôm nay kiểm tra nước' : s.con < 0 ? Math.abs(s.con) + ' ' + moi.dem_tre : s.con + ' ' + moi.dem_con; // "Hôm nay kiểm tra nước" = tien_do.toi_nay (chữ cũ)
  const day = s.t.cuoi === homNay() ? 1 : s.con === 0 ? 0.02 : Math.max(0, Math.min(1, s.con / ck));
  const vong = pa2Vong(s.mau, day, s.con === 0 ? bt('nuoc') : h('b', {}, String(Math.abs(s.con))));
  const bao = h('p', { class: 'bao' });
  const ten = typeof vlTen === 'function' ? vlTen(x.cay) : x.cay.ten;
  const the = h('section', { class: 'the pa2-cay hv-vao', style: '--i:1' },
    h('a', { href: '#vuon/' + encodeURIComponent(x.c.ma), 'aria-label': x.cay.ten }, pa2Anh(x.cay, true)),
    h('div', {}, h('h3', {}, ten), h('div', { class: 'pa2-ma' }, x.c.ma),
      h('span', { class: 'pa2-tt ' + s.mau }, h('i', {}), tt[s.mau]),
      h('div', { class: 'pa2-dem' }, vong, h('span', {}, pa2Ngat(demChu)))));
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
  const nguon = pa2GhiCong(x.cay); if (nguon) the.append(nguon);
  // M3: lần chăm gần nhất (lần kiểm tra nước cuối cùng); chưa có lần nào → chữ cũ "Chưa ghi lần kiểm tra nào" (vuon.json chi_tiet.chua_lan)
  const cuoi = s.t.cuoi, n = cuoi ? Math.max(0, hnSoNgay(cuoi, homNay())) : -1;
  const lan = n < 0 ? (moi._chua || 'Chưa ghi lần kiểm tra nào') : n === 0 ? moi.lan_nay : moi.lan_cuoi.replace('{n}', n);
  return h('div', { style: 'display:contents' }, the, h('p', { class: 'pa2-lan' }, lan));
}

/** Dải "Vườn của tôi": các cây còn lại (vuốt ngang), bấm vào mở chi tiết cây. */
function pa2DaiVuon(chu, luoi, ds) {
  const nhan = x => x.s.con < 0 ? String(luoi.the_tre || 'Trễ {n} ngày').replace('{n}', -x.s.con) : x.s.con === 0 ? hnNay(chu.viec.o_nay) : String(luoi.the_con || 'Còn {n} ngày').replace('{n}', x.s.con);
  return h('section', { class: 'pa2-vuon hv-vao', style: '--i:2' },
    h('h3', {}, pa2Bo(luoi.tieu_de || 'Vườn của tôi'), h('a', { href: '#vuon', 'aria-label': pa2Bo(luoi.tieu_de || 'Vườn của tôi') }, '›')),
    h('div', { class: 'pa2-dai-cay' }, ds.map(x => h('a', { class: 'pa2-o', href: '#vuon/' + encodeURIComponent(x.c.ma) },
      pa2Anh(x.cay), h('b', {}, (typeof vlTen === 'function' ? vlTen(x.cay) : x.cay.ten).replace(/^Philodendron /, '')),
      h('span', { class: 'pa2-tt ' + x.s.mau }, h('i', {}), nhan(x))))));
}

/** Thẻ "Phần nâng cao" (chuyển từ tab Thêm lên, giữ chữ; tab Thêm không đổi). han đọc từ window.pbHanTab do gonThem đặt (cùng lần vẽ tab). */
function pa2TheNangCao(nd, conHan) {
  const han = window.pbHanTab; if (!han) return '';
  const n = conHan ? soNgayConLai(han) : 0, voHan = conHan && n > 3650;
  const day = Math.max(0, Math.min(n, 7)) / 7;
  const giua = h('b', {}, h('span', {}, voHan ? '∞' : String(Math.floor(n)), h('small', {}, voHan ? '' : 'ngày')));
  const phu = voHan ? 'Chế độ chủ shop · không giới hạn' : conHan ? ['Còn ' + n + ' ngày · ', h('span', { class: 'pa2-het' }, 'dùng đến hết ' + ngayVN(han))] : 'Đã hết hạn ngày ' + ngayVN(han);
  const xem = conHan
    ? h('button', { class: 'pa2-xem', type: 'button', onclick: () => { try { if (typeof gtMoGoi === 'function') gtMoGoi(nd); } catch (e) { /* bỏ qua */ } } }, 'Xem gói')
    : h('a', { class: 'pa2-xem', href: '#hom-nay/gia-han', onclick: e => { e.preventDefault(); location.hash = 'hom-nay/gia-han'; const el = document.getElementById('gia-han'); if (el) el.scrollIntoView({ block: 'start' }); } }, 'Xem gói');
  return h('section', { class: 'pa2-nc hv-vao' + (conHan ? '' : ' het'), style: '--i:3' }, pa2Vong('', day, giua, 52, 24),
    h('div', { class: 'pa2-tx' }, h('div', { class: 'pa2-tx-dau' }, h('b', {}, 'Phần nâng cao'), xem), h('span', {}, ...(Array.isArray(phu) ? phu : [phu]))));
}

/** 3 nút nhanh, 3 hàng dọc (anh chọn 17/12): Nhờ shop khám cây · Hỏi shop · Cây có vấn đề? */
function pa2BaNut(nd, ma, maCay) {
  const vd = '#van-de' + (ma ? '/' + encodeURIComponent(ma) : '');
  const ref = ma ? [ma, maCay].filter(Boolean).join('_').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 200) : '';
  const lh = nd.lienHe || {}, mess = lh.messenger ? (ref ? lh.messenger + (lh.messenger.includes('?') ? '&' : '?') + 'ref=' + encodeURIComponent(ref) : lh.messenger) : '#';
  const hang = (ic, cam, chu, href, ngoai) => h('a', Object.assign({ href }, ngoai ? { target: '_blank', rel: 'noopener' } : {}), bt(ic, cam), h('span', {}, chu), h('i', { 'aria-hidden': 'true' }, '›'));
  return h('nav', { class: 'pa2-hang hv-vao', style: '--i:4', 'aria-label': 'Nhờ shop' }, hang('kham', true, 'Nhờ shop khám cây', vd), hang('nhan', false, 'Hỏi shop', mess, true), hang('la', false, 'Cây có vấn đề?', vd));
}

/** Dải thời tiết 1 hàng (nhiệt độ · giọt nước + độ ẩm · 2 ngày tới · ›); bấm mở 5 ngày. Dùng hàm cũ layThoiTiet/tomTatThoiTiet của hom-nay.js. */
function pa2ThoiTiet(chu, vung) {
  const c = chu.thoi_tiet, khoa = hnKhoa();
  vung.dataset.k = khoa;
  vung.replaceChildren(h('p', { class: 'pa2-dai-nhac' }, 'Đang tải thời tiết…'));
  layThoiTiet().then(ts => {
    if (vung.dataset.k !== khoa) return;
    const s = tomTatThoiTiet(ts, chu.nguong);
    if (!s) throw new Error('trong');
    const loi = s.nong ? hnThay(c.nong, { nhiet: s.nongMax }) : s.mua ? c.mua : c.binh_thuong;
    const thu = n => (n.ngay === homNay() ? 'Hôm nay' : ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][new Date(n.ngay + 'T12:00:00Z').getUTCDay()]);
    const mo = h('div', { class: 'pa2-mo', hidden: '' },
      h('p', { class: 'nho gt-cao' }, (s.nongMax !== null ? 'Cao nhất ' + s.nongMax + '°C' : '') + ' · mưa ' + s.muaToi + ' mm (' + chu.nguong.gio_toi + ' giờ tới)'),
      s.nong || s.mua ? '' : h('p', { class: 'hn-nhac' }, loi),
      h('div', { class: 'hn-ngay' }, s.ngay.map(n => h('div', {},
        h('span', { class: 'nho' }, thu(n)), h('i', {}, hnBieuTuong(n.bt)), h('b', {}, Math.round(n.max) + '°'), h('span', { class: 'nho' }, Math.round(n.min) + '°'),
        h('span', { class: 'hn-mm' }, n.mua >= 0.5 ? Math.round(n.mua) + ' mm' : '')))),
      h('p', { class: 'hn-ghi-cong' }, c.ghi_cong));
    const dai = h('button', { type: 'button', class: 'pa2-dai hv-nay', 'aria-expanded': 'false' },
      h('b', { 'data-dem': String(s.nhiet) }, s.nhiet + '°'), ncIcThoiTiet(s.bt),
      s.am !== null ? h('span', { class: 'pa2-am' }, bt('nuoc', false, 'bt-nut'), s.am + '%') : '',
      h('span', { class: 'pa2-ngay' }, ...s.ngay.filter(n => n.ngay !== homNay()).slice(0, 2).map(n => h('span', {}, thu(n) + ' ' + Math.round(n.max) + '°'))),
      h('span', { class: 'pa2-mui', 'aria-hidden': 'true' }, '›'));
    dai.onclick = () => { const bat = mo.hidden; mo.hidden = !bat; dai.setAttribute('aria-expanded', String(bat)); };
    vung.replaceChildren(dai, s.nong || s.mua ? h('p', { class: 'pa2-dai-nhac' }, loi) : '', mo);
    hmTroi(vung.closest('.man-xanh'), s.bt);
  }).catch(() => { if (vung.dataset.k === khoa) vung.replaceChildren(h('p', { class: 'pa2-dai-nhac' }, c.loi)); });
}

/** Màn Hôm nay mới. Trả về phần tử gốc (thay manHinhHomNay). conHan = còn hạn nâng cao/gói. */
function pa2ManHinh(nd, ma, conHan) {
  hnKieu(); if (typeof vlKieu === 'function') vlKieu();
  const vung = h('div', { class: 'hom-nay pa2-hn' });
  const dau = h('section', { class: 'man-xanh hm-dau pa2-dau' });
  const chao = h('div', { class: 'hm-chao hv-vao' });
  const tt = h('div', { class: 'hm-tt pa2-tt-vung hv-vao', style: '--i:1' });
  dau.innerHTML = '<div class="hm-troi"></div><div class="hm-tren"><span class="tc-logo"><i><img src="/icon/bieu-tuong-trang.png?v=1112c" alt=""></i><span><b>Pb Garden 79</b></span></span>'
    + (typeof ctNut === 'function' ? '' : '<span class="tc-chip">Nha Trang</span>') + '</div>';
  if (typeof ctNut === 'function') dau.querySelector('.hm-tren').append(ctNut());
  dau.append(chao, tt);
  hmTroi(dau, '');
  const theMua = () => {
    if (!(typeof hdmTheMua === 'function' && (typeof ctLaKhanhHoa !== 'function' || ctLaKhanhHoa()))) return '';
    return hdmTheMua();
  };
  const muaBox = h('div', { style: 'display:contents' });
  // thẻ Mùa mưa vẽ trễ (hdmTheMua thay chỗ giữ sau khi tải xong) → theo dõi rồi giữ "hơn ạ." liền một dòng (anh duyệt 17/12: chỉ khoảng trắng không ngắt, không đổi chữ)
  try {
    const giuLien = () => { // chỉ khớp khoảng trắng THƯỜNG (U+0020): "\s" trong JS khớp cả U+00A0 → sẽ lặp vô tận với MutationObserver. Chỉ gán khi chữ thật sự đổi.
      {
        muaBox.querySelectorAll('.ht-ph').forEach(e => { if (e.children.length) return; const cu = e.textContent, moi = cu.replace(/hơn\u0020ạ\./, 'hơn\u00a0ạ.'); if (moi !== cu) e.textContent = moi; });
        muaBox.querySelectorAll('.ht-xem').forEach(e => { if (e.children.length) return; const cu = e.textContent, moi = cu.replace(/\u0020›$/, '\u00a0›'); if (moi !== cu) e.textContent = moi; }); // "mùa ›" không rớt dấu › xuống dòng riêng (360)
      }
    };
    if (typeof MutationObserver === 'function') new MutationObserver(giuLien).observe(muaBox, { childList: true, subtree: true });
  } catch (e) { /* bỏ qua: chỉ mất khoảng trắng không ngắt */ }
  const viec = h('div', { style: 'display:contents' }), goiY = h('div', {});
  vung.append(dau, h('div', { class: 'man-than hn-than hm-than pa2-than' }, viec, goiY, muaBox));
  if (typeof tcChieuSau === 'function') tcChieuSau(vung);
  Promise.all([hnChu(), typeof vlChu === 'function' ? vlChu() : Promise.resolve({})]).then(([chu, vc]) => {
    const gio = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: 'numeric', hourCycle: 'h23' }).format(new Date());
    const loiChao = String(gio < 11 ? chu.chao.sang : gio < 18 ? chu.chao.chieu : chu.chao.toi).replace(/\s*\p{Extended_Pictographic}️?\s*$/u, '');
    chao.append(h('p', {}, hnThu(homNay()) + ', ' + ngayVN(homNay())), h('h2', {}, loiChao));
    pa2ThoiTiet(chu, tt);
    muaBox.append(theMua());
    const luoi = vc.luoi || {}, ct = vc.chi_tiet || {};
    const moi = Object.assign({}, PA2_MAC, chu.pa2 || {}, { _chua: ct.chua_lan });
    const tt3 = { ok: ct.tt_ok || PA2_TT.ok, sap: ct.tt_sap || PA2_TT.sap, tre: ct.tt_tre || PA2_TT.tre };
    const ve = () => (vung.isConnected || !viec.firstChild ? layVuon() : Promise.reject(document.removeEventListener('vuon-doi', ve))).then(ds => {
      ds = ds.filter(c => nd.cay[c.cay]);
      if (ma && !ds.some(c => c.ma === ma) && typeof laMaXem === 'function' && laMaXem(ma)) ds.push({ ma, cay: nd.combo[ma].cay, kich_hoat: homNay(), ngay_cham: [] });
      const xs = ds.map(c => ({ c, cay: nd.cay[c.cay], s: hnTrangThai(c, nd.cay[c.cay]) }))
        .sort((a, b) => (b.c.ma === ma) - (a.c.ma === ma) || a.s.con - b.s.con); // cây đang mở bằng ?c= lên đầu, rồi cây gấp nhất
      const dom = [];
      if (!xs.length) {
        dom.push(h('section', { class: 'the pa2-trong' }, h('p', {}, luoi.trong || 'Dạ vườn mình chưa có cây nào ạ. Anh/chị quét mã QR trên thẻ chăm để thêm cây nha.'),
          h('a', { class: 'ht-nut vien', href: (nd.lienHe && nd.lienHe.messenger) || '#', target: '_blank', rel: 'noopener' }, '＋ ' + (luoi.them_cay || 'Thêm cây'))));
      } else {
        dom.push(pa2TheCay(nd, chu, moi, tt3, xs[0], conHan));
        if (xs.length > 1) dom.push(pa2DaiVuon(chu, luoi, xs.slice(1)));
      }
      dom.push(pa2TheNangCao(nd, conHan), pa2BaNut(nd, xs[0] ? xs[0].c.ma : ma, xs[0] ? xs[0].c.cay : ''));
      viec.replaceChildren(...dom.filter(Boolean));
      hmHien(vung);
      if (typeof gonGoiY === 'function') gonGoiY(nd, ds, ma).then(el => { goiY.replaceChildren(el || ''); if (el && el.classList) el.classList.add('tc-hien'); hmHien(vung); }).catch(() => {});
    }).catch(() => {});
    ve();
    document.addEventListener('vuon-doi', ve);
    document.addEventListener('tinh-doi', function doi() {
      if (!vung.isConnected) return document.removeEventListener('tinh-doi', doi);
      pa2ThoiTiet(chu, tt);
      muaBox.replaceChildren(theMua());
      dau.classList.remove('mt-troi-doi'); void dau.offsetWidth; dau.classList.add('mt-troi-doi');
    });
    const vuaKH = window.pbVuaKichHoat && Date.now() - window.pbVuaKichHoat < 15000; window.pbVuaKichHoat = 0;
    if (typeof ctHoiLanDau === 'function') { if (vuaKH) setTimeout(ctHoiLanDau, 3500); else ctHoiLanDau(); }
  }).catch(() => { tt.remove(); });
  return vung;
}
