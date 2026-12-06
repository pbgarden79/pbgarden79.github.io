// THƯ VIỆN HƯỚNG DẪN: bài ngắn trong noi-dung/huong-dan.json (sửa chữ ở đó, không cần đụng code).
// Bài "mien_phi": true → ai cũng đọc. Bài khác → mở khi còn hạn nâng cao 7 ngày hoặc gói; chưa mở thì chỉ hiện tên + 🔒,
// bấm vào mới hiện 1 dòng nhắc nhẹ (không bật cửa sổ, không làm phiền).
// Lối vào: app.js gọi theThuVien(conHan) ở trang chủ và cuối trang cây.
//   conHan = true/false nếu đã biết hạn; bỏ trống = tự hỏi máy chủ (chỉ khi máy đã có phiên).
function theThuVien(conHan) {
  thuVienKieu();
  const the = h('section', { class: 'the thu-vien' }, h('h3', {}, BTT('📚 Thư viện hướng dẫn')), h('p', { class: 'nho' }, 'Đang tải…'));
  const hoiHan = conHan !== undefined ? Promise.resolve(!!conHan)
    : docPhien() ? goiHam('han_su_dung', {}, false).then(r => !!(r.ok && r.data && r.data >= homNay())).catch(() => false)
    : Promise.resolve(false);
  // kien-thuc.json (07/12/2026): dữ liệu cho các bài có "du_lieu" (kiểu sống, bảng họ…). Tải lỗi thì chỉ các bài đó thiếu phần ấy, thư viện vẫn chạy.
  const hoiKT = fetch('/noi-dung/kien-thuc.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({}));
  Promise.all([fetch('/noi-dung/huong-dan.json', { cache: 'no-cache' }).then(r => r.json()), hoiHan, hoiKT]).then(([hd, mo, kt]) => {
    const cc = hd.cau_chu || {};
    the.textContent = '';
    the.append(h('h3', {}, BTT(cc.tieu_de || '📚 Thư viện hướng dẫn')), cc.gioi_thieu ? h('p', { class: 'nho' }, cc.gioi_thieu) : '',
      ...(hd.bai || []).map(b => baiHuongDan(b, mo || b.mien_phi, cc, kt)));
  }).catch(() => the.remove());
  return the;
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
    h('tbody', {}, ...hang.map(r => h('tr', {}, ...r.map(o => h('td', {}, ...tvChu(o))))))));
}

/** Một phần của bài: tiêu đề nhỏ, danh sách ý, hoặc khối dữ liệu lấy từ kien-thuc.json. */
function tvPhan(p, kt) {
  const ra = [];
  if (p.tieu_de) ra.push(h('h4', { class: 'tv-h4' }, p.tieu_de));
  if (p.y) ra.push(tvDanhSach(p.y));
  const ks = (kt && kt.kieu_song) || [];
  if (p.du_lieu === 'kieu_song') ks.forEach(k => ra.push(h('div', { class: 'tv-khoi' },
    h('h5', {}, k.bieu_tuong + ' ' + k.ten), tvDanhSach(k.mo_ta), h('p', { class: 'nho tv-vd' }, 'Ví dụ:'), tvDanhSach(k.vi_du))));
  else if (p.du_lieu === 'cham_kieu_song' && ks.length) {
    const cot = ks.map(k => k.bieu_tuong + ' ' + k.ten.split('(')[0].trim());
    ra.push(tvBang(['Yếu tố'].concat(cot), (kt.cham_cot || []).map(([kh, ten]) => [ten].concat(ks.map(k => (k.cham || {})[kh] || '')))));
  } else if (p.du_lieu === 'ho' && kt && kt.ho) ra.push(tvBang(kt.ho.cot, kt.ho.hang));
  return ra;
}

/** Một bài: bấm tên để mở/đóng. Bài khóa chỉ hiện dòng nhắc nhẹ. */
function baiHuongDan(b, duocDoc, cc, kt) {
  const ten = h('summary', {}, (b.bieu_tuong ? b.bieu_tuong + ' ' : '') + b.tieu_de, duocDoc ? '' : h('span', { class: 'khoa', 'aria-label': 'Phần nâng cao' }, '🔒'));
  if (!duocDoc) return h('details', { class: 'bai bi-khoa' }, ten, h('p', { class: 'nho' }, cc.khoa || ''));
  return h('details', { class: 'bai' }, ten,
    b.gioi_thieu ? h('p', {}, ...tvChu(b.gioi_thieu)) : '',
    b.buoc ? h('ol', { class: 'buoc-hd' }, ...b.buoc.map(s => h('li', {}, s))) : '',
    ...(b.phan || []).flatMap(p => tvPhan(p, kt)),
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
    + '.thu-vien .tv-bang th{background:var(--xanh-dam);color:#fff;font-weight:600}';
  document.head.append(s);
}
