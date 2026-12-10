// HƯỚNG DẪN TRỒNG CÂY TRONG NHÀ – "Cây nhà mình qua 4 mùa" (08/12/2026, hoàn thiện tổng thể đợt 1; anh Duy duyệt mẫu + tiêu đề + chữ 07/12/2026).
// Chữ: noi-dung/huong-dan-mua.json (+ chip mùa & dòng ghi nguồn hình lấy từ nhat-ky-cham.json). Hình minh họa = nền mùa + hình vẽ AI của cây (hinh/game/…),
// chỉ là hình minh họa hướng dẫn (hướng B: không phải cây ảo, không chơi/điểm). Địa chỉ: #them/bon-mua (khung-tab.js chỉ đọc phần trước dấu "/").
// Dùng lại nkCanh / nkMua / nkApMua / nkChu / nkHinhCay / NK_MUA (nhat-ky-cham.js) và biểu tượng nét bt() (bieu-tuong.js). KHÔNG đụng goc-cay.js.
// Lớp CSS có tiền tố ht- (giao-dien.css, khối "HOÀN THIỆN TỔNG THỂ").
let _hdmND = null;
function hdmDuLieu() {
  if (!_hdmND) _hdmND = Promise.all([
    fetch('/noi-dung/huong-dan-mua.json', { cache: 'no-cache' }).then(r => r.json()),
    typeof nkChu === 'function' ? nkChu().catch(() => ({})) : Promise.resolve({}),
    fetch('/noi-dung/huong-dan.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => ({ bai: [] })),
  ]).then(([hd, nk, thuVien]) => ({ hd, nk: nk || {}, bai: (thuVien && thuVien.bai) || [] }));
  return _hdmND;
}
/** Đổi địa chỉ bằng location.hash (không phụ thuộc <base> của trang thử). */
const hdmDi = dich => e => { e.preventDefault(); location.hash = dich; };
const hdmBT = (ten, mau) => (typeof bt === 'function' ? bt(ten, false, mau ? 'ht-' + mau : '') : document.createTextNode(''));
/** Loại cây vẽ trong hình: cây đầu tiên trong vườn khách, không có thì Monstera Albo. */
function hdmLoaiCay() {
  return (typeof layVuon === 'function' ? layVuon().then(ds => (ds && ds[0] && ds[0].cay) || 'monstera-albo') : Promise.resolve('monstera-albo')).catch(() => 'monstera-albo');
}
function hdmMuaDat(ma) {
  try { if (ma === 'tu-dong') localStorage.removeItem('pb_mua'); else localStorage.setItem('pb_mua', ma); } catch (e) { /* chế độ riêng tư: đổi tạm */ }
  if (typeof tkDanhDau === 'function') tkDanhDau('mua'); // đồng bộ lên tài khoản như cũ
}

/** Thẻ nổi bật đầu tab Thêm (đặt vào chỗ giữ sẵn; chữ từ json).
 *  Màn Thêm "Tủ tiện ích" (11/12/2026, CSS tm-): thẻ TỰ ĐỔI CẢNH Xuân → Hè → Thu → Đông (4 nền mùa có sẵn, bắt đầu từ mùa hiện tại), cây đung đưa, vạch chạy báo mùa.
 *  Nền mùa chỉ tải khi thẻ cuộn tới gần màn hình. Máy bật Giảm chuyển động: đứng yên ở mùa hiện tại. Chữ giữ nguyên. */
function hdmThe() {
  const cho = h('div', {});
  Promise.all([hdmDuLieu(), hdmLoaiCay()]).then(([{ hd }, cay]) => {
    const muaNay = typeof nkMua === 'function' ? nkMua() : 'xuan', ds = ['xuan', 'he', 'thu', 'dong'], k0 = Math.max(0, ds.indexOf(muaNay));
    const thuTu = ds.slice(k0).concat(ds.slice(0, k0));
    const nen = thuTu.map(m => h('i', { 'data-m': m }));
    const hinh = h('img', { src: typeof nkHinhCay === 'function' ? nkHinhCay(cay) : '/hinh/game/cay-monstera-albo.webp', alt: '', loading: 'lazy', decoding: 'async' });
    hinh.onerror = () => hinh.remove();
    const the = h('a', { class: 'tm-mua', href: '#them/bon-mua', onclick: hdmDi('them/bon-mua') }, ...nen, hinh,
      h('div', { class: 'chu' }, h('small', {}, hd.nhan), h('h3', {}, hd.tieu_de), h('p', {}, hd.gioi_thieu), h('span', { class: 'xem' }, hd.xem + ' ›')),
      h('div', { class: 'tm-cham', 'aria-hidden': 'true' }, h('span'), h('span'), h('span'), h('span')));
    const nap = () => nen.forEach(i => { i.style.backgroundImage = 'url(/hinh/game/nen-' + i.dataset.m + '.webp)'; });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); nap(); } }, { rootMargin: '200px' });
      io.observe(the);
    } else nap();
    cho.replaceWith(the);
  }).catch(() => cho.remove());
  return cho;
}

/** Thẻ mùa ở Hôm nay (hoàn thiện đợt 2): ảnh minh họa nhỏ + tên mùa + 1 câu + link sang mục 4 mùa.
 *  Mùa mưa (Đông): chữ anh duyệt 07/12 ("Mùa mưa Nha Trang" / "Dạ trời ẩm thì cây uống ít nước hơn ạ."). Mùa khác: dùng tháng + câu tóm mùa đã duyệt trong json. */
function hdmTheMua() {
  const cho = h('div', {});
  Promise.all([hdmDuLieu(), hdmLoaiCay()]).then(([{ hd }, cay]) => {
    const mua = typeof nkMua === 'function' ? nkMua() : 'dong', m = hd.mua[mua] || hd.mua.dong;
    const tieu = mua === 'dong' ? hd.the_mua_dong.tieu_de : m.thang, cau = mua === 'dong' ? hd.the_mua_dong.cau : m.tom;
    const the = h('a', { class: 'ht-the ht-mua hv-vao hv-nay', href: '#them/bon-mua', style: '--i:3', onclick: hdmDi('them/bon-mua') },
      h('div', { class: 'ht-mua-anh' }, typeof nkCanh === 'function' ? nkCanh(cay, '1/1.18', 1.35, 66) : ''),
      h('div', { class: 'ht-mua-chu' }, h('h3', {}, tieu), h('div', { class: 'ht-ph' }, cau), h('span', { class: 'ht-xem' }, hd.tieu_de + ' ›')));
    cho.replaceWith(the);
  }).catch(() => cho.remove());
  return cho;
}

/** Màn hướng dẫn. moThuVien() = mở mục Thư viện ở danh sách Thêm. */
function hdmMan(moThuVien) {
  const goc = h('div', { class: 'ht-hdm' });
  Promise.all([hdmDuLieu(), hdmLoaiCay()]).then(([{ hd, nk, bai }, cay]) => {
    const Mu = nk.mua || {};
    const ve = () => {
      const y = window.scrollY;
      const mua = typeof nkMua === 'function' ? nkMua() : 'xuan';
      const m = hd.mua[mua] || hd.mua.xuan;
      const chon = typeof nkMuaChon === 'function' ? nkMuaChon() : 'tu-dong';
      const hinh = h('div', { class: 'ht-hdd' },
        typeof nkCanh === 'function' ? nkCanh(cay, '390/400', 1.2, 64) : '',
        h('span', { class: 'ht-mh' }, hd.minh_hoa),
        h('div', { class: 'ht-hdd-td' }, h('small', {}, hd.nhan), h('h2', {}, hd.tieu_de)),
        h('a', { class: 'ht-lui hv-nay', href: '#them', onclick: hdmDi('them') }, hdmBT('lui'), hd.lui));
      const chips = h('div', { class: 'ht-chips' }, ...[['tu-dong', Mu.tu_dong], ['xuan', Mu.xuan], ['he', Mu.he], ['thu', Mu.thu], ['dong', Mu.dong]]
        .filter(c => c[1]).map(([ma, ten]) => {
          const b = h('button', { type: 'button', class: ma === chon ? 'on' : '' }, ten);
          b.onclick = () => { hdmMuaDat(ma); ve(); };
          return b;
        }));
      const meo = m.meo.map((t, i) => h('div', { class: 'ht-the ht-meo hv-vao', style: '--i:' + i }, hdmBT(t.bt, t.mau),
        h('div', {}, h('h3', {}, t.ten), h('div', { class: 'ht-ph' }, t.cau))));
      const gocs = hd.goc.map(g => {
        const cau = (mua === 'he' && g.cau_he) || ((mua === 'dong' || mua === 'thu') && g.cau_mua) || g.cau;
        const cayImg = h('img', { src: nkHinhCay(cay), alt: '', style: 'width:' + g.cay.w + '%;left:' + (g.cay.l - g.cay.w / 2) + '%;bottom:' + g.cay.b + '%' });
        cayImg.onerror = () => cayImg.remove();
        return h('div', { class: 'ht-goc' }, h('div', { class: 'ht-goc-anh', style: "background-image:url('/hinh/game/" + g.hinh + ".webp')" }, cayImg),
          h('div', { class: 'ht-goc-chu' }, h('b', {}, g.ten), h('span', { class: 'ht-tt ' + g.tt }, h('i', {}), g.nhan), h('div', { class: 'ht-ph' }, cau)));
      });
      const maBai = hd.bai_mua[mua], b = bai.find(x => x.ma === maBai);
      const theBai = h('button', { type: 'button', class: 'ht-phu ht-bai hv-nay' }, hdmBT('sach'),
        h('div', {}, h('h3', {}, b ? b.tieu_de.replace(/\s*\(.*\)\s*$/, '') : hd.doc_bai), h('div', { class: 'ht-ph' }, hd.doc_bai)), hdmBT('toi', 'mui'));
      theBai.onclick = moThuVien;
      goc.replaceChildren(hinh, h('div', { class: 'ht-tam' },
        h('div', { class: 'ht-ph', style: 'margin:0 2px 10px' }, hd.chon_mua), chips,
        h('div', { class: 'ht-mt' }, hdmBT(m.bt, m.mau), h('div', {}, h('b', {}, m.thang), h('div', { class: 'ht-ph' }, m.tom))),
        h('div', { class: 'ht-muc' }, hd.muc_cham), ...meo,
        h('div', { class: 'ht-muc' }, hd.muc_dat, h('small', {}, hd.vuot)), h('div', { class: 'ht-gcuon' }, ...gocs),
        theBai,
        h('p', { class: 'ht-nguon' }, hd.nguon_dong, h('br'), (nk.man && nk.man.nguon) || '')));
      window.scrollTo(0, y);
    };
    ve();
  }).catch(() => goc.replaceChildren(h('p', { class: 'nho' }, 'Dạ chưa tải được mục này, anh/chị thử lại sau ạ.')));
  return goc;
}

/** Gắn màn vào tab Thêm: `lop` = danh sách Thêm; #them/bon-mua → ẩn danh sách, hiện màn hướng dẫn (trượt từ phải), nút "‹ Thêm" = #them. */
function hdmGan(vung, lop, moThuVien) {
  const man = h('div', { class: 'ht-hd-vo', hidden: '' });
  vung.append(man);
  let da = false;
  const dinhTuyen = () => {
    if (!vung.isConnected) return window.removeEventListener('hashchange', dinhTuyen);
    const bon = location.hash === '#them/bon-mua';
    if (bon === !man.hidden) return; // không đổi
    lop.hidden = bon; man.hidden = !bon;
    if (bon) {
      if (!da) { da = true; man.append(hdmMan(() => { location.hash = 'them'; moThuVien(); })); }
      man.classList.remove('c-vao-trai'); man.classList.add('c-vao-phai');
    } else { man.classList.remove('c-vao-phai'); man.classList.add('c-vao-trai'); }
    window.scrollTo(0, 0);
  };
  window.addEventListener('hashchange', dinhTuyen);
  dinhTuyen();
}
