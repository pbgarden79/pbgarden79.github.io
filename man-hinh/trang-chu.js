// TRANG CHỦ MỚI – hướng A "Cửa vườn" (anh Duy chọn + duyệt chữ 08/12/2026).
// File này chỉ được dùng khi app.js có dòng:  if (typeof veTrangChu === 'function') return veTrangChu(goc, nd);
// (nhánh !ma của veTrangCu). Chưa có dòng đó thì file nằm im, trang cũ giữ nguyên. Chữ: đúng bản đã duyệt, không thêm chữ mới.
// Phụ thuộc có sẵn (thiếu thì bỏ phần đó, không lỗi): h(), gcMo (Góc cây), vpMo (Vườn cây), theThuVien (Thư viện), manHinhVuon, layThoiTiet (hom-nay.js).
const TC_SCRIPT = (document.currentScript && document.currentScript.src) || '';
const TC_V = (TC_SCRIPT.match(/\?v=([\w-]+)/) || [])[1];
const tcLink = f => '/' + f + (TC_V ? '?v=' + TC_V : '');
const tcGiam = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

// 4 cây có ảnh thật của shop (ảnh nhỏ 400 px cho dải, ảnh 800 px khi xem lớn); cây còn lại dùng hình vẽ
const TC_ANH = {}; // 18/12/2026 anh duyệt "tạm ẩn": 4 ảnh lấy trên mạng (Monstera Albo, Pink Princess, Gloriosum, Mamei) tạm bỏ, dùng tranh vẽ có sẵn bên dưới. Muốn dùng ảnh thật của shop: thêm lại 'khóa-cây': 'tên-file' ở đây.
const TC_VE = { 'philodendron-ring-of-fire': 'cay-ring-of-fire', 'philodendron-white-knight': 'cay-white-knight', 'philodendron-paraiso-verde': 'cay-paraiso-verde',
  'platycerium-tai-huou': 'cay-platycerium-tai-huou', 'monstera-siam-mint': 'cay-monstera-siam-mint', 'philodendron-melano-orange-variegated': 'cay-melano-orange-variegated',
  'monstera-albo': 'cay-monstera-albo', 'philodendron-pink-princess': 'cay-pink-princess', 'philodendron-gloriosum': 'cay-gloriosum', 'philodendron-mamei': 'cay-mamei' };
const TC_THU_TU = ['monstera-albo', 'philodendron-pink-princess', 'philodendron-gloriosum', 'philodendron-mamei', 'philodendron-ring-of-fire', 'philodendron-white-knight', 'philodendron-paraiso-verde', 'platycerium-tai-huou', 'monstera-siam-mint', 'philodendron-melano-orange-variegated'];

// Lời chào theo giờ: chữ đã duyệt ở hom-nay.json → chao (bỏ 🌿 vì đã có logo)
const TC_CHAO = { sang: 'Dạ chào buổi sáng anh/chị', chieu: 'Dạ chào buổi chiều anh/chị', toi: 'Dạ chào buổi tối anh/chị' };
function tcBuoi() {
  const g = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', hour: 'numeric', hour12: false }).format(new Date());
  return g < 11 ? 'sang' : g < 18 ? 'chieu' : 'toi';
}

// SVG tĩnh của chính app (không có chữ người dùng) → dựng bằng innerHTML an toàn
function tcSvg(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; }
const TC_LA = d => '<svg width="' + d.w + '" height="' + d.hh + '" viewBox="0 0 70 90" style="' + d.st + '">' + d.p + '</svg>';
const TC_LA_P = '<path d="M35 2C8 22 2 58 35 88 68 58 62 22 35 2Z" fill="';
const TC_LOGO = '<img src="/icon/bieu-tuong-trang.png?v=1112c" alt="">';
const TC_MUA_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M7 15a4 4 0 0 1 .5-8A5 5 0 0 1 17 8a3.5 3.5 0 0 1 0 7z"/><path d="M9 18l-1 2M13 18l-1 2M17 18l-1 2"/></svg>';
const TC_QR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><rect x="8" y="8" width="3" height="3" rx=".6"/><rect x="13" y="8" width="3" height="3" rx=".6"/><rect x="8" y="13" width="3" height="3" rx=".6"/><path d="M13 13h3v3"/></svg>';
const TC_IC_VUON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8"/><path d="M12 13c0-4 3-7 8-7 0 5-3 7-8 7z"/><path d="M12 15c0-3-2.5-5.5-7-5.5 0 4 2.5 5.5 7 5.5z"/><path d="M6 21h12"/></svg>';
const TC_IC_SACH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>';
const TC_IC_MESS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12a8 8 0 1 1 3.5 6.6L4 20l1.3-3.4A7.9 7.9 0 0 1 4 12z"/><path d="M8.5 13.5l2.5-2.5 2 2 2.5-2.5"/></svg>';

/* ---- tấm đáy (nhập mã tay / xem cây) ---- */
// 20/12/2026 (Đợt 3, vuốt mép trái = lùi): tấm đáy giữ 1 bước lịch sử khi mở → nút Back / vuốt lùi đóng tấm. _tcTamLs = tấm đang giữ bước đó.
let _tcTamLs = false;
function tcDongTam() { _tcTamLs = false; document.querySelectorAll('.tc-man,.tc-tam').forEach(e => e.classList.remove('mo')); } // code khác đóng (đổi # địa chỉ…): không đụng lịch sử
function tcDongTamTay() { // chạm nền tối / Esc: đóng + trả bước lịch sử (không để lại bước chết)
  const giu = _tcTamLs; tcDongTam();
  if (giu) { try { if (history.state && history.state.tcTam) history.back(); } catch (e) { /* bỏ qua */ } }
}
function tcTam(...noi) {
  let man = document.querySelector('.tc-man'), tam = document.querySelector('.tc-tam');
  if (!man) {
    man = h('div', { class: 'tc-man' }); tam = h('div', { class: 'tc-tam', role: 'dialog' });
    document.body.append(man, tam);
    man.onclick = tcDongTamTay;
    document.addEventListener('keydown', e => { if (e.key === 'Escape') tcDongTamTay(); });
    window.addEventListener('popstate', () => { // lùi: tấm đang mở mà bước hiện tại không còn dấu tcTam → đóng; lùi vào bước tấm đã đóng (bước chết) → lùi tiếp
      try { const s = history.state && history.state.tcTam; if (_tcTamLs && !s) tcDongTam(); else if (!_tcTamLs && s) history.back(); } catch (e) { /* bỏ qua */ }
    });
  }
  const daMo = tam.classList.contains('mo');
  tam.replaceChildren(...noi);
  if (!daMo && !_tcTamLs) { try { if (history.state && history.state.tcTam) history.replaceState({ tcTam: 1 }, ''); else history.pushState({ tcTam: 1 }, ''); _tcTamLs = true; } catch (e) { /* không có lịch sử cũng không sao */ } } // đang đứng trên bước tcTam chết (tấm bị code khác đóng) → dùng lại bước đó, không chồng 2 bước // mở tấm = 1 bước lịch sử (đang mở sẵn mà đổi nội dung thì không thêm)
  requestAnimationFrame(() => { man.classList.add('mo'); tam.classList.add('mo'); });
  return tam;
}

/** Ô gõ mã tay (chữ đã duyệt 08/12/2026). Vào thẳng /?c=<mã> như ô nhập mã cũ. */
function tcNhapMa() {
  const o = h('input', { type: 'text', maxlength: '10', placeholder: 'Ví dụ: C001', autocapitalize: 'characters', autocomplete: 'off' });
  const di = () => { const v = o.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v) location.href = '/?c=' + v; else o.focus(); };
  o.onkeydown = e => { if (e.key === 'Enter') di(); };
  tcTam(h('h3', {}, 'Nhập mã trên thẻ cây'), h('p', {}, 'Dạ mã in dưới mã QR, dạng C001 ạ.'), o, h('button', { class: 'nut', type: 'button', onclick: di }, 'Xem cách chăm'));
  setTimeout(() => o.focus(), 340);
}

/** Nút quét: nạp ket-noi/quet-qr.js khi bấm (không nạp lúc mở trang). Lỗi nạp → mở ô gõ mã. */
function tcQuet() {
  const mo = () => { if (typeof pbQuetMo === 'function') pbQuetMo({ khiGoTay: tcNhapMa }); else tcNhapMa(); };
  if (typeof pbQuetMo === 'function') return mo();
  const s = document.createElement('script'); s.src = tcLink('ket-noi/quet-qr.js'); s.onload = mo; s.onerror = tcNhapMa;
  document.head.append(s);
}

/** Thẻ cây → tấm đáy ảnh lớn + "Hỏi shop về cây này". */
function tcXemCay(nd, c) {
  const lh = (nd.lienHe || {}).messenger;
  const tam = tcTam(h('img', { class: 'tc-anh-tam' + (c.anh ? '' : ' ve'), src: c.anhLon || c.ve, alt: '' }), h('h3', {}, c.ten), h('p', {}, c.phu),
    tcChamNgan(nd, c.k),
    lh ? h('a', { class: 'nut', href: lh, target: '_blank', rel: 'noopener' }, BTT('💬 Hỏi shop về cây này', 'nut')) : '');
  try { tam.classList.add('kt-cao'); } catch (e) { /* bỏ qua */ }
}

/** 2–3 dòng cách chăm của 1 cây, lấy NGUYÊN VĂN câu đã duyệt trong cay.json (mục cham, bỏ emoji đầu câu) + dòng nguồn có link. Thiếu dữ liệu → không hiện gì.
 *  Ưu tiên: ☀ ánh sáng → 💧 tưới nước → 💦/🌡/🚫; dòng dài quá 170 chữ chỉ dùng khi không còn dòng ngắn. */
function tcChamNgan(nd, k) {
  try {
    const cay = nd && nd.cay && nd.cay[k];
    if (!cay || !Array.isArray(cay.cham) || !cay.cham.length) return '';
    const dau = d => Array.from(String(d))[0], bo = d => String(d).replace(/^\S+\s+/, '');
    const chon = ics => { const ds = cay.cham.filter(d => ics.includes(dau(d))); return ds.find(d => d.length <= 170) || ds[0]; };
    let ra = [chon(['☀']), chon(['💧']), chon(['💦', '🌡', '🚫'])].filter(Boolean);
    if (!ra.length) ra = cay.cham.slice(0, 3);
    ra = ra.filter((d, i) => ra.indexOf(d) === i);
    const nguon = Array.isArray(cay.nguon) ? cay.nguon.filter(n => n && /^https:\/\//.test(n.link || '')).slice(0, 2) : [];
    return h('div', { class: 'tc-cham-tam' }, ...ra.map(d => h('p', {}, bo(d))),
      nguon.length ? h('p', { class: 'nho tc-cham-nguon' }, h('span', {}, 'Nguồn:'), ...nguon.map(n => h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten))) : '');
  } catch (e) { return ''; }
}

/** Thư viện mở thành MÀN RIÊNG phủ toàn màn (anh chọn "Cách 1 màn riêng" 15/12/2026), không nối dài trang đầu.
 *  "‹ Quay lại" + tiêu đề trên cùng; bên trong là theThuVien() có sẵn (chọn tỉnh, bài mùa, lưới bài; mở bài có "‹ Thư viện").
 *  Lịch sử trình duyệt: mở màn = 1 bước, mở bài = 1 bước → vuốt mép trái iPhone / nút Back lùi đúng màn. Đóng thì trang đầu giữ nguyên chỗ cuộn.
 *  tenBai: mở luôn bài có tên chứa chữ này. */
let _tcTv = null;
// Tải lại trang khi đang mở Thư viện: trình duyệt giữ state cũ → xóa để không còn bước Back "chết". Chỉ đổi state, không đổi địa chỉ/hash.
try { if (history.state && history.state.tcTv) history.replaceState(null, ''); } catch (e) { /* bỏ qua */ }
function tcMoThuVien(tenBai) {
  if (typeof theThuVien !== 'function') return;
  if (!_tcTv) {
    const man = h('div', { class: 'tc-tvm', role: 'dialog', 'aria-label': 'Thư viện hướng dẫn' });
    const than = h('div', { class: 'tc-tvm-than' }, theThuVien());
    const dong = () => {
      man.classList.remove('mo');
      document.documentElement.classList.remove('tc-tvm-khoa');
      window.scrollTo(0, _tcTv.y); // giữ chỗ cuộn cũ của trang đầu
    };
    const lui = () => { if (history.state && history.state.tcTv) history.back(); else dong(); };
    man.append(h('div', { class: 'tc-tvm-dau' }, h('button', { class: 'tc-tvm-lui', type: 'button', onclick: lui }, '‹ Quay lại'), h('b', {}, 'Thư viện hướng dẫn')), than);
    // trong màn: bấm "‹ Thư viện" của bài → lùi lịch sử (popstate sẽ vẽ lại danh sách); mở bài → thêm 1 bước lịch sử
    man.addEventListener('click', e => {
      const n = e.target.closest && e.target.closest('.tva-lui');
      if (n && !n.dataset.tcTu && history.state && history.state.tcTv === 2) { e.stopPropagation(); e.preventDefault(); history.back(); }
    }, true);
    new MutationObserver(() => {
      const coBai = !!than.querySelector('.tv3-bai');
      if (coBai && man.classList.contains('mo')) {
        if (!(history.state && history.state.tcTv === 2)) history.pushState({ tcTv: 2 }, '');
        man.scrollTop = 0;
      }
    }).observe(than, { childList: true, subtree: true });
    addEventListener('popstate', () => {
      const s = history.state && history.state.tcTv;
      if (!man.classList.contains('mo')) return;
      if (!s) return dong();
      if (s === 1 && than.querySelector('.tv3-bai')) { const n = than.querySelector('.tva-lui'); if (n) { n.dataset.tcTu = '1'; n.click(); } man.scrollTop = 0; }
    });
    document.body.append(man);
    _tcTv = { man, than, y: 0 };
  }
  const { man, than } = _tcTv;
  _tcTv.y = window.scrollY;
  history.pushState({ tcTv: 1 }, '');
  document.documentElement.classList.add('tc-tvm-khoa');
  man.classList.add('mo');
  man.scrollTop = 0;
  if (!tenBai) return;
  let n = 0; const t = setInterval(() => {
    const b = Array.from(than.querySelectorAll('.tv3-the')).find(x => x.textContent.toLowerCase().includes(tenBai));
    if (b) { clearInterval(t); b.click(); } else if (++n > 30) clearInterval(t);
  }, 100);
}

/** Thẻ mùa mưa (chữ đã duyệt: huong-dan-mua.json the_mua_dong + tên bài huong-dan.json). */
// 22/12/2026: thẻ mùa có 2 kiểu – 'mua' (tháng 10–12) và 'dau-nam' (tháng 1–3, kiểu nắng; trước đây từ 01/01 không còn thẻ mùa nào). Tháng 1–3 khớp bài Thư viện "đầu năm" (huong-dan.json, mua_theo_vung.nha-trang.bai.dau_nam).
const TC_MUA_THANG = { 'mua': [10, 12], 'dau-nam': [1, 3] };
function tcKieuMua() { const m = +String(homNay()).slice(5, 7); return Object.keys(TC_MUA_THANG).find(k => m >= TC_MUA_THANG[k][0] && m <= TC_MUA_THANG[k][1]) || ''; }
function tcTheMua(kieu) {
  const nang = kieu === 'dau-nam';
  const giot = nang ? [] : Array.from({ length: 14 }, (_, i) => h('span', { class: 'tc-giot',
    style: 'left:' + ((i * 7.3 + (i % 3) * 3) % 100) + '%;animation-delay:' + (i * 0.137 % 1.1).toFixed(2) + 's;animation-duration:' + (0.9 + (i % 4) * 0.12).toFixed(2) + 's' }));
  const a = h('a', { href: '#', onclick: e => { e.preventDefault(); tcMoThuVien(nang ? 'đầu năm' : 'mùa mưa'); } }, nang ? 'Xem cách chăm đầu năm ›' : 'Xem cách chăm mùa mưa ›');
  const troi = nang ? '<svg class="tc-may" viewBox="0 0 150 92"><circle cx="104" cy="40" r="22" fill="#ffffff" opacity=".22"/><circle cx="104" cy="40" r="34" fill="#ffffff" opacity=".1"/></svg>'
    : '<svg class="tc-may" viewBox="0 0 150 92"><path d="M38 78a24 24 0 0 1 3-48 32 32 0 0 1 61-6 26 26 0 0 1 13 54z" fill="#ffffff" opacity=".16"/></svg>';
  return h('section', { class: 'tc-mua tc-hien' + (nang ? ' nang' : '') }, ...giot,
    tcSvg('span', '', troi),
    h('img', { class: 'tc-la-mua', src: '/hinh/game/la-monstera-albo.webp', alt: '', loading: 'lazy' }),
    h('div', { class: 'tc-mua-h' }, h('small', {}, nang ? 'Tháng 1–3 · nắng, trời quang' : 'Tháng 10–12 · mùa mưa'), h('b', {}, nang ? 'Đầu năm Nha Trang' : 'Mùa mưa Nha Trang'),
      h('p', {}, nang ? 'Dạ trời nắng nhiều, đất khô nhanh hơn mùa mưa ạ.' : 'Dạ trời ẩm thì cây uống ít nước hơn ạ.'), a));
}

/** Cuộn có chiều sâu: [data-sau="k"] dịch theo scrollY*k (rAF, passive). Giảm chuyển động: tắt. */
function tcChieuSau(goc) {
  if (tcGiam()) return;
  const ds = Array.from(goc.querySelectorAll('[data-sau]')).map(e => [e, +e.dataset.sau]);
  let cho = false;
  const ve = () => { cho = false; const y = Math.min(scrollY, 900); ds.forEach(([e, k]) => { e.style.transform = 'translate3d(0,' + (y * k).toFixed(1) + 'px,0)'; }); };
  if (!ds.length) return; // không có phần tử nào để dịch → khỏi nghe cuộn
  const nghe = () => { if (!ds[0][0].isConnected) return removeEventListener('scroll', nghe); if (!cho) { cho = true; requestAnimationFrame(ve); } };
  addEventListener('scroll', nghe, { passive: true });
}

/** 22/12/2026 (anh): BỎ hiệu ứng hiện dần khi cuộn (vuốt nhanh thấy khoảng trắng) → mọi .tc-hien hiện ngay. Giữ tên hàm + lớp .tc-hien/.da vì nhiều màn gọi. */
function tcHienDan(goc) {
  goc.querySelectorAll('.tc-hien:not(.da)').forEach(e => e.classList.add('da'));
}

/** Nhiệt độ của tỉnh khách chọn (mặc định Nha Trang) từ bộ đệm / hàm của hom-nay.js; không có hoặc lỗi thì ẩn chip.
 *  14/12/2026 (đợt 1214b): chip là nút — bấm để đổi tỉnh (man-hinh/chon-tinh.js); khách đổi tỉnh thì cập nhật. */
function tcThoiTiet(chip) {
  if (typeof layThoiTiet !== 'function') return;
  const khoa = () => (typeof ctKhoa === 'function' ? ctKhoa() : 'moi:khanh-hoa'); // khóa theo MÃ tỉnh (máy không lưu tọa độ)
  const nhan = () => (typeof ctNhan === 'function' && ctNhan()) || 'Nha Trang';
  const ve = () => {
    const k = khoa();
    layThoiTiet().then(ts => {
      if (khoa() !== k) return; // khách vừa đổi tỉnh tiếp: bỏ kết quả cũ
      const t = (ts || []).find(x => Date.parse(x.time) >= Date.now() - 36e5) || (ts || [])[0];
      const n = t && t.data && t.data.instant && t.data.instant.details && t.data.instant.details.air_temperature;
      if (typeof n !== 'number') return;
      chip.replaceChildren(tcSvg('span', 'tc-ic', TC_MUA_IC), Math.round(n) + '° ' + nhan());
      chip.hidden = false;
    }).catch(() => {});
  };
  ve();
  document.addEventListener('tinh-doi', function doi() {
    if (!chip.isConnected) return document.removeEventListener('tinh-doi', doi);
    chip.hidden = true; ve();
  });
}

function veTrangChu(goc, nd) {
  goc.textContent = '';
  document.body.classList.add('tc-trang'); // ẩn đầu trang cũ (xem giao-dien.css, khối tc-*)
  const cay = TC_THU_TU.filter(k => nd.cay && nd.cay[k]).map(k => {
    const m = String(nd.cay[k].ten || k).match(/^(.*?)\s*\((.*)\)\s*$/), ten = (m ? m[1] : String(nd.cay[k].ten || k)).replace(/^Philodendron /, ''), phu = m ? m[2].charAt(0).toUpperCase() + m[2].slice(1) : '';
    return TC_ANH[k] ? { k, ten, phu, anh: '/anh/nho/' + TC_ANH[k] + '.jpg', anhLon: '/anh/' + TC_ANH[k] + '.jpg' } : { k, ten, phu, ve: '/hinh/game/' + TC_VE[k] + '.webp' };
  });

  // ── ô đầu: ảnh Monstera Albo tràn màn + lá trôi + lời chào + nút quét ──
  const chip = typeof ctMoChon === 'function' ? h('button', { class: 'tc-chip mt-chip-doi', type: 'button', hidden: '', onclick: () => ctMoChon() }) : h('span', { class: 'tc-chip', hidden: '' });
  const dau = h('section', { class: 'man-xanh tc-dau' },
    h('div', { class: 'tc-a-anh', 'data-sau': '0.35' }, h('img', { src: '/anh/vuon-hac-cam.jpg', alt: '', fetchpriority: 'high', style: 'object-position:50% 0%' })), // 1215a: ảnh đại diện Fanpage ban đầu, cây Hạc cam đột biến làm tâm (anh duyệt 14/12)
    h('div', { class: 'tc-a-phu' }),
    ...[
      ['left:-18px;top:120px;opacity:.55', '0.15', { w: 70, hh: 90, st: '--t:11s;--dx:8px;--dy:10px', p: TC_LA_P + '#7ccb55"/><path d="M35 8v76" stroke="#0e5a2c" stroke-width="2" opacity=".5"/>' }],
      ['right:34px;top:96px;opacity:.4', '0.08', { w: 38, hh: 50, st: '--t:8s;--dx:-6px;--dy:12px;--r0:20deg;--r1:34deg', p: TC_LA_P + '#b7ec8f"/>' }],
      ['right:-28px;top:250px;opacity:.85', '-0.12', { w: 120, hh: 150, st: '--t:10s;--dx:-10px;--dy:8px;--r0:-28deg;--r1:-16deg', p: TC_LA_P + '#4fa82e"/><path d="M35 8v76M35 30l-14-9M35 30l14-9M35 48l-18-10M35 48l18-10M35 66l-14-8M35 66l14-8" stroke="#0e5a2c" stroke-width="1.6" opacity=".45" fill="none"/>' }],
      ['left:-34px;bottom:120px;opacity:.9', '-0.22', { w: 96, hh: 124, st: '--t:12s;--dx:12px;--dy:-8px;--r0:24deg;--r1:38deg', p: TC_LA_P + '#2f8a3c"/><path d="M35 8v76" stroke="#0a4321" stroke-width="2" opacity=".5"/>' }],
    ].map(([st, sau, d]) => { const e = tcSvg('div', 'tc-a-la', TC_LA(d)); e.setAttribute('style', st); e.dataset.sau = sau; return e; }),
    h('div', { class: 'tc-a-tren' },
      tcSvg('span', 'tc-logo', '<i>' + TC_LOGO + '</i><span><b>Pb Garden 79</b><small>Mang không gian xanh vào nhà bạn</small></span>'), chip),
    h('div', { class: 'tc-a-chu' },
      h('p', { class: 'tc-chao' }, TC_CHAO[tcBuoi()]),
      tcSvg('h2', '', 'Chăm cây dễ hơn,<br><em>có shop cùng anh/chị.</em>'),
      h('p', {}, 'Dạ anh/chị quét mã QR trên thẻ cây để xem cách chăm riêng cho từng loại cây ạ.')));

  const nut = h('button', { class: 'tc-a-nut', type: 'button', 'aria-label': 'Quét mã trên thẻ cây', onclick: tcQuet });
  nut.innerHTML = TC_QR + '<span class="tc-a-tia"></span>';
  const quet = h('div', { class: 'tc-a-quet' }, nut, h('b', {}, 'Quét mã trên thẻ cây'),
    h('button', { class: 'tc-a-go', type: 'button', onclick: tcNhapMa }, 'hoặc gõ mã in trên thẻ'),
    // 22/12/2026 (anh chọn 21/12): dòng phụ dẫn tới màn "Cây có vấn đề?" cho máy chưa kích hoạt (man-hinh/van-de-nhanh.js); thiếu file thì không hiện
    typeof vdnMo === 'function' ? (typeof vdnKieu === 'function' && vdnKieu(), h('button', { class: 'tc-a-benh', type: 'button', onclick: () => vdnMo(nd) }, 'Cây có vấn đề? Hỏi shop miễn phí')) : '');

  // ── dải cây ──
  const dai = h('div', { class: 'tc-dai tc-hien' }, ...cay.map(c => {
    const b = h('button', { type: 'button', class: 'tc-a-the' + (c.anh ? '' : ' ve'), onclick: () => tcXemCay(nd, c) },
      h('img', { src: c.anh || c.ve, alt: '', loading: 'lazy' }), h('span', {}, h('b', {}, c.ten), h('small', {}, c.phu)));
    return b;
  }));

  // ── lưới tiện ích ──
  const o = (cls, ic, ten, phu, fn) => {
    const b = h('button', { class: 'tc-a-o ' + cls, type: 'button', onclick: fn }, ic ? tcSvg('span', 'ic', ic) : '', h('b', {}, ten), h('small', {}, phu));
    return b;
  };
  const gocCay = h('button', { class: 'tc-a-o lon', type: 'button', onclick: () => { if (typeof gcMo === 'function') gcMo(nd); } },
    tcSvg('span', 'tc-a-phong', '<img src="/hinh/game/cay-monstera-albo.webp" alt="" loading="lazy">'),
    h('b', {}, 'Góc cây của tôi'), h('small', {}, 'Bày thử cây vào góc nhà trước khi mua'));
  const vuon = o('', TC_IC_VUON, 'Cây nhà tôi', 'Ghi cây anh/chị muốn trồng', () => { if (typeof vpMo === 'function') vpMo(nd); });
  const thuVien = o('', TC_IC_SACH, 'Thư viện hướng dẫn', 'Bài ngắn, có nguồn', () => tcMoThuVien());
  // 1221f: ô "Cây trong nhà" (thư viện 9 loài, man-hinh/cay-trong-nha.js); thiếu file thì không hiện ô
  const cayNha = typeof ctnMo === 'function'
    ? h('button', { class: 'tc-a-o ngang', type: 'button', onclick: () => ctnMo(nd) },
      tcSvg('span', 'ic', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14h12l-1.5 6h-9z"/><path d="M12 14V8"/><path d="M12 10c0-3 2-5 5-5 0 3-2 5-5 5z"/><path d="M12 11c0-2-1.5-3.5-4-3.5 0 2.5 1.5 3.5 4 3.5z"/></svg>'), h('span', {}, h('b', {}, 'Cây trong nhà'), h('small', {}, '9 loại cây · ghi rõ độc hay không với chó mèo')), h('i', {}, '›'))
    : '';
  // 22/12/2026: ô "Cây có vấn đề?" (3 dấu hiệu miễn phí, man-hinh/van-de-nhanh.js); thiếu file thì không hiện ô
  const vanDe = typeof vdnMo === 'function'
    ? h('button', { class: 'tc-a-o ngang', type: 'button', onclick: () => vdnMo(nd) },
      tcSvg('span', 'ic', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5C7 17 4 14 4 10.5a4.2 4.2 0 0 1 8-1.8 4.2 4.2 0 0 1 8 1.8c0 3.500-3 6.500-8 10z"/><path d="M12 9.500v5M9.500 12h5"/></svg>'), h('span', {}, h('b', {}, 'Cây có vấn đề?'), h('small', {}, 'Vàng lá, rũ héo, cháy mép')), h('i', {}, '›'))
    : '';
  const nhan = h('a', { class: 'tc-a-o ngang cam', href: (nd.lienHe || {}).messenger || '#', target: '_blank', rel: 'noopener' },
    tcSvg('span', 'ic', TC_IC_MESS), h('span', {}, h('b', {}, 'Nhắn Pb Garden 79'), h('small', {}, 'Messenger · Instagram')), h('i', {}, '›'));
  const luoi = h('div', { class: 'tc-a-luoi tc-hien' }, gocCay, vuon, thuVien, cayNha, vanDe, nhan);

  goc.append(dau, quet);
  if (typeof cgNut === 'function') goc.append(cgNut(nd));
  // 20/12/2026 (lỗi 5, anh duyệt): máy trống mở từ biểu tượng app đã cài (iOS tách bộ nhớ Safari/app) → hiện dòng mo_lai_may đã duyệt 11/12 + nút mở chế độ Khôi phục có sẵn trong form kích hoạt
  try {
    const dangCai = (window.navigator && navigator.standalone === true) || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    if (dangCai && typeof docPhien === 'function' && !docPhien() && nd.loiNhan && nd.loiNhan.mo_lai_may && typeof manHinhKichHoat === 'function') {
      const kh = h('section', { class: 'the tc-mo-lai' });
      kh.append(h('p', { class: 'nho' }, nd.loiNhan.mo_lai_may), h('button', { class: 'nut phu', type: 'button', onclick: () => kh.replaceChildren(manHinhKichHoat(nd, () => location.reload(), true)) }, 'Khôi phục trên máy này'));
      goc.append(kh);
    }
  } catch (e) { /* không có dòng nhắc cũng không sao */ }
  if (typeof docPhien === 'function' && docPhien() && typeof manHinhVuon === 'function') goc.append(manHinhVuon(nd, '')); // máy có phiên: kệ vườn cũ ngay dưới ô quét
  // thẻ "Mùa này / Mùa mưa Nha Trang" là kiến thức riêng Nha Trang → chỉ hiện khi tỉnh đang xem là Khánh Hòa (anh duyệt 14/12/2026)
  // 20/12/2026 (lỗi 8): thẻ ghi cứng "Tháng 10–12 · mùa mưa" → chỉ hiện tháng 10–12 (khớp nhãn, theo giờ VN, homNay()); ngoài mùa thì ẩn thẻ (bài mùa khô tháng 1–3 là nội dung mới, làm sau)
  const kieuMua = tcKieuMua(); // 'mua' (10–12) | 'dau-nam' (1–3) | '' (ngoài 2 khoảng: ẩn thẻ)
  const coMua = () => !!kieuMua && (typeof ctLaKhanhHoa !== 'function' || ctLaKhanhHoa());
  const muaBox = h('div', { style: coMua() ? 'display:contents' : 'display:none' }, h('div', { class: 'tc-muc tc-hien' }, h('h3', {}, 'Mùa này')), tcTheMua(kieuMua || 'mua'));
  // 1215b (anh thử iPhone 15/12): vuốt tới thẻ cuối thì ẩn "Vuốt để xem ›", vuốt ngược lại thì hiện lại
  const goiVuot = h('span', { class: 'tc-goi-vuot' }, 'Vuốt để xem ›');
  const xemCuoi = () => goiVuot.classList.toggle('an', dai.scrollLeft + dai.clientWidth >= dai.scrollWidth - 12);
  dai.addEventListener('scroll', xemCuoi, { passive: true });
  goc.append(h('div', { class: 'tc-muc tc-hien' }, h('h3', {}, 'Cây shop đang chăm'), goiVuot), dai,
    muaBox,
    h('div', { class: 'tc-muc tc-hien' }, h('h3', {}, 'Tiện ích miễn phí')), luoi);
  tcHienDan(goc); tcChieuSau(goc); tcThoiTiet(chip);
  document.addEventListener('tinh-doi', function doi() { if (!muaBox.isConnected) return document.removeEventListener('tinh-doi', doi); muaBox.style.display = coMua() ? 'contents' : 'none'; });
  if (typeof ctHoiLanDau === 'function') ctHoiLanDau(); // lần đầu mở app: hỏi tỉnh (1 lần, sau màn mở đầu)
}
