// THƯ VIỆN HƯỚNG DẪN: bài ngắn trong noi-dung/huong-dan.json (sửa chữ ở đó, không cần đụng code).
// Bài "mien_phi": true → ai cũng đọc. Bài khác → mở khi còn hạn nâng cao 7 ngày hoặc gói; chưa mở thì thẻ xám + 🔒,
// bài khóa gom cuối danh sách, phía trên có khung "🔒 Phần nâng cao" nói rõ cách mở (bấm bài khóa thì khung sáng lên).
// Lối vào: app.js gọi theThuVien(conHan) ở trang chủ và cuối trang cây; trang-chu.js tìm thẻ bài theo lớp .tv3-the (giữ lớp này).
//   conHan = true/false nếu đã biết hạn; bỏ trống = tự hỏi máy chủ (chỉ khi máy đã có phiên).
// 1214e – mẫu A "Bầu trời mùa" (chủ shop duyệt 14/12/2026): khung đầu là bầu trời theo mùa đang tới ở tỉnh khách chọn (động nhẹ, tắt khi máy bật giảm chuyển động),
// thẻ bài màu theo chủ đề + biểu tượng lớn, trang bài: các bước có biểu tượng trên đường chấm dọc, nguồn gom 1 dòng "📚 Nguồn tham khảo" bấm mới mở.
function theThuVien(conHan) {
  thuVienKieu();
  const the = h('section', { class: 'thu-vien tv3 tva' }, h('h3', {}, BTT('📚 Thư viện hướng dẫn')), h('p', { class: 'nho' }, 'Đang tải…'));
  const hoiHan = conHan !== undefined ? Promise.resolve(!!conHan)
    : docPhien() ? goiHam('han_su_dung', {}, false).then(r => !!(r.ok && r.data && r.data >= homNay())).catch(() => false)
    : Promise.resolve(false);
  // kien-thuc.json (07/12/2026): dữ liệu cho các bài có "du_lieu" (kiểu sống, bảng họ…). Tải lỗi thì chỉ các bài đó thiếu phần ấy, thư viện vẫn chạy.
  const hoiKT = fetch('/noi-dung/kien-thuc.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({}));
  const hoiSB = tvSauBenhJson();
  // danh sách tỉnh (chon-tinh.js) để biết tên nơi khách chọn; thiếu file / lỗi → bài mùa theo Nha Trang như cũ
  const hoiCT = typeof ctTai === 'function' ? ctTai().catch(() => null) : Promise.resolve(null);
  Promise.all([fetch('/noi-dung/huong-dan.json', { cache: 'no-cache' }).then(r => r.json()), hoiHan, hoiKT, hoiSB, hoiCT]).then(([hd, mo, kt, sb]) => {
    const cc = hd.cau_chu || {};
    const phutChu = n => String(cc.phut || '{n} phút đọc').replace('{n}', n);
    const buocChu = n => String(cc.so_buoc || '{n} bước').replace('{n}', n);
    the.textContent = '';
    const vung = h('div', {});
    the.append(vung);
    let dangBai = null, dsDoc = [];
    const veLuoi = lui => {
      dangBai = null;
      const ds = tvSapXep(hd, mo);
      dsDoc = ds.filter(x => !x.khoa).map(x => x.b);
      const daXem = tvDaXem();
      const dang = ds.find(x => x.dangMua && !x.khoa);
      // khung bài khóa: luôn hiện câu cách mở (không phải bấm mới thấy)
      const kh = ds.filter(x => x.khoa);
      const khoi = kh.length ? h('div', { class: 'tva-khoa' }, h('span', { class: 'tva-ic', 'aria-hidden': 'true' }, '🔒'),
        h('div', {}, h('b', {}, cc.nhom_khoa || 'Phần nâng cao'), h('p', {}, String(cc.cach_mo || cc.khoa || '').replace('{so}', kh.length)))) : '';
      const sangKhoa = () => { if (!khoi) return; khoi.classList.remove('sang'); void khoi.offsetWidth; khoi.classList.add('sang'); khoi.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
      const theBai = x => {
        const { b, khoa, tieu, thang, m } = x, soBuoc = (b.buoc || []).length;
        const dong = khoa ? '🔒 ' + (cc.nhom_khoa || 'Phần nâng cao') : thang || (soBuoc ? buocChu(soBuoc) + ' · ' : '') + phutChu(tvPhut(b, m, kt, sb));
        const t = h('button', { type: 'button', class: 'tv3-the tva-the ' + tvNhom(b, m) + (khoa ? ' khoa' : ''), 'data-ma': b.ma || '' },
          h('span', { class: 'tva-ic', 'aria-hidden': 'true' }, tvEmoji(b, m)), h('b', {}, tieu), h('em', {}, dong),
          !khoa && daXem.includes(b.ma) ? h('span', { class: 'tva-nhan' }, '✓ ' + (cc.da_xem || 'Đã xem')) : '');
        t.onclick = () => (khoa ? sangKhoa() : veBai(b));
        return t;
      };
      // Hoàn thiện tổng thể đợt 1: thẻ dẫn sang "Cây nhà mình qua 4 mùa" (chỉ trong tab Thêm của máy đã kích hoạt; chữ = tiêu đề đã duyệt 07/12)
      const theMua = document.body.classList.contains('co-tab') && typeof hdmDuLieu === 'function'
        ? h('a', { class: 'tv3-the tva-the tva-n-nang ht-tv-mua', href: '#them/bon-mua', onclick: e => { e.preventDefault(); location.hash = 'them/bon-mua'; } },
          h('span', { class: 'tva-ic', 'aria-hidden': 'true' }, '☀️'), h('b', {}, 'Cây nhà mình qua 4 mùa'), h('em', {}, '›')) : '';
      // bài đang vào mùa ở tỉnh khách chọn: thẻ kính nằm trong khung trời (lớp tv3-the để trang chủ vẫn tìm được bài)
      const theDang = dang ? h('button', { type: 'button', class: 'tv3-the tva-mua ' + tvNhom(dang.b, dang.m), 'data-ma': dang.b.ma || '', onclick: () => veBai(dang.b) },
        h('span', { class: 'tva-ic', 'aria-hidden': 'true' }, tvEmoji(dang.b, dang.m)),
        h('span', {}, h('small', {}, cc.dang_mua || 'Đang vào mùa'), h('b', {}, dang.tieu), dang.thang ? h('em', {}, dang.thang) : ''),
        h('i', { 'aria-hidden': 'true' }, '›')) : '';
      const tieuDe = String(cc.tieu_de || '📚 Thư viện hướng dẫn').replace(/^📚\s*/u, '');
      const dau = h('div', { class: 'tva-troi' + (dang ? ' co-mua' : '') }, tvTroi(dang ? tvTroiLoai(dang.m.loai) : 'chung'),
        h('h3', {}, tieuDe), cc.gioi_thieu_ngan || cc.gioi_thieu ? h('p', { class: 'tva-gt' }, cc.gioi_thieu_ngan || cc.gioi_thieu) : '',
        typeof ctNut === 'function' ? h('div', { class: 'tva-tinh' }, ctNut()) : '', theDang);
      const moi = ds.filter(x => !x.khoa && x !== dang);
      vung.replaceChildren(h('div', { class: lui ? 'c-vao-trai' : '' }, dau, h('div', { class: 'tva-luoi' }, theMua, ...moi.map(theBai), khoi, ...kh.map(theBai))));
    };
    const veBai = b => {
      dangBai = b;
      tvGhiDaXem(b.ma);
      const m = tvMuaCua(hd, b);
      const tieu = m ? m.tieu : b.tieu_de, gt = m && m.gt ? m.gt : b.gioi_thieu;
      const quay = h('button', { type: 'button', class: 'tva-lui' }, '‹ ' + (cc.ve_ngan || 'Thư viện'));
      quay.onclick = () => { veLuoi(1); tvLenDau(the); };
      const k = dsDoc.indexOf(b), ke = k >= 0 ? dsDoc[k + 1] : null;
      const keMua = ke && tvMuaCua(hd, ke);
      const nutKe = ke ? h('button', { type: 'button', class: 'tva-ke' }, h('span', { class: 'tva-ic', 'aria-hidden': 'true' }, tvEmoji(ke, keMua)),
        h('span', {}, h('small', {}, cc.bai_ke || 'Bài kế tiếp'), h('b', {}, keMua ? keMua.tieu : ke.tieu_de)), h('i', { 'aria-hidden': 'true' }, '›')) : '';
      if (nutKe) nutKe.onclick = () => veBai(ke);
      const buoc = (b.buoc || []).map(tvTachIc), soBuoc = buoc.length;
      const dau = h('div', { class: 'tva-dau' + (m ? '' : ' tva-dau-mau') }, m ? tvTroi(tvTroiLoai(m.loai)) : '',
        quay, h('span', { class: 'tva-to tva-ic', 'aria-hidden': 'true' }, tvEmoji(b, m)),
        h('h3', {}, tieu),
        h('div', { class: 'tva-chip' }, m && m.thang ? h('span', {}, '🗓️ ' + m.thang) : '', h('span', {}, '⏱️ ' + phutChu(tvPhut(b, m, kt, sb))), soBuoc ? h('span', {}, buocChu(soBuoc)) : ''));
      vung.replaceChildren(h('div', { class: 'tv3-bai tva-bai c-vao-phai ' + tvNhom(b, m) }, dau,
        gt ? h('p', { class: 'tva-gtb' }, ...tvChu(gt)) : '',
        // 1216e Mẫu 2 (anh duyệt 16/12): bước và phần thành số tròn 1-2-3; thiếu hàm mới thì vẽ như cũ
        soBuoc ? (typeof tvM2Buoc === 'function' ? tvM2Buoc(buoc) : h('ol', { class: 'tva-buoc' }, ...buoc.map((s, i) => h('li', {}, h('span', { class: 'tva-ic', 'aria-hidden': 'true' }, s.ic || '🌿'),
          h('span', {}, h('i', {}, (i + 1) + '.'), ...tvChu(s.chu)))))) : '',
        ...(typeof tvM2Phan === 'function' ? (b.phan || []).map((p, i) => tvM2Phan(p, soBuoc + i + 1, kt, sb, mo, cc.khoa))
          : (b.phan || []).flatMap(p => tvPhan(p, kt, sb, mo, cc.khoa))),
        tvNguonGap(b, m, cc),
        nutKe));
      tvLenDau(the);
    };
    // khách đổi tỉnh (ở đây hoặc màn Hôm nay) → vẽ lại tên + tháng bài mùa + khung trời; đang đọc bài thì để khi quay lại
    document.addEventListener('tinh-doi', function doi() {
      if (!the.isConnected) return document.removeEventListener('tinh-doi', doi);
      if (!dangBai) veLuoi(0);
    });
    veLuoi(0);
  }).catch(() => the.remove());
  return the;
}

// ───────────── bài theo mùa (1214c) ─────────────
// Tỉnh khách chọn ở chon-tinh.js (máy chỉ lưu MÃ tỉnh) → vùng khí hậu trong huong-dan.json → mua_theo_vung. Không đọc vị trí, không lưu gì thêm.
// Vùng không có nguồn ghi tháng riêng ("chung") vẫn hiện bài mùa nhưng không ghi tháng.
const tvMuaThang = () => { try { return +new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', month: 'numeric' }).format(new Date()); } catch (e) { return new Date().getMonth() + 1; } };
const tvTrongThang = (t, [tu, den]) => (tu <= den ? t >= tu && t <= den : t >= tu || t <= den);
/** Tên nơi để ghép vào tiêu đề bài mùa: tên tỉnh đang chọn ("Nha Trang" nếu là Khánh Hòa mặc định). */
function tvMuaNoi() {
  return (typeof ctNhan === 'function' && ctNhan()) || 'Nha Trang';
}
/** Vùng khí hậu của tỉnh đang chọn (khóa "mã|tên tỉnh cũ" trước, rồi "mã"). Không có chon-tinh.js → Khánh Hòa. */
function tvMuaVung(hd) {
  const M = hd.mua_theo_vung;
  if (!M || !M.vung) return null;
  const s = typeof ctMa === 'function' ? ctMa() : { ma: 'khanh-hoa', cu: '' };
  const k = (s.cu && M.tinh[s.ma + '|' + s.cu]) || M.tinh[s.ma] || 'chung';
  return M.vung[k] || M.vung.chung || null;
}
/** Bài mùa (b.mua) theo vùng: { tieu, gt, nguon, dang } ; { an: true } nếu vùng không có mùa đó ; null nếu không phải bài mùa. */
function tvMuaCua(hd, b) {
  const M = hd.mua_theo_vung;
  if (!b.mua || !M) return null;
  const v = tvMuaVung(hd);
  const e = v && v.bai && v.bai[b.mua];
  if (!e) return { an: true };
  const noi = tvMuaNoi(), mau = M.mau || {};
  const thang = e.thang ? String(mau.thang || 'Khoảng tháng {tu}–{den}').replace('{tu}', e.thang[0]).replace('{den}', e.thang[1]) : '';
  return {
    loai: e.mau || b.mua, // mua | nang | kho_nong | kho | dong → màu thẻ, biểu tượng, khung trời
    tieu: String(mau[e.mau || b.mua] || b.tieu_de).replace('{noi}', noi), // tháng hiện ở dòng nhỏ riêng để tiêu đề không bị ngắt giữa số tháng
    thang,
    gt: e.gt || '',
    nguon: e.thang ? (v.nguon || []).map(k => (M.nguon || {})[k]).filter(Boolean) : [],
    dang: !!(e.thang && tvTrongThang(tvMuaThang(), e.thang)),
  };
}
/** Thứ tự thẻ: bài đang vào mùa lên đầu, còn lại giữ thứ tự trong json; bài mùa không thuộc vùng thì ẩn. */
function tvSapXep(hd, mo) {
  const ds = (hd.bai || []).map(b => {
    const m = tvMuaCua(hd, b);
    if (m && m.an) return null;
    return { b, m, khoa: !(mo || b.mien_phi), tieu: m ? m.tieu : b.tieu_de, thang: m ? m.thang : '', dangMua: !!(m && m.dang) };
  }).filter(Boolean);
  return ds.filter(x => x.dangMua).concat(ds.filter(x => !x.dangMua));
}
/** "Đã xem": chỉ lưu mã bài trên máy khách (localStorage 'pb_tv_da_xem'), không gửi đi đâu. */
function tvDaXem() {
  try { const a = JSON.parse(localStorage.getItem('pb_tv_da_xem') || '[]'); return Array.isArray(a) ? a.filter(x => typeof x === 'string') : []; } catch (e) { return []; }
}
function tvGhiDaXem(ma) {
  if (!ma) return;
  const a = tvDaXem().filter(x => x !== ma);
  a.push(ma);
  try { localStorage.setItem('pb_tv_da_xem', JSON.stringify(a.slice(-40))); } catch (e) { /* máy không lưu được: bỏ qua */ }
}
/** Số phút đọc ước chừng = số chữ thật sự hiện trong bài (gồm cả các khối dữ liệu) / 180 chữ mỗi phút, làm tròn, tối thiểu 1 phút.
 *  Danh sách và trang bài cùng gọi hàm này với cùng (b, m, kt, sb) nên luôn ra cùng một số. Phần gập (khối thuốc, nguồn) không tính. */
function tvPhut(b, m, kt, sb) {
  kt = kt || {}; sb = sb || {};
  const ds = x => (Array.isArray(x) ? x.flatMap(ds) : x && typeof x === 'object' ? [x.chu, ...ds(x.con)] : [x]); // ý là chữ hoặc { chu, con }
  const dem = x => ds(x).join(' ').replace(/\*\*/g, '').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
  const ks = kt.kieu_song || [], vung = kt.vung || [], nn = kt.nang_nong || {};
  const the = x => [x.ten, x.nhan_biet, x.vi_sao, x.cach_tri && x.cach_tri.length ? x.cach_tri : x.xu_ly, x.ghi_them];
  const khoi = {
    kieu_song: () => dem(ks.map(k => [k.ten, k.mo_ta, k.vi_du])),
    cham_kieu_song: () => dem(ks.map(k => [k.ten, Object.values(k.cham || {})])),
    ho: () => dem((kt.ho || {}).hang),
    hinh_4_tang: () => dem(ks.map(k => k.ten)),
    vung: () => dem(vung.map(v => [v.ten, v.y])) / (vung.length || 1), // khách chỉ bấm đọc 1 vùng → tính một vùng (trung bình)
    nang_nong: () => dem([nn.ten, nn.y]),
    sau_benh: () => dem([sb.cach_tri_mo_dau, sb.benh_tieu_de, (sb.benh || []).map(the), sb.sau_tieu_de, (sb.sau || []).map(the), sb.sau_chung])
  };
  const tu = dem([m && m.gt ? m.gt : b.gioi_thieu, b.buoc]) + (b.phan || []).reduce((a, p) => a + dem([p.tieu_de, p.y]) + (khoi[p.du_lieu] ? khoi[p.du_lieu]() : 0), 0);
  return Math.max(1, Math.round(tu / 180));
}
/** Đưa đầu Thư viện lên sát dưới thanh tiêu đề (thanh dính trên cùng ở máy chưa kích hoạt), không để mép thẻ phía trên ló ra.
 *  Giữ chiều cao tối thiểu = màn hình trừ thanh tiêu đề để bài ngắn ở cuối trang vẫn cuộn lên đủ. */
function tvLenDau(the) {
  // Thư viện nằm trong tấm trượt có thanh cuộn riêng (tab Thêm của máy đã kích hoạt) → cuộn như cũ, không đặt chiều cao tối thiểu
  for (let p = the.parentElement; p && p !== document.body; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY;
    if ((oy === 'auto' || oy === 'scroll') && p.scrollHeight > p.clientHeight) { the.style.minHeight = ''; return the.scrollIntoView({ block: 'start' }); }
  }
  const hd = document.querySelector('body > header');
  const cs = hd && getComputedStyle(hd);
  const cao = cs && cs.display !== 'none' && cs.position === 'sticky' ? hd.getBoundingClientRect().height : 0;
  the.style.minHeight = Math.max(0, window.innerHeight - cao) + 'px';
  window.scrollTo(0, Math.max(0, the.getBoundingClientRect().top + window.scrollY - cao));
}

// ───────────── mẫu A "Bầu trời mùa" (1214e) ─────────────
/** Màu thẻ theo chủ đề bài (mã bài trong huong-dan.json); bài mùa theo loại mùa; bài mới chưa có trong bảng → xanh lá. */
const TV_NHOM = { 'cham-nuoc-chau-tu-tuoi': 'nuoc', 'bon-phan-cay-la': 'dat', 'thay-chau': 'dat', 'lau-la-xoay-chau': 'la', 'cay-nhiet-doi-ngoai-rung': 'la',
  'goc-rung-trong-nha': 'la', 'tra-cay-theo-ho': 'tra', 'cham-theo-vung-mien': 'tra', 'phong-benh-cho-cay': 'benh', 'sau-benh-hay-gap': 'benh' };
const TV_MUA = { mua: ['mua', '🌧️'], nang: ['nang', '☀️'], kho_nong: ['nang', '☀️'], kho: ['kho', '🍂'], dong: ['dong', '❄️'] };
const tvNhom = (b, m) => 'tva-n-' + (m && TV_MUA[m.loai] ? TV_MUA[m.loai][0] : TV_NHOM[b.ma] || 'la');
const tvTroiLoai = l => (l === 'kho_nong' ? 'nang' : TV_MUA[l] ? l : 'chung');
/** Tách emoji đầu câu ("💧 Tưới…" → { ic: '💧', chu: 'Tưới…' }); câu không có emoji → ic rỗng. */
function tvTachIc(s) {
  s = String(s == null ? '' : s);
  let m = null;
  try { m = s.match(new RegExp('^(\\p{Extended_Pictographic}(?:\\uFE0F|\\u200D\\p{Extended_Pictographic})*)\\s*', 'u')); } catch (e) { /* máy cũ không hỗ trợ \\p{…}: giữ nguyên câu */ }
  return m ? { ic: m[1], chu: s.slice(m[0].length) } : { ic: '', chu: s };
}
/** Biểu tượng của bài: bài mùa theo loại mùa, bài khác lấy emoji đầu `bieu_tuong`. */
const tvEmoji = (b, m) => (m && TV_MUA[m.loai] ? TV_MUA[m.loai][1] : tvTachIc(b.bieu_tuong).ic || '🌿');
/** Khung trời động nhẹ (chỉ CSS): mua | nang | kho | dong | chung. Máy bật "giảm chuyển động" → đứng yên. */
function tvTroi(loai) {
  const t = h('div', { class: 'tva-canh tva-c-' + loai, 'aria-hidden': 'true' });
  const i = (lop, kieu) => { const e = document.createElement('i'); e.className = lop; if (kieu) e.setAttribute('style', kieu); return e; };
  if (loai === 'mua') { t.append(i('may m1'), i('may m2')); for (let k = 0; k < 18; k++) t.append(i('giot', 'left:' + (k * 37) % 100 + '%;animation-delay:' + ((k * 0.17) % 1.3).toFixed(2) + 's;animation-duration:' + (0.9 + (k % 4) * 0.15).toFixed(2) + 's;--y:' + (30 + (k * 53) % 190) + 'px')); }
  else if (loai === 'nang' || loai === 'kho') t.append(i('mat'), i('tia'), i('may m2'));
  else if (loai === 'dong') { for (let k = 0; k < 5; k++) t.append(i('gio', 'top:' + (18 + k * 15) + '%;animation-delay:' + (k * 0.7).toFixed(1) + 's')); t.append(i('may m1')); }
  else t.append(i('la1'), i('la2'));
  return t;
}
/** "📚 Nguồn tham khảo (n) ›" – bấm mới mở; gồm nguồn cách chăm + nguồn tháng mùa (góp ý chủ shop 14/12: nguồn thu gọn, khách cần thì bấm xem). */
function tvNguonGap(b, m, cc) {
  const ds1 = b.nguon || [], ds2 = (m && m.nguon) || [], n = ds1.length + ds2.length;
  if (!n) return '';
  const li = x => h('li', {}, h('a', { href: x.link, target: '_blank', rel: 'noopener' }, x.ten));
  return h('details', { class: 'tva-nguon' },
    h('summary', {}, h('span', { 'aria-hidden': 'true' }, '📚'), ' ' + (cc.nguon_gon || 'Nguồn tham khảo') + ' ', h('small', {}, '(' + n + ')'), h('i', { 'aria-hidden': 'true' }, '›')),
    ds1.length ? h('ul', {}, ...ds1.map(li)) : '',
    ds2.length ? h('div', {}, h('p', {}, (cc.nguon_thang || 'Tháng mùa theo') + ':'), h('ul', {}, ...ds2.map(li))) : '');
}

/** Chữ có **đậm** → mảng nút chữ/thẻ <strong> (không dùng innerHTML). */
function tvChu(s) {
  return String(s == null ? '' : s).split('**').map((p, i) => i % 2 ? h('strong', {}, p) : p);
}

/** Danh sách ý; ý có thể là chữ hoặc { chu, con: [...] }. */
function tvDanhSach(ds) {
  return h('ul', { class: 'tv-ds' }, ...(ds || []).map(y => typeof y === 'string' ? h('li', {}, ...tvChu(y))
    : h('li', {}, ...tvChu(y.chu), y.con ? tvDanhSach(y.con) : '')));
}

/** Bảng (cuộn ngang trên điện thoại). */
function tvBang(cot, hang) {
  return h('div', { class: 'tv-bang' }, h('table', {},
    h('thead', {}, h('tr', {}, ...cot.map(c => h('th', {}, ...tvChu(c))))),
    h('tbody', {}, ...hang.map(r => h('tr', {}, ...r.map(o => h('td', {}, ...(o instanceof Node ? [o] : tvChu(o)))))))));
}

/** Dãy link nguồn ngắn (ví dụ "UC IPM; Clemson"), dùng trong ô bảng. */
function tvLinkNgan(ds) {
  const mot = ds.filter((n, i) => ds.findIndex(m => (m.ngan || m.ten) === (n.ngan || n.ten)) === i); // trùng tên tổ chức chỉ hiện một lần
  return h('span', {}, ...mot.flatMap((n, i) => [i ? '; ' : '', h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ngan || n.ten)]));
}

let _tvSB = null;
/** sau-benh.json tải một lần; lỗi → {} (bài sâu bệnh chỉ thiếu phần nội dung, thư viện vẫn chạy). */
function tvSauBenhJson() {
  if (!_tvSB) _tvSB = fetch('/noi-dung/sau-benh.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({}));
  return _tvSB;
}

/** Nguồn gập: "Nguồn ›" bấm mới mở (08/12/2026, thay cột Nguồn của bảng). */
function tvsbNguon(ds, nhan) {
  if (!ds || !ds.length) return '';
  return h('details', { class: 'tvsb-ng' }, h('summary', {}, nhan || 'Nguồn'),
    h('ul', { class: 'tvsb-ng-ds' }, ...ds.map(n => h('li', {}, h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)))));
}

/** Các bước đánh số tròn ①②③ (mảng chữ, hỗ trợ **đậm**). */
function tvsbBuoc(ds) {
  return h('ol', { class: 'tvsb-buoc' }, ...ds.map((c, i) => h('li', {}, h('i', {}, String(i + 1)), h('span', {}, ...tvChu(c)))));
}

/** ẢNH cho thẻ bệnh/sâu và dấu hiệu (14/12/2026, anh duyệt "Duyệt hết"; tiền tố ab-). Dùng chung với van-de-tab.js + van-de.js.
 *  a = { file, mo_ta, cau, tac_gia, giay_phep, trang } trong sau-benh.json / van-de.json (không có `anh` → không vẽ gì).
 *  kieu 'to' = ảnh to đầu thẻ (kiểu A, thẻ sâu/bệnh); 'nho' = ảnh nhỏ cạnh chữ (kiểu B, dấu hiệu). Bấm ảnh → xem lớn, bấm lại để đóng.
 *  `cau` = câu ghi công anh duyệt nguyên văn: ảnh mạng "Ảnh minh họa: … Ảnh: <tác giả>, <giấy phép>"; ảnh shop "📷 Ảnh thật: Pb Garden 79 · bấm để xem lớn". */
function abKieu() {
  if (document.getElementById('kieu-anh-benh')) return;
  const s = document.createElement('style');
  s.id = 'kieu-anh-benh';
  s.textContent = '.ab-to{margin:0 0 8px}'
    + '.ab-nut{display:block;width:100%;padding:0;border:0;background:#eef3ea;border-radius:14px;overflow:hidden;cursor:zoom-in;font:inherit}'
    + '.ab-to .ab-nut img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover}'
    + '.ab-cap{margin:4px 0 0;font-size:12px;line-height:1.4;color:var(--nhat,#5b6b60)}'
    + '.ab-nho{display:flex;gap:12px;align-items:flex-start;margin:6px 0 10px}'
    + '.ab-nho .ab-nut{width:96px;height:96px;flex:none}'
    + '.ab-nho .ab-nut img{display:block;width:96px;height:96px;object-fit:cover}'
    + '.ab-nho .ab-cap{margin:0;font-size:13px;align-self:center}'
    + '.ab-lb{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px;color:#fff;text-align:center;font-size:13px;line-height:1.4;cursor:zoom-out}'
    + '.ab-lb img{max-width:96vw;max-height:76vh;border-radius:8px;margin-bottom:10px;object-fit:contain}'
    + '.ab-lb em{display:block;margin-top:6px;font-style:normal;opacity:.7}';
  document.head.appendChild(s);
}
function abPhongTo(a) {
  const dong = () => { lb.remove(); document.removeEventListener('keydown', phim); };
  const phim = e => { if (e.key === 'Escape') dong(); };
  const lb = h('div', { class: 'ab-lb', role: 'dialog', 'aria-label': a.mo_ta || 'Ảnh', onclick: dong },
    h('img', { src: '/' + a.file, alt: a.mo_ta || '' }), h('div', {}, a.cau || ''), h('em', {}, 'Bấm để đóng'));
  document.addEventListener('keydown', phim);
  document.body.appendChild(lb);
}
function abAnh(a, kieu) {
  if (!a || !a.file) return '';
  abKieu();
  const img = h('img', { src: '/' + a.file, alt: a.mo_ta || '', loading: 'lazy' });
  const nut = h('button', { class: 'ab-nut', type: 'button', 'aria-label': 'Xem ảnh lớn', onclick: () => abPhongTo(a) }, img);
  const cau = h('p', { class: 'ab-cap' }, a.cau || '');
  const khung = kieu === 'nho' ? h('div', { class: 'ab-nho' }, nut, cau) : h('figure', { class: 'ab-to' }, nut, cau);
  img.addEventListener('error', () => khung.remove()); // thiếu file ảnh → bỏ khung, chữ vẫn hiện
  return khung;
}

/** Thẻ dọc cho 1 bệnh / 1 sâu: ảnh (nếu có), nhận biết, (vì sao), cách trị đủ bước (thiếu thì dùng xử lý cũ), ghi thêm, nguồn gập. */
function tvsbThe(x, nhanTri, nhanNguon) {
  const dong = (nhan, chu) => chu ? h('p', { class: 'tvsb-dong' }, h('strong', {}, nhan + ': '), ...tvChu(chu)) : '';
  return h('div', { class: 'tvsb-the' },
    h('h5', {}, (x.bieu_tuong || '') + ' ' + x.ten),
    abAnh(x.anh, 'to'),
    dong('Nhận biết', x.nhan_biet), dong('Vì sao', x.vi_sao),
    x.cach_tri && x.cach_tri.length ? h('div', {}, h('p', { class: 'tvsb-tri' }, nhanTri + ':'), tvsbBuoc(x.cach_tri)) : dong('Xử lý', x.xu_ly),
    ...(x.ghi_them || []).map(g => h('p', { class: 'tvsb-dong' }, ...tvChu(g))),
    tvsbNguon(x.nguon, nhanNguon));
}

/** Câu an toàn của từng thuốc (khóa an_toan trong sau-benh.json, nguyên văn đã duyệt). Dùng lại kiểu có sẵn tv-canhbao, không thêm màu/CSS. */
function tvsbAnToan(r) {
  const ds = (r && r.an_toan) || [];
  if (!ds.length) return '';
  return h('div', { class: 'tv-canhbao tv-at', role: 'note' }, ...ds.map(a => h('p', { class: 'tvsb-dong' }, h('strong', {}, a.ten + ': '), a.cau))); // 1216e: nền vàng ⚠, không thêm chữ
}

// ───────────── 1216e Mẫu 2 "trực quan" (anh duyệt 16/12/2026; tiền tố tvm2-, tvho-) ─────────────
/** Một ý dạng thẻ; ý { chu, sao: true } = khung vàng ⭐ (ý quan trọng); { chu, con } giữ danh sách con. */
function tvM2Y(y) {
  if (typeof y === 'string') return h('div', { class: 'tvm2-y' }, ...tvChu(y));
  return h('div', { class: 'tvm2-y' + (y && y.sao ? ' tvm2-sao' : '') }, ...tvChu(y && y.chu), y && y.con ? tvDanhSach(y.con) : '');
}
/** Bài có bước: mỗi bước = số tròn + thẻ có biểu tượng sẵn của bước (phóng to) + câu giữ nguyên. */
function tvM2Buoc(buoc) {
  return h('ol', { class: 'tvm2-ds' }, ...buoc.map((s, i) => h('li', { class: 'tvm2-b' }, h('span', { class: 'tvm2-so', 'aria-hidden': 'true' }, String(i + 1)),
    h('div', { class: 'tvm2-y tvm2-yb' }, s.ic ? h('span', { class: 'tvm2-ic tva-ic', 'aria-hidden': 'true' }, s.ic) : '', h('span', {}, ...tvChu(s.chu))))));
}
/** Một phần của bài = 1 số tròn; có tiêu đề sẵn thì dùng đúng tiêu đề, không có thì chỉ số. Ý thành thẻ, khối dữ liệu vẽ như cũ. */
function tvM2Phan(p, so, kt, sb, mo, khoa) {
  const con = tvPhan(Object.assign({}, p, { tieu_de: '', y: null }), kt, sb, mo, khoa);
  return h('section', { class: 'tvm2-b' }, h('span', { class: 'tvm2-so', 'aria-hidden': 'true' }, String(so)),
    p.tieu_de ? h('h4', { class: 'tvm2-tieu' }, p.tieu_de) : h('div', { class: 'tvm2-tieu tvm2-trong' }),
    p.hinh && p.hinh.length ? h('div', { class: 'tvm2-hinh' }, ...p.hinh.map(x => h('span', { class: 'tva-ic', 'aria-hidden': 'true' }, x)), h('small', {}, 'hình minh họa')) : '',
    ...(p.canh_bao && p.y && p.y.length ? [h('div', { class: 'tv-canhbao tv-at', role: 'note' }, ...p.y.map(c => h('p', { class: 'tvsb-dong' }, ...tvChu(typeof c === 'string' ? c : c && c.chu))))] : (p.y || []).map(tvM2Y)), ...con); // cờ "canh_bao": true trong huong-dan.json → các câu nằm chung 1 khung vàng ⚠ có sẵn (như câu an toàn thuốc); giữ nguyên chữ, không thêm CSS
}
/** 1218c ẢNH QUÊ GỐC (anh duyệt 16/12/2026: A–D + E, F; câu ghi công nguyên văn bản duyệt). Mỗi thẻ họ cây hiện 1 ảnh của vùng ĐẦU TIÊN trong cột "Quê ngoài tự nhiên"; vùng chưa có ảnh (châu Phi, Thái Bình Dương…) giữ biểu tượng địa cầu.
 *  Ảnh Nam Phi chỉ dùng cho thẻ mà cột quê ghi đúng "Nam Phi" (Thiên điểu). Dùng chung abAnh() (bấm xem lớn, ảnh lỗi thì bỏ khung). Ảnh Úc không dùng, không tải. Kiểu dải cao 96px (khớp ô ảnh quê gốc từ 1216e). */
const TV_QUE_GOC = {
  my: { file: 'anh/que-goc/nam-my.webp', mo_ta: 'Rừng mưa Cuyabeno, Ecuador', cau: 'Ảnh minh họa: rừng mưa Cuyabeno, Ecuador. Ảnh: Fährtenleser, CC BY-SA 4.0' },
  dna: { file: 'anh/que-goc/dong-nam-a.webp', mo_ta: 'Rừng nhiệt đới ở đảo Koh Chang, Thái Lan', cau: 'Ảnh minh họa: rừng nhiệt đới ở đảo Koh Chang, Thái Lan. Ảnh: kallerna, CC BY-SA 4.0' },
  cr: { file: 'anh/que-goc/costa-rica.webp', mo_ta: 'Rừng mưa ở Costa Rica', cau: 'Ảnh minh họa: rừng mưa ở Costa Rica. Ảnh: eflon, CC BY 2.0' },
  br: { file: 'anh/que-goc/brazil.webp', mo_ta: 'Rừng ở Công viên bang Intervales, Brazil', cau: 'Ảnh minh họa: rừng ở Công viên bang Intervales, Brazil. Ảnh: Renato Gaiga, CC BY-SA 3.0' },
  cm: { file: 'anh/que-goc/cameroon.webp', mo_ta: 'Rừng trong sương mù ở Ekom-Nkam, Cameroon', cau: 'Ảnh minh họa: rừng trong sương mù ở Ekom-Nkam, Cameroon. Ảnh: The Taxi Photographer, CC BY-SA 4.0' },
  phi: { file: 'anh/que-goc/nam-phi.webp', mo_ta: 'Rừng Dlinza ở KwaZulu-Natal, Nam Phi', cau: 'Ảnh minh họa: rừng Dlinza ở KwaZulu-Natal, Nam Phi. Ảnh: Bernard Dupont, CC BY-SA 2.0' },
  dl: { file: 'anh/que-goc/dai-loan.webp', mo_ta: 'Đài Loan', cau: 'Ảnh minh họa: Đài Loan. Ảnh: Wentao, CC BY 2.0' },
  vn: { file: 'anh/que-goc/van-nam.webp', mo_ta: 'Cangshan, Đại Lý, Vân Nam, Trung Quốc', cau: 'Ảnh minh họa: Cangshan, Đại Lý, Vân Nam, Trung Quốc. Ảnh: SarahDepper, CC BY 2.0' }
};
function tvQueGocAnh(ho, que) {
  try {
    que = String(que || '');
    // 1218e: 7 họ quê Mỹ chia 3 ảnh xen kẽ (anh duyệt 18/12/2026) để 2 thẻ liền nhau không trùng ảnh; họ khác theo vùng đầu của cột quê
    const HO = [[/Hoàng tinh|Hồ tiêu/, 'my'], [/Ráy|Thu hải đường|Dương xỉ/, 'cr'], [/Ô rô|Dứa/, 'br'], [/Măng tây/, 'cm']]; // 1218f: Măng tây (nhiệt đới châu Phi) = rừng Cameroon, chờ anh duyệt câu ghi công
    const xep = HO.find(([re]) => re.test(String(ho || '')));
    if (xep && typeof abAnh === 'function') return abAnh(TV_QUE_GOC[xep[1]], 'to');
    const KH = [['phi', /^\s*Nam Phi\s*$/], ['my', /Mỹ/], ['dna', /Đông Nam Á|châu Á/], ['dl', /Đài Loan/], ['vn', /Vân Nam/]];
    let ma = null, vt = 1e9;
    KH.forEach(([m, re]) => { const x = que.search(re); if (x >= 0 && x < vt) { vt = x; ma = m; } });
    return ma && typeof abAnh === 'function' ? abAnh(TV_QUE_GOC[ma], 'to') : '';
  } catch (e) { return ''; }
}

/** Bảng họ cây thành thẻ dọc: ô quê gốc (biểu tượng địa cầu theo châu, ảnh thật thêm sau), quê ngoài tự nhiên, kiểu sống A–D. Chữ lấy nguyên kien-thuc.json. */
function tvHoThe(kt) {
  const KS = {}; (kt.kieu_song || []).forEach(k => { KS[k.ma] = k; });
  const cot = kt.ho.cot || [];
  const qua = s => [/Mỹ/.test(s) && '🌎', /Phi/.test(s) && '🌍', /(Á|Úc|Thái Bình Dương|Đài Loan|Hải Nam|Vân Nam)/.test(s) && '🌏'].filter(Boolean);
  const chuGiai = (kt.kieu_song || []).length ? h('div', { class: 'tvho-cg' }, ...kt.kieu_song.map(k => h('div', {}, h('span', { class: 'tva-ic', 'aria-hidden': 'true' }, k.bieu_tuong), h('span', {}, k.ten)))) : '';
  return h('div', { class: 'tvho' }, chuGiai, ...kt.ho.hang.map(([ho, tb, que, ks]) => {
    ks = String(ks || '');
    const ma = [...new Set(ks.split('(')[0].match(/\b[A-D]\b/g) || [])], ghi = (ks.match(/\((.+)\)/) || [])[1];
    const dc = qua(String(que || ''));
    return h('div', { class: 'tvho-the' },
      (typeof tvQueGocAnh === 'function' && tvQueGocAnh(ho, que)) || h('div', { class: 'tvho-anh', 'aria-hidden': 'true' }, ...(dc.length ? dc : ['🌏']).map(x => h('span', { class: 'tva-ic' }, x))),
      h('div', { class: 'tvho-noi' }, h('h5', {}, ...tvChu(ho)), h('p', { class: 'tvho-tb' }, ...tvChu(tb)),
        h('div', { class: 'tvho-hang' }, h('span', { class: 'tva-ic', 'aria-hidden': 'true' }, '📍'), h('div', {}, h('small', {}, ...tvChu(cot[2] || '')), h('span', {}, ...tvChu(que)))),
        h('div', { class: 'tvho-hang' }, h('span', { class: 'tva-ic', 'aria-hidden': 'true' }, (KS[ma[0]] || {}).bieu_tuong || '🌿'),
          h('div', {}, h('small', {}, ...tvChu(cot[3] || '')), ...ma.map(m => h('b', { class: 'tvho-ks' }, ((KS[m] || {}).bieu_tuong || '') + ' ' + m)),
            ghi ? h('span', { class: 'tvho-ghi' }, ghi) : ''))));
  }));
}

/** Bài sâu bệnh. mo = còn hạn nâng cao / có gói: phần thuốc chỉ mở khi mo; câu cảnh báo LUÔN hiện đầu phần thuốc. */
function tvSauBenh(sb, mo, khoa) {
  if (!sb || !sb.benh) return [];
  const nhanTri = sb.cach_tri_nhan || 'Cách trị', nhanNguon = sb.cach_tri_nguon_nhan || 'Nguồn';
  const ra = [];
  if (sb.cach_tri_mo_dau) ra.push(h('p', { class: 'tvsb-modau' }, sb.cach_tri_mo_dau));
  ra.push(h('h4', { class: 'tv-h4' }, sb.benh_tieu_de || 'Bệnh'), ...sb.benh.map(b => tvsbThe(b, nhanTri, nhanNguon)));
  ra.push(h('h4', { class: 'tv-h4' }, sb.sau_tieu_de || 'Sâu hại'), ...sb.sau.map(s => tvsbThe(s, nhanTri, nhanNguon)),
    tvDanhSach(sb.sau_chung));
  const t = sb.thuoc;
  if (t) {
    // thẻ thuốc: vấn đề, hoạt chất, cách dùng; số Thông tư + nguồn quốc tế nằm trong nút gập
    const soTT = () => h('details', { class: 'tvsb-ng tvsb-ng-tt' }, h('summary', {}, t.xem_so || 'Xem số Thông tư và nguồn'),
      h('p', { class: 'nho' }, 'Thông tư ' + t.thong_tu + (t.phu_luc ? ', Phụ lục ' + t.phu_luc : '')),
      ...t.hang.map(r => h('div', { class: 'tvsb-tt' },
        h('strong', {}, r.van_de),
        h('ul', { class: 'tvsb-ng-ds' }, ...r.hoat_chat.map(x => h('li', {}, x.ten + ': STT ' + x.stt + ', trang ' + x.trang)),
          ...(r.nguon || []).map(n => h('li', {}, h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)))))),
      t.nguon_tt ? h('ul', { class: 'tvsb-ng-ds' }, ...t.nguon_tt.map(n => h('li', {}, h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)))) : '');
    const thanThuoc = mo ? [...t.hang.map(r => h('div', { class: 'tvsb-the tvsb-thuoc' },
      h('h5', {}, r.van_de),
      h('p', { class: 'tvsb-dong' }, h('strong', {}, r.hoat_chat.map(x => x.ten).join(', ')), r.chu_thich ? ' ' + r.chu_thich : ''),
      r.cach_dung ? h('p', { class: 'tvsb-dong' }, h('strong', {}, (t.cach_dung_nhan || 'Cách dùng') + ': '), r.cach_dung) : '',
      (typeof tvsbAnToan === 'function') ? tvsbAnToan(r) : '')), soTT()]
      : [h('p', { class: 'nho' }, sb.khoa_thuoc || khoa || '')];
    // câu cảnh báo nằm TRONG nút gập, luôn ở đầu khi mở (anh duyệt 07/12/2026); khách chưa có gói mở ra thấy cảnh báo + câu khóa
    ra.push(h('div', { class: 'tv-thuoc' },
      h('details', { class: 'tv-gap' }, h('summary', {}, (mo ? '' : '🔒 ') + (t.tieu_de || 'Khi nào cần thuốc?')),
        h('p', { class: 'tv-canhbao' }, ...tvChu(sb.canh_bao)), ...thanThuoc)));
  }
  return ra;
}

/** Nút "Xem tên sâu/bệnh cụ thể" cho màn "Cây có vấn đề?" (dấu hiệu Có côn trùng, Lá có đốm): bấm để mở / đóng nội dung sâu bệnh ngay tại chỗ. */
function nutSauBenh(conHan) {
  thuVienKieu();
  const nd = h('div', { class: 'tv-sb-nd', hidden: '' });
  const nut = h('button', { type: 'button', class: 'nut phu', 'aria-expanded': 'false' }, 'Xem tên sâu/bệnh cụ thể');
  let daVe = false;
  nut.onclick = () => {
    const mo = nut.getAttribute('aria-expanded') !== 'true';
    nut.setAttribute('aria-expanded', String(mo));
    nd.hidden = !mo;
    if (mo && !daVe) {
      daVe = true;
      nd.append(h('p', { class: 'nho' }, 'Đang tải…'));
      Promise.all([tvSauBenhJson(), fetch('/noi-dung/huong-dan.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({}))])
        .then(([sb, hd]) => { nd.textContent = ''; nd.append(...tvSauBenh(sb, !!conHan, (hd.cau_chu || {}).khoa)); });
    }
  };
  return h('div', { class: 'thu-vien tv-sb' }, nut, nd);
}

/** 1218f: "Chăm theo kiểu sống (nhóm A–D)" thành THẺ DỌC: mỗi nhóm 1 thẻ, các hàng Ánh sáng / Giá thể / Tưới / Độ ẩm / Chậu xếp dọc (không cuộn ngang).
 *  Chữ lấy nguyên kien-thuc.json (tên nhóm = chữ đầu cột cũ, nhãn hàng = cham_cot, nội dung = cham). Kiểu dùng tiền tố tvcs-. */
function tvChamThe(ks, chamCot) {
  const nhom = (ks || []).map(k => h('div', { class: 'tvcs-the' },
    h('h5', {}, k.bieu_tuong + ' ' + String(k.ten || '').split('(')[0].trim()),
    ...(chamCot || []).map(([kh, ten]) => {
      const nd = (k.cham || {})[kh];
      return nd ? h('div', { class: 'tvcs-hang' }, h('small', {}, ten), h('span', {}, ...tvChu(nd))) : '';
    })));
  return h('div', { class: 'tvcs' }, ...nhom);
}

/** Một phần của bài: tiêu đề nhỏ, danh sách ý, hoặc khối dữ liệu lấy từ kien-thuc.json. */
function tvPhan(p, kt, sb, mo, khoa) {
  const ra = [];
  if (p.tieu_de) ra.push(h('h4', { class: 'tv-h4' }, p.tieu_de));
  if (p.y) ra.push(tvDanhSach(p.y));
  const ks = (kt && kt.kieu_song) || [];
  if (p.du_lieu === 'kieu_song') ks.forEach(k => ra.push(h('div', { class: 'tv-khoi' },
    h('h5', {}, k.bieu_tuong + ' ' + k.ten), tvDanhSach(k.mo_ta), h('p', { class: 'nho tv-vd' }, 'Ví dụ:'), tvDanhSach(k.vi_du))));
  else if (p.du_lieu === 'cham_kieu_song' && ks.length) {
    const cot = ks.map(k => k.bieu_tuong + ' ' + k.ten.split('(')[0].trim());
    // 1218f: thẻ dọc thay bảng 5 cột (anh thử iPhone 18/12: phải vuốt ngang); chữ giữ nguyên, chỉ đổi cách xếp
    if (typeof tvChamThe === 'function') ra.push(tvChamThe(ks, kt.cham_cot || []));
    else ra.push(tvBang(['Yếu tố'].concat(cot), (kt.cham_cot || []).map(([kh, ten]) => [ten].concat(ks.map(k => (k.cham || {})[kh] || '')))));
  } else if (p.du_lieu === 'ho' && kt && kt.ho) ra.push(typeof tvHoThe === 'function' ? tvHoThe(kt) : tvBang(kt.ho.cot, kt.ho.hang)); // 1216e: thẻ dọc
  else if (p.du_lieu === 'hinh_4_tang') ra.push(tvHinhTang(ks));
  else if (p.du_lieu === 'vung' && kt && kt.vung) ra.push(tvVung(kt.vung));
  else if (p.du_lieu === 'sau_benh') ra.push(...tvSauBenh(sb, mo, khoa));
  else if (p.du_lieu === 'nang_nong' && kt && kt.nang_nong) ra.push(h('div', { class: 'tv-khoi' },
    h('h5', {}, kt.nang_nong.bieu_tuong + ' ' + kt.nang_nong.ten), tvDanhSach(kt.nang_nong.y)));
  return ra;
}

/** Bài vùng miền: khách TỰ bấm chọn Bắc / Trung / Tây Nguyên / Nam. App KHÔNG lấy vị trí, KHÔNG lưu lựa chọn. */
function tvVung(ds) {
  const nut = [];
  const noiDung = h('div', { class: 'tv-vung-nd', 'aria-live': 'polite' });
  const chon = (v, bam) => {
    nut.forEach(n => n.setAttribute('aria-pressed', n._v === v ? 'true' : 'false'));
    noiDung.textContent = '';
    noiDung.append(h('h5', {}, v.bieu_tuong + ' ' + v.ten + (v.phu ? ' (' + v.phu + ')' : '')), tvDanhSach(v.y));
  };
  ds.forEach(v => {
    const n = h('button', { type: 'button', class: 'tv-vung-nut', 'aria-pressed': 'false', onclick: () => chon(v) }, v.bieu_tuong + ' ' + v.ten);
    n._v = v; nut.push(n);
  });
  return h('div', { class: 'tv-vung' }, h('div', { class: 'tv-vung-hang' }, ...nut), noiDung);
}

/** Hình vẽ "4 tầng rừng" (SVG tự vẽ, màu xanh thương hiệu) + chú thích A–D lấy từ kien-thuc.json. */
function tvHinhTang(ks) {
  const hinh = h('div', { class: 'tv-hinh' });
  hinh.innerHTML = '<svg viewBox="0 0 320 320" role="img" aria-label="Hình vẽ bốn tầng rừng nhiệt đới: A cây bám trên cành ở tầng cao, B cây leo bám thân, C cây tầng thấp dưới tán, D cây ở rìa rừng nhiều nắng">'
    + '<rect class="s-nen" width="320" height="320" rx="14"/>'
    + '<circle class="s-nang" cx="288" cy="36" r="17"/>'
    + '<rect class="s-dat" x="0" y="286" width="320" height="34"/>'
    // tán rừng + thân cây lớn + cành
    + '<ellipse class="s-tan" cx="108" cy="50" rx="108" ry="40"/><ellipse class="s-tan2" cx="44" cy="70" rx="46" ry="24"/><ellipse class="s-tan2" cx="178" cy="68" rx="50" ry="26"/>'
    + '<rect class="s-than" x="97" y="72" width="18" height="216" rx="6"/>'
    + '<path class="s-canh" d="M115 104 Q158 92 200 106"/><path class="s-canh" d="M97 112 Q62 102 30 114"/>'
    // A: cây bám trên cành
    + '<path class="s-la" d="M146 99 q-9-14 0-22 q9 8 0 22z"/><path class="s-la" d="M166 98 q-8-16 3-23 q8 10 -3 23z"/><path class="s-la" d="M184 103 q-9-12 -1-21 q9 8 1 21z"/><path class="s-la" d="M50 109 q-8-14 0-21 q9 7 0 21z"/>'
    // B: dây leo quanh thân + lá to
    + '<path class="s-day" d="M114 276 C148 246 66 222 110 192 S146 150 106 124"/>'
    + '<ellipse class="s-la" cx="136" cy="250" rx="13" ry="8" transform="rotate(-28 136 250)"/><ellipse class="s-la" cx="82" cy="226" rx="13" ry="8" transform="rotate(24 82 226)"/><ellipse class="s-la" cx="140" cy="176" rx="13" ry="8" transform="rotate(-30 140 176)"/><ellipse class="s-la" cx="84" cy="150" rx="12" ry="7" transform="rotate(26 84 150)"/>'
    // C: cây tầng thấp sát đất
    + '<path class="s-la" d="M28 288 q-10-30 12-36 q10 20 -12 36z"/><path class="s-la" d="M48 288 q-4-34 20-34 q4 22 -20 34z"/><path class="s-la" d="M70 288 q8-26 28-22 q-4 20 -28 22z"/><path class="s-la" d="M150 288 q-6-26 14-30 q8 18 -14 30z"/><path class="s-la" d="M172 288 q4-30 24-26 q0 20 -24 26z"/>'
    // D: cây rìa rừng, nhiều nắng (lá quạt)
    + '<path class="s-canh" d="M268 288 L268 206"/><path class="s-la" d="M268 206 q-34-8 -40 -44 q30 4 40 44z"/><path class="s-la" d="M268 206 q-10-30 6 -58 q14 28 -6 58z"/><path class="s-la" d="M268 206 q34-8 40 -44 q-30 4 -40 44z"/><path class="s-la" d="M268 206 q-22-22 -14 -50 q22 16 14 50z"/><path class="s-la" d="M268 206 q22-22 14 -50 q-22 16 -14 50z"/>'
    // chấm A–D
    + '<g class="s-chu"><circle cx="196" cy="80" r="11"/><text x="196" y="85">A</text><circle cx="150" cy="212" r="11"/><text x="150" y="217">B</text><circle cx="108" cy="268" r="11"/><text x="108" y="273">C</text><circle cx="232" cy="236" r="11"/><text x="232" y="241">D</text></g>'
    + '</svg>';
  return h('figure', { class: 'tv-fig' }, hinh, h('ul', { class: 'tv-chuthich' }, ...(ks || []).map(k => h('li', {}, k.bieu_tuong + ' ' + k.ten))));
}

/** Một bài: bấm tên để mở/đóng. Bài khóa chỉ hiện dòng nhắc nhẹ. */
function baiHuongDan(b, duocDoc, cc, kt, sb, mo) {
  const ten = h('summary', {}, (b.bieu_tuong ? b.bieu_tuong + ' ' : '') + b.tieu_de, duocDoc ? '' : h('span', { class: 'khoa', 'aria-label': 'Phần nâng cao' }, '🔒'));
  if (!duocDoc) return h('details', { class: 'bai bi-khoa' }, ten, h('p', { class: 'nho' }, cc.khoa || ''));
  return h('details', { class: 'bai' }, ten,
    b.gioi_thieu ? h('p', {}, ...tvChu(b.gioi_thieu)) : '',
    b.buoc ? h('ol', { class: 'buoc-hd' }, ...b.buoc.map(s => h('li', {}, s))) : '',
    ...(b.phan || []).flatMap(p => tvPhan(p, kt, sb, mo, cc.khoa)),
    b.nguon ? h('p', { class: 'nho' }, 'Nguồn: ', ...b.nguon.flatMap((n, i) => [
      i ? ' · ' : '', h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)])) : '');
}

/** Kiểu riêng của thư viện (để ở đây cho khỏi sửa giao-dien.css dùng chung). Màu lấy biến xanh lá thương hiệu. */
function thuVienKieu() {
  if (document.getElementById('kieu-thu-vien')) return;
  const s = document.createElement('style');
  s.id = 'kieu-thu-vien';
  s.textContent = '.thu-vien details.bai{border-top:1px solid var(--vien)}'
    + '.thu-vien details.bai:last-child{border-bottom:0}'
    + '.thu-vien summary{padding:11px 0;font-weight:600;cursor:pointer;list-style:none;display:flex;align-items:center;gap:8px;color:var(--xanh-dam)}'
    + '.thu-vien summary{min-height:44px;box-sizing:border-box}' // L1 16/12: vùng chạm ≥ 44px
    + '.thu-vien summary::-webkit-details-marker{display:none}'
    + '.thu-vien summary::after{content:"›";margin-left:auto;font-size:20px;line-height:1;transition:transform .2s;color:var(--nhat)}'
    + '.thu-vien details[open] summary::after{transform:rotate(90deg)}'
    + '.thu-vien .bi-khoa summary{color:var(--nhat);font-weight:500}'
    + '.thu-vien .khoa{font-size:13px;opacity:.7}'
    + '.thu-vien ol.buoc-hd{margin:4px 0 8px;padding-left:22px;line-height:1.5}'
    + '.thu-vien ol.buoc-hd li{margin:4px 0}'
    + '.thu-vien details.bai>p{margin:4px 0 8px}'
    + '.thu-vien .tv-h4{margin:12px 0 4px;font-size:15px;color:var(--xanh-dam)}'
    + '.thu-vien .tv-khoi h5{margin:12px 0 2px;font-size:15px;color:var(--xanh-dam)}'
    + '.thu-vien .tv-vd{margin:2px 0}'
    + '.thu-vien ul.tv-ds{margin:4px 0 8px;padding-left:20px;line-height:1.5}'
    + '.thu-vien ul.tv-ds li{margin:4px 0}'
    + '.thu-vien ul.tv-ds ul.tv-ds{margin:2px 0}'
    + '.thu-vien .tv-bang{overflow-x:auto;margin:6px 0 10px;-webkit-overflow-scrolling:touch}'
    + '.thu-vien .tv-bang table{border-collapse:collapse;min-width:520px;font-size:13.5px;line-height:1.4}'
    + '.thu-vien .tv-bang th,.thu-vien .tv-bang td{border:1px solid var(--vien);padding:6px 8px;text-align:left;vertical-align:top}'
    + '.thu-vien .tv-bang th{background:var(--xanh-dam);color:#fff;font-weight:600}'
    + '.thu-vien .tv-vung-hang{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}'
    + '.thu-vien .tv-vung-nut{font:inherit;padding:10px 8px;border:1.5px solid var(--xanh);border-radius:12px;background:#fff;color:var(--xanh-dam);font-weight:600;cursor:pointer}'
    + '.thu-vien .tv-vung-nut{min-height:44px}' // L1 16/12
    + '.thu-vien .tv-vung-nut[aria-pressed=true]{background:var(--xanh-dam);border-color:var(--xanh-dam);color:#fff}'
    + '.thu-vien .tv-vung-nd h5{margin:10px 0 2px;font-size:15px;color:var(--xanh-dam)}'
    + '.thu-vien .tv-fig{margin:8px 0 10px}'
    + '.thu-vien .tv-hinh svg{display:block;width:100%;max-width:360px;height:auto;margin:0 auto}'
    + '.thu-vien .tv-hinh .s-nen{fill:var(--nen);stroke:var(--vien)}'
    + '.thu-vien .tv-hinh .s-nang{fill:#f2cf5b}'
    + '.thu-vien .tv-hinh .s-dat{fill:var(--vien)}'
    + '.thu-vien .tv-hinh .s-tan{fill:var(--xanh-dam)}'
    + '.thu-vien .tv-hinh .s-tan2{fill:var(--xanh-dam);opacity:.82}'
    + '.thu-vien .tv-hinh .s-than{fill:#5b4a3a}'
    + '.thu-vien .tv-hinh .s-canh{fill:none;stroke:#5b4a3a;stroke-width:6;stroke-linecap:round}'
    + '.thu-vien .tv-hinh .s-day{fill:none;stroke:var(--xanh);stroke-width:3;stroke-linecap:round}'
    + '.thu-vien .tv-hinh .s-la{fill:var(--xanh)}'
    + '.thu-vien .tv-hinh .s-chu circle{fill:#fff;stroke:var(--xanh-dam);stroke-width:2}'
    + '.thu-vien .tv-hinh .s-chu text{fill:var(--xanh-dam);font-size:13px;font-weight:700;text-anchor:middle}'
    + '.thu-vien ul.tv-chuthich{list-style:none;margin:6px 0 0;padding:0;line-height:1.45;font-size:14px}'
    + '.thu-vien ul.tv-chuthich li{margin:3px 0}'
    + '.thu-vien .tv-nguon{margin:2px 0 8px}'
    + '.thu-vien .tv-canhbao{margin:12px 0 8px;padding:10px 12px;border-left:4px solid #d9a21b;background:#fff7e0;border-radius:8px;line-height:1.5}'
    + '.thu-vien details.tv-gap{margin:6px 0}'
    + '.thu-vien details.tv-gap>summary{border:1.5px solid var(--xanh);border-radius:12px;padding:10px 12px;color:var(--xanh-dam)}'
    // ── 08/12/2026 sâu bệnh dạng thẻ (tiền tố tvsb-) ──
    + '.thu-vien .tvsb-modau{margin:8px 0;font-size:14.5px;line-height:1.5;color:var(--xanh-dam);font-weight:600}'
    + '.thu-vien .tvsb-the{margin:8px 0;padding:12px;background:#fff;border:1px solid var(--vien);border-radius:16px;min-width:0;overflow-wrap:anywhere}'
    + '.thu-vien .tvsb-the h5{margin:0 0 6px;font-size:15px;line-height:1.3;color:var(--xanh-dam)}'
    + '.thu-vien .tvsb-dong{margin:4px 0;font-size:14px;line-height:1.5}'
    + '.thu-vien .tvsb-tri{margin:8px 0 4px;font-size:14px;font-weight:700;color:var(--xanh-dam)}'
    + '.thu-vien .tvsb-buoc{list-style:none;margin:0 0 4px;padding:0;display:flex;flex-direction:column;gap:6px}'
    + '.thu-vien .tvsb-buoc li{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45}'
    + '.thu-vien .tvsb-buoc li i{flex:none;width:24px;height:24px;border-radius:50%;background:var(--xanh-dam);color:#fff;font-style:normal;font-weight:700;font-size:12.5px;display:grid;place-items:center}'
    + '.thu-vien .tvsb-buoc li span{min-width:0;padding-top:2px}'
    + '.thu-vien details.tvsb-ng{margin:8px 0 0}'
    + '.thu-vien details.tvsb-ng>summary{cursor:pointer;font-size:13.5px;font-weight:600;color:var(--xanh);list-style:none;gap:4px}'
    + '.thu-vien details.tvsb-ng>summary::-webkit-details-marker{display:none}'
    + '.thu-vien details.tvsb-ng>summary{display:inline-flex;min-height:44px}.thu-vien details.tvsb-ng>summary::after{margin-left:2px}'
    + '.thu-vien ul.tvsb-ng-ds{margin:6px 0 0;padding-left:18px;font-size:13px;line-height:1.45}'
    + '.thu-vien ul.tvsb-ng-ds li{margin:3px 0;overflow-wrap:anywhere}.thu-vien ul.tvsb-ng-ds li a{display:flex;align-items:center;min-height:44px;box-sizing:border-box;padding:3px 0}'
    + '.thu-vien .tvsb-tt{margin:8px 0;font-size:13.5px}'
    + '.thu-vien .tv-sb-nd{margin-top:8px}'
    + '.thu-vien.tv-sb{margin-top:10px}'
    // ── 1214e mẫu A "Bầu trời mùa" (tiền tố tva-; lớp tv3/tv3-the/tv3-bai giữ cho trang-chu.js + giao-dien.css) ──
    + '.tv3{margin:12px 0}'
    + '.tva .tva-ic{font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;line-height:1;font-style:normal}'
    + '.tva-n-nuoc{--tn:#2f7fc1;--tb:#e4f1fb}.tva-n-mua{--tn:#3f6799;--tb:#e3ebf6}.tva-n-nang{--tn:#c77d00;--tb:#fff1cf}.tva-n-kho{--tn:#b0682e;--tb:#f8e8d4}.tva-n-dong{--tn:#2f87a8;--tb:#dff1f7}'
    + '.tva-n-dat{--tn:#8a5a2b;--tb:#f3e8dc}.tva-n-la{--tn:#25804a;--tb:#e3f3e2}.tva-n-tra{--tn:#6250c4;--tb:#ece8fb}.tva-n-benh{--tn:#bf4038;--tb:#fbe5e2}'
    // khung trời đầu Thư viện
    + '.tva-troi{position:relative;border-radius:28px;overflow:hidden;color:#fff;padding:18px 16px 16px;display:flex;flex-direction:column;box-shadow:0 18px 30px -22px rgba(14,60,40,.7)}'
    + '.tva-troi.co-mua{min-height:280px}.tva-troi>*:not(.tva-canh){position:relative;z-index:1}'
    + '.tva-troi h3{margin:0;color:#fff;font-size:24px;font-weight:800;letter-spacing:-.01em;text-shadow:0 1px 8px rgba(0,0,0,.18)}'
    + '.tva-gt{margin:4px 0 12px;font-size:14.5px;line-height:1.45;color:#fff;opacity:.95;text-shadow:0 1px 6px rgba(0,0,0,.2)}'
    + '.tva-tinh{margin:0 0 12px}'
    + '.tva-mua{all:unset;box-sizing:border-box;cursor:pointer;margin-top:auto;display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:20px;background:rgba(255,255,255,.9);color:var(--chu);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);-webkit-tap-highlight-color:transparent}'
    + '.tva-mua .tva-ic{flex:none;font-size:40px;width:56px;height:56px;display:grid;place-items:center;border-radius:18px;background:var(--tb)}'
    + '.tva-mua>span:nth-child(2){flex:1;min-width:0}.tva-mua small{display:inline-block;font-size:12px;font-weight:800;color:#5a4300;background:#f6d365;border-radius:999px;padding:2px 9px}'
    + '.tva-mua b{display:block;font-size:16.5px;line-height:1.25;margin:4px 0 2px;color:var(--xanh-dam)}.tva-mua em{font-style:normal;font-size:13.5px;color:var(--pb-chu-phu,#5f6f62);font-weight:600}'
    + '.tva-mua>i{font-style:normal;font-size:28px;color:var(--xanh-dam)}.tva-mua:active{transform:scale(.98)}'
    // lưới thẻ màu theo chủ đề
    + '.tva-luoi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:14px 0 0}'
    + '.tva-the{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:flex;flex-direction:column;gap:8px;padding:14px 12px 12px;border-radius:22px;background:var(--tb);min-height:150px;overflow:hidden;-webkit-tap-highlight-color:transparent;transition:transform .15s}'
    + '.tva-the::after{content:"";position:absolute;right:-26px;bottom:-34px;width:96px;height:96px;border-radius:50%;background:var(--tn);opacity:.09;pointer-events:none}'
    + '.tva-the .tva-ic{font-size:32px;width:54px;height:54px;display:grid;place-items:center;border-radius:50%;background:#fff;box-shadow:0 6px 14px -8px var(--tn)}'
    + '.tva-the b{font-size:15px;line-height:1.3;color:#1d2a22;overflow-wrap:anywhere}'
    + '.tva-the em{font-style:normal;font-size:12.5px;font-weight:700;color:var(--tn);margin-top:auto}'
    + '.tva-nhan{position:absolute;right:10px;top:12px;font-size:11.5px;font-weight:800;background:#fff;color:var(--tn);border-radius:999px;padding:2px 8px}'
    + '.tva-the.khoa{background:#efeee8}.tva-the.khoa .tva-ic{filter:grayscale(1);opacity:.6;box-shadow:none}.tva-the.khoa b{color:#7a837a}.tva-the.khoa em{color:#8a918a}'
    + '.tva-the:active{transform:scale(.97)}a.tva-the{text-decoration:none}'
    + '.tva-khoa{grid-column:1/-1;margin-top:4px;border:1.5px dashed #c9cfc3;border-radius:18px;background:#fff;padding:12px 14px;display:flex;gap:12px;align-items:flex-start}'
    + '.tva-khoa .tva-ic{font-size:26px}.tva-khoa b{display:block;color:var(--xanh-dam);font-size:15.5px;margin-bottom:2px}.tva-khoa p{margin:0;font-size:14px;line-height:1.5}'
    + '.tva-khoa.sang{animation:tvSang 1.4s ease-out}'
    + '@keyframes tvSang{0%{box-shadow:0 0 0 0 rgba(242,207,91,.9);border-color:#d9a21b}100%{box-shadow:0 0 0 14px rgba(242,207,91,0)}}'
    // trang bài
    + '.tva-dau{position:relative;border-radius:28px;overflow:hidden;color:#fff;padding:14px 16px 18px;min-height:220px;display:flex;flex-direction:column}'
    + '.tva-dau>*:not(.tva-canh){position:relative;z-index:1}'
    + '.tva-dau-mau{background:var(--tn);background:linear-gradient(160deg,var(--tn),color-mix(in srgb,var(--tn) 55%,#000))}'
    + '.tva-lui{all:unset;cursor:pointer;align-self:flex-start;min-height:44px;display:inline-flex;align-items:center;padding:0 16px;border-radius:999px;background:rgba(255,255,255,.94);color:var(--xanh-dam);font-weight:700;font-size:15px;-webkit-tap-highlight-color:transparent}'
    + '.tva-dau .tva-to{position:absolute;right:14px;top:10px;font-size:64px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.25));animation:tvaNoi 4s ease-in-out infinite}'
    + '@keyframes tvaNoi{50%{transform:translateY(-6px)}}'
    + '.tva-dau h3{margin:auto 0 8px;color:#fff;font-size:23px;line-height:1.22;font-weight:800;text-shadow:0 1px 8px rgba(0,0,0,.25)}'
    + '.tva-chip{display:flex;flex-wrap:wrap;gap:6px}.tva-chip span{font-size:13px;font-weight:700;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.9);color:#1f2a22}'
    + '.tva-gtb{margin:14px 2px 6px;font-size:16px;line-height:1.5}'
    + '.tva-buoc{list-style:none;margin:6px 0 0;padding:0;position:relative}'
    + '.tva-buoc::before{content:"";position:absolute;left:27px;top:20px;bottom:20px;border-left:2.5px dotted var(--tn);border-left-color:color-mix(in srgb,var(--tn) 45%,#fff)}'
    + '.tva-buoc li{position:relative;display:flex;gap:12px;align-items:center;padding:6px 0}'
    + '.tva-buoc li>.tva-ic{flex:none;font-size:28px;width:56px;height:56px;display:grid;place-items:center;border-radius:50%;background:var(--tb);border:2.5px solid #fff;box-shadow:0 0 0 1.5px var(--tn);box-shadow:0 0 0 1.5px color-mix(in srgb,var(--tn) 35%,#fff)}'
    + '.tva-buoc li>span:last-child{flex:1;min-width:0;background:#fff;border-radius:16px;padding:10px 12px;font-size:15.5px;line-height:1.42;border:1px solid var(--vien)}'
    + '.tva-buoc li>span:last-child>i{font-style:normal;font-weight:800;color:var(--tn);margin-right:4px}'
    // nguồn thu gọn
    + '.tva-nguon{margin:14px 0 0;background:#fff;border:1px solid var(--vien);border-radius:16px;overflow:hidden}'
    + '.tva .tva-nguon>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:6px;min-height:46px;padding:0 14px;font-weight:700;font-size:15px;color:var(--xanh-dam)}'
    + '.tva .tva-nguon>summary::-webkit-details-marker{display:none}.tva .tva-nguon>summary::after{display:none;content:none}'
    + '.tva-nguon summary small{font-weight:600;color:var(--pb-chu-phu,#6a786c)}'
    + '.tva-nguon summary i{margin-left:auto;font-style:normal;font-size:22px;transition:transform .2s}.tva-nguon[open] summary i{transform:rotate(90deg)}'
    + '.tva-nguon ul{margin:0;padding:0 14px 10px 30px;font-size:13.5px;line-height:1.5}.tva-nguon li{margin:0;overflow-wrap:anywhere}.tva-nguon a{color:var(--xanh);display:flex;align-items:center;min-height:44px;box-sizing:border-box;padding:4px 0}'
    + '.tva-nguon p{margin:6px 14px 2px;font-size:13px;font-weight:700;color:var(--pb-chu-phu,#6a786c)}'
    // bài kế tiếp
    + '.tva-ke{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;margin:12px 0 0;padding:12px 14px;border-radius:18px;background:var(--xanh-dam);color:#fff;-webkit-tap-highlight-color:transparent}'
    + '.tva-ke .tva-ic{flex:none;font-size:28px;width:44px;height:44px;display:grid;place-items:center;background:rgba(255,255,255,.14);border-radius:14px}'
    + '.tva-ke>span:nth-child(2){flex:1;min-width:0}.tva-ke small{display:block;font-size:12.5px;color:#cfe8c6;font-weight:600}.tva-ke b{display:block;font-size:15px;line-height:1.3;color:#fff}'
    + '.tva-ke>i{font-style:normal;font-size:26px}.tva-ke:active{transform:scale(.98)}'
    // cảnh trời động nhẹ (chỉ CSS)
    + '.tva-canh{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0}'
    + '.tva-c-mua{background:linear-gradient(180deg,#4f6f90,#7d99b5 55%,#a9bfd1)}.tva-c-nang{background:linear-gradient(180deg,#2a86d1,#6bb9ec 55%,#ffe7a3)}'
    + '.tva-c-kho{background:linear-gradient(180deg,#d98c45,#f0c07f 55%,#fae6bf)}.tva-c-dong{background:linear-gradient(180deg,#5f7f9b,#9db6ca 55%,#dce8f0)}'
    + '.tva-c-chung{background:radial-gradient(120% 100% at 20% 0%,#2a8a52,#0e5a2c 60%,#083b1d)}'
    + '.tva-canh .may{position:absolute;width:150px;height:46px;border-radius:40px;background:rgba(255,255,255,.75);filter:blur(1px);animation:tvaMay 18s linear infinite}'
    + '.tva-canh .may::before{content:"";position:absolute;width:70px;height:70px;border-radius:50%;background:inherit;left:28px;top:-34px}'
    + '.tva-canh .m1{top:26px;left:-40px}.tva-canh .m2{top:70px;left:55%;transform:scale(.7);opacity:.8;animation-duration:26s}'
    + '.tva-c-mua .may{background:rgba(226,234,242,.8)}'
    + '.tva-canh .giot{position:absolute;top:-20px;width:2px;height:16px;border-radius:2px;background:rgba(255,255,255,.55);animation:tvaGiot 1.1s linear infinite}'
    + '.tva-canh .mat{position:absolute;right:26px;top:22px;width:58px;height:58px;border-radius:50%;background:radial-gradient(circle,#fff6c9,#ffd23f 60%,#ffb703);box-shadow:0 0 40px 12px rgba(255,214,90,.55)}'
    + '.tva-canh .tia{position:absolute;right:-9px;top:-13px;width:128px;height:128px;border-radius:50%;background:repeating-conic-gradient(rgba(255,240,170,.45) 0 8deg,transparent 8deg 30deg);animation:tvaQuay 30s linear infinite;-webkit-mask:radial-gradient(circle,transparent 34px,#000 35px,transparent 64px);mask:radial-gradient(circle,transparent 34px,#000 35px,transparent 64px)}'
    + '.tva-canh .gio{position:absolute;left:-40%;width:45%;height:3px;border-radius:3px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.85),transparent);animation:tvaGio 4.2s ease-in-out infinite}'
    + '.tva-canh .la1,.tva-canh .la2{position:absolute;width:110px;height:150px;background:#5fae3a;opacity:.18;border-radius:50% 0 50% 0;right:-30px;bottom:-60px;transform:rotate(-24deg);animation:tvaLac 6s ease-in-out infinite}'
    + '.tva-canh .la2{right:auto;left:-40px;bottom:-80px;transform:rotate(30deg);animation-delay:-3s}'
    + '@keyframes tvaMay{from{translate:0}to{translate:120vw}}@keyframes tvaGiot{from{transform:translateY(0)}to{transform:translateY(300px)}}'
    + '@keyframes tvaQuay{to{transform:rotate(360deg)}}@keyframes tvaGio{0%{transform:translateX(0);opacity:0}30%{opacity:1}100%{transform:translateX(320%);opacity:0}}@keyframes tvaLac{50%{rotate:6deg}}'
    // máy bật "giảm chuyển động": trời đứng yên (giọt mưa, gió vẫn hiện tại chỗ), không nhấp nháy
    + '@media (prefers-reduced-motion:reduce){.tva-canh *,.tva-dau .tva-to{animation:none!important}.tva-canh .giot{transform:translateY(var(--y,80px))}.tva-canh .gio{opacity:.9;transform:translateX(120%)}.tva-khoa.sang{animation:none;border-color:#d9a21b}}'
    + '.tv3-bai.c-vao-phai{animation:ctVaoPhai 340ms var(--dc-ra) backwards}.tv3 .c-vao-trai{animation:ctVaoTrai 340ms var(--dc-ra) backwards}'
    // ── 1216e Mẫu 2 (màu theo hệ thống thiết kế: xanh rừng #0E5A2C, chồi #7CCB55, viền #E8E4D8, nền xanh nhạt #EDF5E8, vàng "sắp tới hạn" #B26200/#FDF0D8) ──
    + '.tvm2-ds{list-style:none;margin:10px 0 0;padding:0}'
    + '.tvm2-b{position:relative;padding:0 0 4px 56px;margin:14px 0 0;min-width:0}'
    + '.tvm2-b::before{content:"";position:absolute;left:21px;top:46px;bottom:-14px;width:3px;border-radius:2px;background:repeating-linear-gradient(#7CCB55 0 6px,transparent 6px 12px)}'
    + '.tvm2-ds>.tvm2-b:last-child::before,section.tvm2-b:last-of-type::before{display:none}'
    + '.tvm2-so{position:absolute;left:0;top:0;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:#0E5A2C;color:#fff;font-weight:800;font-size:18px;box-shadow:0 0 0 4px var(--pb-kem,#FBF8F1)}'
    + '.thu-vien .tvm2-tieu{margin:0 0 6px;min-height:44px;display:flex;align-items:center;font-size:18px;line-height:1.3;font-weight:800;color:#0E5A2C}'
    + '.tvm2-tieu.tvm2-trong{min-height:0;height:4px;margin:0}'
    + '.tvm2-hinh{position:relative;height:112px;border-radius:18px;background:#EDF5E8;display:flex;align-items:center;justify-content:center;gap:12px;font-size:48px;margin:0 0 8px;overflow:hidden}'
    + '.tvm2-hinh small{position:absolute;right:10px;bottom:6px;font-size:13px;color:#45564A}'
    + '.tvm2-y{background:#fff;border:1px solid #E8E4D8;border-radius:16px;padding:12px 14px;margin:0 12px 8px 0;font-size:16px;line-height:1.5;overflow-wrap:anywhere}' // 1218f: lề phải 12px (anh duyệt 18/12), thẻ không sát mép màn
    + '.tvm2-y strong{color:#0E5A2C}.tvm2-y ul.tv-ds{margin:6px 0 0}'
    + '.tvm2-y.tvm2-sao{background:#FDF0D8;border:2px solid #B26200}.tvm2-y.tvm2-sao::before{content:"⭐";float:right;font-size:20px;margin:0 0 4px 8px}'
    + '.tvm2-yb{display:flex;gap:12px;align-items:center}.tvm2-yb>span:last-child{min-width:0}'
    + '.tvm2-ic{flex:none;width:52px;height:52px;border-radius:16px;display:grid;place-items:center;font-size:30px;background:var(--tb,#EDF5E8)}'
    + '.tvm2-b .tv-khoi,.tvm2-b .tv-fig,.tvm2-b .tv-vung,.tvm2-b .tv-bang{margin-top:4px}'
    // cảnh báo an toàn thuốc nền vàng ⚠ (không thêm chữ)
    + '.thu-vien .tv-canhbao.tv-at{position:relative;margin:12px 0 4px;padding:12px 14px 12px 50px;background:#FDF0D8;border:2px solid #B26200;border-radius:14px}'
    + '.thu-vien .tv-at::before{content:"⚠️";position:absolute;left:14px;top:10px;font-size:22px;line-height:1.2}'
    + '.thu-vien .tv-at .tvsb-dong{font-size:15px;color:#1C2A1F}'
    // thẻ họ cây dọc
    + '.tvho-cg{display:grid;gap:8px;margin:6px 0 4px}.tvho-cg>div{display:flex;gap:10px;align-items:center;min-height:44px;padding:6px 12px;border-radius:14px;background:#fff;border:1px solid #E8E4D8;font-size:15px;line-height:1.35;color:#45564A}'
    + '.tvho-cg .tva-ic{font-size:22px}'
    + '.tvho-the{background:#fff;border:1px solid #E8E4D8;border-radius:20px;margin:12px 0 0;overflow:hidden;box-shadow:0 2px 10px rgba(14,90,44,.07)}'
    + '.tvho-the .ab-to .ab-nut img{aspect-ratio:auto;height:96px}.tvho-the .ab-cap{padding:0 12px}' // 1218c: câu ghi công ảnh quê gốc không sát mép thẻ
    + '.tvho-anh{height:96px;display:flex;align-items:center;justify-content:center;gap:10px;font-size:44px;background:repeating-linear-gradient(135deg,#EDF5E8 0 14px,#E3F2E1 14px 28px);border-bottom:1px dashed #7CCB55}'
    + '.tvho-noi{padding:14px 16px 16px}.thu-vien .tvho-noi h5{margin:0;font-size:18px;line-height:1.3;color:#0E5A2C}'
    + '.tvho-tb{margin:4px 0 8px;font-size:16px;line-height:1.45;color:#45564A}'
    + '.tvho-hang{display:flex;gap:10px;align-items:flex-start;margin-top:8px;font-size:16px;line-height:1.45}'
    + '.tvho-hang>.tva-ic{flex:none;width:44px;height:44px;border-radius:14px;display:grid;place-items:center;font-size:22px;background:#EDF5E8}'
    + '.tvho-hang>div{min-width:0;overflow-wrap:anywhere}.tvho-hang small{display:block;font-size:13px;font-weight:700;color:#45564A}'
    + '.tvho-ks{display:inline-flex;align-items:center;min-height:32px;padding:2px 10px;margin:4px 6px 0 0;border-radius:999px;background:#EDF5E8;color:#0E5A2C;font-weight:800}'
    + '.tvho-ghi{display:block;margin-top:4px;color:#45564A}'
    // 1218f: thẻ dọc "Chăm theo kiểu sống" (nhóm A–D), cùng kiểu thẻ họ cây
    + '.tvcs{display:grid;gap:12px;margin:6px 12px 4px 0}' // 1218f: lề phải 12px, thẻ không sát mép màn
    + '.tvcs-the{background:#fff;border:1px solid #E8E4D8;border-radius:20px;padding:14px 16px 12px;box-shadow:0 2px 10px rgba(14,90,44,.07);min-width:0}'
    + '.thu-vien .tvcs-the h5{margin:0 0 4px;font-size:18px;line-height:1.3;color:#0E5A2C}'
    + '.tvcs-hang{margin-top:8px;font-size:16px;line-height:1.45;overflow-wrap:anywhere;min-width:0}'
    + '.tvcs-hang small{display:block;font-size:13px;font-weight:700;color:#45564A}';
  document.head.append(s);
}
