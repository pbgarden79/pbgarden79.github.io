// TAB VƯỜN (bước 3 giao diện chuyên nghiệp, 27/11/2026): lưới thẻ cây có chấm màu sức khỏe + màn CHI TIẾT CÂY.
// Gắn ở app.js → veTrangTab (chỉ máy đã kích hoạt). Kệ cũ manHinhVuon (vuon.js) vẫn dùng cho máy chưa kích hoạt.
// Màu xanh/cam/đỏ = hnTrangThai() + ô đếm oDemNgay() của màn Hôm nay (hom-nay.js) → hai màn luôn khớp nhau.
// Dữ liệu: layVuon() (vuon.js). Câu chữ: noi-dung/vuon.json (+ nút/câu đã ghi dùng chung noi-dung/hom-nay.json).
// Chi tiết cây mở bằng địa chỉ #vuon/<mã> → nút Quay lại của điện thoại trở về lưới.
let _vlChu = null;
function vlChu() {
  if (!_vlChu) _vlChu = layNoiDungMotFile('vuon.json').catch(e => { _vlChu = null; throw e; }); // 20/12: có thử lại 2 lần; lỗi thì xóa bộ nhớ để lần sau tải lại
  return _vlChu;
}
const vlTen = cay => cay.ten.replace(/\s*\(.*\)$/, '');
// Kiểu "Nhà kính" (tiền tố vn-, 11/12/2026): CSS ở khối vn-* của giao-dien.css
/** Tên view-transition của ảnh 1 cây (thẻ lưới ↔ ảnh lớn Chi tiết dùng CHUNG tên → ảnh bay). Chỉ chữ/số/gạch. */
const vnTenBay = ma => 'vn-' + String(ma).replace(/[^A-Za-z0-9_-]/g, '-');
/** Chèn chuỗi HTML dựng sẵn (hình kính, ktLa, ktVong – không có chữ khách nhập) vào phần tử. */
function vnThem(cha, html, html2) { const t = document.createElement('template'); t.innerHTML = (html || '') + (html2 || ''); cha.append(t.content); }
const VN_KINH = '<svg class="vn-kinh" viewBox="0 0 390 300" preserveAspectRatio="none" fill="none" stroke="#fff" stroke-width="1.5" aria-hidden="true"><path d="M-10 300V120Q195-40 400 120V300"/><path d="M60 300V95M130 300V52M195 300V40M260 300V52M330 300V95"/><path d="M-10 200H400M-10 250H400"/><path d="M30 120Q195 10 360 120"/></svg>';
// Nhãn 3 nút chuyển trong Chi tiết cây (gọn tab đợt B)
const VL_TT = { ok: 'Ổn', sap: 'Sắp tới hẹn', tre: 'Cần xem' }; // chip trạng thái: chữ anh duyệt 06/12, bỏ emoji (xác nhận 07/12)
const CT_CHU = { cham: 'Chăm sóc', lich: 'Lịch', anh: 'Ảnh', mt: 'Môi trường' }; // mt = tab Môi trường (anh yêu cầu, duyệt 21/12/2026), đứng thứ 2

/** Ảnh loại cây (mục "anh" trong cay.json); không có / lỗi tải → biểu tượng trên nền xanh. */
function vlAnhNho(cay, uuTien) {
  // Đợt A (08/12/2026): khung vuông giữ chỗ cố định (không nhảy khi tải), ảnh hiện mờ dần khi tải xong (class nc-da), khung xương chỉ ở lưới Vườn (.nc-cho);
  // ảnh dưới màn đầu tải lười (lazy), ảnh nằm ngay màn đầu (uuTien = true) tải ngay.
  const o = h('div', { class: 'vl-anh' }, h('span', {}, cay.bieu_tuong || '🌿'));
  const a = cay.anh;
  if (a && /^https:\/\//.test(a.link || '')) {
    const img = h('img', { src: a.link, alt: '', loading: uuTien ? 'eager' : 'lazy', decoding: 'async' });
    const da = () => { o.classList.remove('nc-cho'); o.classList.add('nc-da'); };
    o.classList.add('nc-cho');
    img.onload = da;
    img.onerror = () => { img.remove(); o.classList.remove('nc-cho'); };
    o.append(img);
    setTimeout(() => { if (img.complete && img.naturalWidth) da(); }, 0); // ảnh có sẵn trong bộ nhớ đệm
    setTimeout(da, 6000); // chốt: không bao giờ để ảnh ẩn mãi
  }
  return o;
}

/** Tab Vườn. ma = mã đang mở bằng ?c= (tô viền thẻ đó) hoặc ''. conHan = còn hạn nâng cao/gói. */
function manHinhVuonLuoi(nd, ma, conHan) {
  vlKieu();
  if (typeof hnKieu === 'function') hnKieu(); // kiểu ô đếm .hn-o
  const vung = h('div', { class: 'vuon-luoi' }, h('p', { class: 'nho' }, 'Đang tải vườn…'));
  let ds = null, chu = null, hn = null, tim = '', moPanel = '', truocCT = null, loiVuon = false; // loiVuon: layVuon lỗi (cờ .loi) → báo chưa tải được, không báo "chưa có cây"
  const maChiTiet = () => { const m = location.hash.match(/^#vuon\/(.+)$/); return m ? decodeURIComponent(m[1]).toUpperCase() : ''; };
  const ve = bay => {
    if (!ds || !chu) return;
    const m = maChiTiet(), c = m && ds.find(x => x.ma.toUpperCase() === m);
    const dangCT = !!c;
    const man = c ? veChiTiet(c) : veLuoi();
    // Đợt 2 giao diện: đi tới chi tiết = trượt vào từ phải; về lưới = trượt vào từ trái (chỉ khi đổi màn, không phải lần vẽ lại).
    // Kiểu Nhà kính (11/12/2026): khi dùng "ảnh bay" (bay = true) thì bỏ trượt, ảnh tự bay từ thẻ sang ảnh lớn
    if (!bay && truocCT !== null && truocCT !== dangCT && man.classList) man.classList.add(dangCT ? 'c-vao-phai' : 'c-vao-trai');
    truocCT = dangCT;
    vung.replaceChildren(man);
    if (typeof demSo === 'function') demSo(vung);
    if (!dangCT && typeof tcChieuSau === 'function') tcChieuSau(vung); // lá trôi ở đầu xanh chạy theo cuộn
  };
  const nap = moi => layVuon(moi).then(d => {
    loiVuon = !!d.loi;
    ds = d.filter(c => nd.cay[c.cay]);
    // chủ shop xem thử loại cây chưa có combo → thẻ giả (không ghi gì), giống hom-nay.js / manHinhCham
    if (ma && !ds.some(c => c.ma === ma) && typeof laMaXem === 'function' && laMaXem(ma) && nd.combo[ma])
      ds.push({ ma, cay: nd.combo[ma].cay, kich_hoat: homNay(), ngay_cham: [] });
    ve();
  });
  Promise.all([vlChu(), hnChu()]).then(([a, b]) => { chu = a; hn = b; return nap(); })
    .catch(() => vung.replaceChildren(manHinhVuon(nd, ma))); // thiếu câu chữ → kệ cũ
  const doi = () => { if (vung.isConnected) nap(); else document.removeEventListener('vuon-doi', doi); };
  document.addEventListener('vuon-doi', doi); // bấm "Đã kiểm tra nước" ở Hôm nay / chi tiết → vẽ lại
  const doiDiaChi = () => {
    if (!vung.isConnected) return window.removeEventListener('hashchange', doiDiaChi);
    if (!/^#vuon(\/|$)/.test(location.hash)) return;
    moPanel = '';
    const doi = bay => { ve(bay); scrollTo(0, 0); };
    // Ảnh bay (View Transitions): chỉ khi trình duyệt có và máy KHÔNG bật Giảm chuyển động; không thì vẽ thường
    const giam = typeof hvGiam === 'function' ? hvGiam() : !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (document.startViewTransition && !giam) {
      try { document.startViewTransition(() => doi(true)); } catch (e) { doi(false); }
    } else doi(false);
  };
  window.addEventListener('hashchange', doiDiaChi);

  // ───── Lưới thẻ cây ─────
  function veLuoi() {
    const L = chu.luoi;
    const muc = ds.map(c => ({ c, cay: nd.cay[c.cay], s: hnTrangThai(c, nd.cay[c.cay]) }));
    // Kiểu "Nhà kính" (11/12/2026, anh duyệt 08/12): đầu xanh có khung kính + tia nắng + lá trôi + 3 chip đếm; ô tìm kiểu kính; lưới ảnh so le 2 cột (cột phải lệch xuống)
    const xanh = h('div', { class: 'man-xanh vn-dau' });
    vnThem(xanh, VN_KINH, '<div class="vn-tia"></div>');
    if (typeof ktLa === 'function') vnThem(xanh, ktLa({ x: -26, y: 40, w: 60, mau: '#7ccb55', sau: .1, mo: .45, ben: 'right', r0: -20, r1: -6 }));
    xanh.append(h('h2', {}, String(L.tieu_de).replace(/^\p{Extended_Pictographic}️?\s*/u, '')));
    const the = h('div', { class: 'man-than' });
    const goc = h('div', {}, xanh, the);
    if (!muc.length) {
      xanh.append(h('p', {}, loiVuon && nd.loiNhan.he_thong_cham ? nd.loiNhan.he_thong_cham : L.trong)); // lỗi tải → câu đã duyệt "hệ thống đang chậm"
      the.append(h('div', { class: 'vn-luoi' }, h('div', { class: 'vn-cot' }, theThem())));
      if (typeof vpCoOShop === 'function') { try { the.append(vpCoOShop(nd, [])); } catch (e) { /* bỏ qua */ } } // Bước R: mục Có ở shop cuối Vườn
      return goc;
    }
    // Bước R (anh duyệt 18/12/2026): bỏ câu đầu trang + 3 chip đếm (trễ/sắp/ổn) – Hôm nay đã nói cây nào cần kiểm tra; Vườn chỉ còn chip trên từng thẻ cây
    // Lưới ảnh THẬT của shop (hình vẽ AI, ô Đổi mùa, chú thích 🟢🟠🔴 đã bỏ từ đợt hoàn thiện 2). Hai cột so le: thẻ lẻ cột trái, thẻ chẵn cột phải
    const luoi = h('div', { class: 'vn-luoi' }), cotT = h('div', { class: 'vn-cot' }), cotP = h('div', { class: 'vn-cot' });
    luoi.append(cotT, cotP);
    const khongThay = h('p', { class: 'nho', hidden: '' }, L.khong_thay);
    const loc = () => {
      const q = tim.toUpperCase().replace(/[^A-Z0-9]/g, '');
      const so = (q.match(/^C?0*(\d+)$/) || [])[1]; // gõ "3", "C3", "c003" đều ra C003
      let con = 0;
      luoi.querySelectorAll('.vn-the[data-ma]').forEach(el => {
        const hien = !q || el.dataset.tim.includes(q) || (so && (el.dataset.ma.match(/^C0*(\d+)$/i) || [])[1] === so);
        el.hidden = !hien; if (hien) con++;
      });
      khongThay.hidden = con > 0;
    };
    if (muc.length >= 4) { // nhiều cây → ô tìm theo mã (chủ shop xem mọi mã cũng dùng được)
      const o = h('input', { type: 'search', class: 'vl-tim vn-tim', placeholder: L.tim, 'aria-label': L.tim, autocapitalize: 'characters', value: tim });
      o.oninput = () => { tim = o.value; loc(); };
      xanh.append(o); // ô tìm nằm trong phần đầu xanh
    }
    const ds2 = muc.map(theCay); ds2.push(theThem());
    ds2.forEach((el, i) => (i % 2 ? cotP : cotT).append(el));
    the.append(luoi, khongThay);
    // Ghi công ảnh (bắt buộc theo giấy phép CC): tác giả + giấy phép từng ảnh loại cây đang hiện
    // Vườn 2D: lưới chỉ hiện hình vẽ → ghi nguồn hình vẽ (ảnh chụp + ghi công vẫn ở Chi tiết cây)
    const anh = [...new Set(muc.map(x => x.c.cay))].map(k => nd.cay[k].anh).filter(a => a && a.tac_gia && a.giay_phep !== 'ảnh của shop');
    // Mẫu đồng bộ gói 16/12/2026: gọn 1 hàng cao 44px "Nguồn ảnh minh họa ›" + "Xem chi tiết"; bấm mới mở đủ ghi công (chữ ghi công cũ giữ nguyên, bắt buộc theo giấy phép CC)
    if (anh.length) the.append(h('details', { class: 'vl-gc' }, h('summary', {}, h('span', {}, 'Nguồn ảnh minh họa ›'), h('u', {}, 'Xem chi tiết')),
      h('p', { class: 'vl-ghi-cong' }, L.ghi_cong_anh + ' – ', ...anh.flatMap((a, i) => [
        i ? ' · ' : '', a.trang ? h('a', { href: a.trang, target: '_blank', rel: 'noopener' }, a.tac_gia + ' (' + a.giay_phep + ')') : a.tac_gia + ' (' + a.giay_phep + ')']))));
    // Bước R (anh duyệt 18/12/2026): cuối Vườn có mục '🏷️ Có ở shop' (gộp màn Cây nhà tôi vào đây; lối vào cũ ở Hôm nay/Thêm đã bỏ) – vuon-pb.js
    if (typeof vpCoOShop === 'function') { try { the.append(vpCoOShop(nd, muc.map(x => x.c.cay))); } catch (e) { /* bỏ qua */ } }
    if (tim) loc();
    return goc;
  }

  function theCay(x) {
    const L = chu.luoi, s = x.s;
    const nhan = s.t.cuoi === homNay() ? L.the_da : s.con < 0 ? hnThay(L.the_tre, { n: -s.con })
      : s.con === 0 ? L.the_nay : s.con === 1 ? L.the_mai : hnThay(L.the_con, { n: s.con });
    // Kiểu "Nhà kính": ảnh THẬT 3:4 (ảnh nhỏ anh/nho/ trước, lỗi thì ảnh gốc), tên + dòng hẹn đè chân ảnh, chip trạng thái góc trên, vòng nước góc dưới; cây cần xem có viền cam/đỏ.
    // Ảnh có view-transition-name riêng từng cây → chạm cây thì ảnh bay sang ảnh lớn Chi tiết.
    const hinh = h('span', { class: 'vn-hinh', style: 'view-transition-name:' + vnTenBay(x.c.ma) }, h('span', { class: 'vn-bt' }, x.cay.bieu_tuong || '🌿'));
    const a = x.cay.anh;
    if (a && /^https:\/\//.test(a.link || '')) {
      // ảnh của shop (pbgarden79.github.io/anh/X.jpg) có bản nhỏ nhẹ /anh/nho/X.jpg; ảnh nguồn khác dùng nguyên link
      const nho = (a.link.match(/^https:\/\/pbgarden79\.github\.io\/anh\/([\w-]+\.jpg)$/) || [])[1];
      const img = h('img', { src: nho ? '/anh/nho/' + nho : a.link, alt: '', loading: 'lazy', decoding: 'async' });
      let thu = !nho; // không có bản nhỏ → lỗi thì thôi, ẩn ảnh
      img.onerror = () => { if (!thu++) img.src = a.link; else img.remove(); };
      hinh.append(img);
    }
    const huy = h('span', { class: 'vn-huy' });
    if (typeof ktVong === 'function') vnThem(huy, ktVong(s.con, s.t.cuoi === homNay(), 17));
    huy.append(bt('nuoc', false, 'net'));
    return h('a', { class: 'vn-the ' + s.mau + (s.mau !== 'ok' ? ' can' : '') + (x.c.ma === ma ? ' dang-xem' : ''), href: '#vuon/' + encodeURIComponent(x.c.ma),
      'data-ma': x.c.ma, 'data-tim': (x.c.ma + vlTen(x.cay)).toUpperCase().replace(/[^A-Z0-9]/g, '') },
      hinh, h('span', { class: 'kt-tt ' + s.mau }, h('i', {}), s.con === 0 ? 'Hôm nay' : VL_TT[s.mau]), // 1214f L4: tới hẹn đúng ngày → "Hôm nay"
      h('span', { class: 'vn-ten' }, h('b', {}, vlTen(x.cay)), h('small', {}, x.c.ma + ' · ' + nhan.replace(/^(Còn|Trễ) (\d+) ngày$/, '$1 $2 ngày'))), huy); // 17/12 L1: "Còn 6 ngày" liền một cụm (khoảng trắng không ngắt), chữ giữ nguyên
  }

  function theThem() {
    const L = chu.luoi;
    return h('a', { class: 'vn-the them', href: nd.lienHe.messenger, target: '_blank', rel: 'noopener' },
      h('span', {}, '＋'), h('b', {}, L.them_cay), h('small', {}, L.them_cay_nho));
  }

  // ───── Chi tiết cây ─────
  function veChiTiet(c) {
    const C = chu.chi_tiet, v = hn.viec, cay = nd.cay[c.cay], s = hnTrangThai(c, cay), t = s.t;
    if (!nd.combo[c.ma]) nd.combo[c.ma] = { cay: c.cay, goi: '', chau: '', gia_the: '' }; // van-de.js cần nd.combo[mã]
    // Kiểu B: ảnh lớn phủ đầu màn (nút quay lại dạng viên thuốc trắng trên ảnh, dòng ghi công ảnh viên mờ góc dưới – BẮT BUỘC giữ), thẻ trắng kéo lên đè chân ảnh
    const anhLon = typeof anhCay === 'function' ? anhCay(cay) : '';
    // Hướng C: ảnh dính trên cùng (sticky), phóng chậm (hv-zoom); tấm kem .c-tam trượt lên che dần ảnh
    if (anhLon && anhLon.querySelector) { const im = anhLon.querySelector('img'); if (im) im.classList.add('hv-zoom'); }
    const vo = h('div', { class: 'vl-chi-tiet' },
      h('div', { class: 'ct-anh c-ct-anh', style: 'view-transition-name:' + vnTenBay(c.ma) }, anhLon || h('div', { class: 'vl-anh lon' }, h('span', {}, cay.bieu_tuong || '🌿')),
        h('a', { class: 'vl-lui', href: '#vuon' }, C.quay_lai)));

    // Đầu: tên + mã + sức khỏe + ô số liệu
    const dau = h('section', { class: 'the vl-dau' },
      h('h2', {}, vlTen(cay)),
      h('div', { class: 'ht-ph' }, ((cay.ten.match(/\(([^)]*)\)\s*$/) || [])[1] ? (cay.ten.match(/\(([^)]*)\)\s*$/) || [])[1] + ' · ' : '') + c.ma),
      h('p', { class: 'vl-ma' },
        h('span', { class: 'nhan-tt ' + s.mau }, h('span', { class: 'cham-sk ' + s.mau }), ' ', C['tt_' + s.mau])),
      /^C7\d{3}$/.test(c.ma) ? '' : h('p', { class: 'nho' }, hnThay(s.veNha === 0 && C.ve_nha_moi ? C.ve_nha_moi : C.ve_nha, { n: s.veNha, ngay: ngayVN(c.kich_hoat) }))); // ngày đầu (lỗi 9). PB-63 A: thẻ thử (C7xxx, người dùng thử chưa chắc có cây) không hiện dòng "về nhà"

    // Ô đếm ngày: chỉ những mục có dữ liệu thật (nước = nhật ký chăm; ảnh = nhật ký ảnh trên máy)
    const oAnh = h('div', { class: 'vl-o', hidden: '' }, h('b', {}, '0'), h('span', {}, C.o_anh));
    const hang = h('div', { class: 'vl-hang-o' }, oDemNgay(hn, s),
      /^C7\d{3}$/.test(c.ma) ? '' : h('div', { class: 'vl-o' }, h('b', { 'data-dem': String(s.veNha) }, String(s.veNha)), h('span', {}, C.o_ve_nha)),
      h('div', { class: 'vl-o' }, h('b', { 'data-dem': String(t.ds.length) }, String(t.ds.length)), h('span', {}, C.o_lan)), oAnh);
    if (conHan && typeof nkaDanhSach === 'function')
      nkaDanhSach(c.ma).then(a => { if (a.length) { oAnh.firstChild.textContent = String(a.length); oAnh.hidden = false; } }).catch(() => {});
    dau.append(hang);
    const than = h('div', { class: 'man-than ct c-tam' }, h('div', { class: 'c-tay' }), dau);
    vo.append(than);

    // ───── GỌN TAB đợt B (08/12/2026, anh duyệt mẫu): 3 nút chuyển Chăm sóc | Lịch | Ảnh – mỗi lần chỉ thấy 1 phần ─────
    // Chăm sóc = 5 nút tròn (câu chữ nguyên từ cay.json) + nút "Đã kiểm tra nước"; Lịch = lần cuối/tới + lịch tháng; Ảnh = nhật ký ảnh.
    // Nguồn + Hỏi shop + Cây có vấn đề? thu thành 1 hàng nhỏ ở cuối. Không xóa chữ nào, chỉ gập lại.
    const bao = h('p', { class: 'bao' });

    // — Phần Chăm sóc —
    const pCham = h('div', { class: 'vl-ph' });
    const NHOM = [{ ten: 'Ánh sáng', bt: 'nang', em: ['☀', '🪴'] }, { ten: 'Tưới nước', bt: 'nuoc', em: ['💧', '🚫'] },
      { ten: 'Độ ẩm', bt: 'am', em: ['💦', '🌡'] }, { ten: 'Bón phân', bt: 'phan', em: ['🧪'] }, { ten: 'An toàn', bt: 'an', em: ['🐾', '🧤'] }];
    const nhom = NHOM.map(n => ({ ...n, ds: [] }));
    cay.cham.forEach(d => { const e = Array.from(d)[0], g = nhom.find(n => n.em.includes(e)) || nhom[0]; g.ds.push(d); });
    // 1223a: có doc_tinh hợp lệ → nhóm An toàn hiện dòng độc/không độc (giống trang cây), thay các dòng 🐾/🧤 cũ
    try { const dt = typeof dtHopLe === 'function' ? dtHopLe(cay) : null; if (dt) { const a = nhom.find(n => n.bt === 'an'); a.ds = []; a.dt = dt; } } catch (e) { /* giữ như cũ */ }
    const co = nhom.filter(n => n.ds.length || n.dt), mac = co.find(n => n.bt === 'nuoc') || co[0];
    // Hoàn thiện đợt 2: dòng "Nguồn: … ›" nằm TRONG thẻ lời khuyên (bấm › mở danh sách nguồn cũ); đoạn hướng dẫn kiểm tra nước (trước là ⓘ) nằm trong nút "Tưới nước"
    const loiNoi = h('div', {});
    const nguonEl = cay.nguon ? h('details', { class: 'ht-nguon-ct' }, h('summary', {}, 'Nguồn: ' + cay.nguon[0].ten.replace(/^.*\(([^)]*)\)\s*$/, '$1') + ' ›'),
      h('p', { class: 'nho' }, ...cay.nguon.flatMap((n, i) => [i ? ' · ' : '', h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)]))) : '';
    const loiCham = h('div', { class: 'c-loi-cham' }, loiNoi, nguonEl);
    // 1221e: cây gắn bảng gỗ có câu kiểm tra nước riêng (hom-nay.json → cay_rieng); cây khác / thiếu → câu chung
    let hdNuoc = v.huong_dan; try { const r = typeof hnRieng === 'function' ? hnRieng(hn, c.cay, cay) : null; if (r && r.huong_dan) hdNuoc = r.huong_dan; } catch (e) { hdNuoc = v.huong_dan; }
    const hienLoi = n => {
      loiNoi.replaceChildren(...(n.dt ? dtVuon(n.dt) : n.ds.map(d => h('p', {}, d))),...(n.bt === 'nuoc' && conHan && hdNuoc ? [h('p', { class: 'nho' }, hdNuoc)] : []));
      loiCham.classList.remove('doi'); void loiCham.offsetWidth; loiCham.classList.add('doi');
    };
    const chon = h('div', { class: 'c-chon' }, ...co.map(n => {
      const b = h('button', { type: 'button', class: 'hv-nay', 'aria-pressed': String(n === mac) }, h('i', {}, bt(n.bt)), n.ten);
      b.onclick = () => { chon.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); hienLoi(n); };
      return b;
    }));
    if (mac) hienLoi(mac);
    pCham.append(co.length ? chon : '', co.length ? loiCham : '');
    if (conHan) {
      if (t.cuoi === homNay()) pCham.append(h('p', { class: 'bao xanh' }, C.da_hom_nay));
      else {
        const nut = h('button', { class: 'nut vl-nut-nuoc hv-nay', type: 'button' }, BTT(v.nut, 'nut'));
        // Bước R (anh duyệt 18/12/2026): bỏ thẻ xanh 'Việc hôm nay' (trùng Hôm nay) – nút luôn nằm ở phần Chăm sóc (20/12: gỡ nhánh cũ không còn dùng)
        nut.onclick = async () => {
          nut.disabled = true; bao.className = 'bao'; bao.textContent = '';
          const r = await goiHam('ghi_cham', { p_ma: c.ma }, false);
          if (r.ok && r.data && r.data.chu_shop) { if (typeof banGiot === 'function') banGiot(nut); bao.className = 'bao xanh'; bao.textContent = '👑 Chế độ chủ shop: bấm thử, không ghi vào nhật ký của khách.'; if (typeof nkSauCham === 'function') nkSauCham(r.data); return; }
          if (r.ok && r.data && r.data.ok) { if (typeof banGiot === 'function') banGiot(nut); bao.className = 'bao xanh'; bao.textContent = v.da_ghi; if (typeof nkSauCham === 'function') nkSauCham(r.data); await layVuon(true); setTimeout(() => document.dispatchEvent(new Event('vuon-doi')), 1400); }
          else { nut.disabled = false; bao.textContent = v.loi; }
        };
        pCham.append(h('div', { class: 'vl-nuoc' }, nut, bao));
      }
    } else pCham.append(h('p', { class: 'vd-khoa' }, v.het_han));

    // — Phần Lịch —
    const pLich = h('div', { class: 'vl-ph', hidden: '' });
    pLich.append(h('p', { class: 'nho' }, (t.cuoi ? hnThay(C.lan_cuoi, { ngay: ngayVN(t.cuoi) }) : C.chua_lan) + ' · ' + hnThay(C.lan_toi, { ngay: ngayVN(t.toi) })));
    if (conHan && typeof lichCham === 'function') pLich.append(lichCham(t));
    else if (!conHan) pLich.append(h('p', { class: 'vd-khoa' }, v.het_han));

    // — Phần Ảnh (nhật ký ảnh trên máy; chỉ khi còn hạn) —
    const coAnh = typeof manHinhNhatKyAnh === 'function';
    const pAnh = h('div', { class: 'vl-ph', hidden: '' });
    let daVeAnh = false;
    const veAnh = () => { if (daVeAnh) return; daVeAnh = true; pAnh.append(conHan ? manHinhNhatKyAnh(nd, c.ma) : h('p', { class: 'vd-khoa' }, v.het_han)); };

    // — Phần Môi trường (tab 4, 21/12/2026): 6 ý + nguồn từ cay.json → moi_truong; cây chưa có mục này thì không hiện tab —
    const pMt = h('div', { class: 'vl-ph', hidden: '' });
    let coMt = false;
    try {
      const mt = cay.moi_truong;
      if (mt && Array.isArray(mt.muc) && mt.muc.length) {
        mt.muc.forEach(x => {
          const ng = Array.isArray(x.nguon) ? x.nguon.filter(n => n && /^https:\/\//.test(n.link || '')) : [];
          pMt.append(h('section', { class: 'mt-hang' }, h('b', {}, x.tieu_de), h('p', {}, x.y),
            ...(ng.length ? [h('p', { class: 'nho mt-nguon' }, h('span', {}, 'Nguồn:'), ...ng.map(n => h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)))] : [])));
        });
        if (mt.ghi_chu_nguon) pMt.append(h('p', { class: 'nho' }, mt.ghi_chu_nguon));
        coMt = true;
      }
    } catch (e) { coMt = false; }

    // — 3–4 nút chuyển —
    const PH = [{ id: 'cham', ten: CT_CHU.cham, el: pCham }];
    if (coMt) PH.push({ id: 'mt', ten: CT_CHU.mt, el: pMt });
    PH.push({ id: 'lich', ten: CT_CHU.lich, el: pLich });
    if (coAnh) PH.push({ id: 'anh', ten: CT_CHU.anh, el: pAnh });
    if (!PH.some(x => x.id === moPanel)) moPanel = 'cham';
    const seg = h('div', { class: 'vl-seg vn-seg', role: 'tablist', style: '--n:' + PH.length }, h('i', {})); // <i> = viên trắng trượt dưới nút đang chọn
    const chonPh = id => {
      moPanel = id;
      seg.style.setProperty('--vi', String(Math.max(0, PH.findIndex(x => x.id === id))));
      PH.forEach(x => { x.el.hidden = x.id !== id; x.nut.setAttribute('aria-selected', String(x.id === id)); });
      if (id === 'anh') veAnh();
    };
    PH.forEach(x => { x.nut = h('button', { type: 'button', role: 'tab', class: 'hv-nay', onclick: () => chonPh(x.id) }, x.ten); seg.append(x.nut); });
    than.append(seg, pCham, pLich, pAnh, pMt);
    chonPh(moPanel);

    // — Chân gọn: Nguồn · Hỏi shop · Cây có vấn đề? —
    const lienHe = nutLienHe(nd.lienHe, c.ma, c.cay); // dùng lại link m.me?ref=<mã>_<loại cây> đã duyệt
    // Hoàn thiện đợt 2: chân gom còn 1 hàng 2 nút viền (Hỏi shop · Cây có vấn đề?); Nguồn đã vào thẻ lời khuyên
    const boEm = s => String(s || '').replace(/^\p{Extended_Pictographic}️?\s*/u, '');
    const chan = h('div', { class: 'ht-hang2' },
      h('a', { class: 'ht-nut vien hv-nay', href: lienHe.querySelector('a').href, target: '_blank', rel: 'noopener' }, bt('nhan', false, 'bt-nut'), boEm(C.nut_hoi)),
      h('a', { class: 'ht-nut vien hv-nay', href: '#van-de/' + encodeURIComponent(c.ma) }, bt('hoi', false, 'bt-nut'), boEm(C.nut_vd)));
    than.append(chan);
    return vo;
  }

  return vung;
}

/** Kiểu riêng tab Vườn (để ở đây cho khỏi sửa giao-dien.css). Dùng biến màu --ok/--sap/--tre (bước 1). */
function vlKieu() {
  if (document.getElementById('kieu-vuon-luoi')) return;
  const s = document.createElement('style');
  s.id = 'kieu-vuon-luoi';
  s.textContent = '.vl-luoi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}'
    + '.vl-the{display:flex;flex-direction:column;gap:0;padding:0;overflow:hidden;border:1px solid var(--vien);border-radius:20px;background:#fff;'
    + 'box-shadow:var(--bong);text-decoration:none;color:var(--chu);font-size:13px;-webkit-tap-highlight-color:transparent}'
    + '.vl-the[hidden]{display:none}.vl-the:active{transform:scale(.98)}'
    + '.vl-the.dang-xem{border-color:var(--xanh);box-shadow:0 0 0 2px var(--ok-nen)}'
    + '.vl-the>b,.vl-the>.nho,.vl-the>.nhan-tt{margin-left:12px;margin-right:12px}.vl-the>:last-child{margin-bottom:12px}'
    + '.vl-the b{font-size:15px;line-height:1.3;margin-top:10px}.vl-the .nho{font-size:13px}.vl-the .nhan-tt{align-self:flex-start;margin-top:6px}'
    + '.vl-the.them{border:1.5px dashed #b9d3ae;box-shadow:none;color:var(--xanh-dam)}'
    + '.vl-anh{position:relative;aspect-ratio:1/1;border-radius:12px;overflow:hidden;background:linear-gradient(160deg,#e5f4e4,#cfe8c6);display:flex;align-items:center;justify-content:center}'
    + '.vl-the .vl-anh{border-radius:0}'
    + '.vl-anh>span:first-child{font-size:44px}.vl-anh img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}'
    + '.vl-anh .cham-sk{position:absolute;top:10px;right:10px;width:12px;height:12px;border:0;box-shadow:0 0 0 3px #fff}'
    + '.vl-the.them .vl-anh{background:#f6faf4}.vl-the.them .vl-anh>span{font-size:34px;color:var(--xanh)}'
    + '.vl-anh.lon{aspect-ratio:4/3;margin:0 0 10px}.vl-anh.lon>span:first-child{font-size:80px}'
    + 'input.vl-tim{display:block;width:100%;margin:0 0 12px;padding:13px 14px 13px 40px;font:inherit;font-size:16px;border:0;border-radius:14px;-webkit-appearance:none;box-shadow:var(--bong);'
    + 'background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%235b6b5d%27 stroke-width=%272%27 stroke-linecap=%27round%27%3E%3Ccircle cx=%2711%27 cy=%2711%27 r=%277%27/%3E%3Cpath d=%27m20 20-4-4%27/%3E%3C/svg%3E") no-repeat 14px center/18px}'
    + '.vl-chu-thich{margin-top:10px}.vl-ghi-cong{font-size:11px;color:var(--nhat);margin:4px 0 0;line-height:1.4}'
    + '.ct-anh{position:relative;height:330px;margin:-8px -16px 0;background:#0b4a24;overflow:hidden}'
    + '.ct-anh .anh-cay{margin:0;height:100%}.ct-anh .anh-cay img{height:100%;aspect-ratio:auto;border:0;border-radius:0;object-fit:cover}'
    + '.ct-anh .anh-cay figcaption{position:absolute;right:10px;bottom:34px;max-width:calc(100% - 20px);font-size:12px;line-height:1.4;color:#fff;background:rgba(11,40,22,.55);border-radius:999px;padding:2px 10px}'
    + '.ct-anh .anh-cay figcaption a{color:#fff}'
    + '.ct-anh .vl-anh.lon{height:100%;aspect-ratio:auto;margin:0;border-radius:0}'
    + '.ct-anh .vl-lui{position:absolute;top:12px;left:12px;z-index:2;margin:0;padding:0 16px;min-height:44px;display:inline-flex;align-items:center;border-radius:999px;background:rgba(255,255,255,.92);color:var(--pb-rung,#0e5a2c);font-size:14px;font-weight:700;text-decoration:none}'
    + '.man-than.ct{margin-top:-24px}'
    + '.vl-dau h2{margin:0 0 8px;font-size:22px;font-weight:800;line-height:1.25;color:var(--xanh-dam)}'
    + '.vl-ma{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0}'
    + '.vl-chip{font-size:13px;font-weight:700;background:#f1f5ef;border-radius:999px;padding:2px 10px}'
    + '.vl-ma .nhan-tt{font-size:13px;padding:2px 10px}.vl-ma .cham-sk{width:8px;height:8px;box-shadow:none}'
    + '.vl-hang-o{display:grid;grid-template-columns:repeat(auto-fit,minmax(68px,1fr));gap:8px;margin:12px 0 4px}'
    + '.vl-hang-o .hn-o,.vl-o{width:auto;height:68px;border-radius:14px}.vl-hang-o .hn-o .bt-nut,.vl-hang-o .hn-o .bt-nut svg{width:24px;height:24px}'
    + '.vl-o{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#f4f7f2;color:var(--xanh-dam);text-align:center}'
    + '.vl-o[hidden]{display:none}.vl-o b{font-size:22px;line-height:1.1;color:var(--chu)}.vl-o span{font-size:13px;line-height:1.15;color:var(--nhat)}'
    + '.vl-nuoc{border-top:1px solid var(--vien);margin-top:10px;padding-top:6px}.vl-lich{margin-top:10px}'
    + '.vl-cac-loi{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;margin:0 0 6px}'
    + '.vl-loi{display:flex;align-items:center;justify-content:center;text-align:center;padding:12px 4px;border-radius:16px;'
    + 'border:1px solid var(--vien);background:#fff;box-shadow:var(--bong);font:inherit;font-size:13px;line-height:1.25;font-weight:600;color:var(--xanh-dam);text-decoration:none;cursor:pointer}'
    + '.vl-loi .bt-t{flex-direction:column;gap:6px;text-align:center}.vl-loi .bt{width:36px;height:36px}'
    + '.vl-loi[aria-expanded="true"]{border-color:var(--xanh);background:var(--ok-nen)}'
    + '.vl-hoi-nho{margin:0 4px 12px;font-size:13px}'
    // ── gọn tab đợt B: 3 nút chuyển + chân gọn ──
    + '.vl-seg{display:flex;background:#e9ece4;border-radius:14px;padding:4px;margin:14px 0}'
    + '.vl-seg button{all:unset;box-sizing:border-box;cursor:pointer;flex:1;text-align:center;font-size:14px;font-weight:600;padding:9px 6px;min-height:44px;display:flex;align-items:center;justify-content:center;border-radius:11px;color:var(--nhat);-webkit-tap-highlight-color:transparent;transition:background var(--td-vua),color var(--td-vua)}'
    + '.vl-seg button[aria-selected="true"]{background:#fff;color:var(--xanh-dam);box-shadow:0 1px 4px rgba(0,0,0,.1)}'
    + '.vl-seg button{white-space:nowrap}'
    + '.vl-seg[style*="--n:4"] button{font-size:13px;padding:9px 2px}' // 4 nút: không rớt chữ ở màn 375px, cao ≥44px
    + '.mt-hang{padding:12px 0;border-top:1px solid var(--vien)}.mt-hang:first-child{border-top:0;padding-top:4px}.mt-hang b{display:block;font-size:15px;margin-bottom:4px}.mt-hang p{margin:0 0 4px;line-height:1.5}.mt-hang .nho{font-size:13px}.mt-hang .mt-nguon{display:flex;flex-wrap:wrap;align-items:center;gap:0 12px}.mt-hang .nho a{text-decoration:underline;display:inline-flex;align-items:center;min-height:44px}'
    + '.vl-ph[hidden]{display:none}.vl-ph .vl-nuoc{border-top:0;margin-top:4px;padding-top:0}.vl-nut-nuoc{width:100%;min-height:50px;font-size:16px}'
    + '.vl-chan{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:center;margin:16px 0 4px;font-size:13px}'
    + '.vl-gc{margin-top:4px}.vl-gc>summary{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;cursor:pointer;list-style:none;font-size:13px;color:var(--nhat)}.vl-gc>summary::after{display:none!important}.vl-gc>summary::-webkit-details-marker{display:none}.vl-gc>summary u{font-size:15px;color:var(--pb-rung,#0e5a2c);white-space:nowrap}'
    + '.vl-nguon{width:100%;text-align:center}.vl-nguon>summary{display:inline-flex;color:var(--nhat);cursor:pointer;list-style:none}.vl-nguon>summary::after{display:none!important}.vl-nguon>summary::-webkit-details-marker{display:none}'
    + '.vl-loi-nho{color:var(--xanh-dam);font-weight:600;text-decoration:none;display:inline-flex;align-items:center;gap:4px}.vl-loi-nho .bt-t{gap:6px}.vl-loi-nho .bt{width:22px;height:22px;border-radius:7px}.vl-loi-nho .bt svg{width:14px;height:14px}'
    + '.vl-hoi-nho{text-align:center}'
    // ── đợt A (08/12/2026): ảnh hiện mờ dần + khung xương (chỉ lưới Vườn) ──
    + '.vl-anh img{opacity:0;transition:opacity 260ms ease}.vl-anh.nc-da img{opacity:1}'
    + '.vl-the .vl-anh.nc-cho::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.55) 50%,transparent 70%);animation:ncXuong 1.4s ease-in-out infinite}'
    + '@keyframes ncXuong{from{transform:translateX(-100%)}to{transform:translateX(100%)}}'
    + '@media (prefers-reduced-motion:reduce){.vl-the .vl-anh.nc-cho::before{animation:none!important;transform:none;background:rgba(255,255,255,.35)}.vl-anh img{transition:none}}';
  document.head.append(s);
}
