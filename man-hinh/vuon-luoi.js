// TAB VƯỜN (bước 3 giao diện chuyên nghiệp, 27/11/2026): lưới thẻ cây có chấm màu sức khỏe + màn CHI TIẾT CÂY.
// Gắn ở app.js → veTrangTab (chỉ máy đã kích hoạt). Kệ cũ manHinhVuon (vuon.js) vẫn dùng cho máy chưa kích hoạt.
// Màu xanh/cam/đỏ = hnTrangThai() + ô đếm oDemNgay() của màn Hôm nay (hom-nay.js) → hai màn luôn khớp nhau.
// Dữ liệu: layVuon() (vuon.js). Câu chữ: noi-dung/vuon.json (+ nút/câu đã ghi dùng chung noi-dung/hom-nay.json).
// Chi tiết cây mở bằng địa chỉ #vuon/<mã> → nút Quay lại của điện thoại trở về lưới.
let _vlChu = null;
function vlChu() {
  if (!_vlChu) _vlChu = fetch('/noi-dung/vuon.json', { cache: 'no-cache' }).then(r => r.json());
  return _vlChu;
}
const vlTen = cay => cay.ten.replace(/\s*\(.*\)$/, '');

/** Ảnh loại cây (mục "anh" trong cay.json); không có / lỗi tải → biểu tượng trên nền xanh. */
function vlAnhNho(cay) {
  const o = h('div', { class: 'vl-anh' }, h('span', {}, cay.bieu_tuong || '🌿'));
  const a = cay.anh;
  if (a && /^https:\/\//.test(a.link || '')) {
    const img = h('img', { src: a.link, alt: '', loading: 'lazy', decoding: 'async' });
    img.onerror = () => img.remove();
    o.append(img);
  }
  return o;
}

/** Tab Vườn. ma = mã đang mở bằng ?c= (tô viền thẻ đó) hoặc ''. conHan = còn hạn nâng cao/gói. */
function manHinhVuonLuoi(nd, ma, conHan) {
  vlKieu();
  if (typeof hnKieu === 'function') hnKieu(); // kiểu ô đếm .hn-o
  const vung = h('div', { class: 'vuon-luoi' }, h('p', { class: 'nho' }, 'Đang tải vườn…'));
  let ds = null, chu = null, hn = null, tim = '', moPanel = '', truocCT = null;
  const maChiTiet = () => { const m = location.hash.match(/^#vuon\/(.+)$/); return m ? decodeURIComponent(m[1]).toUpperCase() : ''; };
  const ve = () => {
    if (!ds || !chu) return;
    const m = maChiTiet(), c = m && ds.find(x => x.ma.toUpperCase() === m);
    const dangCT = !!c;
    const man = c ? veChiTiet(c) : veLuoi();
    // Đợt 2 giao diện: đi tới chi tiết = trượt vào từ phải; về lưới = trượt vào từ trái (chỉ khi đổi màn, không phải lần vẽ lại)
    if (truocCT !== null && truocCT !== dangCT && man.classList) man.classList.add(dangCT ? 'c-vao-phai' : 'c-vao-trai');
    truocCT = dangCT;
    vung.replaceChildren(man);
    if (typeof demSo === 'function') demSo(vung);
  };
  const nap = moi => layVuon(moi).then(d => {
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
    moPanel = ''; ve(); scrollTo(0, 0);
  };
  window.addEventListener('hashchange', doiDiaChi);

  // ───── Lưới thẻ cây ─────
  function veLuoi() {
    const L = chu.luoi;
    const muc = ds.map(c => ({ c, cay: nd.cay[c.cay], s: hnTrangThai(c, nd.cay[c.cay]) }));
    const soCan = muc.filter(x => x.s.con <= 0 && x.s.t.cuoi !== homNay()).length;
    // Kiểu B "Xanh vườn" (đợt 4 nhóm 4): tiêu đề + dòng đếm + Đổi mùa nằm trong mảng xanh; ô tìm + lưới thẻ nổi lên trong .man-than
    const xanh = h('div', { class: 'man-xanh' }, h('h2', {}, String(L.tieu_de).replace(/^\p{Extended_Pictographic}️?\s*/u, '')));
    const the = h('div', { class: 'man-than' });
    const goc = h('div', {}, xanh, the);
    if (!muc.length) {
      xanh.append(h('p', {}, L.trong));
      the.append(h('div', { class: 'vl-luoi' }, theThem()));
      return goc;
    }
    xanh.append(h('p', {}, soCan ? hnThay(L.co_viec, { n: soCan }) : L.tat_ca_on));
    const co2D = typeof nkAnhVuon === 'function';
    if (co2D) xanh.append(nkChonMua());
    const luoi = h('div', { class: 'vl-luoi' });
    const khongThay = h('p', { class: 'nho', hidden: '' }, L.khong_thay);
    const loc = () => {
      const q = tim.toUpperCase().replace(/[^A-Z0-9]/g, '');
      const so = (q.match(/^C?0*(\d+)$/) || [])[1]; // gõ "3", "C3", "c003" đều ra C003
      let con = 0;
      luoi.querySelectorAll('.vl-the[data-ma]').forEach(el => {
        const hien = !q || el.dataset.tim.includes(q) || (so && (el.dataset.ma.match(/^C0*(\d+)$/i) || [])[1] === so);
        el.hidden = !hien; if (hien) con++;
      });
      khongThay.hidden = con > 0;
    };
    if (muc.length >= 4) { // nhiều cây → ô tìm theo mã (chủ shop xem mọi mã cũng dùng được)
      const o = h('input', { type: 'search', class: 'vl-tim', placeholder: L.tim, 'aria-label': L.tim, autocapitalize: 'characters', value: tim });
      o.oninput = () => { tim = o.value; loc(); };
      the.append(o);
    }
    muc.forEach(x => luoi.append(theCay(x)));
    luoi.append(theThem());
    the.append(luoi, khongThay, h('p', { class: 'nho vl-chu-thich' }, L.chu_thich));
    // Ghi công ảnh (bắt buộc theo giấy phép CC): tác giả + giấy phép từng ảnh loại cây đang hiện
    // Vườn 2D: lưới chỉ hiện hình vẽ → ghi nguồn hình vẽ (ảnh chụp + ghi công vẫn ở Chi tiết cây)
    const anh = co2D ? [] : [...new Set(muc.map(x => x.c.cay))].map(k => nd.cay[k].anh).filter(a => a && a.tac_gia);
    if (co2D) the.append(nkDongNguon());
    else if (anh.length) the.append(h('p', { class: 'vl-ghi-cong' }, L.ghi_cong_anh + ' – ', ...anh.flatMap((a, i) => [
      i ? ' · ' : '', a.trang ? h('a', { href: a.trang, target: '_blank', rel: 'noopener' }, a.tac_gia + ' (' + a.giay_phep + ')') : a.tac_gia + ' (' + a.giay_phep + ')'])));
    if (tim) loc();
    return goc;
  }

  function theCay(x) {
    const L = chu.luoi, s = x.s;
    const nhan = s.t.cuoi === homNay() ? L.the_da : s.con < 0 ? hnThay(L.the_tre, { n: -s.con })
      : s.con === 0 ? L.the_nay : s.con === 1 ? L.the_mai : hnThay(L.the_con, { n: s.con });
    const anh = typeof nkAnhVuon === 'function' ? nkAnhVuon(x.c.cay, s.mau) : vlAnhNho(x.cay); // vườn 2D (nhat-ky-cham.js), thiếu file thì ảnh cũ
    anh.append(h('span', { class: 'cham-sk ' + s.mau, 'aria-hidden': 'true' }));
    return h('a', { class: 'vl-the' + (x.c.ma === ma ? ' dang-xem' : ''), href: '#vuon/' + encodeURIComponent(x.c.ma),
      'data-ma': x.c.ma, 'data-tim': (x.c.ma + vlTen(x.cay)).toUpperCase().replace(/[^A-Z0-9]/g, '') },
      anh, h('b', {}, vlTen(x.cay)), h('span', { class: 'nho' }, x.c.ma),
      h('span', { class: 'nhan-tt ' + s.mau }, nhan));
  }

  function theThem() {
    const L = chu.luoi;
    return h('a', { class: 'vl-the them', href: nd.lienHe.messenger, target: '_blank', rel: 'noopener' },
      h('div', { class: 'vl-anh' }, h('span', {}, '＋')), h('b', {}, L.them_cay), h('span', { class: 'nho' }, L.them_cay_nho));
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
      h('div', { class: 'ct-anh c-ct-anh' }, anhLon || h('div', { class: 'vl-anh lon' }, h('span', {}, cay.bieu_tuong || '🌿')),
        h('a', { class: 'vl-lui', href: '#vuon' }, C.quay_lai)));

    // Đầu: tên + mã + sức khỏe + ô số liệu
    const dau = h('section', { class: 'the vl-dau' },
      h('h2', {}, (cay.bieu_tuong || '🌿') + ' ' + cay.ten),
      h('p', { class: 'vl-ma' }, h('span', { class: 'vl-chip' }, 'Mã ' + c.ma),
        h('span', { class: 'nhan-tt ' + s.mau }, h('span', { class: 'cham-sk ' + s.mau }), ' ', C['tt_' + s.mau])),
      h('p', { class: 'nho' }, hnThay(s.veNha === 0 && C.ve_nha_moi ? C.ve_nha_moi : C.ve_nha, { n: s.veNha, ngay: ngayVN(c.kich_hoat) }))); // ngày đầu (lỗi 9)

    // Ô đếm ngày: chỉ những mục có dữ liệu thật (nước = nhật ký chăm; ảnh = nhật ký ảnh trên máy)
    const oAnh = h('div', { class: 'vl-o', hidden: '' }, h('b', {}, '0'), h('span', {}, C.o_anh));
    const hang = h('div', { class: 'vl-hang-o' }, oDemNgay(hn, s),
      h('div', { class: 'vl-o' }, h('b', { 'data-dem': String(s.veNha) }, String(s.veNha)), h('span', {}, C.o_ve_nha)),
      h('div', { class: 'vl-o' }, h('b', { 'data-dem': String(t.ds.length) }, String(t.ds.length)), h('span', {}, C.o_lan)), oAnh);
    if (conHan && typeof nkaDanhSach === 'function')
      nkaDanhSach(c.ma).then(a => { if (a.length) { oAnh.firstChild.textContent = String(a.length); oAnh.hidden = false; } }).catch(() => {});
    dau.append(hang);

    // Kiểm tra nước: lần cuối / lần tới + nút (chỉ khi còn hạn) + lịch
    const bao = h('p', { class: 'bao' });
    const nuoc = h('div', { class: 'vl-nuoc' },
      h('p', { class: 'nho' }, (t.cuoi ? hnThay(C.lan_cuoi, { ngay: ngayVN(t.cuoi) }) : C.chua_lan) + ' · ' + hnThay(C.lan_toi, { ngay: ngayVN(t.toi) })));
    if (conHan) {
      if (t.cuoi === homNay()) nuoc.append(h('p', { class: 'bao xanh' }, C.da_hom_nay));
      else {
        const nut = h('button', { class: 'nut hv-nay', type: 'button' }, BTT(v.nut, 'nut'));
        nut.onclick = async () => {
          nut.disabled = true; bao.className = 'bao'; bao.textContent = '';
          const r = await goiHam('ghi_cham', { p_ma: c.ma }, false);
          if (r.ok && r.data && r.data.chu_shop) { if (typeof banGiot === 'function') banGiot(nut); bao.className = 'bao xanh'; bao.textContent = '👑 Chế độ chủ shop: bấm thử, không ghi vào nhật ký của khách.'; if (typeof nkSauCham === 'function') nkSauCham(r.data); return; }
          if (r.ok && r.data && r.data.ok) { if (typeof banGiot === 'function') banGiot(nut); bao.className = 'bao xanh'; bao.textContent = v.da_ghi; if (typeof nkSauCham === 'function') nkSauCham(r.data); await layVuon(true); setTimeout(() => document.dispatchEvent(new Event('vuon-doi')), 1400); }
          else { nut.disabled = false; bao.textContent = v.loi; }
        };
        nuoc.append(h('p', { class: 'nho' }, v.huong_dan), nut, bao);
      }
      if (typeof lichCham === 'function') nuoc.append(h('details', { class: 'gon vl-lich' }, h('summary', {}, BTT(C.lich)), lichCham(t)));
    } else nuoc.append(h('p', { class: 'vd-khoa' }, v.het_han));
    dau.append(nuoc);
    const than = h('div', { class: 'man-than ct c-tam' }, h('div', { class: 'c-tay' }), dau);
    vo.append(than);

    // Lối sang: Nhật ký ảnh · Cây có vấn đề? · Hỏi shop (kèm mã cây)
    const panel = h('div', {});
    const lienHe = nutLienHe(nd.lienHe, c.ma, c.cay); // dùng lại link m.me?ref=<mã>_<loại cây> đã duyệt
    const nutPanel = (ten, chu2, ve2) => {
      const b = h('button', { type: 'button', class: 'vl-loi', 'aria-expanded': String(moPanel === ten) }, BTT(chu2));
      b.onclick = () => { moPanel = moPanel === ten ? '' : ten; mo(); };
      b._ten = ten; b._ve = ve2;
      return b;
    };
    const cacNut = [];
    if (conHan && typeof manHinhNhatKyAnh === 'function') cacNut.push(nutPanel('nka', C.nut_nka, () => manHinhNhatKyAnh(nd, c.ma)));
    if (typeof manHinhVanDe === 'function') cacNut.push(nutPanel('vd', C.nut_vd, () => manHinhVanDe(nd, c.ma, conHan)));
    const mo = () => {
      cacNut.forEach(b => b.setAttribute('aria-expanded', String(b._ten === moPanel)));
      const b = cacNut.find(x => x._ten === moPanel);
      panel.replaceChildren(b ? b._ve() : '');
      if (b) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const hoi = h('a', { class: 'vl-loi', href: lienHe.querySelector('a').href, target: '_blank', rel: 'noopener' }, BTT(C.nut_hoi));
    // Có tab Cây có vấn đề? mới (van-de-tab.js, bước 4) → nút dẫn sang tab đó, chọn sẵn cây này; không thì mở màn cũ ngay tại đây
    if (typeof manHinhVanDeTab === 'function') {
      const i = cacNut.findIndex(b => b._ten === 'vd');
      if (i >= 0) cacNut[i] = h('a', { class: 'vl-loi', href: '#van-de/' + encodeURIComponent(c.ma) }, BTT(C.nut_vd));
    }
    than.append(h('div', { class: 'vl-cac-loi' }, ...cacNut, hoi),
      h('p', { class: 'nho vl-hoi-nho' }, hnThay(C.hoi_nho, { ma: c.ma })), panel);
    if (moPanel) { const b = cacNut.find(x => x._ten === moPanel); if (b) panel.append(b._ve()); else moPanel = ''; }

    // Cách chăm + nguồn (cay.json, chủ shop đã duyệt)
    // Hướng C: Cách chăm = các nút tròn cuộn ngang (Ánh sáng / Tưới nước / Độ ẩm / Bón phân / An toàn), chạm nút nào hiện lời khuyên nút đó.
    // Câu chữ lấy nguyên từ cay.json (chia nhóm theo biểu tượng đầu câu); nhóm không có câu nào thì không hiện nút.
    const NHOM = [{ ten: 'Ánh sáng', bt: 'nang', em: ['☀', '🪴'] }, { ten: 'Tưới nước', bt: 'nuoc', em: ['💧', '🚫'] },
      { ten: 'Độ ẩm', bt: 'am', em: ['💦', '🌡'] }, { ten: 'Bón phân', bt: 'phan', em: ['🧪'] }, { ten: 'An toàn', bt: 'an', em: ['🐾', '🧤'] }];
    const nhom = NHOM.map(n => ({ ...n, ds: [] }));
    cay.cham.forEach(d => { const e = Array.from(d)[0], g = nhom.find(n => n.em.includes(e)) || nhom[0]; g.ds.push(d); });
    const co = nhom.filter(n => n.ds.length), mac = co.find(n => n.bt === 'nuoc') || co[0];
    const loiCham = h('div', { class: 'c-loi-cham' });
    const hienLoi = n => { loiCham.replaceChildren(...n.ds.map(d => h('p', {}, d))); loiCham.classList.remove('doi'); void loiCham.offsetWidth; loiCham.classList.add('doi'); };
    const chon = h('div', { class: 'c-chon' }, ...co.map(n => {
      const b = h('button', { type: 'button', class: 'hv-nay', 'aria-pressed': String(n === mac) }, h('i', {}, bt(n.bt)), n.ten);
      b.onclick = () => { chon.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); hienLoi(n); };
      return b;
    }));
    if (mac) hienLoi(mac);
    than.append(h('section', { class: 'the' }, h('h3', {}, BTT(C.cach_cham)),
      co.length ? chon : '', co.length ? loiCham : '',
      cay.nguon ? h('p', { class: 'nho' }, 'Nguồn: ', ...cay.nguon.flatMap((n, i) => [
        i ? ' · ' : '', h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)])) : ''));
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
    + '.vl-chu-thich{margin-top:10px}.vl-ghi-cong{font-size:10px;color:var(--nhat);margin:4px 0 0;line-height:1.4}'
    + '.ct-anh{position:relative;height:330px;margin:-8px -16px 0;background:#0b4a24;overflow:hidden}'
    + '.ct-anh .anh-cay{margin:0;height:100%}.ct-anh .anh-cay img{height:100%;aspect-ratio:auto;border:0;border-radius:0;object-fit:cover}'
    + '.ct-anh .anh-cay figcaption{position:absolute;right:10px;bottom:34px;max-width:calc(100% - 20px);font-size:12px;line-height:1.4;color:#fff;background:rgba(11,40,22,.55);border-radius:999px;padding:2px 10px}'
    + '.ct-anh .anh-cay figcaption a{color:#fff}'
    + '.ct-anh .vl-anh.lon{height:100%;aspect-ratio:auto;margin:0;border-radius:0}'
    + '.ct-anh .vl-lui{position:absolute;top:12px;left:12px;z-index:2;margin:0;padding:6px 14px;border-radius:999px;background:rgba(255,255,255,.92);color:var(--pb-rung,#0e5a2c);font-size:14px;font-weight:700;text-decoration:none}'
    + '.man-than.ct{margin-top:-24px}'
    + '.vl-dau h2{margin:0 0 8px;font-size:22px;font-weight:800;line-height:1.25;color:var(--xanh-dam)}'
    + '.vl-ma{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0}'
    + '.vl-chip{font-size:12px;font-weight:700;background:#f1f5ef;border-radius:999px;padding:2px 10px}'
    + '.vl-ma .nhan-tt{font-size:12px;padding:2px 10px}.vl-ma .cham-sk{width:8px;height:8px;box-shadow:none}'
    + '.vl-hang-o{display:grid;grid-template-columns:repeat(auto-fit,minmax(68px,1fr));gap:8px;margin:12px 0 4px}'
    + '.vl-hang-o .hn-o,.vl-o{width:auto;height:68px;border-radius:14px}.vl-hang-o .hn-o .bt-nut,.vl-hang-o .hn-o .bt-nut svg{width:24px;height:24px}'
    + '.vl-o{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#f4f7f2;color:var(--xanh-dam);text-align:center}'
    + '.vl-o[hidden]{display:none}.vl-o b{font-size:22px;line-height:1.1;color:var(--chu)}.vl-o span{font-size:12px;line-height:1.15;color:var(--nhat)}'
    + '.vl-nuoc{border-top:1px solid var(--vien);margin-top:10px;padding-top:6px}.vl-lich{margin-top:10px}'
    + '.vl-cac-loi{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;margin:0 0 6px}'
    + '.vl-loi{display:flex;align-items:center;justify-content:center;text-align:center;padding:12px 4px;border-radius:16px;'
    + 'border:1px solid var(--vien);background:#fff;box-shadow:var(--bong);font:inherit;font-size:13px;line-height:1.25;font-weight:600;color:var(--xanh-dam);text-decoration:none;cursor:pointer}'
    + '.vl-loi .bt-t{flex-direction:column;gap:6px;text-align:center}.vl-loi .bt{width:36px;height:36px}'
    + '.vl-loi[aria-expanded="true"]{border-color:var(--xanh);background:var(--ok-nen)}'
    + '.vl-hoi-nho{margin:0 4px 12px;font-size:12px}';
  document.head.append(s);
}
