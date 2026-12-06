// GAME "VƯỜN PB" – BƯỚC 2: sao, cấp, huy hiệu, màn "Nhiệm vụ", hiệu ứng bình tưới (02/12/2026).
// Số liệu từ máy chủ (supabase/22_game_sao_cap.sql): hàm game_cua_toi + kết quả ghi_cham. Câu chữ: noi-dung/game-sao.json.
// Chỉ máy ĐÃ kích hoạt; chủ shop /chu thấy số liệu mẫu. Không lưu gì trên máy khách, không gửi dữ liệu ra ngoài.
// Gắn vào: app.js → veTrangTab gọi gsGanHomNay(); hom-nay.js / vuon-luoi.js / vuon.js gọi gsSauCham() sau khi bấm "Đã kiểm tra nước".

let _gsChu = null, _gsDL = null, _gsLang = null;
const gsThay = (s, o) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : ''));
function gsChu() {
  if (!_gsChu) _gsChu = fetch('/noi-dung/game-sao.json', { cache: 'no-cache' }).then(r => r.json());
  return _gsChu;
}
/** Cấp, sao, huy hiệu của khách (null nếu chưa đăng nhập/lỗi). moi = đọc lại từ máy chủ. */
function gsDuLieu(moi) {
  if (moi || !_gsDL) _gsDL = goiHam('game_cua_toi', {}, false).then(r => (r.ok && r.data && r.data.ok ? r.data : null)).catch(() => null);
  return _gsDL;
}
const gsBinh = cap => '/hinh/game/' + (cap >= 5 ? 'binh-pha-le' : cap >= 3 ? 'binh-cau-vong' : 'binh-vang') + '.webp';

/** Hiệu ứng + câu chữ sau khi bấm "Đã kiểm tra nước". d = r.data của ghi_cham (có d.sao). Không làm gì nếu không có d.sao (bấm trùng trong 1 giờ). */
async function gsSauCham(d) {
  try {
    const s = d && d.sao;
    if (!s) return;
    const C = await gsChu();
    gsKieu();
    const kq = C.ket_qua, cong = s.cong || 0;
    const hop = h('div', { class: 'gs-hop' });
    const khungBinh = h('div', { class: 'gs-khung-binh' },
      h('img', { class: 'gs-binh', src: gsBinh(s.cap || 1), alt: '' }),
      [1, 2, 3, 4, 5, 6].map(i => h('span', { class: 'gs-giot g' + i })));
    hop.append(khungBinh);
    if (cong > 0) hop.append(h('div', { class: 'gs-cong' }, '+' + cong + ' ⭐'));
    hop.append(h('p', { class: 'gs-cau' }, gsThay(kq[s.ly_do] || '', { n: cong })));
    if (s.len_cap) hop.append(h('p', { class: 'gs-mung' }, gsThay(kq.len_cap, { n: s.cap })));
    (s.huy_hieu_moi || []).forEach(ma => {
      const hh = C.huy_hieu.find(x => x.ma === ma);
      if (hh) hop.append(h('div', { class: 'gs-hh-moi' }, h('img', { src: '/hinh/game/' + hh.hinh, alt: hh.ten }), h('p', {}, gsThay(kq.huy_hieu_moi, { ten: hh.ten }))));
    });
    if (d.chu_shop) hop.append(h('p', { class: 'nho' }, kq.thu));
    const nen = h('div', { class: 'gs-nen', role: 'dialog', 'aria-modal': 'true' }, hop);
    let hen = null;
    const dong = () => { clearTimeout(hen); nen.remove(); document.dispatchEvent(new Event('game-doi')); };
    hop.append(h('button', { class: 'nut', type: 'button', onclick: dong }, kq.dong));
    nen.onclick = e => { if (e.target === nen) dong(); };
    document.body.append(nen);
    if (!s.len_cap && !(s.huy_hieu_moi || []).length) hen = setTimeout(dong, 6000); // chỉ có sao: tự đóng; có mừng cấp/huy hiệu: chờ khách bấm
  } catch (e) { /* hiệu ứng lỗi thì thôi, việc ghi nhật ký đã xong */ }
}

/** Thanh sao tới cấp kế (hoặc dòng "cấp cao nhất"). */
function gsThanh(C, D) {
  const toiDa = D.sao_cap_tiep === null || D.sao_cap_tiep === undefined;
  const dang = D.tong - D.sao_cap_nay, can = toiDa ? 0 : D.sao_cap_tiep - D.sao_cap_nay;
  const phan = toiDa ? 100 : Math.max(4, Math.min(100, Math.round(dang / can * 100)));
  const thanh = h('div', { class: 'gs-thanh', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(phan) }, h('span', {}));
  thanh.firstChild.style.width = phan + '%';
  return h('div', {}, thanh, h('p', { class: 'nho' }, toiDa ? C.the.toi_da : gsThay(C.the.tien_do, { a: dang, b: can, c: D.cap + 1 })));
}

/** Hàng 2 nút phụ nhỏ: Vườn cây của tôi (vuon-pb.js) + Góc cây của tôi (goc-cay.js). Chữ 2 nút do 2 file đó nạp từ json → đợi xong rồi mới thay emoji đầu chữ bằng biểu tượng nét (không sửa 2 file đó). */
function gsHangNut(nd) {
  const hang = h('div', { class: 'hang-nut' }, typeof vpNut === 'function' ? vpNut(nd) : '', typeof gcNut === 'function' ? gcNut(nd) : '');
  if (typeof bt !== 'function') return hang;
  const doi = () => Array.from(hang.querySelectorAll('button')).forEach((b, i) => {
    if (b.querySelector('.bt-t')) return;
    const chu = b.textContent.replace(/^\S+\s*/, ''), o = h('span', { class: 'bt-t' }, bt(i === 0 ? 'chau' : 'goc', false, 'bt-nut'), h('span', {}, chu));
    if (chu) b.replaceChildren(o);
  });
  Promise.all([typeof vpChu === 'function' ? vpChu() : 0, typeof gcJson === 'function' ? gcJson() : 0]).catch(() => {}).then(() => setTimeout(doi, 0));
  return hang;
}

/** Thẻ "🌟 Vườn Pb" ở đầu tab Hôm nay + màn Nhiệm vụ ở #hom-nay/nhiem-vu. tab = vùng tab Hôm nay (khung-tab.js). */
function gsGanHomNay(tab, nd, conHan) {
  gsKieu();
  const the = h('div', { class: 'gs-goc' }), man = h('div', { class: 'gs-man', hidden: '' });
  const than = tab.querySelector('.hn-than'), chao = tab.querySelector('.hn-chao');
  if (than) than.prepend(the); else if (chao) chao.after(the); else tab.prepend(the); // kiểu B: thẻ Vườn Pb nằm đầu .hn-than (nổi trên mảng xanh)
  tab.append(man);
  const moNV = () => location.hash.startsWith('#hom-nay/nhiem-vu');

  const veThe = async moi => {
    const [C, D] = await Promise.all([gsChu(), gsDuLieu(moi)]);
    if (!D) { the.replaceChildren(); return; }
    const hhMoi = D.huy_hieu.length ? D.huy_hieu[D.huy_hieu.length - 1] : null;
    const tenMoi = hhMoi && hhMoi.ngay === homNay() ? (C.huy_hieu.find(x => x.ma === hhMoi.ma) || {}).ten : '';
    the.replaceChildren(h('section', { class: 'the gs-the' },
      h('div', { class: 'gs-dau' }, h('img', { class: 'gs-binh-nho', src: gsBinh(D.cap), alt: '' }),
        h('div', {}, h('h3', {}, String(C.the.tieu_de).replace(/^\p{Extended_Pictographic}️?\s*/u, '')), h('b', { class: 'gs-cap' }, gsThay(C.the.cap, { n: D.cap })))),
      gsThanh(C, D),
      tenMoi ? h('p', { class: 'gs-moi' }, gsThay(C.the.huy_hieu_moi, { ten: tenMoi })) : '',
      D.mau ? h('p', { class: 'nho' }, C.man.mau) : '',
      h('button', { class: 'nut', type: 'button', onclick: () => { location.hash = 'hom-nay/nhiem-vu'; } }, BTT(C.the.nut, 'nut')),
      gsHangNut(nd))); // Kiểu B: "Vườn cây của tôi" + "Góc cây của tôi" thành 2 nút phụ nhỏ cạnh nhau
  };

  const veMan = async () => {
    const [C, D] = await Promise.all([gsChu(), gsDuLieu(true)]);
    if (!D) { man.replaceChildren(h('a', { class: 'nut-chu', href: '#hom-nay' }, C.man.ve)); return; }
    const phan = [h('a', { class: 'nut-chu', href: '#hom-nay' }, C.man.ve), h('h2', {}, BTT(C.man.tieu_de)),
      h('section', { class: 'the gs-the' }, h('div', { class: 'gs-dau' }, h('img', { class: 'gs-binh-nho', src: gsBinh(D.cap), alt: '' }),
        h('div', {}, h('b', { class: 'gs-cap' }, gsThay(C.the.cap, { n: D.cap })), h('p', { class: 'nho' }, D.tong + ' ⭐'))), gsThanh(C, D))];
    if (D.mau) phan.push(h('p', { class: 'bao xanh' }, C.man.mau));
    phan.push(gsHangNut(nd)); // "Vườn cây của tôi" + "Góc cây của tôi" thành 2 nút phụ nhỏ cạnh nhau (như thẻ Vườn Pb ở Hôm nay)

    // Việc hôm nay: cây tới hạn / ngày mai / trễ
    const viec = h('section', { class: 'the' }, h('h3', {}, BTT(C.man.viec)));
    phan.push(viec);
    if (typeof layVuon === 'function' && typeof hnTrangThai === 'function') {
      const ds = (await layVuon()).filter(c => nd.cay[c.cay]);
      const can = ds.map(c => ({ c, cay: nd.cay[c.cay], s: hnTrangThai(c, nd.cay[c.cay]) })).filter(x => x.s.con <= 1 && x.s.t.cuoi !== homNay());
      if (!conHan) viec.append(h('p', { class: 'vd-khoa' }, C.man.het_han));
      else if (!can.length) viec.append(h('p', { class: 'nho' }, C.man.khong_viec));
      else {
        viec.append(h('p', { class: 'nho' }, gsThay(C.man.co_viec, { n: can.length })));
        can.forEach(x => viec.append(h('div', { class: 'gs-viec' },
          h('span', {}, (x.cay.bieu_tuong || '🌿') + ' ' + x.cay.ten.replace(/\s*\(.*\)$/, '') + ' · ' + x.c.ma),
          h('a', { class: 'nut phu', href: '#vuon/' + x.c.ma }, C.man.nut_di))));
      }
    }

    // Bước 6 (05/12/2026): quà thật KHÔNG nằm trong màn Nhiệm vụ nữa → thẻ "🎁 Quà chăm cây" riêng ở tab Hôm nay (app.js → qtThe)

    // Huy hiệu
    const co = {}; D.huy_hieu.forEach(x => { co[x.ma] = x.ngay; });
    const luoi = h('div', { class: 'gs-luoi' }, C.huy_hieu.map(hh => {
      const mo = co[hh.ma], tdo = hh.khoa ? Math.min(D.tien_do[hh.khoa] || 0, hh.dich) + '/' + hh.dich : '';
      return h('div', { class: 'gs-hh' + (mo ? '' : ' khoa') },
        h('img', { src: '/hinh/game/' + hh.hinh, alt: hh.ten, loading: 'lazy' }), h('b', {}, hh.ten),
        h('span', { class: 'nho' }, hh.dieu_kien),
        h('span', { class: 'gs-tt' }, mo ? gsThay(C.man.da_mo, { ngay: ngayVN(mo) }) : (tdo ? tdo + ' · ' : '') + C.man.chua_mo));
    }));
    phan.push(h('section', { class: 'the' }, h('h3', {}, BTT(C.man.huy_hieu)), luoi));

    // Cách nhận sao + ghi nguồn hình
    phan.push(h('section', { class: 'the' }, h('h3', {}, BTT(C.man.cach_nhan)), h('ul', { class: 'gs-luat' }, C.cach_nhan.map(t => h('li', {}, t)))),
      h('p', { class: 'nho gs-nguon' }, C.man.nguon));
    man.replaceChildren(...phan);
  };

  const dinhTuyen = () => {
    const vao = moNV();
    Array.from(tab.children).forEach(el => { if (el !== man) el.hidden = vao; });
    man.hidden = !vao;
    if (vao) { veMan(); scrollTo(0, 0); }
  };
  if (_gsLang) { window.removeEventListener('hashchange', _gsLang); document.removeEventListener('game-doi', _gsLang.cap); }
  _gsLang = dinhTuyen;
  window.addEventListener('hashchange', dinhTuyen);
  const capNhat = () => { if (!the.isConnected) { document.removeEventListener('game-doi', capNhat); return; } veThe(true); };
  _gsLang.cap = capNhat;
  document.addEventListener('game-doi', capNhat);
  veThe(false);
  dinhTuyen();
  if (typeof tkSanSang === 'function') tkSanSang(); // Bước 4: khách đã kích hoạt cũng đồng bộ góc cây / cây ở nhà với tài khoản
}

// ───── VƯỜN 2D (gộp vào Bước 2, anh duyệt 02/12/2026): hình cây vẽ đặt trên nền mùa ─────
// Mùa: mặc định TỰ ĐỔI THEO THÁNG (Nha Trang: Xuân 1–3, Hè 4–7, Thu 8–9, Đông = mùa mưa 10–12);
// khách tự chọn mùa để trải nghiệm → lưu trên máy (localStorage 'pb_mua'), chọn "Tự động" là quay về theo tháng.
const GS_MUA = ['xuan', 'he', 'thu', 'dong'];
const gsMuaTheoThang = m => (m <= 3 ? 'xuan' : m <= 7 ? 'he' : m <= 9 ? 'thu' : 'dong');
function gsMuaChon() { try { const c = localStorage.getItem('pb_mua'); return GS_MUA.includes(c) ? c : 'tu-dong'; } catch (e) { return 'tu-dong'; } }
function gsMua() { const c = gsMuaChon(); return c === 'tu-dong' ? gsMuaTheoThang(+homNay().slice(5, 7)) : c; }
function gsApMua() { document.documentElement.style.setProperty('--gs-nen', 'url("/hinh/game/nen-' + gsMua() + '.webp")'); }
/** Hình vẽ của loại cây (khóa trong cay.json): philodendron-ring-of-fire → cay-ring-of-fire.webp */
const gsHinhCay = k => '/hinh/game/cay-' + String(k).replace(/^philodendron-/, '') + '.webp';

/** Cảnh 2D: nền mùa + cây. ty = tỉ lệ khung (vd '3/4'), phong = độ phóng nền (1 = vừa khung), tren = % cắt bớt phía trên.
 * Vị trí cây theo hinh/game/NGUON.md: rộng 57% nền, mép dưới ở 66,5% chiều cao nền, căn giữa (chậu đứng trên bàn gỗ). */
function gsCanh(k, ty, phong, tren) {
  gsKieu(); gsApMua();
  const img = h('img', { class: 'gs-canh-cay', src: gsHinhCay(k), alt: '', decoding: 'async' });
  img.onerror = () => img.remove();
  return h('div', { class: 'gs-canh', style: 'aspect-ratio:' + ty },
    h('div', { class: 'gs-canh-nen', style: 'width:' + phong * 100 + '%;margin-left:' + (-(phong - 1) / 2 * 100) + '%;margin-top:-' + tren + '%' }, img));
}

/** Ô ảnh của thẻ cây ở tab Vườn: cảnh 2D + nhãn Vui / Khát / Cần xem theo màu trạng thái (ok / sap / tre). */
function gsAnhVuon(k, mau) {
  const chip = h('span', { class: 'gs-tam ' + mau });
  gsChu().then(C => { chip.textContent = (C.tam_trang || {})[mau] || ''; if (!chip.textContent) chip.remove(); }).catch(() => chip.remove());
  return h('div', { class: 'vl-anh gs-vl-anh' }, gsCanh(k, '1/1', 1.3, 70), chip);
}

/** Ô "Đổi mùa cho vườn": Tự động + 4 mùa. Đổi xong mọi cảnh trên trang đổi nền ngay (biến CSS --gs-nen). */
function gsChonMua() {
  const khung = h('details', { class: 'gs-mua', open: '' }); // đợt 4 nhóm 8: mở sẵn, hiện sẵn chip (CSS .man-xanh .gs-mua thu gọn như mẫu)
  gsChu().then(C => {
    const M = C.mua; if (!M) return khung.remove();
    const chips = h('div', { class: 'gs-chips' });
    [['tu-dong', M.tu_dong], ['xuan', M.xuan], ['he', M.he], ['thu', M.thu], ['dong', M.dong]].forEach(([ma, ten]) => {
      const b = h('button', { type: 'button', class: 'gs-chip' + (gsMuaChon() === ma ? ' dang' : '') }, ten);
      b.onclick = () => {
        try { if (ma === 'tu-dong') localStorage.removeItem('pb_mua'); else localStorage.setItem('pb_mua', ma); } catch (e) { /* chế độ riêng tư: đổi tạm */ }
        if (typeof tkDanhDau === 'function') tkDanhDau('mua'); // Bước 4: đồng bộ lên tài khoản
        document.documentElement.style.setProperty('--gs-nen', 'url("/hinh/game/nen-' + (ma === 'tu-dong' ? gsMuaTheoThang(+homNay().slice(5, 7)) : ma) + '.webp")');
        document.querySelectorAll('.gs-mua .gs-chip').forEach(x => x.classList.remove('dang'));
        document.querySelectorAll('.gs-mua').forEach(d => d.querySelectorAll('.gs-chip')[['tu-dong', ...GS_MUA].indexOf(ma)].classList.add('dang'));
      };
      chips.append(b);
    });
    khung.append(h('summary', {}, BTT(M.tieu_de)), h('p', { class: 'nho' }, M.hoi), chips, h('p', { class: 'nho' }, M.giai_thich));
  }).catch(() => khung.remove());
  return khung;
}

/** Dòng ghi nguồn hình vẽ (bắt buộc: CC BY 4.0 Yercaud-elango cho dáng lá White Knight). */
function gsDongNguon() {
  const p = h('p', { class: 'nho gs-nguon' });
  gsChu().then(C => { p.textContent = C.man.nguon; }).catch(() => p.remove());
  return p;
}

let _gsKieu = false;
function gsKieu() {
  if (_gsKieu) return; _gsKieu = true;
  document.head.append(h('style', {}, `
.gs-the { background: linear-gradient(135deg, #fff8dc, #eef8e8); }
.gs-dau { display: flex; align-items: center; gap: 12px; }
.gs-dau h3 { margin: 0 0 2px; }
.gs-binh-nho { width: 56px; height: 56px; object-fit: contain; flex: none; }
.gs-cap { color: var(--xanh-dam); font-size: 17px; }
.hn-than .gs-the { background: #fff !important; border-color: var(--pb-vien, #e8e4d8) !important; margin-top: 0; }
.hn-than .gs-dau h3 { font-size: 14px; font-weight: 600; color: var(--pb-chu-phu, #5a6a5c); }
.hn-than .gs-cap { display: block; font-size: 20px; font-weight: 800; line-height: 1.2; }
.hn-than .gs-the .nut { margin-top: 12px; }
.hn-than .gs-the .hang-nut { margin-top: 8px; }
.gs-thanh { height: 12px; border-radius: 99px; background: var(--vien); overflow: hidden; margin: 10px 0 4px; }
.gs-thanh span { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #f4b400, #7bc043); transition: width .5s; }
.gs-moi { background: var(--ok-nen); color: var(--xanh-dam); border-radius: 10px; padding: 6px 10px; font-weight: 600; font-size: 14px; }
.gs-viec { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 8px 0; border-top: 1px solid var(--vien); }
.gs-viec .nut { width: auto; padding: 6px 12px; font-size: 14px; }
.gs-luoi { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-top: 8px; }
.gs-hh { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 4px; background: #fff; border: 1px solid var(--vien); border-radius: 14px; padding: 10px 8px; }
.gs-hh img { width: 76px; height: 76px; object-fit: contain; }
.gs-hh .nho { font-size: 12px; line-height: 1.35; }
.gs-hh .gs-tt { font-size: 12px; font-weight: 700; color: var(--xanh-dam); }
.gs-hh.khoa img { filter: grayscale(1); opacity: .35; }
.gs-hh.khoa .gs-tt { color: var(--sap); }
.gs-luat { margin: 6px 0 0; padding-left: 18px; line-height: 1.7; }
.gs-nguon { margin: 12px 0 24px; font-size: 11.5px; }
.gs-nen { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; padding: 16px; background: rgba(12, 40, 24, .6); animation: gs-hien .25s both; }
.gs-hop { background: #fff; border-radius: 22px; padding: 18px 16px 16px; width: 100%; max-width: 340px; text-align: center; max-height: 90vh; overflow: auto; }
.gs-khung-binh { position: relative; width: 150px; height: 130px; margin: 0 auto; }
.gs-binh { width: 130px; height: 130px; object-fit: contain; transform-origin: 70% 70%; animation: gs-nghieng 1.7s ease-in-out both; }
.gs-giot { position: absolute; left: 112px; top: 50px; width: 7px; height: 11px; border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%; background: #4aa8e8; opacity: 0; animation: gs-roi 1.1s ease-in 0.5s infinite; }
.gs-giot.g2 { left: 118px; animation-delay: .65s; } .gs-giot.g3 { left: 106px; animation-delay: .8s; }
.gs-giot.g4 { left: 122px; animation-delay: .95s; } .gs-giot.g5 { left: 114px; animation-delay: 1.1s; } .gs-giot.g6 { left: 108px; animation-delay: 1.25s; }
.gs-cong { font-size: 30px; font-weight: 800; color: #c98a00; animation: gs-noi .9s .6s both; }
.gs-cau { margin: 6px 0 10px; line-height: 1.5; }
.gs-mung { font-weight: 800; color: var(--xanh-dam); font-size: 17px; margin: 4px 0 10px; }
.gs-hh-moi { background: var(--ok-nen); border-radius: 14px; padding: 8px; margin: 6px 0 10px; }
.gs-hh-moi img { width: 84px; height: 84px; object-fit: contain; animation: gs-nay .6s both; }
.gs-hh-moi p { margin: 4px 0 0; font-weight: 600; color: var(--xanh-dam); }
@keyframes gs-hien { from { opacity: 0; } to { opacity: 1; } }
@keyframes gs-nghieng { 0% { transform: rotate(0); } 30% { transform: rotate(22deg); } 78% { transform: rotate(22deg); } 100% { transform: rotate(0); } }
@keyframes gs-roi { 0% { opacity: 0; transform: translateY(0); } 15% { opacity: .9; } 100% { opacity: 0; transform: translateY(62px); } }
@keyframes gs-noi { from { opacity: 0; transform: translateY(14px) scale(.7); } to { opacity: 1; transform: none; } }
@keyframes gs-nay { 0% { transform: scale(.3) rotate(-20deg); } 70% { transform: scale(1.15); } 100% { transform: none; } }
.gs-canh { position: relative; width: 100%; overflow: hidden; border-radius: 14px; background: #eef6ea; }
.gs-canh-nen { position: relative; aspect-ratio: 768 / 1376; background: var(--gs-nen) center / cover no-repeat; transition: background-image .3s; }
.gs-canh .gs-canh-nen img.gs-canh-cay { position: absolute; inset: auto; left: 21.5%; bottom: 33.5%; width: 57%; height: auto; object-fit: contain; }
.gs-vl-anh { display: block; background: #eef6ea; }
.gs-vl-anh .gs-canh { position: absolute; inset: 0; border-radius: 0; }
.gs-tam { position: absolute; left: 6px; bottom: 6px; background: rgba(255, 255, 255, .92); border-radius: 99px; padding: 2px 8px; font-size: 11.5px; font-weight: 700; color: var(--ok); }
.gs-tam.sap { color: var(--sap); } .gs-tam.tre { color: var(--tre); }
.gs-mua { margin: 8px 0 4px; }
.gs-mua summary { cursor: pointer; color: var(--xanh-dam); font-weight: 600; }
.gs-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0; }
.gs-chip { border: 1.5px solid var(--vien); background: #fff; border-radius: 99px; padding: 5px 12px; font-size: 13.5px; cursor: pointer; color: inherit; font-family: inherit; }
.gs-chip.dang { border-color: var(--xanh); background: var(--ok-nen); color: var(--xanh-dam); font-weight: 700; }
@media (prefers-reduced-motion: reduce) { .gs-binh, .gs-giot, .gs-cong, .gs-hh-moi img, .gs-nen { animation: none; } .gs-giot { display: none; } }
`));
}
