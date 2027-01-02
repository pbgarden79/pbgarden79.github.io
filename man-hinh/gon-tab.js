// GỌN TAB (08/12/2026, anh Duy duyệt bố cục mẫu): "mỗi tab một việc, mỗi thẻ một ý".
//  • Hôm nay = đầu xanh (hom-nay.js) + thẻ "Việc hôm nay" + 1 thẻ gợi ý theo ngày (gonGoiY) + nhật ký chăm cây dạng chip (nhat-ky-cham.js).
//  • Thêm = danh sách gọn theo nhóm; mỗi dòng bấm "›" mới mở nội dung dài (không xóa chữ nào, chỉ gập lại).
// Gắn ở app.js → veTrangTab (có kiểm typeof: thiếu file này thì app.js dùng cách ghép cũ). Chữ: tái dùng chữ đã duyệt (sau-ban.json, nang-cao.js, cai-app.json…);
// chữ MỚI duy nhất nằm ở GT_CHU bên dưới (chờ anh duyệt trước khi tải).
const GT_CHU = {
  nhom_nhac: 'Nhắc nhở',        // CHỮ MỚI – chờ anh duyệt
  nhom_shop: 'Shop hỗ trợ',     // CHỮ MỚI – chờ anh duyệt
};
const gtBo = s => String(s || '').replace(/^\p{Extended_Pictographic}️?\s*/u, ''); // bỏ emoji đầu câu (biểu tượng nét thay vào)

/** Thẻ gợi ý theo ngày (Hôm nay, khối 3): lấy đúng lời nhắc theo mốc ngày trong sau-ban.json cho cây mới nhất (hoặc cây ?c=). Gập: tên + câu đầu; mở ra: đủ chữ cũ. */
function gonGoiY(nd, ds, ma) {
  gonKieu();
  if (!ds || !ds.length) return Promise.resolve('');
  const c = (ma && ds.find(x => x.ma === ma)) || ds.slice().sort((a, b) => String(b.kich_hoat).localeCompare(String(a.kich_hoat)))[0];
  if (!nd.combo[c.ma]) nd.combo[c.ma] = { cay: c.cay, goi: '', chau: '', gia_the: '' };
  const xem = typeof laMaXem === 'function' && laMaXem(c.ma);
  const lay = xem ? Promise.resolve(docPhien() ? { kich_hoat: homNay() } : null)
    : goiHam('sau_ban_cua_toi', { p_ma: c.ma }, false).then(r => (r.ok && r.data && r.data.kich_hoat ? r.data : null));
  return lay.then(d => {
    if (!d || typeof veSauBan !== 'function') return '';
    const sec = veSauBan(nd, c.ma, d);
    if (!sec || !sec.querySelector) return '';
    const tieu = sec.querySelector('h3'), loi = sec.querySelector('p');
    if (!tieu || !loi) return '';
    const cau = (loi.textContent.match(/^.*?[.!?](\s|$)/) || [loi.textContent])[0].trim(); // câu đầu của lời nhắc
    const nut = (sb => { const m = sb.moc.find(x => tieu.textContent.includes(gtBo(x.tieu_de).split('{')[0].trim())); return m ? m.nut : ''; })(nd.sauBan);
    const ic = nut === 'kham' ? 'kham' : nut === 'danh_gia' ? 'sao' : 'la';
    const cauGoiY = nut === 'kham' ? 'Dạ lá vàng hay rũ thì chụp ảnh gửi shop ạ.' : cau; // Hoàn thiện đợt 2: thẻ Ngày thứ 3 rút còn 1 câu (anh duyệt 07/12); đủ chữ cũ vẫn ở nút ›
    // Kiểu thẻ (màn Hôm nay 10/12/2026, CSS hm-goiy): thẻ gradient kem, ô biểu tượng 48px (cam khi là lời nhắc khám), tên + 1 câu + ›; bấm › vẫn mở đủ chữ cũ
    const det = h('details', { class: 'the gt-goiy hm-goiy hv-vao', style: '--i:3' },
      h('summary', {}, h('span', { class: 'gt-ic' }, typeof bt === 'function' ? bt(ic, ic === 'kham') : ''),
        h('span', { class: 'gt-tx' }, h('b', {}, gtBo(tieu.textContent)), h('small', {}, cauGoiY)), h('span', { class: 'gt-mui', 'aria-hidden': 'true' }, '›')));
    const rest = Array.from(sec.children).filter(e => e !== tieu);
    det.append(h('div', { class: 'gt-noi' }, ...rest));
    return det;
  });
}

/** Tab Hôm nay (máy đã kích hoạt): đầu xanh + việc hôm nay + gợi ý (+ nhật ký chăm cây do app.js gọi nkGanHomNay ngay sau). */
function gonHomNay(tab, nd, ma, conHan, theGiaHan) {
  gonKieu();
  // PA2 lần 1 (anh duyệt 17/12/2026): bố cục mới ở man-hinh/hom-nay-pa2.js. Thiếu file đó hoặc lỗi → chạy bố cục cũ bên dưới. Bố cục mới bỏ dải vàng "hết hạn" ở đầu (thẻ Phần nâng cao đã ghi hết hạn).
  let hn = null, moi = false;
  if (typeof pa2ManHinh === 'function' && typeof pa2TheCay === 'function') { try { hn = pa2ManHinh(nd, ma, conHan); moi = !!hn; } catch (e) { hn = null; moi = false; } }
  if (!hn) hn = manHinhHomNay(nd, ma, conHan);
  tab.append(hn);
  // 1214f (V5, anh duyệt 14/12/2026): hết hạn → dải mỏng ở đầu thân Hôm nay, bấm kéo tới thẻ gia hạn (#hom-nay/gia-han)
  if (!moi && !conHan && nd.loiNhan && nd.loiNhan.het_han_dai) {
    const dai = h('a', { class: 'hh-dai', href: '#hom-nay/gia-han' }, nd.loiNhan.het_han_dai);
    dai.onclick = e => { if (location.hash === '#hom-nay/gia-han') { e.preventDefault(); const el = document.getElementById('gia-han'); if (el) el.scrollIntoView({ block: 'start' }); } };
    hn.before(dai); // trên đầu xanh (trong .hn-than thì thẻ Việc hôm nay đè lên)
  }
  if (typeof qtThe === 'function') tab.append(qtThe(nd, conHan)); // quà chăm cây (đang tắt: bat=false → không hiện)
  // Bước R (anh duyệt 18/12/2026): bố cục mới → thẻ gia hạn KHÔNG còn ở cuối Hôm nay; mọi nút "Xem gói / Xem cách gia hạn" (#hom-nay/gia-han,
  // ở Hôm nay, Thêm, Cây có vấn đề?) mở tấm "Gói của tôi" chứa đúng thẻ gia hạn cũ (theGiaHan của app.js). Không có tấm → như cũ.
  window._pbTheGiaHan = conHan ? null : theGiaHan;
  if (typeof tcDongTam === 'function') tcDongTam(); // vẽ lại cả trang (vd vừa kích hoạt mã mới trong tấm gia hạn) → đóng tấm cũ cho khỏi đè trang mới
  if (moi) tab.classList.add('pa2-co'); else tab.classList.remove('pa2-co');
  const coTam = typeof tmTam === 'function' && typeof tcTam === 'function';
  if (!conHan) {
    if (moi && coTam) gtNgheGiaHan();
    else tab.append(theGiaHan()); // hết hạn: thẻ gói nằm ở cuối Hôm nay (bố cục cũ)
  }
}

/** Mở tấm "Gói của tôi" có thẻ gia hạn (khi hết hạn). Trả true nếu đã mở. */
function gtMoGiaHan() {
  const tao = window._pbTheGiaHan;
  if (!tao || typeof tmTam !== 'function' || typeof tcTam !== 'function') return false;
  if (document.querySelector('.tc-tam.mo .tm-noi #gia-han')) return true; // tấm đang MỞ (tấm đóng chỉ gỡ lớp 'mo', nội dung cũ còn trong DOM)
  tmTam(true, h('h3', {}, BTT('⭐ Gói của tôi')), h('div', { class: 'tm-noi' }, tao()));
  return true;
}

/** Nghe địa chỉ #hom-nay/gia-han (nút ở tab Thêm / Cây có vấn đề? / Hôm nay): chưa có thẻ gia hạn trên trang thì mở tấm. Đăng ký 1 lần. */
function gtNgheGiaHan() {
  const xem = () => { const el = document.getElementById('gia-han'); if (location.hash === '#hom-nay/gia-han' && window._pbTheGiaHan && (!el || el.closest('.tc-tam'))) gtMoGiaHan(); }; // thẻ cũ nằm trong tấm đã đóng thì vẫn mở lại
  if (!window._pbNgheGiaHan) { window._pbNgheGiaHan = true; window.addEventListener('hashchange', () => setTimeout(xem, 0)); } // sau các listener khác (tấm tự đóng khi đổi địa chỉ)
  setTimeout(xem, 300); // mở app thẳng vào #hom-nay/gia-han
}

/** Tấm "Gói của tôi" (Xem gói) cho thẻ Phần nâng cao ở tab Hôm nay (PA2): cùng chữ/dòng gói với tab Thêm (goi.json). Trả true nếu đã mở tấm. */
function gtMoGoi(nd) {
  if (typeof tmTam !== 'function' || typeof tcTam !== 'function') return false;
  const g = nd.goi || {}, chayThu = !!(g.chay_thu && g.chay_thu.bat && g.chay_thu.cau);
  const dong = chayThu ? [h('p', {}, g.chay_thu.cau),
    h('a', { class: 'ht-nut', href: nd.lienHe && nd.lienHe.messenger, target: '_blank', rel: 'noopener' }, BTT('💬 ' + (g.chay_thu.nut || 'Hỏi shop'), 'nut'))]
    : [...['thang', 'nam'].filter(k => g[k]).map(k => h('div', { class: 'gt-goi-dong' }, h('b', {}, g[k].ten), h('span', {}, g[k].gia), h('small', {}, g[k].moi_ngay))),
    h('a', { class: 'ht-nut vien', href: nd.lienHe && nd.lienHe.messenger, target: '_blank', rel: 'noopener' }, BTT('💬 Nhắn shop', 'nut'))];
  tmTam(true, h('h3', {}, BTT('⭐ Gói của tôi')), h('div', { class: 'tm-noi' }, ...dong));
  return true;
}

/** Một dòng của danh sách tab Thêm: biểu tượng + tên (+ mô tả) + "›"; bấm mới mở nội dung (tạo khi mở lần đầu, trừ khi ngay=true). */
function gtDong(ic, ten, tao, ngay, mau) {
  const det = h('details', { class: 'gt-dong' });
  const noi = h('div', { class: 'gt-noi' });
  // mau (Q9, hoàn thiện đợt 1): '' xanh nhạt · 'cam' · 'ht-nuoc' xanh nước · 'ht-vang' vàng
  det.append(h('summary', {}, h('span', { class: 'gt-ic' }, typeof bt === 'function' ? bt(ic, mau === 'cam', mau && mau !== 'cam' ? mau : '') : ''), h('span', { class: 'gt-tx' }, h('b', {}, ten)),
    h('span', { class: 'gt-mui', 'aria-hidden': 'true' }, '›')), noi);
  let da = false;
  const dung = () => { if (da) return; da = true; const el = tao(); if (el) noi.append(el); };
  if (ngay) dung(); else det.addEventListener('toggle', () => { if (det.open) dung(); });
  det._noi = noi;
  return det;
}

/** Nhắc kiểm tra nước cho từng cây: thêm vào lịch điện thoại / Google Lịch (đúng chữ + hàm cũ của nang-cao.js). */
function gtNhacLich(nd) {
  const vung = h('div', {}, h('p', { class: 'nho' }, 'Đang tải…'));
  layVuon().then(ds => {
    ds = ds.filter(c => nd.cay[c.cay]);
    vung.replaceChildren(...ds.map(c => {
      const cay = nd.cay[c.cay];
      return h('div', { class: 'gt-nhac' }, h('b', {}, cay.ten.replace(/\s*\(.*\)$/, '') + ' · ' + c.ma),
        h('p', { class: 'nho' }, 'Dạ anh/chị thêm lịch nhắc ' + cay.kiem_tra_ngay + ' ngày một lần vào điện thoại nhé ạ. Lịch chỉ nằm trên máy của anh/chị ạ.'),
        h('button', { class: 'nut', type: 'button', onclick: () => taiLichNhac(cay, c.ma) }, BTT('📅 Thêm vào lịch điện thoại', 'nut')),
        h('a', { class: 'nut phu', href: linkGoogleLich(cay, c.ma), target: '_blank', rel: 'noopener' }, 'Hoặc thêm vào Google Lịch'));
    }));
  }).catch(() => vung.replaceChildren());
  return vung;
}

let _tmHash = false, _tmVoCai = null;

/** Mở tấm đáy (tcTam của trang chủ). cao = true → tấm cao, cuộn được (lớp kt-cao). Đổi địa chỉ (#…) thì tự đóng tấm. */
function tmTam(cao, ...noi) {
  const tam = tcTam(...noi);
  tam.classList.toggle('kt-cao', !!cao);
  if (!_tmHash) { _tmHash = true; window.addEventListener('hashchange', () => { if (typeof tcDongTam === 'function') tcDongTam(); }); }
  return tam;
}

/** Nội dung tấm Nhật ký chăm cây đầy đủ: tóm tắt + 3 dấu mốc nối bằng cành dọc + cách tính (chữ nhat-ky-cham.json, không đổi). */
function tmNhatKy(conHan) {
  return Promise.all([nkChu(), nkDuLieu(true)]).then(([C, D]) => {
    if (!D) return h('p', { class: 'nho' }, C.the.chua_co);
    const co = {}; (D.moc || []).forEach(x => { co[x.ma] = x.ngay; });
    const tom = D.so_lan > 0 ? nkThay(C.the.tom_tat, { n: D.so_lan, d: D.dung_hen }) : C.the.chua_co;
    return h('div', {},
      !conHan ? h('p', { class: 'nho' }, C.man.het_han) : '',
      h('p', {}, tom), D.chuoi >= 2 ? h('p', { class: 'nho' }, nkThay(C.the.chuoi, { k: D.chuoi })) : '',
      D.mau ? h('p', { class: 'bao xanh' }, C.man.mau) : '',
      h('div', { class: 'kt-muc', style: 'margin-top:12px' }, h('h3', { style: 'font-size:16px' }, gtBo(C.man.moc))),
      h('div', { class: 'tm-nk-ds' }, ...C.moc.map((m, i) => h('div', { class: 'tm-nk-d' + (co[m.ma] ? ' dat' : '') + (co[m.ma] && C.moc[i + 1] && co[C.moc[i + 1].ma] ? ' noi' : '') },
        h('b', {}, m.ten), h('span', {}, m.dieu_kien), h('em', {}, co[m.ma] ? nkThay(C.man.da_dat, { ngay: ngayVN(co[m.ma]) }) : C.man.chua_dat)))),
      h('details', { class: 'gon', style: 'margin-top:8px' }, h('summary', {}, C.man.cach_tinh), h('ul', { class: 'nho' }, ...C.cach_tinh.map(t => h('li', {}, t)))),
      h('p', { class: 'nho' }, C.man.nguon));
  });
}

/** Tab Thêm "Tủ tiện ích": đầu xanh có vòng đếm ngày + thẻ 4 mùa tự đổi cảnh + ô lớn có hình động + hàng ô tròn (Nhắc nhở · Shop hỗ trợ) + Quyền riêng tư.
 *  Bấm ô → tấm đáy kéo lên (tcTam). Mọi mục cũ giữ nguyên chức năng. */
function gonThem(vung, nd, ma, han, conHan) {
  gonKieu();
  window.pbHanTab = han; // thẻ Phần nâng cao của Hôm nay (hom-nay-pa2.js) đọc hạn ở đây (gonThem chạy ngay sau gonHomNay, cùng lần vẽ)
  const tab = vung, lop = h('div', { class: 'ht-lop' });
  tab.append(lop);
  const coTam = typeof tcTam === 'function';
  const maCay = ma && nd.combo[ma] && nd.combo[ma].cay;
  const g = nd.goi || {};

  // ── Gói (Xem gói): các dòng gói tháng/năm + nút nhắn shop (giống cũ) ──
  // Đợt chạy thử miễn phí (goi.json → chay_thu.bat, 14/12/2026): thay các dòng giá bằng câu đã duyệt + nút Hỏi shop
  const chayThu = !!(g.chay_thu && g.chay_thu.bat && g.chay_thu.cau);
  const dongGoi = () => chayThu ? [h('p', {}, g.chay_thu.cau),
    h('a', { class: 'ht-nut', href: nd.lienHe && nd.lienHe.messenger, target: '_blank', rel: 'noopener' }, BTT('💬 ' + (g.chay_thu.nut || 'Hỏi shop'), 'nut'))]
    : [...['thang', 'nam'].filter(k => g[k]).map(k => h('div', { class: 'gt-goi-dong' }, h('b', {}, g[k].ten), h('span', {}, g[k].gia), h('small', {}, g[k].moi_ngay))),
    h('a', { class: 'ht-nut vien', href: nd.lienHe && nd.lienHe.messenger, target: '_blank', rel: 'noopener' }, BTT('💬 Nhắn shop', 'nut'))];
  const bangGoi = coTam ? null : h('section', { class: 'ht-the gt-goi-bang', hidden: '' }, ...dongGoi());
  const moGoi = () => { if (coTam) tmTam(true, h('h3', {}, BTT('⭐ Gói của tôi')), h('div', { class: 'tm-noi' }, ...dongGoi())); else bangGoi.hidden = !bangGoi.hidden; };

  // ── Đầu xanh: lá trôi + thẻ kính "Phần nâng cao" có vòng đếm ngày còn lại ──
  const tongVong = typeof tongNgayChayThu === 'function' ? tongNgayChayThu(nd) : 7; // 20/12: mẫu số = tổng ngày đợt chạy thử (goi.json), không còn cứng 7
  const n = conHan ? soNgayConLai(han) : 0, o = Math.round(201 * (1 - Math.max(0, Math.min(n, tongVong)) / tongVong));
  const dau = h('section', { class: 'man-xanh tm-dau' });
  if (typeof ktLa === 'function') dau.insertAdjacentHTML('afterbegin', ktLa({ x: -24, y: 20, w: 70, mau: '#7ccb55', sau: .1, mo: .45, ben: 'right', r0: -24, r1: -10 }) + ktLa({ x: -30, y: 90, w: 54, mau: '#4fa82e', sau: -.08, mo: .5, t: 12 }));
  // Hạn rất xa (> 3650 ngày) chỉ có ở chế độ chủ shop (hạn 31/12/2099) → vòng hiện "∞", câu phụ "Chế độ chủ shop · không giới hạn". Khách thường không bao giờ tới mức này.
  const voHan = conHan && n > 3650, chuSo = String(Math.floor(Number(n) || 0)).length;
  const vong = h('div', { class: 'tm-vong' + (voHan ? ' vo-han' : chuSo >= 4 ? ' so-4' : chuSo === 3 ? ' so-3' : ''), style: '--o:' + o });
  vong.innerHTML = '<svg viewBox="0 0 74 74" aria-hidden="true"><circle class="nen" cx="37" cy="37" r="32"/><circle class="day" cx="37" cy="37" r="32"/></svg><b><span>' + (voHan ? '∞' : Math.floor(Number(n) || 0) + '<small>ngày</small>') + '</span></b>';
  const nutGoi = conHan
    ? h('button', { type: 'button', class: 'tm-xem', onclick: moGoi }, 'Xem gói')
    : h('a', { class: 'tm-xem', href: '#hom-nay/gia-han', onclick: e => { e.preventDefault(); if (typeof gtMoGiaHan === 'function' && gtMoGiaHan()) return; location.hash = 'hom-nay/gia-han'; } }, 'Xem gói'); // Bước R 18/12: mở tấm gia hạn ngay tại tab Thêm
  dau.append(h('h2', {}, 'Thêm'), h('div', { class: 'tm-goi' }, vong,
    h('div', {}, h('b', {}, 'Phần nâng cao'), h('span', {}, voHan ? 'Chế độ chủ shop · không giới hạn' : conHan ? 'Còn ' + n + ' ngày · dùng đến hết ' + ngayVN(han) : 'Đã hết hạn ngày ' + ngayVN(han))), nutGoi));
  if (typeof tcChieuSau === 'function' && dau.querySelector('[data-sau]')) tcChieuSau(dau);
  const than = h('div', { class: 'ht-than tm-than' });
  if (bangGoi) than.append(bangGoi);
  lop.append(dau, than);
  if (typeof hdmThe === 'function') than.append(hdmThe());

  // ── Các mục (giữ đủ mục cũ) ──
  let hangTV = null;
  const M = {
    lich: { ic: 'lich', mau: 'ht-nuoc', tieu: '📅 Lịch nhắc kiểm tra nước', co: conHan && typeof taiLichNhac === 'function', tao: () => gtNhacLich(nd) },
    cai: { ic: 'dt', tieu: 'Cài app ra màn hình chính', co: true, an: true, tao: () => _tmVoCai },
    kham: { ic: 'kham', mau: 'cam', tieu: '🩺 Nhờ shop khám cây', co: true, tao: () => h('div', {},
      h('p', { class: 'nho' }, 'Dạ anh/chị chụp 3 ảnh (cả cây, cận chỗ lạ, mặt dưới lá), vào mục Cây có vấn đề? chọn dấu hiệu rồi gửi shop ngay trong app ạ.'),
      h('a', { class: 'nut phu', href: '#van-de' + (ma ? '/' + encodeURIComponent(ma) : '') }, BTT('🩺 Mở mục Cây có vấn đề?', 'nut'))) },
    tv: { ic: 'sach', mau: 'ht-vang', tieu: '📚 Thư viện hướng dẫn', co: typeof theThuVien === 'function', ngoaiTieu: true, tao: () => theThuVien(conHan) },
    hoi: { ic: 'nhan', mau: 'cam', tieu: '💬 Hỏi shop', co: true, tao: () => nutLienHe(nd.lienHe, ma, maCay) },
    tim: { ic: 'tim', mau: 'ht-vang', tieu: '🔎 Xem cây khác', co: true, ngoaiTieu: true, tao: () => theNhapMa(nd, '🔎 Xem cây khác') },
    rieng: { ic: 'khoa', tieu: '🔒 Quyền riêng tư', co: true, tao: () => h('div', {}, theXoaDuLieu(nd), typeof dongYKhoi === 'function' ? dongYKhoi(nd) : h('p', { class: 'nho' }, nd.dongY)) }, // 1214f V6: 5 tiêu đề đậm // rà soát V6: nút "Xóa dữ liệu của tôi" lên đầu tấm, chữ không đổi
    nk: { ic: 'sach', tieu: '📒 Nhật ký chăm cây', co: typeof nkChu === 'function' && typeof nkDuLieu === 'function', tao: () => tmNhatKy(conHan) },
  };
  const tenM = k => gtBo(M[k].tieu);
  const kieuBt = (mm, ic) => bt(ic || mm.ic, mm.mau === 'cam', mm.mau && mm.mau !== 'cam' ? mm.mau : '');
  const moMuc = k => {
    const mm = M[k]; if (!mm || !mm.co) return;
    // L5 (rà soát 0101, 15/12): "Nhờ shop khám cây" sang thẳng mục Cây có vấn đề?, bỏ tấm trung gian
    if (k === 'kham') { location.hash = 'van-de' + (ma ? '/' + encodeURIComponent(ma) : ''); return; }
    if (!coTam) return;
    const noi = h('div', { class: 'tm-noi' });
    tmTam(true, mm.ngoaiTieu ? '' : h('h3', {}, BTT(mm.tieu)), noi);
    Promise.resolve(mm.tao()).then(el => { if (el) noi.append(el); }).catch(() => noi.append(h('p', { class: 'nho' }, 'Dạ chưa tải được mục này, anh/chị thử lại sau ạ.')));
  };

  // Cài app: chỉ hiện khi cai-app.js có thẻ mời (chưa cài + chưa bấm "Để sau")
  const capNhatNhom = [];
  const choCai = () => {
    const vo = document.querySelector('.vo-cai-app'); if (vo) _tmVoCai = vo; if (!_tmVoCai) return;
    if (M.cai.nutTron) M.cai.nutTron.hidden = false;
    if (M.cai.dong) { M.cai.dong._noi.append(_tmVoCai); M.cai.dong.hidden = false; }
    capNhatNhom.forEach(f => f());
  };
  document.addEventListener('cai-app-san-sang', choCai);

  if (coTam) {
    // MẪU ĐỒNG BỘ GÓI (16/12/2026, anh duyệt mẫu): MỘT kiểu duy nhất – danh sách gọn theo nhóm, mỗi mục 1 hàng (biểu tượng + tên + mô tả + ›), hết hạn và còn hạn cùng bố cục.
    const hangDs = (ic, ten, mo, fn, mau) => {
      const phu = h('small', {}, mo || '');
      if (!mo) phu.hidden = true;
      const b = h('button', { class: 'gl-dong', type: 'button', onclick: fn },
        h('span', { class: 'gt-ic' }, bt(ic, mau === 'cam', mau && mau !== 'cam' ? mau : '')),
        h('span', { class: 'gt-tx' }, h('b', {}, ten), phu), h('span', { class: 'gt-mui', 'aria-hidden': 'true' }, '›'));
      b._phu = phu;
      return b;
    };
    const nhomDs = (ten, ds) => {
      const t = h('p', { class: 'gt-nhom' }, ten), bang = h('div', { class: 'gt-bang' }, ...ds);
      const cap = () => { const co = ds.some(b => !b.hidden); t.hidden = bang.hidden = !co; };
      capNhatNhom.push(cap); cap();
      return [t, bang];
    };
    const mucDs = k => { const b = hangDs(M[k].ic, tenM(k), '', () => moMuc(k), M[k].mau); if (M[k].an) { b.hidden = true; M[k].nutTron = b; } return b; };
    // Cây của tôi
    const cuaToi = [];
    if (typeof gcMo === 'function') cuaToi.push(hangDs('goc', 'Thử đặt cây vào góc nhà', 'Bày thử cây vào góc nhà trước khi mua', () => gcMo(nd)));
    // Bước R (anh duyệt 18/12/2026): bỏ dòng "Cây nhà tôi" ở tab Thêm – lối vào mới ở cuối tab Vườn (mục 🏷️ Có ở shop → "Cây nhà tôi ›"); màn cũ giữ nguyên
    if (typeof vpMo === 'function' && typeof vpCoOShop !== 'function') cuaToi.push(hangDs('chau', 'Cây nhà tôi', 'Ghi cây anh/chị muốn trồng', () => vpMo(nd)));
    if (M.nk.co) {
      const dongNk = hangDs('sach', tenM('nk'), '', () => moMuc('nk'));
      cuaToi.push(dongNk);
      Promise.all([nkChu(), nkDuLieu(false)]).then(([C, D]) => {
        dongNk._phu.textContent = D && D.so_lan > 0 ? 'Đã kiểm tra nước ' + D.so_lan + ' lần, đúng hẹn ' + D.dung_hen + ' lần' : C.the.chua_co;
        dongNk._phu.hidden = !dongNk._phu.textContent;
      }).catch(() => {});
    }
    if (M.tv.co) hangTV = true;
    than.append(...nhomDs('Cây của tôi', cuaToi),
      ...nhomDs(GT_CHU.nhom_nhac, ['lich', 'cai'].filter(k => M[k].co).map(mucDs)),
      ...nhomDs(GT_CHU.nhom_shop, ['tv', 'hoi', 'tim'].filter(k => M[k].co).map(mucDs))); // Bước R 18/12: bỏ dòng Nhờ shop khám cây (đã có tab Cây có vấn đề?)
    than.append(h('div', { class: 'gt-bang gl-rieng' }, mucDs('rieng')));
    choCai();
  } else {
    // KHÔNG có tcTam: danh sách gập/mở cũ (gtDong)
    const dong = {};
    const lay = k => (dong[k] = gtDong(M[k].ic, tenM(k), () => M[k].tao(), k === 'cai', M[k].mau));
    const nhacDs = ['lich', 'cai'].filter(k => M[k].co).map(lay);
    const shopDs = ['tv', 'hoi', 'tim'].filter(k => M[k].co).map(lay); // Bước R 18/12
    than.append(h('p', { class: 'gt-nhom' }, GT_CHU.nhom_nhac), h('div', { class: 'gt-bang' }, ...nhacDs), h('p', { class: 'gt-nhom' }, GT_CHU.nhom_shop), h('div', { class: 'gt-bang' }, ...shopDs),
      h('div', { class: 'gt-bang', style: 'margin-top:14px' }, lay('rieng')));
    dong.cai.hidden = true; M.cai.dong = dong.cai; hangTV = dong.tv || null;
    choCai();
  }

  // Màn "Cây nhà mình qua 4 mùa" (#them/bon-mua) thay danh sách; bài cuối dẫn về mục Thư viện
  if (typeof hdmGan === 'function') hdmGan(tab, lop, () => {
    if (coTam) setTimeout(() => moMuc('tv'), 60);
    else if (hangTV && hangTV.scrollIntoView) setTimeout(() => { hangTV.open = true; hangTV.scrollIntoView({ block: 'center' }); }, 60);
  });
}

function gonKieu() {
  if (document.getElementById('kieu-gon-tab')) return;
  const s = document.createElement('style');
  s.id = 'kieu-gon-tab';
  s.textContent = 'body.co-tab>.vo-cai-app{display:none}'
    + '.gt-bang{background:#fff;border:0;border-radius:20px;padding:0 14px;box-shadow:0 2px 10px rgba(14,90,44,.07);margin-bottom:6px}'
    + '.gt-nhom{margin:24px 6px 8px;font-size:15px;font-weight:800;color:var(--nhat);text-transform:uppercase;letter-spacing:.05em}'
    + '.gt-dong{border-bottom:1px solid var(--vien)}.gt-dong:last-child{border-bottom:0}.gt-dong[hidden]{display:none}'
    + '.gt-dong>summary,.gt-goiy>summary{display:flex;align-items:center;gap:12px;padding:13px 0;cursor:pointer;list-style:none;-webkit-tap-highlight-color:transparent}'
    + '.gt-dong>summary::after,.gt-goiy>summary::after{display:none!important}.gt-dong>summary::-webkit-details-marker,.gt-goiy>summary::-webkit-details-marker{display:none}'
    + '.gt-ic .bt{width:44px;height:44px;border-radius:14px}.gt-ic .bt svg{width:24px;height:24px}'
    + '.gt-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.gt-tx b{font-size:16px;font-weight:700;line-height:1.3}.gt-tx small{font-size:15px;color:var(--nhat);line-height:1.35}'
    + '.gt-mui{margin-left:auto;font-size:20px;line-height:1;color:#a9b4ab;transition:transform var(--td-vua) var(--dc-ra)}'
    + 'details[open]>summary .gt-mui{transform:rotate(90deg)}'
    + '.gt-noi{padding:0 0 14px}.gt-noi>.the{margin:0;border:0;box-shadow:none;padding:0}'
    + '.gt-goiy{padding:0 14px}.gt-goiy>summary{padding:14px 0}.gt-goiy>.gt-noi{padding:0 0 14px}.gt-goiy>.gt-noi>*{margin-top:8px}'
    + '.gt-goi-bang{padding:6px 16px 16px}.gt-goi-dong{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;padding:10px 0;border-bottom:1px solid var(--vien);font-size:16px}'
    + '.gt-goi-dong span{font-weight:800;color:var(--pb-rung)}.gt-goi-dong small{flex-basis:100%;font-size:15px;color:var(--nhat)}.gt-goi-bang .ht-nut{margin-top:12px}'
    + '.gt-nhac{margin-bottom:14px}.gt-nhac .nut{margin-top:8px}'
    // Mẫu đồng bộ gói 16/12/2026: hàng danh sách tab Thêm (mỗi mục 1 hàng ≥ 56px, bấm cả hàng) + chừa đáy để thanh menu không đè chữ cuối
    + '.gl-dong{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:6px 0;background:none;border:0;border-bottom:1px solid var(--vien);font:inherit;color:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '.gl-dong:last-child{border-bottom:0}.gl-dong[hidden],.gt-bang[hidden],.gt-nhom[hidden]{display:none}.gl-dong:active{opacity:.7}.gl-rieng{margin-top:20px}'
    + 'body.co-tab{padding-bottom:calc(112px + env(safe-area-inset-bottom))}';
  document.head.append(s);
}
