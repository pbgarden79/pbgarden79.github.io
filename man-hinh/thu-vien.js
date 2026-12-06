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
  else if (p.du_lieu === 'hinh_4_tang') ra.push(tvHinhTang(ks));
  else if (p.du_lieu === 'vung' && kt && kt.vung) ra.push(tvVung(kt.vung));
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
    + '.thu-vien .tv-bang th{background:var(--xanh-dam);color:#fff;font-weight:600}'
    + '.thu-vien .tv-vung-hang{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}'
    + '.thu-vien .tv-vung-nut{font:inherit;padding:10px 8px;border:1.5px solid var(--xanh);border-radius:12px;background:#fff;color:var(--xanh-dam);font-weight:600;cursor:pointer}'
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
    + '.thu-vien ul.tv-chuthich li{margin:3px 0}';
  document.head.append(s);
}
