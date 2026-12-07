// Màn hình CƠ BẢN: luôn miễn phí, không cần đăng nhập. Ai quét QR cũng thấy.
function manHinhCoBan(nd, ma, kieuB) {
  const combo = nd.combo[ma], cay = nd.cay[combo.cay];
  const cachCham = [
    h('p', {}, [combo.chau, combo.gia_the].filter(Boolean).join(' · ')),
    h('h3', {}, kieuB ? BTT('🌿 Cách chăm cây này') : 'Cách chăm cây này'),
    h('ul', { class: 'cham' }, ...cay.cham.map(dong => h('li', {}, dong))),
    cay.nguon ? h('p', { class: 'nho' }, 'Nguồn: ', ...cay.nguon.flatMap((n, i) => [
      i ? ' · ' : '', h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)])) : '',
    nutLienHe(nd.lienHe, ma, combo.cay)];
  if (!kieuB) return h('section', { class: 'the' },
    h('p', { class: 'nho' }, 'Mã ' + ma + ' · ' + combo.goi),
    h('h2', {}, cay.bieu_tuong + ' ' + cay.ten),
    anhCay(cay),
    ...cachCham);
  // Kiểu B "Xanh vườn" (đợt 4 nhóm 6, trang khách vừa quét QR): mã + tên cây trong mảng xanh → ảnh lớn nổi lên (ghi công ngay dưới ảnh)
  // → khe .cb-khe (app.js đặt thẻ "Phần nâng cao" vào đây) → cách chăm + nguồn + Hỏi shop (nút cam nhạt).
  const hoi = cachCham[cachCham.length - 1].querySelector('a.nut');
  if (hoi) hoi.classList.add('cam');
  return h('div', { class: 'cb' },
    h('div', { class: 'man-xanh' }, h('p', {}, 'Mã ' + ma + ' · ' + combo.goi), h('h2', {}, cay.bieu_tuong + ' ' + cay.ten)),
    h('div', { class: 'man-than cb-than' }, anhCay(cay), h('div', { class: 'cb-khe' }), h('section', { class: 'the' }, ...cachCham)));
}
/** Ảnh cây (mục "anh" trong cay.json) + dòng ghi công bắt buộc theo giấy phép CC. Không có ảnh → bỏ qua.
 *  Ảnh lỗi tải → ẩn cả khung, trang vẫn hiện biểu tượng như cũ. */
function anhCay(cay) {
  const a = cay.anh;
  if (!a || !/^https:\/\//.test(a.link || '')) return '';
  const khung = h('figure', { class: 'anh-cay' },
    h('img', { src: a.link, alt: 'Ảnh minh họa ' + cay.ten, loading: 'eager', decoding: 'async' }), // ảnh đầu trang (màn đầu) → tải ngay, hiện mờ dần (đợt A 08/12/2026)
    h('figcaption', { class: 'nho' }, 'Ảnh: ',
      a.trang ? h('a', { href: a.trang, target: '_blank', rel: 'noopener' },
        [a.tac_gia, a.giay_phep, /wikimedia/.test(a.trang) ? 'Wikimedia Commons' : ''].filter(Boolean).join(', '))
        : [a.tac_gia, a.giay_phep].filter(Boolean).join(', ')));
  if (!document.getElementById('kieu-nc-anh')) { // khung ảnh đã có chỗ cố định (vuông 1/1); thêm hiện mờ dần
    const st = document.createElement('style'); st.id = 'kieu-nc-anh';
    st.textContent = '.anh-cay img{opacity:0;transition:opacity 260ms ease}.anh-cay.nc-da img{opacity:1}@media (prefers-reduced-motion:reduce){.anh-cay img{transition:none}}';
    document.head.append(st);
  }
  const im = khung.querySelector('img'), da = () => khung.classList.add('nc-da');
  im.onerror = () => khung.remove();
  im.onload = da;
  setTimeout(() => { if (im.complete && im.naturalWidth) da(); }, 0);
  setTimeout(da, 6000); // chốt: không bao giờ để ảnh ẩn mãi
  return khung;
}

/** Nút nhắn shop. Có mã combo → link m.me kèm ?ref=<mã combo>_<mã cây> để shop biết khách hỏi cây nào
 *  (CHỈ mã combo + mã cây, không SĐT/tên). Edge Function "messenger" đọc referral.ref. */
function nutLienHe(lh, ma, maCay) {
  const ref = ma ? [ma, maCay].filter(Boolean).join('_').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 200) : '';
  const link = ref ? lh.messenger + (lh.messenger.includes('?') ? '&' : '?') + 'ref=' + encodeURIComponent(ref) : lh.messenger;
  return h('div', { class: 'lien-he' },
    h('a', { class: 'nut phu', href: link, target: '_blank', rel: 'noopener' }, BTT(ma ? '💬 Hỏi shop về cây này' : '💬 Nhắn Pb Garden 79', 'nut')),
    ma ? h('p', { class: 'nho' }, 'Dạ anh/chị nhắn kèm mã ' + ma + ' giúp shop để được hỗ trợ nhanh hơn ạ.') : '',
    h('p', { class: 'nho' },
      h('a', { href: lh.fanpage, target: '_blank', rel: 'noopener' }, 'Fanpage'), ' · ',
      h('a', { href: lh.instagram, target: '_blank', rel: 'noopener' }, 'Instagram')));
}
