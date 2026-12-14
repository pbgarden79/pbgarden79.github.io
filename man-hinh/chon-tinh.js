// CHỌN TỈNH/THÀNH CHO THỜI TIẾT (đợt 1214b; chủ shop duyệt mẫu A + câu chữ 14/12/2026). Thư viện dùng chung lựa chọn này để chọn bài theo mùa.
// - Lưu TRÊN MÁY KHÁCH (localStorage 'pb_tinh') CHỈ MÃ: mã tỉnh mới (vd 'khanh-hoa') + tên tỉnh CŨ đại diện nếu khách chọn qua vị trí / gõ tên cũ (vd 'Phan Rang').
//   KHÔNG lưu tọa độ nào: tọa độ điểm đại diện luôn tra từ noi-dung/tinh-thanh.json. Vị trí chính xác của máy (GPS) KHÔNG được ghi vào bất kỳ chỗ lưu nào (kể cả tạm):
//   nó chỉ nằm trong biến cục bộ của ctViTri để tìm điểm tỉnh cũ gần nhất rồi bỏ. Chỉ tọa độ điểm đại diện của tỉnh được gửi MET Norway lấy dự báo (như trước giờ gửi Nha Trang).
// - Dự phòng luôn là Nha Trang (CT_MAC_DINH). Thiếu file này thì hom-nay.js / trang-chu.js giữ Nha Trang cố định như cũ.
// - Danh sách: noi-dung/tinh-thanh.json (34 tỉnh/thành + 63 tỉnh cũ để đoán theo vị trí và tìm bằng tên cũ). Chữ khách thấy: noi-dung/hom-nay.json → chon_tinh.
// - Hỏi 1 lần khi mở app lần đầu (cờ 'pb_tinh_hoi'); khách bấm tên tỉnh ở đầu màn Hôm nay / chip trang chủ để đổi bất kỳ lúc nào.
// Phụ thuộc có sẵn: h() (app.js), bt() (bieu-tuong.js, thiếu thì bỏ biểu tượng), hnChu() (hom-nay.js, thiếu thì tự tải hom-nay.json). Lớp CSS: mt-* trong giao-dien.css.

const CT_KHOA = 'pb_tinh', CT_HOI = 'pb_tinh_hoi';
const CT_MAC_DINH = { ma: 'khanh-hoa', cu: '', ten: 'Nha Trang', lat: 12.24, lon: 109.19, khoa: 'moi:khanh-hoa' };
const CT_MIEN = ['bac', 'trung', 'nam'];
let _ctJson = null, _ctChu = null, _ctTam = null, _ctDangHoi = false, _ctMien = 'trung', _ctD = null;

/** Lựa chọn đang lưu trên máy: { ma, cu } (chỉ mã). Không có/hỏng → Nha Trang. Dữ liệu cũ lỡ có tọa độ/tên thì viết lại chỉ còn mã. */
function ctMa() {
  try {
    const o = JSON.parse(localStorage.getItem(CT_KHOA) || 'null');
    if (o && typeof o.ma === 'string' && /^[a-z-]{2,20}$/.test(o.ma)) {
      const s = { ma: o.ma, cu: typeof o.cu === 'string' && o.cu.length <= 30 ? o.cu : '' };
      if ('lat' in o || 'lon' in o || 'ten' in o) { try { localStorage.setItem(CT_KHOA, JSON.stringify(s)); } catch (e) { /* bỏ qua */ } }
      return s;
    }
  } catch (e) { /* hỏng → mặc định */ }
  return { ma: CT_MAC_DINH.ma, cu: '' };
}
/** Khóa nhận dạng lựa chọn (dùng cho bộ nhớ tạm thời tiết và để biết khách vừa đổi tỉnh): theo mã, không phải tọa độ. */
const ctKhoa = () => { const s = ctMa(); return s.cu ? 'cu:' + s.cu : 'moi:' + s.ma; };
const ctLaKhanhHoa = () => ctMa().ma === 'khanh-hoa';

/** Từ mã → tỉnh + điểm lấy dự báo + nhãn (tra trong danh sách D). Mã lạ → Nha Trang. Điểm tỉnh cũ chỉ dùng khi khác điểm của tỉnh mới. */
function ctDung(D, s) {
  const m = D.moi.find(x => x.ma === s.ma);
  if (!m) return CT_MAC_DINH;
  const c = s.cu && D.cu.find(x => x[0] === s.cu && x[1] === m.ma);
  if (c && (c[2] !== m.lat || c[3] !== m.lon)) return { ma: m.ma, cu: c[0], ten: m.ten, lat: c[2], lon: c[3], khoa: 'cu:' + c[0] };
  return { ma: m.ma, cu: '', ten: m.ghi || m.ten, lat: m.lat, lon: m.lon, khoa: 'moi:' + m.ma }; // nhãn "Nha Trang" chỉ ở điểm mặc định của Khánh Hòa
}
/** Tỉnh đang chọn kèm tọa độ điểm đại diện (tra từ tinh-thanh.json). Không tải được danh sách → Nha Trang (khóa 'moi:khanh-hoa' khớp tọa độ thật đang dùng). */
const ctTinh = () => ctTai().then(D => ctDung(D, ctMa())).catch(() => CT_MAC_DINH);
/** Tên hiển thị đồng bộ (cần danh sách đã tải; chưa tải thì chỉ biết tên mặc định). */
const ctNhan = () => (_ctD ? ctDung(_ctD, ctMa()).ten : (ctMa().ma === CT_MAC_DINH.ma && !ctMa().cu ? CT_MAC_DINH.ten : ''));

/** Lưu lựa chọn (chỉ mã) + báo cho Hôm nay / trang chủ vẽ lại. */
function ctGhi(s) {
  try { localStorage.setItem(CT_KHOA, JSON.stringify({ ma: s.ma, cu: s.cu || '' })); } catch (e) { /* đầy/chế độ riêng tư: vẫn đổi cho lần này */ }
  document.dispatchEvent(new CustomEvent('tinh-doi'));
}

const ctTai = () => (_ctJson = _ctJson || fetch('/noi-dung/tinh-thanh.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('tinh-thanh ' + r.status); return r.json(); }).then(D => (_ctD = D)).catch(e => { _ctJson = null; throw e; }));
const ctChu = () => (typeof hnChu === 'function' ? hnChu() : (_ctChu = _ctChu || fetch('/noi-dung/hom-nay.json', { cache: 'no-cache' }).then(r => r.json()))).then(c => c.chon_tinh);
const ctBoDau = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const ctIc = (ten, lop) => (typeof bt === 'function' ? bt(ten, false, lop || 'bt-nut') : '');

function ctKm(a, b, c, d) {
  const p = Math.PI / 180, x = Math.sin((c - a) * p / 2), y = Math.sin((d - b) * p / 2);
  return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(a * p) * Math.cos(c * p) * y * y));
}

/** Điểm tỉnh CŨ gần vị trí (lat, lon) nhất. Xa hơn 300 km (khách ở nước ngoài) → null. lat/lon chỉ là tham số của hàm này, không được lưu đâu cả. */
function ctGanNhat(D, lat, lon) {
  let tot = null;
  D.cu.forEach(c => { const km = ctKm(lat, lon, c[2], c[3]); if (!tot || km < tot.km) tot = { c, km }; });
  return tot && tot.km <= 300 ? tot : null;
}

/** Chọn: m = tỉnh mới, c = điểm tỉnh cũ (mảng của D.cu) hoặc null = điểm đại diện của tỉnh mới. Chỉ lưu mã. */
function ctChon(m, c) {
  try { localStorage.setItem(CT_HOI, '1'); } catch (e) { /* bỏ qua */ }
  ctDong();
  ctGhi({ ma: m.ma, cu: c && (c[2] !== m.lat || c[3] !== m.lon) ? c[0] : '' });
}

// ───────────── tấm đáy (riêng của file này, không dùng chung tc-tam của trang chủ) ─────────────
function ctDong() { document.querySelectorAll('.mt-man,.mt-tam').forEach(e => e.classList.remove('mo')); if (_ctTam) _ctTam.classList.remove('dang-tim'); }
function ctMoTam(...noi) {
  let man = document.querySelector('.mt-man');
  if (!man) {
    man = h('div', { class: 'mt-man' });
    _ctTam = h('div', { class: 'mt-tam', role: 'dialog', 'aria-modal': 'true' });
    document.body.append(man, _ctTam);
    man.onclick = ctDong;
    document.addEventListener('keydown', e => { if (e.key === 'Escape') ctDong(); });
  }
  _ctTam.className = 'mt-tam';
  _ctTam.replaceChildren(...noi);
  void _ctTam.offsetWidth; // chốt trạng thái ẩn trước rồi mới thêm 'mo' → tấm trượt lên (không phụ thuộc requestAnimationFrame, tab nền vẫn mở được)
  man.classList.add('mo'); _ctTam.classList.add('mo');
  return _ctTam;
}
function ctBao(chu) {
  let b = document.querySelector('.mt-bao');
  if (!b) { b = h('div', { class: 'mt-bao', role: 'status' }); document.body.append(b); }
  b.textContent = chu; b.classList.add('mo');
  clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('mo'), 5000);
}

// ───────────── dùng vị trí của máy ─────────────
/** Xin vị trí MỘT LẦN (chỉ khi khách bấm nút) → tìm điểm tỉnh cũ gần nhất → chỉ lưu MÃ của tỉnh. Tọa độ máy chỉ nằm trong biến cục bộ `p`, không lưu, không gửi, không ghi log. */
function ctViTri(nut) {
  ctChu().then(C => {
    const loi = () => { if (nut) { nut.classList.remove('dang'); nut.removeAttribute('aria-busy'); } ctBao(C.tu_choi); ctMoChon(); };
    if (!navigator.geolocation) return loi();
    if (nut) { nut.classList.add('dang'); nut.setAttribute('aria-busy', 'true'); }
    navigator.geolocation.getCurrentPosition(p => {
      ctTai().then(D => {
        const g = ctGanNhat(D, p.coords.latitude, p.coords.longitude);
        const m = g && D.moi.find(x => x.ma === g.c[1]);
        if (!m) return loi();
        ctChon(m, g.c);
      }).catch(loi);
    }, loi, { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 }); // maximumAge 0: không dùng lại vị trí cũ của trình duyệt
  }).catch(() => {});
}

// ───────────── tấm chọn tỉnh ─────────────
/** Danh sách kết quả khi khách gõ: tên tỉnh mới (hoặc nhãn "Nha Trang") + tên tỉnh cũ / thành phố cũ → mỗi dòng kèm điểm tỉnh cũ (c) để lấy dự báo. */
function ctTim(D, q) {
  const k = ctBoDau(q).trim(), kq = [], co = new Set();
  // điểm tỉnh cũ trùng điểm đại diện của tỉnh mới (vd "Nha Trang" = điểm Khánh Hòa) → cùng một dòng, không hiện 2 lần (sửa 1214c)
  const them = (m, c, gom) => { const rieng = c && (c[2] !== m.lat || c[3] !== m.lon); const id = m.ma + '|' + (rieng ? c[2] + ',' + c[3] : ''); if (!co.has(id)) { co.add(id); kq.push({ m, c, gom }); } };
  D.moi.forEach(m => { if (ctBoDau(m.ten).includes(k) || (m.ghi && ctBoDau(m.ghi).includes(k))) them(m, null, ''); });
  D.cu.forEach(c => {
    const m = D.moi.find(x => x.ma === c[1]);
    if (!m) return;
    const goi = [c[0], c[4]].find((t, i) => t && (i === 0 ? t !== m.ten : t !== c[0]) && ctBoDau(t).includes(k));
    if (goi) them(m, c, goi);
  });
  return kq;
}

function ctMoChon() {
  Promise.all([ctTai(), ctChu()]).then(([D, C]) => {
    const hien = ctMa();
    const o = (m, c, gom) => {
      const cu = c && (c[2] !== m.lat || c[3] !== m.lon) ? c[0] : '';
      const dang = hien.ma === m.ma && (!c || hien.cu === cu); // dòng tỉnh mới: đúng tỉnh là đủ; dòng "gồm …": đúng cả điểm tỉnh cũ
      const phu = gom ? C.gom.replace('{ten}', gom) : (!c && m.ghi ? m.ghi : '');
      const b = h('button', { type: 'button', class: 'mt-o', 'aria-pressed': String(dang) }, h('span', {}, m.ten, phu ? h('small', {}, phu) : ''), dang ? ctIc('viec', 'mt-tich') : '');
      b.onclick = () => ctChon(m, c);
      return b;
    };
    const luoi = h('div', { class: 'mt-luoi' });
    const ve = q => {
      const k = (q || '').trim();
      luoi.replaceChildren(...(k ? (() => { const kq = ctTim(D, k); return kq.length ? kq.map(r => o(r.m, r.c, r.gom)) : [h('p', { class: 'mt-trong' }, C.khong_thay)]; })()
        : D.moi.filter(m => m.mien === _ctMien).map(m => o(m, null, ''))));
    };
    const tim = h('input', { type: 'search', placeholder: C.tim, 'aria-label': C.tim, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' });
    const nutVt = h('button', { type: 'button', class: 'mt-vitri' }, h('i', {}, ctIc('ghim', 'bt-nut')), h('span', {}, h('b', {}, C.vi_tri), h('small', {}, C.vi_tri_phu)));
    nutVt.onclick = () => ctViTri(nutVt);
    const mien = h('div', { class: 'mt-mien', role: 'tablist' }, CT_MIEN.map(k => {
      const b = h('button', { type: 'button', role: 'tab', 'aria-selected': String(k === _ctMien) }, C.mien[k]);
      b.onclick = () => { _ctMien = k; mien.querySelectorAll('button').forEach(x => x.setAttribute('aria-selected', String(x === b))); ve(''); };
      return b;
    }));
    const tam = ctMoTam(h('h3', {}, C.tieu_de), h('div', { class: 'mt-tim' }, ctIc('tim', 'bt-nut'), tim), nutVt, mien, luoi);
    // đang gõ: ẩn nút vị trí + tab miền để kết quả không bị bàn phím che
    tim.onfocus = () => tam.classList.add('dang-tim');
    tim.onblur = () => { if (!tim.value) tam.classList.remove('dang-tim'); };
    tim.oninput = () => { ve(tim.value); mien.style.opacity = tim.value ? '.4' : ''; };
    ve('');
    // chọn sẵn tab miền của tỉnh đang xem
    const ht = D.moi.find(m => m.ma === hien.ma);
    if (ht && ht.mien !== _ctMien) { _ctMien = ht.mien; mien.querySelectorAll('button').forEach((x, i) => x.setAttribute('aria-selected', String(CT_MIEN[i] === _ctMien))); ve(''); }
  }).catch(() => { /* không tải được danh sách: giữ tỉnh đang xem */ });
}

// ───────────── nút tên tỉnh ở đầu màn Hôm nay ─────────────
/** Nút "📍 Nha Trang ⌄" (thay chip cố định). Chữ tên tỉnh tự đổi khi khách chọn tỉnh khác. */
function ctNut() {
  const ten = h('span', { class: 'mt-ten' }, ctNhan());
  const b = h('button', { type: 'button', class: 'mt-nut' }, ctIc('ghim', 'bt-nut'), ten, ctIc('toi', 'bt-nut mt-mui'));
  ctChu().then(C => b.setAttribute('aria-label', C.tieu_de)).catch(() => {});
  ctTai().then(() => { ten.textContent = ctNhan(); }).catch(() => { if (!ten.textContent) ten.textContent = CT_MAC_DINH.ten; });
  b.onclick = () => ctMoChon();
  document.addEventListener('tinh-doi', function dung() { if (!b.isConnected) return document.removeEventListener('tinh-doi', dung); ten.textContent = ctNhan(); });
  return b;
}

// ───────────── hỏi 1 lần khi mở app lần đầu ─────────────
/** Gọi từ màn Hôm nay / trang chủ. Chờ màn mở đầu (logo) chạy xong rồi hiện thẻ hỏi; chỉ 1 lần trên mỗi máy (cờ đặt lúc thẻ thật sự hiện). Có tỉnh rồi hoặc đã hỏi rồi thì thôi. */
function ctHoiLanDau() {
  try {
    if (_ctDangHoi || localStorage.getItem(CT_KHOA) || localStorage.getItem(CT_HOI)) return;
    if (/[?&](chu|cay)=/.test(location.search)) return; // chủ shop đăng nhập / xem thử loại cây
  } catch (e) { return; } // máy không nhớ được → không hỏi (hỏi cũng không lưu được)
  _ctDangHoi = true;
  let lan = 0;
  const cho = setInterval(() => {
    if (document.querySelector('.md-mo') && ++lan < 25) return; // màn mở đầu còn chạy (tối đa ~7 giây)
    clearInterval(cho);
    Promise.all([ctTai(), ctChu()]).then(([, C]) => {
      try { localStorage.setItem(CT_HOI, '1'); } catch (e) { return; } // đặt cờ đúng lúc thẻ hiện: dù khách tắt bằng cách nào cũng không hỏi lại
      const vt = h('button', { type: 'button', class: 'mt-nut-to xanh' }, ctIc('ghim', 'bt-nut'), C.vi_tri);
      vt.onclick = () => ctViTri(vt);
      const chon = h('button', { type: 'button', class: 'mt-nut-to vien' }, C.hoi_chon);
      chon.onclick = () => { ctDong(); setTimeout(() => ctMoChon(), 330); };
      const sau = h('button', { type: 'button', class: 'mt-sau' }, C.hoi_sau);
      sau.onclick = ctDong;
      ctMoTam(h('div', { class: 'mt-hoi' }, h('h3', {}, C.hoi_tieu_de), h('p', {}, C.hoi_noi_dung), vt, chon, sau));
    }).catch(() => {}).then(() => { _ctDangHoi = false; });
  }, 300);
}
