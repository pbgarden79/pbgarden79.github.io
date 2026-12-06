// TAB "CÂY CÓ VẤN ĐỀ?" (bước 4 giao diện chuyên nghiệp, 27/11/2026) – chỉ máy đã kích hoạt (app.js → veTrangTab).
// Luồng: (1) chọn cây trong vườn (thẻ nhỏ có ảnh + chấm màu, dùng lại vlAnhNho của vuon-luoi.js, hnTrangThai của hom-nay.js;
//        vườn 1 cây / mở bằng ?c= → chọn sẵn) → (2) lưới thẻ dấu hiệu → (3) kết quả: nguyên nhân + việc nên làm + nguồn + Hỏi shop kèm mã.
// Địa chỉ: #van-de · #van-de/<mã cây> · #van-de/<mã cây>/<mã dấu hiệu> → nút Quay lại của điện thoại đi lùi từng bước.
// Nội dung chăm cây: noi-dung/van-de.json (DÙNG CHUNG với man-hinh/van-de.js của trang cũ; anh duyệt 26/11). Chữ riêng của tab: cau_chu.tab.
// Không khuyên thuốc. Dấu hiệu khóa (hết hạn): hiện 🔒, bấm vào → lời mời gia hạn (câu "khoa" đã duyệt).
let _vdtChu = null;
function vdtChu() {
  if (!_vdtChu) _vdtChu = fetch('/noi-dung/van-de.json', { cache: 'no-cache' }).then(r => r.json());
  return _vdtChu;
}

/** Tab Cây có vấn đề?. ma = mã đang mở bằng ?c= hoặc ''. conHan = còn hạn nâng cao/gói (đủ 8 dấu hiệu). */
function manHinhVanDeTab(nd, ma, conHan) {
  vdtKieu();
  if (typeof vlKieu === 'function') vlKieu(); // .vl-anh, .cham-sk
  const vung = h('div', { class: 'vdt' }, h('p', { class: 'nho' }, 'Đang tải…'));
  let vd = null, ds = null;
  const diaChi = () => {
    const p = location.hash.slice(1).split('/');
    return p[0] === 'van-de' ? { cay: decodeURIComponent(p[1] || '').toUpperCase(), dh: decodeURIComponent(p[2] || '') } : null;
  };
  const ve = () => {
    if (!vd || !ds) return;
    const d = diaChi() || { cay: '', dh: '' };
    // cây đang chọn: theo địa chỉ → mã mở bằng ?c= → vườn chỉ 1 cây
    const c = ds.find(x => x.ma.toUpperCase() === d.cay) || ds.find(x => x.ma === ma) || (ds.length === 1 ? ds[0] : null);
    const dh = c && vd.dau_hieu.find(x => x.ma === d.dh);
    vung.replaceChildren(...(dh ? veKetQua(c, dh) : veChon(c)));
  };
  const nap = moi => layVuon(moi).then(d => {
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
    if (!c.ngoai && c.kich_hoat) anh.append(h('span', { class: 'cham-sk ' + hnTrangThai(c, cay).mau, 'aria-hidden': 'true' }));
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
    if (!ds.length) { b1.append(h('p', { class: 'nho' }, T.vuon_trong), nutLienHe(nd.lienHe)); return khung(b1); }
    if (ds.length > 1) {
      b1.append(h('p', { class: 'vdt-buoc' }, T.buoc_cay), !c ? h('p', { class: 'nho' }, T.buoc_cay_nho) : '');
      const hang = h('div', { class: 'vdt-hang' }, ...ds.map(x => theCayNho(x, c && x.ma === c.ma)));
      b1.append(hang);
      if (c) requestAnimationFrame(() => { const el = hang.querySelector('.chon'); if (el) hang.scrollLeft = el.offsetLeft - 12; });
    } else b1.append(h('div', { class: 'vdt-hang mot' }, theCayNho(ds[0], true)));
    if (!c) return khung(b1);

    const b2 = h('section', { class: 'the' }, h('p', { class: 'vdt-buoc' }, T.buoc_dau_hieu));
    const luoi = h('div', { class: 'vdt-luoi' });
    let soKhoa = 0;
    vd.dau_hieu.forEach(d => {
      const khoa = !conHan && !d.mien_phi;
      if (khoa) soKhoa++;
      luoi.append(h('a', { class: 'vdt-dh' + (khoa ? ' khoa' : ''), href: '#van-de/' + encodeURIComponent(c.ma) + '/' + d.ma },
        h('i', { 'aria-hidden': 'true' }, d.bieu_tuong), h('span', {}, d.ten), khoa ? h('em', { 'aria-label': T.khoa_nho }, '🔒') : ''));
    });
    b2.append(luoi);
    if (soKhoa) b2.append(h('p', { class: 'nho vd-khoa' }, cc.khoa.replace('{n}', soKhoa)));
    b2.append(h('p', { class: 'nho' }, cc.ghi_chu));
    return khung(b1, b2);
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
    the.append(khoi('nn', cc.nguyen_nhan, d.nguyen_nhan), khoi('nl', cc.nen_lam, d.nen_lam),
      d.nguon ? h('p', { class: 'nho' }, 'Nguồn: ', ...d.nguon.flatMap((n, i) => [
        i ? ' · ' : '', h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)])) : '',
      // 07/12/2026: dấu hiệu Có côn trùng / Lá có đốm → nút mở nội dung sâu bệnh cụ thể (man-hinh/thu-vien.js → nutSauBenh)
      (d.ma === 'con-trung' || d.ma === 'dom-la') && typeof nutSauBenh === 'function' ? nutSauBenh(conHan) : '');
    // BƯỚC 5 (28/11): khách chụp ảnh → lưu Supabase Storage (bucket hoi-anh, riêng tư, 30 ngày) → Apps Script báo Telegram
    // kèm ảnh → anh tự gõ /hoianh <số> <câu trả lời> → khách nhận trong app (napDs() đọc lại). c.ngoai (xem thử/chủ shop xem
    // loại chưa mua) → không phải cây của khách này, ẩn hẳn khung gửi ảnh.
    const guiAnh = c.ngoai ? '' : veGuiAnh(c, d);
    the.append(guiAnh, h('p', { class: 'vd-hoi' }, cc.hoi_shop), nutLienHe(nd.lienHe, c.ma, c.cay), h('p', { class: 'nho' }, cc.ghi_chu));
    return [lui, the];
  }

  // ───── Bước 5: gửi ảnh cho shop (khách tự chụp, anh tự gõ trả lời trên Telegram) ─────
  function veGuiAnh(c, d) {
    const T = vd.cau_chu.tab, LOI = { qua_nhieu: T.gui_qua_nhieu, khong_phai_cay_cua_ban: T.gui_khong_phai_cay, thieu_anh: T.gui_loi_anh };
    const vungGa = h('div', { class: 'vdt-ga' });
    const dsHop = h('div', { class: 'vdt-ga-ds' });
    const chon = h('input', { type: 'file', accept: 'image/*', hidden: '' });
    const ghiChu = h('textarea', { class: 'vdt-ga-ghichu', placeholder: T.gui_ghi_chu_nhan, maxlength: '300', rows: '2', hidden: '' });
    const xemAnh = h('img', { class: 'vdt-ga-xem', alt: '', hidden: '' });
    const bao = h('p', { class: 'nho' });
    const nutMo = h('button', { class: 'nut phu', type: 'button' }, BTT(T.nut_gui_anh, 'nut'));
    const nutGui = h('button', { class: 'nut', type: 'button', hidden: '' }, T.gui_nut_xong);
    const nutHuy = h('button', { class: 'nut phu', type: 'button', hidden: '' }, T.gui_huy);
    let dangChon = null; // Blob ảnh đã thu nhỏ, chờ bấm Gửi

    const resetForm = () => {
      dangChon = null; chon.value = '';
      ghiChu.hidden = true; ghiChu.value = '';
      if (xemAnh.src) URL.revokeObjectURL(xemAnh.src);
      xemAnh.src = ''; xemAnh.hidden = true;
      nutGui.hidden = true; nutHuy.hidden = true; nutMo.hidden = false;
      bao.className = 'nho'; bao.textContent = '';
    };
    nutMo.onclick = () => chon.click();
    nutHuy.onclick = resetForm;
    chon.onchange = async () => {
      const tep = chon.files && chon.files[0];
      if (!tep) return;
      try {
        dangChon = await nkaThuNho(tep); // dùng chung hàm thu nhỏ ảnh của man-hinh/nhat-ky-anh.js
        xemAnh.src = URL.createObjectURL(dangChon); xemAnh.hidden = false;
        ghiChu.hidden = false; nutGui.hidden = false; nutHuy.hidden = false; nutMo.hidden = true;
        bao.className = 'nho'; bao.textContent = '';
      } catch (e) { bao.className = 'bao'; bao.textContent = T.gui_loi_anh; }
    };
    nutGui.onclick = async () => {
      if (!dangChon) return;
      nutGui.disabled = true; nutHuy.disabled = true; bao.className = 'nho'; bao.textContent = T.gui_dang_gui;
      const duongDan = c.ma + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.jpg';
      const len = await taiAnhLenKho('hoi-anh', duongDan, dangChon);
      if (!len.ok) {
        bao.className = 'bao'; bao.textContent = nd.loiNhan.loi_mang; nutGui.disabled = false; nutHuy.disabled = false; return;
      }
      const r = await goiHam('gui_hoi_anh', { p_ma: c.ma, p_dau_hieu: d.ma, p_ghi_chu: ghiChu.value.trim(), p_duong_dan: duongDan }, false);
      nutGui.disabled = false; nutHuy.disabled = false;
      const rd = r.data || {};
      if (!r.ok || !rd.ok) { bao.className = 'bao'; bao.textContent = nd.loiNhan[rd.loi] || LOI[rd.loi] || nd.loiNhan.loi_mang; return; }
      resetForm();
      bao.className = 'bao xanh'; bao.textContent = T.gui_da_gui;
      napDs();
    };

    const napDs = () => goiHam('hoi_anh_cua_toi', { p_ma: c.ma }, false).then(r => {
      const ds = (r.ok && Array.isArray(r.data)) ? r.data : [];
      dsHop.replaceChildren(...ds.map(x => h('div', { class: 'vdt-ga-o' },
        h('p', { class: 'nho' }, (x.trang_thai === 'da_tra_loi' ? '✅ ' : '⏳ ') + x.gui_luc + (x.ghi_chu ? ' · ' + x.ghi_chu : '')),
        x.trang_thai === 'da_tra_loi' ? h('p', { class: 'vdt-ga-tl' }, h('b', {}, T.gui_da_tra_loi), ' ', x.tra_loi)
          : h('p', { class: 'nho' }, T.gui_cho_tra_loi))));
    }).catch(() => {});

    vungGa.append(dsHop, h('p', { class: 'nho vdt-ga-rt' }, T.gui_rieng_tu), nutMo, chon, ghiChu, xemAnh, nutGui, nutHuy, bao);
    napDs();
    return vungGa;
  }

  return vung;
}

/** Kiểu riêng tab Cây có vấn đề? (để ở đây cho khỏi sửa giao-dien.css). */
function vdtKieu() {
  if (document.getElementById('kieu-van-de-tab')) return;
  const s = document.createElement('style');
  s.id = 'kieu-van-de-tab';
  s.textContent = '.vdt-buoc{margin:0 0 4px;font-size:var(--c-the,18px);font-weight:700;line-height:1.3;color:var(--pb-rung,#0e5a2c)}'
    + '.vdt-hang{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:6px 2px 8px;margin:4px -2px 0;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch}'
    + '.vdt-hang::-webkit-scrollbar{display:none}'
    + '.vdt-cay{flex:none;width:96px;display:flex;flex-direction:column;gap:1px;padding:6px;border:1.5px solid var(--vien);border-radius:16px;background:#fff;'
    + 'text-decoration:none;color:var(--chu);font-size:12px;scroll-snap-align:start;-webkit-tap-highlight-color:transparent}'
    + '.vdt-cay b{font-size:13px;line-height:1.25;margin-top:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.vdt-cay .vl-anh{border-radius:11px}.vdt-cay .vl-anh>span:first-child{font-size:34px}'
    + '.vdt-cay .vl-anh.cho>span:first-child{visibility:hidden}'
    + '.vdt-cay .cham-sk{top:6px;right:6px;width:12px;height:12px}'
    + '.vdt-cay.chon{border-color:var(--pb-rung,#0e5a2c);box-shadow:0 0 0 3px var(--pb-nen-xanh,#edf5e8);background:#fff}'
    + '.vdt-hang.mot .vdt-cay{width:120px}'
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
    + '.vdt-ga-xem{max-width:160px;max-height:160px;border-radius:12px;display:block;margin:8px 0;object-fit:cover}'
    + '.vdt-ga-ghichu{width:100%;border:1.5px solid var(--vien);border-radius:10px;padding:8px;font:inherit;margin:8px 0;box-sizing:border-box}'
    + '.vdt-ga button{margin:4px 8px 4px 0}.vdt-ga-rt{margin:2px 0 8px}';
  document.head.append(s);
}
