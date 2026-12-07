// GỌN TAB (08/12/2026, anh Duy duyệt bố cục mẫu thiet-ke/mau-gon-tab.html): "mỗi tab một việc, mỗi thẻ một ý".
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
    const det = h('details', { class: 'the gt-goiy hv-vao', style: '--i:3' },
      h('summary', {}, h('span', { class: 'gt-ic' }, typeof bt === 'function' ? bt(ic) : ''),
        h('span', { class: 'gt-tx' }, h('b', {}, gtBo(tieu.textContent)), h('small', {}, cau)), h('span', { class: 'gt-mui', 'aria-hidden': 'true' }, '›')));
    const rest = Array.from(sec.children).filter(e => e !== tieu);
    det.append(h('div', { class: 'gt-noi' }, ...rest));
    return det;
  });
}

/** Tab Hôm nay (máy đã kích hoạt): đầu xanh + việc hôm nay + gợi ý (+ nhật ký chăm cây do app.js gọi nkGanHomNay ngay sau). */
function gonHomNay(tab, nd, ma, conHan, theGiaHan) {
  gonKieu();
  tab.append(manHinhHomNay(nd, ma, conHan));
  if (typeof qtThe === 'function') tab.append(qtThe(nd, conHan)); // quà chăm cây (đang tắt: bat=false → không hiện)
  if (!conHan) tab.append(theGiaHan()); // hết hạn: thẻ gói vẫn nằm ở Hôm nay (nút "Xem cách gia hạn" kéo tới đây)
}

/** Một dòng của danh sách tab Thêm: biểu tượng + tên (+ mô tả) + "›"; bấm mới mở nội dung (tạo khi mở lần đầu, trừ khi ngay=true). */
function gtDong(ic, ten, tao, ngay) {
  const det = h('details', { class: 'gt-dong' });
  const noi = h('div', { class: 'gt-noi' });
  det.append(h('summary', {}, h('span', { class: 'gt-ic' }, typeof bt === 'function' ? bt(ic) : ''), h('span', { class: 'gt-tx' }, h('b', {}, ten)),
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

/** Tab Thêm gọn: Phần nâng cao · Nhắc nhở · Shop hỗ trợ · Quyền riêng tư. */
function gonThem(vung, nd, ma, han, conHan) {
  gonKieu();
  const goi = h('section', { class: 'the gt-goi' }, h('h3', {}, BTT('⭐ Phần nâng cao')),
    h('p', { class: 'han' + (conHan ? '' : ' den-han') }, conHan
      ? ['Còn ', h('span', { class: 'han-so' }, String(soNgayConLai(han))), ' ngày · dùng đến hết ' + ngayVN(han)]
      : 'Đã hết hạn ngày ' + ngayVN(han)));
  if (!conHan) goi.append(h('a', { class: 'nut', href: '#hom-nay/gia-han' }, 'Xem cách gia hạn'));
  vung.append(goi);

  // Nhắc nhở
  const nhac = [];
  if (conHan && typeof taiLichNhac === 'function') nhac.push(gtDong('lich', gtBo('📅 Nhắc kiểm tra nước'), () => gtNhacLich(nd)));
  const caiApp = gtDong('nha', 'Cài app ra màn hình chính', () => h('div', { id: 'cho-cai-app' }), true);
  caiApp.hidden = true; // chỉ hiện khi cai-app.js có thẻ mời (chưa cài + chưa bấm "Để sau")
  const choCai = () => { const vo = document.querySelector('.vo-cai-app'); if (!vo) return; caiApp._noi.firstChild.append(vo); caiApp.hidden = false; };
  document.addEventListener('cai-app-san-sang', choCai); choCai();
  nhac.push(caiApp);
  vung.append(h('p', { class: 'gt-nhom' }, GT_CHU.nhom_nhac), h('div', { class: 'gt-bang' }, ...nhac));

  // Shop hỗ trợ
  const shop = [
    gtDong('kham', gtBo('🩺 Nhờ shop khám cây'), () => h('div', {},
      h('p', { class: 'nho' }, 'Dạ anh/chị chụp 3 ảnh (cả cây, cận chỗ lạ, mặt dưới lá), vào mục Cây có vấn đề? chọn dấu hiệu rồi gửi shop ngay trong app ạ.'),
      h('a', { class: 'nut phu', href: '#van-de' + (ma ? '/' + encodeURIComponent(ma) : '') }, BTT('🩺 Mở mục Cây có vấn đề?', 'nut')))),
  ];
  if (typeof theThuVien === 'function') shop.push(gtDong('sach', gtBo('📚 Thư viện hướng dẫn'), () => theThuVien(conHan)));
  shop.push(gtDong('nhan', gtBo('💬 Hỏi shop'), () => nutLienHe(nd.lienHe, ma, ma && nd.combo[ma] && nd.combo[ma].cay)));
  shop.push(gtDong('tim', gtBo('🔎 Xem cây khác'), () => theNhapMa(nd, '🔎 Xem cây khác')));
  vung.append(h('p', { class: 'gt-nhom' }, GT_CHU.nhom_shop), h('div', { class: 'gt-bang' }, ...shop));

  // Quyền riêng tư
  vung.append(h('div', { class: 'gt-bang', style: 'margin-top:14px' },
    gtDong('khoa', gtBo('🔒 Quyền riêng tư'), () => h('div', {}, h('p', { class: 'nho' }, nd.dongY), theXoaDuLieu(nd)))));
}

function gonKieu() {
  if (document.getElementById('kieu-gon-tab')) return;
  const s = document.createElement('style');
  s.id = 'kieu-gon-tab';
  s.textContent = 'body.co-tab>.vo-cai-app{display:none}'
    + '.gt-bang{background:#fff;border:1px solid var(--vien);border-radius:22px;padding:2px 14px;box-shadow:var(--bong);margin-bottom:6px}'
    + '.gt-nhom{margin:16px 6px 8px;font-size:12px;font-weight:700;color:var(--nhat);text-transform:uppercase;letter-spacing:.05em}'
    + '.gt-dong{border-bottom:1px solid var(--vien)}.gt-dong:last-child{border-bottom:0}.gt-dong[hidden]{display:none}'
    + '.gt-dong>summary,.gt-goiy>summary{display:flex;align-items:center;gap:12px;padding:13px 0;cursor:pointer;list-style:none;-webkit-tap-highlight-color:transparent}'
    + '.gt-dong>summary::after,.gt-goiy>summary::after{display:none!important}.gt-dong>summary::-webkit-details-marker,.gt-goiy>summary::-webkit-details-marker{display:none}'
    + '.gt-ic .bt{width:38px;height:38px;border-radius:12px}.gt-ic .bt svg{width:20px;height:20px}'
    + '.gt-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.gt-tx b{font-size:15px;line-height:1.3}.gt-tx small{font-size:13px;color:var(--nhat);line-height:1.35}'
    + '.gt-mui{margin-left:auto;font-size:20px;line-height:1;color:#a9b4ab;transition:transform var(--td-vua) var(--dc-ra)}'
    + 'details[open]>summary .gt-mui{transform:rotate(90deg)}'
    + '.gt-noi{padding:0 0 14px}.gt-noi>.the{margin:0;border:0;box-shadow:none;padding:0}'
    + '.gt-goiy{padding:0 14px}.gt-goiy>summary{padding:14px 0}.gt-goiy>.gt-noi{padding:0 0 14px}.gt-goiy>.gt-noi>*{margin-top:8px}'
    + '.gt-goi{background:linear-gradient(135deg,#fff7e6,#fff);border-color:#f1dcb0}'
    + '.gt-nhac{margin-bottom:14px}.gt-nhac .nut{margin-top:8px}';
  document.head.append(s);
}
