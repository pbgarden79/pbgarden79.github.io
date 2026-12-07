// THƯ VIỆN HƯỚNG DẪN: bài ngắn trong noi-dung/huong-dan.json (sửa chữ ở đó, không cần đụng code).
// Bài "mien_phi": true → ai cũng đọc. Bài khác → mở khi còn hạn nâng cao 7 ngày hoặc gói; chưa mở thì chỉ hiện tên + 🔒,
// bấm vào mới hiện 1 dòng nhắc nhẹ (không bật cửa sổ, không làm phiền).
// Lối vào: app.js gọi theThuVien(conHan) ở trang chủ và cuối trang cây.
//   conHan = true/false nếu đã biết hạn; bỏ trống = tự hỏi máy chủ (chỉ khi máy đã có phiên).
function theThuVien(conHan) {
  thuVienKieu();
  const the = h('section', { class: 'thu-vien tv3' }, h('h3', {}, BTT('📚 Thư viện hướng dẫn')), h('p', { class: 'nho' }, 'Đang tải…'));
  const hoiHan = conHan !== undefined ? Promise.resolve(!!conHan)
    : docPhien() ? goiHam('han_su_dung', {}, false).then(r => !!(r.ok && r.data && r.data >= homNay())).catch(() => false)
    : Promise.resolve(false);
  // kien-thuc.json (07/12/2026): dữ liệu cho các bài có "du_lieu" (kiểu sống, bảng họ…). Tải lỗi thì chỉ các bài đó thiếu phần ấy, thư viện vẫn chạy.
  const hoiKT = fetch('/noi-dung/kien-thuc.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({}));
  const hoiSB = tvSauBenhJson();
  Promise.all([fetch('/noi-dung/huong-dan.json', { cache: 'no-cache' }).then(r => r.json()), hoiHan, hoiKT, hoiSB]).then(([hd, mo, kt, sb]) => {
    const cc = hd.cau_chu || {};
    the.textContent = '';
    // Hướng C "Vườn sống" (đợt 3, 08/12/2026, anh duyệt mẫu): lưới thẻ bài 2 cột → chạm bài thì màn bài trượt vào từ phải, "‹ Thư viện" trượt về.
    const vung = h('div', {});
    the.append(vung);
    const veLuoi = lui => {
      const nhac = h('p', { class: 'tv3-nhac nho', hidden: '' }, cc.khoa || '');
      // Hoàn thiện tổng thể đợt 1: thẻ đầu Thư viện dẫn sang "Cây nhà mình qua 4 mùa" (chỉ trong tab Thêm của máy đã kích hoạt; chữ = tiêu đề đã duyệt 07/12)
      const theMua = document.body.classList.contains('co-tab') && typeof hdmDuLieu === 'function' ? h('a', { class: 'tv3-the ht-tv-mua hv-vao', href: '#them/bon-mua', style: '--i:0', onclick: e => { e.preventDefault(); location.hash = 'them/bon-mua'; } },
        h('div', { class: 'tv3-anh' }, h('span', { class: 'hv-lay' }, typeof bt === 'function' ? bt('nang') : '')), h('b', {}, 'Cây nhà mình qua 4 mùa')) : '';
      const luoi = h('div', { class: 'tv3-luoi' }, theMua, ...(hd.bai || []).map((b, k) => {
        const kh = !(mo || b.mien_phi);
        const t = h('button', { type: 'button', class: 'tv3-the hv-vao' + (kh ? ' khoa-the' : ''), style: '--i:' + Math.min(k, 7) },
          h('div', { class: 'tv3-anh' }, h('span', { class: kh ? '' : 'hv-lay' }, tvIcon(b.bieu_tuong)),
            kh ? h('span', { class: 'tv3-kh', 'aria-label': 'Phần nâng cao' }, '🔒') : ''),
          h('b', {}, b.tieu_de));
        t.onclick = () => { // bài khóa: chỉ hiện 1 dòng nhắc nhẹ như cũ
          if (kh) { nhac.hidden = false; nhac.scrollIntoView({ block: 'center', behavior: lui === 0 ? 'auto' : 'smooth' }); return; }
          veBai(b);
        };
        return t;
      }));
      const dau = h('div', { class: 'tv3-xanh' }, h('h3', {}, BTT(cc.tieu_de || '📚 Thư viện hướng dẫn')),
        cc.gioi_thieu ? h('p', {}, cc.gioi_thieu) : '');
      vung.replaceChildren(h('div', { class: lui ? 'c-vao-trai' : '' }, dau, luoi, nhac));
    };
    const veBai = b => {
      const quay = h('button', { type: 'button', class: 'tv3-lui' }, '‹ Thư viện');
      quay.onclick = () => { veLuoi(1); the.scrollIntoView({ block: 'start' }); };
      const noi = [
        b.gioi_thieu ? h('p', { class: 'tv3-gt' }, ...tvChu(b.gioi_thieu)) : '',
        b.buoc ? h('ol', { class: 'tv3-buoc' }, ...b.buoc.map((s, k) => h('li', { class: 'hv-vao', style: '--i:' + (k + 1) }, h('i', {}, String(k + 1)), h('span', {}, s)))) : '',
        ...(b.phan || []).flatMap(p => tvPhan(p, kt, sb, mo, cc.khoa)),
        b.nguon ? h('p', { class: 'nho' }, 'Nguồn: ', ...b.nguon.flatMap((n, i) => [
          i ? ' · ' : '', h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)])) : ''];
      vung.replaceChildren(h('div', { class: 'tv3-bai c-vao-phai' },
        h('div', { class: 'tv3-bai-anh' }, quay, h('span', { class: 'hv-lay' }, tvIcon(b.bieu_tuong))),
        h('div', { class: 'tv3-tam' }, h('div', { class: 'c-tay' }), h('h3', {}, b.tieu_de), ...noi)));
      the.scrollIntoView({ block: 'start' });
    };
    veLuoi(0);
  }).catch(() => the.remove());
  return the;
}

/** Biểu tượng nét cho thẻ bài (từ emoji đầu `bieu_tuong` trong huong-dan.json); không có thì lá. */
const TV_BT = { '💧': 'nuoc', '🌧': 'mua', '☀': 'nang', '🧪': 'phan', '🪴': 'chau', '🍃': 'la', '🌳': 'la', '📖': 'sach', '🏡': 'nha', '🗺': 'goc', '🛡': 'an', '🐛': 'kham' };
function tvIcon(e) {
  const k = Array.from(e || '')[0], n = TV_BT[k] || 'la';
  return typeof bt === 'function' ? bt(n) : h('span', {}, e || '🌿');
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

/** Thẻ dọc cho 1 bệnh / 1 sâu: nhận biết, (vì sao), cách trị đủ bước (thiếu thì dùng xử lý cũ), ghi thêm, nguồn gập. */
function tvsbThe(x, nhanTri, nhanNguon) {
  const dong = (nhan, chu) => chu ? h('p', { class: 'tvsb-dong' }, h('strong', {}, nhan + ': '), ...tvChu(chu)) : '';
  return h('div', { class: 'tvsb-the' },
    h('h5', {}, (x.bieu_tuong || '') + ' ' + x.ten),
    dong('Nhận biết', x.nhan_biet), dong('Vì sao', x.vi_sao),
    x.cach_tri && x.cach_tri.length ? h('div', {}, h('p', { class: 'tvsb-tri' }, nhanTri + ':'), tvsbBuoc(x.cach_tri)) : dong('Xử lý', x.xu_ly),
    ...(x.ghi_them || []).map(g => h('p', { class: 'tvsb-dong' }, ...tvChu(g))),
    tvsbNguon(x.nguon, nhanNguon));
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
      r.cach_dung ? h('p', { class: 'tvsb-dong' }, h('strong', {}, (t.cach_dung_nhan || 'Cách dùng') + ': '), r.cach_dung) : '')), soTT()]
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
    ra.push(tvBang(['Yếu tố'].concat(cot), (kt.cham_cot || []).map(([kh, ten]) => [ten].concat(ks.map(k => (k.cham || {})[kh] || '')))));
  } else if (p.du_lieu === 'ho' && kt && kt.ho) ra.push(tvBang(kt.ho.cot, kt.ho.hang));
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
    + '.thu-vien details.tvsb-ng>summary{display:inline-flex}.thu-vien details.tvsb-ng>summary::after{margin-left:2px}'
    + '.thu-vien ul.tvsb-ng-ds{margin:6px 0 0;padding-left:18px;font-size:13px;line-height:1.45}'
    + '.thu-vien ul.tvsb-ng-ds li{margin:3px 0;overflow-wrap:anywhere}'
    + '.thu-vien .tvsb-tt{margin:8px 0;font-size:13.5px}'
    + '.thu-vien .tv-sb-nd{margin-top:8px}'
    + '.thu-vien.tv-sb{margin-top:10px}'
    // ── hướng C đợt 3: lưới thẻ bài + màn bài ──
    + '.tv3{margin:12px 0}'
    + '.tv3-xanh{position:relative;overflow:hidden;border-radius:24px;padding:16px 16px 56px;color:#fff;background:radial-gradient(120% 90% at 20% 0%,#1d7a45,#0e5a2c 55%,#083b1d)}'
    + '.tv3-xanh h3{margin:0 0 4px;font-size:20px;font-weight:800;color:#fff}.tv3-xanh p{margin:0;font-size:13.5px;color:#d8ecd9}'
    + '.tv3-luoi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:-40px 0 0;position:relative;z-index:1}'
    + '.tv3-the{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;background:#fff;border:1px solid var(--vien);border-radius:20px;overflow:hidden;box-shadow:0 8px 20px -14px rgba(15,90,46,.5);-webkit-tap-highlight-color:transparent;transition:transform var(--td-nhanh) var(--dc-nay)}'
    + '.tv3-the:active{transform:scale(.97)}'
    + '.tv3-anh{position:relative;aspect-ratio:4/3;display:grid;place-items:center;background:linear-gradient(160deg,#e5f4e4,#cfe8c6);color:var(--xanh-dam);overflow:hidden}'
    + '.tv3-anh::before{content:"";position:absolute;width:90px;height:110px;right:-22px;bottom:-30px;background:#5fae3a;opacity:.14;border-radius:50% 0 50% 0;transform:rotate(-20deg)}'
    + '.tv3-anh .bt{width:auto;height:auto;background:none;color:inherit}.tv3-anh svg{width:46px;height:46px}'
    + '.tv3-kh{position:absolute;right:8px;top:8px;background:rgba(255,255,255,.9);border-radius:999px;font-size:12px;padding:2px 7px}'
    + '.tv3-the b{display:block;font-size:14px;line-height:1.3;padding:10px 12px 12px;color:var(--chu)}'
    + '.tv3-the.khoa-the .tv3-anh{background:linear-gradient(160deg,#eeeee6,#e0e0d4);color:#8a9387}.tv3-the.khoa-the b{color:var(--nhat);font-weight:600}'
    + '.tv3-nhac{background:#fff;border:1px solid var(--vien);border-radius:16px;padding:12px 14px;line-height:1.5;margin:12px 0 0}.tv3-nhac[hidden]{display:none}'
    + '.tv3-bai{border-radius:24px;overflow:hidden}'
    + '.tv3-bai-anh{position:relative;height:190px;display:grid;place-items:center;background:radial-gradient(120% 100% at 30% 0%,#2a8a52,#0e5a2c 60%,#083b1d);color:#fff;overflow:hidden}'
    + '.tv3-bai-anh .bt{background:none;color:#fff;width:auto;height:auto}.tv3-bai-anh svg{width:72px;height:72px}'
    + '.tv3-lui{all:unset;cursor:pointer;position:absolute;top:12px;left:12px;z-index:2;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,.92);color:var(--xanh-dam);font-size:14px;font-weight:700}'
    + '.tv3-tam{position:relative;z-index:1;margin-top:-28px;background:var(--pb-kem,#f7f4ea);border-radius:28px 28px 24px 24px;padding:10px 14px 18px;animation:tamLen 560ms var(--dc-ra) 120ms both}'
    + '.tv3-tam h3{margin:6px 0 6px;font-size:20px;line-height:1.25;color:var(--xanh-dam)}'
    + '.tv3-gt{font-size:14.5px;line-height:1.5;margin:0 0 10px}'
    + '.tv3-buoc{list-style:none;margin:0 0 10px;padding:0;display:flex;flex-direction:column;gap:8px}'
    + '.tv3-buoc li{display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid var(--vien);border-radius:16px;padding:11px 12px;font-size:14.5px;line-height:1.5}'
    + '.tv3-buoc li i{flex:none;width:28px;height:28px;border-radius:50%;background:var(--xanh-dam);color:#fff;font-style:normal;font-weight:700;font-size:13px;display:grid;place-items:center}'
    + '.tv3-bai.c-vao-phai{animation:ctVaoPhai 340ms var(--dc-ra) backwards}.tv3 .c-vao-trai{animation:ctVaoTrai 340ms var(--dc-ra) backwards}';
  document.head.append(s);
}
