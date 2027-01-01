// TAB "CÂY CÓ VẤN ĐỀ?" (bước 4 giao diện chuyên nghiệp, 27/11/2026) – chỉ máy đã kích hoạt (app.js → veTrangTab).
// Luồng: (1) chọn cây trong vườn (thẻ nhỏ có ảnh + chấm màu, dùng lại vlAnhNho của vuon-luoi.js, hnTrangThai của hom-nay.js;
//        vườn 1 cây / mở bằng ?c= → chọn sẵn) → (2) lưới thẻ dấu hiệu → (3) kết quả: nguyên nhân + việc nên làm + nguồn + Hỏi shop kèm mã.
// Địa chỉ: #van-de · #van-de/<mã cây> · #van-de/<mã cây>/<mã dấu hiệu> → nút Quay lại của điện thoại đi lùi từng bước.
// Nội dung chăm cây: noi-dung/van-de.json (DÙNG CHUNG với man-hinh/van-de.js của trang cũ; anh duyệt 26/11). Chữ riêng của tab: cau_chu.tab.
// Không khuyên thuốc. Dấu hiệu khóa (hết hạn): hiện 🔒, bấm vào → lời mời gia hạn (câu "khoa" đã duyệt).
let _vdtChu = null;
function vdtChu() {
  if (!_vdtChu) _vdtChu = layNoiDungMotFile('van-de.json').catch(e => { _vdtChu = null; throw e; }); // 20/12: có thử lại 2 lần; lỗi thì xóa bộ nhớ để lần sau tải lại
  return _vdtChu;
}

/** Tab Cây có vấn đề?. ma = mã đang mở bằng ?c= hoặc ''. conHan = còn hạn nâng cao/gói (đủ 8 dấu hiệu). */
function manHinhVanDeTab(nd, ma, conHan) {
  vdtKieu();
  if (typeof vlKieu === 'function') vlKieu(); // .vl-anh, .cham-sk
  const vung = h('div', { class: 'vdt' }, h('p', { class: 'nho' }, 'Đang tải…'));
  let vd = null, ds = null, loiVuon = false; // loiVuon: layVuon lỗi (cờ .loi) → báo chưa tải được, không báo "chưa có cây"
  // V3 (rà soát 0101, anh duyệt 15/12): ô thứ 9 "Không rõ – gửi ảnh cho shop" → khách chưa biết cây bị gì vẫn gửi ảnh được.
  // Không thêm vào van-de.json/dau_hieu (dùng chung với trang cũ van-de.js); chỉ tab này vẽ. Cây c.ngoai (xem thử) không có ô này.
  const KHONG_RO = 'khong-ro';
  const dhKhongRo = () => ({ ma: KHONG_RO, ten: (vd.cau_chu.tab || {}).dh_khong_ro || 'Không rõ – gửi ảnh cho shop', bieu_tuong: '📷', mien_phi: true, khong_ro: true });
  const diaChi = () => {
    const p = location.hash.slice(1).split('/');
    return p[0] === 'van-de' ? { cay: decodeURIComponent(p[1] || '').toUpperCase(), dh: decodeURIComponent(p[2] || '') } : null;
  };
  const ve = () => {
    if (!vd || !ds) return;
    const d = diaChi() || { cay: '', dh: '' };
    // cây đang chọn: theo địa chỉ → mã mở bằng ?c= → vườn chỉ 1 cây
    const c = ds.find(x => x.ma.toUpperCase() === d.cay) || ds.find(x => x.ma === ma) || (ds.length === 1 ? ds[0] : null);
    const dh = c && (vd.dau_hieu.find(x => x.ma === d.dh) || (d.dh === KHONG_RO && !c.ngoai ? dhKhongRo() : null));
    vung.replaceChildren(...(dh ? veKetQua(c, dh) : veChon(c)));
  };
  const nap = moi => layVuon(moi).then(d => {
    loiVuon = !!d.loi;
    ds = d.filter(c => nd.cay[c.cay]);
    // mã mở bằng ?c= mà không có trong vườn (xem combo khác, chủ shop xem thử) → vẫn cho chọn, không chấm màu
    if (ma && nd.combo[ma] && nd.cay[nd.combo[ma].cay] && !ds.some(c => c.ma === ma)) ds.unshift({ ma, cay: nd.combo[ma].cay, ngoai: true });
    ve();
  });
  vdtChu().then(j => { vd = j; return nap(); })
    .catch(() => vung.replaceChildren(ma && typeof manHinhVanDe === 'function' ? manHinhVanDe(nd, ma, conHan) : '')); // lỗi → màn cũ
  const doi = () => { if (vung.isConnected) nap(); else document.removeEventListener('vuon-doi', doi); };
  document.addEventListener('vuon-doi', doi); // vừa kiểm tra nước → chấm màu đổi
  const doiDiaChi = () => {
    if (!vung.isConnected) return window.removeEventListener('hashchange', doiDiaChi);
    if (!diaChi()) return;
    ve(); scrollTo(0, 0);
  };
  window.addEventListener('hashchange', doiDiaChi);

  const theCayNho = (c, chon) => { // thẻ nhỏ: ảnh loại cây + chấm sức khỏe + tên + mã
    const cay = nd.cay[c.cay], anh = vlAnhNho(cay);
    const im = anh.querySelector('img'); // lúc chờ ảnh: nền xanh nhạt, KHÔNG hiện emoji rồi mới nhảy sang ảnh
    if (im && !(im.complete && im.naturalWidth)) { anh.classList.add('cho'); const xong = () => anh.classList.remove('cho'); im.addEventListener('load', xong); im.addEventListener('error', xong); }
    // Bước R (anh duyệt 18/12/2026): bỏ chấm màu tình trạng tưới trên thẻ cây (trùng Hôm nay/Vườn; tab này chỉ để hỏi shop, gửi ảnh)
    return h('a', { class: 'vdt-cay' + (chon ? ' chon' : ''), href: '#van-de/' + encodeURIComponent(c.ma), 'aria-current': chon ? 'true' : null },
      anh, h('b', {}, vlTen(cay)), h('span', { class: 'nho' }, c.ma));
  };

  // ───── Bước 1 + 2: chọn cây, chọn dấu hiệu ─────
  function veChon(c) {
    const cc = vd.cau_chu, T = cc.tab || {};
    // Kiểu B (đợt 4 nhóm 5): tiêu đề + lời giới thiệu trong mảng xanh; 2 bước nằm trong thẻ nổi lên
    const xanh = h('div', { class: 'man-xanh' }, h('h2', {}, String(cc.tieu_de).replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '')), h('p', {}, cc.gioi_thieu));
    const khung = (...the) => [xanh, h('div', { class: 'man-than' }, ...the)];
    const b1 = h('section', { class: 'the' });
    if (!ds.length) { b1.append(h('p', { class: 'nho' }, loiVuon && nd.loiNhan.he_thong_cham ? nd.loiNhan.he_thong_cham : T.vuon_trong), nutLienHe(nd.lienHe)); return khung(b1); }
    if (ds.length > 1) {
      b1.append(h('p', { class: 'vdt-buoc' }, T.buoc_cay), !c ? h('p', { class: 'nho' }, T.buoc_cay_nho) : '');
      const hang = h('div', { class: 'vdt-hang' }, ...ds.map(x => theCayNho(x, c && x.ma === c.ma)));
      b1.append(hang);
      if (c) requestAnimationFrame(() => { const el = hang.querySelector('.chon'); if (el) hang.scrollLeft = el.offsetLeft - 12; });
    } else b1.append(h('div', { class: 'vdt-hang mot' }, theCayNho(ds[0], true)));
    if (!c) return khung(b1);

    const b2 = h('section', { class: 'the' }, h('p', { class: 'vdt-buoc' }, ds.length > 1 ? T.buoc_dau_hieu : String(T.buoc_dau_hieu).replace(/^\s*\d+\.\s*/, ''))); // 26/12: chỉ 1 cây thì không có bước 1 → bỏ số "2."
    const luoi = h('div', { class: 'vdt-luoi' });
    let soKhoa = 0;
    vd.dau_hieu.forEach(d => {
      const khoa = !conHan && !d.mien_phi;
      if (khoa) soKhoa++;
      luoi.append(h('a', { class: 'vdt-dh' + (khoa ? ' khoa' : ''), href: '#van-de/' + encodeURIComponent(c.ma) + '/' + d.ma },
        h('i', { 'aria-hidden': 'true' }, d.bieu_tuong), h('span', {}, d.ten), khoa ? h('em', { 'aria-label': T.khoa_nho }, '🔒') : ''));
    });
    if (!c.ngoai) { const k = dhKhongRo(); // V3: ô thứ 9, chiếm cả hàng cho dễ thấy
      luoi.append(h('a', { class: 'vdt-dh vdt-dh-kr', href: '#van-de/' + encodeURIComponent(c.ma) + '/' + k.ma }, h('i', { 'aria-hidden': 'true' }, k.bieu_tuong), h('span', {}, k.ten))); }
    b2.append(luoi);
    if (soKhoa) b2.append(h('p', { class: 'nho vd-khoa' }, cc.khoa.replace('{n}', soKhoa)));
    b2.append(h('p', { class: 'nho' }, cc.ghi_chu));
    return khung(b1, khoiTraLoiAnh(c), b2); // khoiTraLoiAnh: "Shop nhận định" nếu đã có câu trả lời ảnh (thẻ Hôm nay dẫn về đây)
  }

  // ───── Bước 3: kết quả ─────
  function veKetQua(c, d) {
    const cc = vd.cau_chu, T = cc.tab || {}, cay = nd.cay[c.cay];
    const lui = h('a', { class: 'vl-lui', href: '#van-de/' + encodeURIComponent(c.ma) }, T.quay_lai);
    const anh = vlAnhNho(cay);
    const dau = h('div', { class: 'vdt-kq-dau' }, anh, h('div', {}, h('b', {}, vlTen(cay)), h('span', { class: 'vl-chip' }, 'Mã ' + c.ma)));
    const the = h('section', { class: 'the vdt-kq' }, dau, h('h2', {}, d.bieu_tuong + ' ' + d.ten));
    if (!conHan && !d.mien_phi) { // dấu hiệu khóa → lời mời gia hạn như hiện nay
      the.append(h('p', { class: 'vd-khoa' }, '🔒 ' + cc.khoa.replace('{n}', vd.dau_hieu.filter(x => !x.mien_phi).length)),
        c.ngoai ? nutLienHe(nd.lienHe, c.ma, c.cay) : h('a', { class: 'nut', href: '#hom-nay/gia-han' }, T.gia_han)); // 03/12: có cả khi mở app không kèm ?c= (lỗi 1)
      return [lui, the];
    }
    const khoi = (lop, tieuDe, mang) => mang && mang.length
      ? h('div', { class: 'vdt-khoi ' + lop }, h('h3', {}, tieuDe), h('ul', { class: 'cham' }, ...mang.map(x => h('li', {}, x)))) : '';
    // BƯỚC 5 (28/11): khách chụp ảnh → lưu Supabase Storage (bucket hoi-anh, riêng tư, 30 ngày) → Apps Script báo Telegram
    // kèm ảnh → anh tự gõ /hoianh <số> <câu trả lời> → khách nhận trong app (napDs() đọc lại). c.ngoai (xem thử/chủ shop xem
    // loại chưa mua) → không phải cây của khách này, ẩn hẳn khung gửi ảnh.
    const guiAnh = c.ngoai ? '' : veGuiAnh(c, d);
    // V3 (15/12): khung gửi ảnh đặt NGAY DƯỚI "Việc nên làm" (trước nguồn), nút gửi là nút chính.
    the.append(typeof abAnh === 'function' ? abAnh(d.anh, 'nho') : '', // 14/12/2026: ảnh thật shop (thu-vien.js → abAnh), thiếu `anh` thì không vẽ
      khoi('nn', cc.nguyen_nhan, d.nguyen_nhan), khoi('nl', cc.nen_lam, d.nen_lam), guiAnh,
      d.nguon ? h('p', { class: 'nho' }, 'Nguồn: ', ...d.nguon.flatMap((n, i) => [
        i ? ' · ' : '', h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)])) : '',
      // 07/12/2026: dấu hiệu Có côn trùng / Lá có đốm → nút mở nội dung sâu bệnh cụ thể (man-hinh/thu-vien.js → nutSauBenh)
      (d.ma === 'con-trung' || d.ma === 'dom-la') && typeof nutSauBenh === 'function' ? nutSauBenh(conHan) : '');
    // V3 (c): đã có khung gửi ảnh trong app thì bỏ câu "gửi shop qua Messenger" (2 cách gửi ảnh chồng nhau); vẫn giữ nút Hỏi shop.
    the.append(guiAnh ? '' : h('p', { class: 'vd-hoi' }, cc.hoi_shop), nutLienHe(nd.lienHe, c.ma, c.cay), h('p', { class: 'nho' }, cc.ghi_chu));
    return [lui, the];
  }

  // ───── Bước 5: gửi 1–3 ảnh cho shop (08/12/2026, AI soạn nháp → anh duyệt trên Telegram → khách nhận trong app) ─────
  // Ảnh lên Storage (bucket hoi-anh, riêng tư, 30 ngày) → gui_hoi_anh_v2 (trả id) → gọi Edge Function xem-anh CHẠY NGẦM (AI soạn nháp,
  // khách không phải chờ). Thiếu khóa AI / AI lỗi / hết lượt → ảnh VẪN tới anh như cũ, chỉ không có nháp.
  const gioVN = () => +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date());
  const MAX_ANH = 3;

  function veGuiAnh(c, d) {
    const T = vd.cau_chu.tab, LOI = { qua_nhieu: T.gui_qua_nhieu, khong_phai_cay_cua_ban: T.gui_khong_phai_cay, thieu_anh: T.gui_loi_anh };
    const vungGa = h('div', { class: 'vdt-ga' });
    const dsHop = h('div', { class: 'vdt-ga-ds' });
    const chon = h('input', { type: 'file', accept: 'image/*', hidden: '' });
    const ghiChu = h('textarea', { class: 'vdt-ga-ghichu', placeholder: T.gui_ghi_chu_nhan, maxlength: '300', rows: '2', hidden: '' });
    const khay = h('div', { class: 'vdt-ga-khay' });
    const bao = h('p', { class: 'nho' });
    // 1221f: khối mẹo chụp 3 ảnh (anh duyệt 20/12); thiếu khóa gui_meo_* → câu cũ gui_huong_dan như trước
    const huongDan = (T.gui_meo_tieu_de && T.gui_meo_1 && T.gui_meo_2 && T.gui_meo_3 && T.gui_meo_nho)
      ? h('div', { class: 'vdt-meo' }, h('p', { class: 'vdt-meo-td' }, String(T.gui_meo_tieu_de).replace(/ ạ$/, ' ạ')), // khoảng trắng không ngắt: "ạ" không rơi một mình xuống dòng 2
        h('ol', { class: 'vdt-meo-ds' }, h('li', {}, T.gui_meo_1), h('li', {}, T.gui_meo_2), h('li', {}, T.gui_meo_3)),
        h('p', { class: 'nho' }, T.gui_meo_nho))
      : h('p', { class: 'nho' }, T.gui_huong_dan);
    const nutMo = h('button', { class: 'nut', type: 'button' }, BTT(T.nut_gui_anh, 'nut')); // V3: nút chính (màu đặc)
    const nutThem = h('button', { class: 'nut phu', type: 'button', hidden: '' });
    const nutGui = h('button', { class: 'nut', type: 'button', hidden: '' }, T.gui_nut_xong);
    const nutHuy = h('button', { class: 'nut phu', type: 'button', hidden: '' }, T.gui_huy);
    let anh = []; // [{ blob, url }] đã thu nhỏ, chờ bấm Gửi

    const capNhat = () => {
      khay.replaceChildren(...anh.map((a, i) => h('div', { class: 'vdt-ga-o1' },
        h('img', { class: 'vdt-ga-xem', alt: '', src: a.url }),
        h('button', { type: 'button', class: 'vdt-ga-x', 'aria-label': 'Bỏ ảnh này', onclick: () => { URL.revokeObjectURL(a.url); anh.splice(i, 1); capNhat(); } }, '✕'))));
      const co = anh.length > 0;
      ghiChu.hidden = !co; nutGui.hidden = !co; nutHuy.hidden = !co; nutMo.hidden = co;
      nutThem.hidden = !co || anh.length >= MAX_ANH;
      nutThem.textContent = T.gui_them_anh.replace('{n}', anh.length);
    };
    const resetForm = () => {
      anh.forEach(a => URL.revokeObjectURL(a.url)); anh = []; chon.value = ''; ghiChu.value = '';
      capNhat(); bao.className = 'nho'; bao.textContent = '';
    };
    nutMo.onclick = nutThem.onclick = () => chon.click();
    nutHuy.onclick = resetForm;
    chon.onchange = async () => {
      const tep = chon.files && chon.files[0];
      chon.value = '';
      if (!tep || anh.length >= MAX_ANH) return;
      try {
        const blob = await nkaThuNho(tep); // dùng chung hàm thu nhỏ ảnh của man-hinh/nhat-ky-anh.js (cạnh dài 1080 px)
        anh.push({ blob, url: URL.createObjectURL(blob) });
        capNhat(); bao.className = 'nho'; bao.textContent = '';
      } catch (e) { bao.className = 'bao'; bao.textContent = T.gui_loi_anh; }
    };
    nutGui.onclick = async () => {
      if (!anh.length) return;
      nutGui.disabled = nutHuy.disabled = nutThem.disabled = true; bao.className = 'nho'; bao.textContent = T.gui_dang_gui;
      const moc = c.ma + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      const duong = anh.map((a, i) => moc + '-' + (i + 1) + '.jpg');
      const mo = () => { nutGui.disabled = nutHuy.disabled = nutThem.disabled = false; };
      for (let i = 0; i < anh.length; i++) {
        const len = await taiAnhLenKho('hoi-anh', duong[i], anh[i].blob);
        if (!len.ok) { bao.className = 'bao'; bao.textContent = nd.loiNhan.loi_mang; mo(); return; }
      }
      const r = await goiHam('gui_hoi_anh_v2', { p_ma: c.ma, p_dau_hieu: d.ma, p_ghi_chu: ghiChu.value.trim(), p_duong_dan: duong[0], p_anh_them: duong.slice(1) }, false);
      mo();
      const rd = r.data || {};
      if (!r.ok || !rd.ok) { bao.className = 'bao'; bao.textContent = nd.loiNhan[rd.loi] || LOI[rd.loi] || nd.loiNhan.loi_mang; return; }
      vdtXemAnh(rd.id); // chạy ngầm, không chờ
      // PB-63: giữ ảnh nhỏ của lần gửi này TRÊN MÁY để hiện lại cạnh câu trả lời (lỗi thì bỏ qua, không chặn việc gửi)
      // Không chờ (kẻo nút Gửi mở lại trong lúc tạo ảnh nhỏ → bấm đúp gửi 2 lần); tạo xong thì vẽ lại danh sách 1 lần nữa
      try { if (typeof vdtNhoLuu === 'function') vdtNhoLuu(rd.id, anh.map(a => a.blob)).then(() => napDs()).catch(() => {}); } catch (e) { /* không có ảnh nhỏ cũng không sao */ }
      resetForm();
      const gio = gioVN();
      bao.className = 'bao xanh'; bao.textContent = T.gui_da_gui + (gio < 8 || gio >= 21 ? ' ' + T.gui_ngoai_gio : '');
      nutMo.className = 'nut phu'; // L6: gửi xong, câu xác nhận nằm TRÊN, nút gửi lùi thành nút phụ để khách khỏi tưởng chưa gửi
      napDs();
    };

    const napDs = () => napDsAnh(c, false).then(ns => dsHop.replaceChildren(...ns));
    vungGa.append(dsHop, huongDan, h('p', { class: 'nho vdt-ga-rt' }, T.gui_rieng_tu), bao, nutMo, chon, khay, nutThem, ghiChu, nutGui, nutHuy); // L6: `bao` lên trên nút
    napDs();
    return vungGa;
  }

  /** Gọi Edge Function xem-anh (AI soạn nháp) bằng phiên khách. Lỗi/hết giờ: im lặng (ảnh vẫn tới shop, Apps Script báo sau 3 phút). */
  async function vdtXemAnh(id) {
    try {
      const token = await layToken(false);
      if (!token || !id) return;
      const ac = typeof AbortController === 'function' ? new AbortController() : null;
      if (ac) setTimeout(() => ac.abort(), 120000);
      await fetch(SB.url + '/functions/v1/xem-anh', {
        method: 'POST', headers: { apikey: SB.key, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }), signal: ac ? ac.signal : undefined,
      });
    } catch (e) { /* im lặng */ }
  }

  /** Thẻ 1 bệnh/sâu theo mã trong sau-benh.json (nhận biết + xử lý + nguồn). Không có mã (vd nguyên nhân chăm sóc) → null. KHÔNG có thuốc ở đây. */
  function theBenhAnh(sb, ma) {
    const b = ((sb && sb.benh) || []).concat((sb && sb.sau) || []).find(x => x.ma === ma);
    if (!b) return null;
    const chu = s => typeof tvChu === 'function' ? tvChu(s) : [String(s || '').replace(/\*\*/g, '')];
    const dong = (nhan, s) => s ? h('li', {}, h('strong', {}, nhan + ': '), ...chu(s)) : '';
    return h('div', { class: 'tv-khoi' }, h('h5', {}, (b.bieu_tuong || '') + ' ' + b.ten),
      h('ul', { class: 'tv-ds' }, dong('Nhận biết', b.nhan_biet), dong('Vì sao', b.vi_sao), dong('Xử lý', b.xu_ly)),
      b.nguon ? h('p', { class: 'nho tv-nguon' }, 'Nguồn: ', ...b.nguon.flatMap((n, i) => [i ? ' · ' : '', h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)])) : '');
  }

  /** Các lần gửi gần nhất của cây c (tối đa 5) thành mảng nút. chiTraLoi = chỉ hiện lần đã được shop trả lời. Mở ra xem → báo máy chủ "đã xem" (tắt chấm đỏ + thẻ Hôm nay). */
  function napDsAnh(c, chiTraLoi) {
    const T = vd.cau_chu.tab;
    // 1220a chia khối: ưu tiên hoi_anh_cua_toi_v3 (có tra_loi_khoi); lỗi/chưa có hàm → quay về v2 như cũ
    const lay = () => goiHam('hoi_anh_cua_toi_v3', { p_ma: c.ma }, false).then(r3 => (r3 && r3.ok && Array.isArray(r3.data)) ? r3 : goiHam('hoi_anh_cua_toi_v2', { p_ma: c.ma }, false)).catch(() => goiHam('hoi_anh_cua_toi_v2', { p_ma: c.ma }, false));
    return Promise.all([lay(), typeof tvSauBenhJson === 'function' ? tvSauBenhJson() : Promise.resolve({})]).then(([r, sb]) => {
      let ds = (r.ok && Array.isArray(r.data)) ? r.data : [];
      if (chiTraLoi) ds = ds.filter(x => x.trang_thai === 'da_tra_loi');
      const chuaXem = ds.filter(x => x.trang_thai === 'da_tra_loi' && !x.khach_da_xem);
      if (chuaXem.length) Promise.all(chuaXem.map(x => goiHam('hoi_anh_da_xem', { p_id: x.id }, false))).then(() => document.dispatchEvent(new Event('hoi-anh-doi'))).catch(() => {});
      return ds.map(x => {
        const xong = x.trang_thai === 'da_tra_loi';
        const o = h('div', { class: 'vdt-ga-o' }, h('p', { class: 'nho' }, (xong ? '✅ ' : '⏳ ') + x.gui_luc + ' · ' + (x.so_anh || 1) + ' ảnh' + (x.ghi_chu ? ' · ' + x.ghi_chu : '')));
        // PB-63: ảnh nhỏ khách đã gửi ở lần này (chỉ có nếu gửi từ máy này sau khi có bản này) → biết shop trả lời cho ảnh nào
        try {
          const nho = typeof vdtNhoDoc === 'function' ? vdtNhoDoc()[String(x.id)] : null;
          const hop = Array.isArray(nho) ? nho.filter(s => typeof s === 'string' && s.indexOf('data:image/jpeg') === 0).slice(0, 3) : [];
          if (hop.length) o.append(h('div', { class: 'vdt-ga-nho' }, ...hop.map(s => h('img', { class: 'vdt-ga-nho1', alt: '', src: s }))));
        } catch (e) { /* không có ảnh nhỏ thì hiện như cũ */ }
        if (!xong) { o.append(h('p', { class: 'nho' }, T.gui_cho_tra_loi)); return o; }
        // L7: khối "Shop nhận định" (khoiTraLoiAnh, chiTraLoi) đã có tiêu đề → không lặp nhãn trong ô
        const kh = khoiHopLe(x);
        if (kh) {
          // 1220a: câu trả lời chia 4 khối + mục ℹ️ gập (5 tiêu đề anh duyệt 18/12); khối nào trống thì bỏ
          const khoi = (td, nd2) => h('div', { class: 'vdt-ga-khoi' }, h('p', { class: 'vdt-ga-tl' }, h('b', {}, td)), ...nd2);
          if (kh.thay) o.append(khoi('🔍 Shop thấy gì', [h('p', { class: 'vdt-ga-tl' }, kh.thay)]));
          if (kh.nguyen) o.append(khoi('💧 Nguyên nhân có thể', [h('p', { class: 'vdt-ga-tl' }, kh.nguyen)]));
          if (kh.lam.length) o.append(khoi('✅ Anh/chị nên làm', [h('ul', {}, ...kh.lam.map(s => h('li', { class: 'vdt-ga-tl' }, s)))]));
          if (kh.chup) o.append(khoi('📷 Cần chụp thêm', [h('p', { class: 'vdt-ga-tl' }, kh.chup)]));
          o.append(h('details', { class: 'nho' }, h('summary', { style: 'padding:12px 0;cursor:pointer' }, 'ℹ️ Về cách shop soạn câu trả lời'), h('p', { class: 'nho' }, T.kq_ai)));
        } else {
          o.append(h('p', { class: 'vdt-ga-tl' }, ...(chiTraLoi ? [] : [h('b', {}, T.kq_tieu_de), ' ']), x.tra_loi));
          if (x.nguon_tl === 'ai_duyet') o.append(h('p', { class: 'nho' }, T.kq_ai));
        }
        if (x.nguon_tl === 'shop_xem') o.append(nutLienHe(nd.lienHe, c.ma, c.cay));
        const the = (x.ma_benh || []).map(m => theBenhAnh(sb, m)).filter(Boolean);
        if (the.length) o.append(h('p', { class: 'nho' }, T.kq_the_benh), ...the, typeof nutSauBenh === 'function' ? nutSauBenh(conHan) : '');
        return o;
      });
    }).catch(() => []);
  }

  /** tra_loi_khoi từ v3 → {thay, nguyen, lam[], chup} (chữ thuần) hoặc null nếu không có/không hợp lệ/không phải nháp AI anh gửi nguyên → hiện đoạn chữ liền như cũ. */
  function khoiHopLe(x) {
    try {
      const k = x && x.nguon_tl === 'ai_duyet' ? x.tra_loi_khoi : null;
      if (!k || typeof k !== 'object') return null;
      const s = v => (typeof v === 'string' ? v.trim() : '');
      const r = { thay: s(k.thay), nguyen: s(k.nguyen), lam: (Array.isArray(k.lam) ? k.lam : []).map(s).filter(Boolean).slice(0, 4), chup: s(k.chup) };
      return (r.thay || r.nguyen || r.lam.length || r.chup) ? r : null;
    } catch (e) { return null; }
  }

  /** Khối "Shop đã trả lời" ở màn chọn dấu hiệu của cây c (thẻ Hôm nay dẫn về đây). Ẩn nếu chưa có câu trả lời nào. */
  function khoiTraLoiAnh(c) {
    const the = h('section', { class: 'the', hidden: '' });
    if (c.ngoai) return the;
    napDsAnh(c, true).then(ns => { if (ns.length) { the.replaceChildren(h('h3', {}, vd.cau_chu.tab.kq_tieu_de), ...ns); the.hidden = false; } });
    return the;
  }

  return vung;
}

/** 1218g (cách A): chấm đỏ trên nút tab "Cây có vấn đề?" hiện SỐ câu trả lời chưa xem (n). chamDoTab (khung-tab.js) vẽ chấm 10px; ở đây chỉ phóng chấm thành hình tròn có số, không đụng khung-tab.js.
 *  n = 0 → để nguyên (chamDoTab đã gỡ chấm). Không có chữ mới: chỉ chữ số trong chấm; tên đọc cho màn hình đọc giữ chữ cũ của chamDoTab. */
function vdtSoCham(n) {
  try {
    const b = window._pbNutTab && window._pbNutTab['van-de'];
    const cham = b && b.querySelector('[data-cham-ai]');
    if (!cham || !(n > 0)) return;
    cham.textContent = n > 9 ? '9+' : String(n);
    cham.style.cssText = 'position:absolute;top:0;left:calc(50% + 8px);z-index:2;min-width:16px;height:16px;padding:0 3px;border-radius:999px;background:#C62828;border:2px solid #fff;box-sizing:content-box;pointer-events:none;color:#fff;font-size:11px;font-weight:800;line-height:16px;text-align:center';
  } catch (e) { /* không có số cũng không sao: chấm đỏ cũ vẫn hiện */ }
}

/** PB-63: ảnh nhỏ của các lần đã gửi, lưu TRÊN MÁY KHÁCH (localStorage `pb_hoi_anh_nho` = { "<id lần gửi>": [ảnh JPEG ~160px dạng data:…] }, giữ 12 lần gần nhất).
 *  Không gửi đi đâu, không đọc lại từ máy chủ (kho ảnh chỉ cho khách ghi). Đổi máy / xóa dữ liệu trình duyệt thì mất ảnh nhỏ, câu trả lời vẫn còn. */
const VDT_NHO_KHOA = 'pb_hoi_anh_nho', VDT_NHO_GIU = 12;
function vdtNhoDoc() {
  try { const o = JSON.parse(localStorage.getItem(VDT_NHO_KHOA) || '{}'); return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; } catch (e) { return {}; }
}
function vdtNhoTao(blob) {
  return new Promise(ok => {
    try {
      const url = URL.createObjectURL(blob), img = new Image();
      img.onload = () => {
        try {
          const tl = Math.min(1, 160 / Math.max(img.naturalWidth, img.naturalHeight, 1));
          const cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(img.naturalWidth * tl)); cv.height = Math.max(1, Math.round(img.naturalHeight * tl));
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          URL.revokeObjectURL(url);
          ok(cv.toDataURL('image/jpeg', 0.6));
        } catch (e) { URL.revokeObjectURL(url); ok(null); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); ok(null); };
      img.src = url;
    } catch (e) { ok(null); }
  });
}
async function vdtNhoLuu(id, blobs) {
  if (id === undefined || id === null || !Array.isArray(blobs) || !blobs.length) return;
  const nho = (await Promise.all(blobs.slice(0, 3).map(vdtNhoTao))).filter(s => typeof s === 'string' && s.indexOf('data:image/jpeg') === 0);
  if (!nho.length) return;
  const o = vdtNhoDoc();
  o[String(id)] = nho;
  const ghi = giu => {
    const khoa = Object.keys(o).sort((a, b) => Number(b) - Number(a)).slice(0, giu), m = {};
    khoa.forEach(k => { m[k] = o[k]; });
    localStorage.setItem(VDT_NHO_KHOA, JSON.stringify(m));
  };
  try { ghi(VDT_NHO_GIU); } catch (e) { try { ghi(3); } catch (e2) { /* máy hết chỗ lưu: bỏ qua */ } }
}

/** Thẻ "🩺 Dạ shop đã trả lời ảnh cây C003 ạ" ở ĐẦU tab Hôm nay + chấm đỏ ở nút tab "Cây có vấn đề?" (AI xem ảnh, 08/12/2026).
 *  App không có thông báo đẩy → khách mở app là thấy. Khách mở xem câu trả lời (napDsAnh gọi hoi_anh_da_xem) → sự kiện 'hoi-anh-doi' → thẻ + chấm tự tắt.
 *  goc = vùng tab Hôm nay. Máy chủ chưa có hàm / xem thử không có phiên → im lặng, không hiện gì. */
function hoiAnhMoiHomNay(goc) {
  const the = h('section', { class: 'the vdt-moi vdtm-trong', hidden: '' });
  // Sửa thanh trống viền xanh trên đầu Hôm nay (16/12/2026): thẻ không có nội dung thì luôn ẩn, bất kể cờ hidden (CSS giao-dien.css chỉ kiểm :not([hidden]))
  if (!document.getElementById('kieu-vdt-moi')) { const st = document.createElement('style'); st.id = 'kieu-vdt-moi'; st.textContent = '.vdtm-trong:empty,.vdtm-trong:not([hidden]):empty{display:none!important}'; document.head.append(st); }
  goc.prepend(the);
  const lam = () => {
    if (!the.isConnected) { document.removeEventListener('hoi-anh-doi', lam); return; }
    goiHam('hoi_anh_moi_cua_toi', {}, false).then(r => {
      const d = (r.ok && r.data) || {}, ds = Array.isArray(d.ds) ? d.ds : [];
      const ma = [...new Set(ds.map(x => x.combo_ma))];
      if (typeof chamDoTab === 'function') chamDoTab('van-de', ma.length > 0);
      if (typeof vdtSoCham === 'function') vdtSoCham(ds.length); // 1218g: chấm đỏ có số n (hình, không thêm chữ)
      if (!ma.length) { the.hidden = true; the.replaceChildren(); return; }
      vdtChu().then(j => {
        const T = (j.cau_chu || {}).tab || {};
        // 1218g (cách A, anh duyệt 18/12/2026): thêm dòng "Có {n} trả lời mới ạ." dưới câu cũ; chữ cũ giữ nguyên
        the.replaceChildren(...ma.map(m => h('div', { class: 'vdt-moi-d' },
          h('p', {}, h('b', {}, String(T.kq_moi_hom_nay || '🩺 Dạ shop đã trả lời ảnh cây {ma} ạ.').replace('{ma}', m)),
            h('br'), h('span', { class: 'vdt-moi-so' }, String(T.kq_so_moi || 'Có {n} trả lời mới ạ.').replace('{n}', String(ds.filter(x => x.combo_ma === m).length || 1)))),
          h('a', { class: 'nut', href: '#van-de/' + encodeURIComponent(m) }, T.kq_nut_xem || 'Xem trả lời'))));
        the.hidden = false;
      });
    }).catch(() => {});
  };
  document.addEventListener('hoi-anh-doi', lam);
  lam();
}

/** Kiểu riêng tab Cây có vấn đề? (để ở đây cho khỏi sửa giao-dien.css). */
function vdtKieu() {
  if (document.getElementById('kieu-van-de-tab')) return;
  const s = document.createElement('style');
  s.id = 'kieu-van-de-tab';
  s.textContent = '.vdt-buoc{margin:0 0 4px;font-size:var(--c-the,18px);font-weight:700;line-height:1.3;color:var(--pb-rung,#0e5a2c)}'
    + '.vdt-hang{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:6px 2px 8px;margin:4px -2px 0;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}'
    + '.vdt-hang::-webkit-scrollbar{display:none}'
    + '.vdt-cay{flex:none;width:128px;display:flex;flex-direction:column;gap:1px;padding:6px;border:1.5px solid var(--vien);border-radius:16px;background:#fff;'
    + 'text-decoration:none;color:var(--chu);font-size:12px;scroll-snap-align:start;-webkit-tap-highlight-color:transparent}'
    + '.vdt-cay b{font-size:15px;line-height:1.25;margin-top:6px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.vdt-cay .nho{font-size:15px}.vdt-cay .vl-anh{border-radius:11px}.vdt-cay .vl-anh>span:first-child{font-size:34px}'
    + '.vdt-cay .vl-anh.cho>span:first-child{visibility:hidden}'
    + '.vdt-cay .cham-sk{top:6px;right:6px;width:12px;height:12px}'
    + '.vdt-cay.chon{border-color:var(--pb-rung,#0e5a2c);box-shadow:0 0 0 3px var(--pb-nen-xanh,#edf5e8);background:#fff}'
    + '.vdt-hang.mot .vdt-cay{width:140px}'
    + '.vdt-luoi{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}'
    + '.vdt-dh{position:relative;display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:10px;min-height:60px;padding:10px;'
    + 'border:1.5px solid transparent;border-radius:16px;background:#f4f7f2;text-align:left;text-decoration:none;color:var(--chu);'
    + 'font-size:14px;font-weight:600;line-height:1.3;-webkit-tap-highlight-color:transparent}'
    + '.vdt-dh:active{transform:scale(.98);border-color:var(--pb-rung,#0e5a2c)}'
    + '.vdt-dh i{font-style:normal;font-size:22px;line-height:1;width:36px;height:36px;display:grid;place-items:center;background:#fff;border-radius:11px;flex:none}'
    + '.vdt-dh span{min-width:0}'
    + '.vdt-dh.khoa{background:#f7f8f6;color:var(--nhat);padding-right:26px}.vdt-dh.khoa i{filter:grayscale(1);opacity:.55}'
    + '.vdt-dh em{position:absolute;top:6px;right:8px;font-style:normal;font-size:14px}'
    + '.vdt-kq-dau{display:flex;align-items:center;gap:10px}.vdt-kq-dau .vl-anh{width:56px;flex:none;border-radius:12px}'
    + '.vdt-kq-dau .vl-anh>span:first-child{font-size:28px}.vdt-kq-dau>div:last-child{display:flex;flex-direction:column;align-items:flex-start;gap:3px}'
    + '.vdt-kq h2{margin:12px 0 4px;color:var(--xanh-dam)}'
    + '.vdt-khoi{border-radius:14px;padding:2px 12px 4px;margin-top:10px}.vdt-khoi h3{margin:10px 0 4px}'
    + '.vdt-khoi.nn{background:#fdf6e9}.vdt-khoi.nl{background:var(--ok-nen)}'
    + '.vdt-ga{margin:14px 0;padding-top:12px;border-top:1px dashed var(--vien)}'
    + '.vdt-ga-o{background:#f7f8f6;border-radius:12px;padding:8px 10px;margin-bottom:6px}'
    + '.vdt-ga-tl{margin:4px 0 0;padding:6px 8px;background:var(--ok-nen);border-radius:10px}'
    + '.vdt-ga-khay{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.vdt-ga-o1{position:relative}'
    + '.vdt-ga-xem{width:96px;height:96px;border-radius:12px;display:block;object-fit:cover}'
    + '.vdt-ga-nho{display:flex;gap:6px;margin:6px 0}.vdt-ga-nho1{width:64px;height:64px;border-radius:10px;display:block;object-fit:cover}'
    + '.vdt-ga-x{position:absolute;top:-6px;right:-6px;width:26px;height:26px;margin:0!important;padding:0;border:0;border-radius:50%;background:#333;color:#fff;font-size:13px;line-height:26px}'    + '.vdt-ga-ghichu{width:100%;border:1.5px solid var(--vien);border-radius:10px;padding:8px;font:inherit;margin:8px 0;box-sizing:border-box}'
    + '.vdt-ga button{margin:4px 8px 4px 0}.vdt-ga-rt{margin:2px 0 8px}'
    // V3: ô "Không rõ" chiếm cả hàng; L1: vùng chạm ≥ 44px cho "‹ Chọn dấu hiệu khác" và nút ✕ bỏ ảnh
    + '.vdt-dh-kr{grid-column:1/-1;background:#fff;border-color:var(--pb-rung,#0e5a2c);border-style:dashed}'
    + '.vdt>.vl-lui{display:inline-flex;align-items:center;min-height:44px}'
    + '.vdt-ga-x::after{content:"";position:absolute;inset:-9px}'
    + '.vdt-meo{margin:6px 0 8px;padding:10px 12px;background:var(--pb-nen-xanh,#edf5e8);border-radius:12px}'
    + '.vdt-meo-td{margin:0 0 4px;font-weight:700;color:var(--pb-rung,#0e5a2c)}'
    + '.vdt-meo-ds{margin:0 0 6px;padding-left:22px;line-height:1.5}.vdt-meo .nho{margin:0}';
  document.head.append(s);
}
