// Màn "🌿 Cây nhà tôi" + cây "Có ở shop" có nhãn 🏷️ (03/12/2026).
// • Cây nhà mình = loại cây các combo đã kích hoạt (tai_khoan_cua_toi) + cây khách tự thêm "đang có ở nhà" (localStorage 'pb_cay_nha',
//   đồng bộ lên tài khoản qua tkDanhDau('cay_nha') ở ket-noi/tai-khoan.js).
// • Cây shop bán (7 loại trong cay.json) mà khách chưa có → hình mờ + nhãn 🏷️. Bấm → cách chăm NGUYÊN VĂN cay.json + nguồn,
//   nút "Hỏi mua combo" mở Messenger kèm ref=MUA_<mã loại cây> (Edge Function messenger ghi tên cây cho Telegram). KHÔNG hiện giá.
// Mở bằng vpMo(nd) (lớp phủ toàn màn, nút Quay lại của điện thoại đóng). Nút vào: vpNut(nd) ở tai-khoan.js, game.js, nhat-ky-cham.js.

const VP_KHOA = 'pb_cay_nha';
let _vpC = null;
function vpChu() {
  if (!_vpC) _vpC = layNoiDungMotFile('vuon-pb.json').catch(e => { _vpC = null; throw e; }); // 20/12: có thử lại 2 lần; lỗi thì xóa bộ nhớ để lần sau tải lại
  return _vpC;
}
const vpThay = (s, o) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : ''));
function vpDocCayNha() { try { const a = JSON.parse(localStorage.getItem(VP_KHOA)); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function vpGhiCayNha(a) {
  try { localStorage.setItem(VP_KHOA, JSON.stringify(a)); } catch (e) { /* chế độ riêng tư: dùng tạm */ }
  if (typeof tkDanhDau === 'function') tkDanhDau('cay_nha');
}
const vpTenNgan = c => String(c.ten || '').replace(/\s*\(.*\)$/, '');
// 20/12/2026: 3 loại mới (Tai hươu, Siam Mint, Melano) đã có tranh hinh/game/cay-<mã>.webp (anh duyệt) → hết dùng ảnh thật ở đây. Giữ bảng rỗng để nhat-ky-cham.js (nkHinhCay) vẫn đọc được; loại nào chưa có tranh thì thêm ảnh thật (anh/cay/) vào bảng này, không để ảnh vỡ.
const VP_ANH_RIENG = {};
const vpHinh = k => VP_ANH_RIENG[k] || '/hinh/game/cay-' + k.replace(/^philodendron-/, '') + '.webp';

/** Nút "🌿 Vườn cây của tôi". */
function vpNut(nd, kieu) {
  const b = h('button', { class: kieu || 'nut phu', type: 'button', onclick: () => vpMo(nd) }, '🌿 Cây nhà tôi');
  vpChu().then(C => { b.textContent = C.tieu_de; }).catch(() => {});
  return b;
}

/** Mục "🏷️ Có ở shop" ở CUỐI tab Vườn (Bước R, anh duyệt 18/12/2026): các loại cây shop bán mà vườn chưa có, tranh vẽ MÀU TƯƠI + nhãn 🏷️,
 *  câu giới thiệu mới đã duyệt (vuon-pb.json gioi_thieu). Bấm cây → mở màn Cây nhà tôi cũ ở trang cây đó; nút "Cây nhà tôi ›" mở cả màn.
 *  coLoai = mã loại cây các combo trong vườn. Trả phần tử (nội dung vẽ khi tải xong chữ); lỗi thì để trống. */
function vpCoOShop(nd, coLoai) {
  vpKieu();
  const vung = h('section', { class: 'vp-shop' });
  vpChu().then(C => {
    const DS = Object.keys(nd.cay).filter(k => k[0] !== '_' && nd.cay[k] && nd.cay[k].ten);
    const nha = vpDocCayNha().map(x => x.cay);
    const chua = DS.filter(k => !(coLoai || []).includes(k) && !nha.includes(k));
    const tenMan = String(C.tieu_de || '').replace(/^\p{Extended_Pictographic}️?\s*/u, '');
    // 20/12 (rà an-ninh L2): vườn đã có đủ loại shop bán → vẫn giữ nút "Cây nhà tôi ›" (lối vào duy nhất của màn này)
    if (!chua.length) { vung.replaceChildren(h('div', { class: 'vp-shop-dau' }, h('h3', {}, C.nhom_shop), h('button', { class: 'vp-shop-mo', type: 'button', onclick: () => vpMo(nd) }, tenMan + ' ›'))); return; }
    vung.replaceChildren(
      h('div', { class: 'vp-shop-dau' }, h('h3', {}, C.nhom_shop), h('button', { class: 'vp-shop-mo', type: 'button', onclick: () => vpMo(nd) }, tenMan + ' ›')),
      h('p', { class: 'nho' }, C.gioi_thieu),
      h('div', { class: 'vp-shop-hang' }, ...chua.map(k => h('button', { class: 'vp-the', type: 'button', onclick: () => vpMo(nd, k) },
        h('span', { class: 'vp-khung' }, h('img', { src: vpHinh(k), alt: '', loading: 'lazy', decoding: 'async' }), h('span', { class: 'vp-vuong-mien', 'aria-label': 'Có ở shop' }, '🏷️')),
        h('b', {}, vpTenNgan(nd.cay[k])), h('span', { class: 'vp-nhan shop' }, String(C.nhom_shop).replace(/^🏷️?\s*/, ''))))));
  }).catch(() => {});
  return vung;
}

async function vpMo(nd, moCay) {
  const C = await vpChu();
  vpKieu();
  const tt = typeof tkTrangThai === 'function' ? await tkTrangThai(false) : { co: false };
  const DS = Object.keys(nd.cay).filter(k => k[0] !== '_' && nd.cay[k] && nd.cay[k].ten);
  const combo = (tt.cay || []).filter(k => nd.cay[k]);

  const nen = h('div', { class: 'vp-lop', role: 'dialog', 'aria-modal': 'true' });
  const than = h('div', { class: 'vp-than' });
  nen.append(than);
  document.body.append(nen);
  document.documentElement.classList.add('vp-mo');
  let dong = false;
  const tat = () => { if (dong) return; dong = true; window.removeEventListener('popstate', tat); nen.remove(); document.documentElement.classList.remove('vp-mo'); };
  try { history.pushState({ vp: 1 }, ''); } catch (e) { /* bỏ qua */ }
  window.addEventListener('popstate', tat);
  const quayLai = () => { if (history.state && history.state.vp) history.back(); else tat(); };

  const dau = () => h('div', { class: 'vp-dau' }, h('h2', {}, C.tieu_de), h('button', { class: 'vp-dong', type: 'button', onclick: quayLai }, C.dong));

  const the = (k, co, nhan) => {
    const c = nd.cay[k];
    return h('button', { class: 'vp-the', type: 'button', onclick: () => veChiTiet(k) },
      h('span', { class: 'vp-khung' }, h('img', { src: vpHinh(k), alt: '', loading: 'lazy', decoding: 'async' }), co ? '' : h('span', { class: 'vp-vuong-mien', 'aria-label': 'Có ở shop' }, '🏷️')),
      h('b', {}, vpTenNgan(c)),
      h('span', { class: 'vp-nhan' + (co ? '' : ' shop') }, nhan));
  };

  const veLuoi = () => {
    const nha = vpDocCayNha().map(x => x.cay).filter(k => nd.cay[k]);
    const co = DS.filter(k => combo.includes(k) || nha.includes(k));
    const chua = DS.filter(k => !co.includes(k));
    const phan = [dau(), h('p', { class: 'nho' }, C.gioi_thieu)];
    // PB-63 (anh duyệt 31/12/2026): mở lại dòng mời "Tạo tài khoản" cho máy CHƯA có thẻ. Máy đã kích hoạt (khung tab) hoặc chưa hỏi được máy chủ → không mời. Tắt: đổi true → false.
    const moiTaoTaiKhoan = true;
    const mayDaKichHoat = document.body.classList.contains('co-tab') || !!tt.da_kich_hoat;
    if (moiTaoTaiKhoan && !tt.co && !tt.loi && !tt.chu_shop && !mayDaKichHoat && typeof tkMoForm === 'function') {
      const nutTao = h('button', { class: 'vp-link', type: 'button', onclick: () => { quayLai(); tkMoForm(nd, 'tao'); } }, 'Tạo tài khoản');
      tkChu().then(T => { nutTao.textContent = T.nut_tao; }).catch(() => {});
      phan.push(h('div', { class: 'bao xanh' }, C.luu_tren_may, ' ', nutTao)); // lời mời, không phải lỗi → chữ xanh (màu đỏ chỉ dành cho lỗi)
    }
    phan.push(h('h3', {}, C.nhom_co));
    phan.push(co.length ? h('div', { class: 'vp-luoi' }, co.map(k => the(k, true, combo.includes(k) ? C.nhan_combo : C.nhan_nha)))
      : h('p', { class: 'nho' }, C.vuon_trong));
    if (chua.length) phan.push(h('h3', {}, C.nhom_shop), h('div', { class: 'vp-luoi' }, chua.map(k => the(k, false, C.nhom_shop.replace(/^🏷\uFE0F?\s*/, '')))));
    if (typeof nkDongNguon === 'function') phan.push(nkDongNguon());
    than.replaceChildren(...phan);
  };

  // 1223b: dòng độc/không độc với chó mèo (cay.json → doc_tinh) như trang cây; thiếu hàm hoặc sai dạng → không hiện gì
  const vpDocTinh = c => { try { const d = typeof dtHopLe === 'function' && typeof dtVuon === 'function' ? dtHopLe(c) : null; return d ? dtVuon(d) : []; } catch (e) { return []; } };
  const veChiTiet = k => {
    const c = nd.cay[k], ten = vpTenNgan(c);
    const nha = vpDocCayNha();
    const laCombo = combo.includes(k), laNha = nha.some(x => x.cay === k);
    const bao = h('p', { class: 'bao xanh', hidden: '' });
    const phan = [h('button', { class: 'nut phu vp-ve', type: 'button', onclick: veLuoi }, C.ve_vuon),
      h('div', { class: 'vp-anh-lon' }, h('img', { src: vpHinh(k), alt: ten }),
        laCombo || laNha ? '' : h('span', { class: 'vp-vuong-mien' }, '🏷️')),
      h('h2', {}, (c.bieu_tuong || '🌿') + ' ' + c.ten),
      h('p', {}, h('span', { class: 'vp-nhan' + (laCombo || laNha ? '' : ' shop') }, laCombo ? C.nhan_combo : laNha ? C.nhan_nha : C.nhom_shop)),
      h('h3', {}, C.cach_cham),
      h('ul', { class: 'cham' }, (c.cham || []).map(d => h('li', {}, d))),
      ...vpDocTinh(c),
      c.nguon ? h('p', { class: 'nho' }, 'Nguồn: ', ...c.nguon.flatMap((n, i) => [i ? ' · ' : '', h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)])) : ''];
    if (!laCombo && !laNha) {
      const m = (nd.lienHe || {}).messenger || '';
      const ref = ('MUA_' + k).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 200);
      phan.push(h('section', { class: 'the vp-mua' },
        h('a', { class: 'nut', href: m + (m.includes('?') ? '&' : '?') + 'ref=' + encodeURIComponent(ref), target: '_blank', rel: 'noopener',
          onclick: () => { if (typeof pbPhieu === 'function') pbPhieu('bam_co_o_shop'); } }, vpThay(C.nut_mua, { ten })), // đo phễu ẩn danh
        h('p', { class: 'nho' }, vpThay(C.goi_y_mua, { ten })),
        h('button', { class: 'nut phu', type: 'button', onclick: () => {
          const a = vpDocCayNha().filter(x => x.cay !== k);
          a.push({ cay: k, ngay: homNay() });
          vpGhiCayNha(a);
          veChiTiet(k);
          const b = than.querySelector('.vp-bao-them'); if (b) { b.hidden = false; b.textContent = vpThay(C.da_them, { ten }); }
        } }, C.nut_co_o_nha)));
    } else if (laNha && !laCombo) {
      phan.push(h('button', { class: 'nut phu', type: 'button', onclick: () => {
        if (!confirm(vpThay(C.hoi_bo, { ten }))) return;
        vpGhiCayNha(vpDocCayNha().filter(x => x.cay !== k));
        veLuoi();
      } }, C.nut_bo));
    }
    bao.classList.add('vp-bao-them');
    phan.splice(1, 0, bao);
    if (typeof nkDongNguon === 'function') phan.push(nkDongNguon());
    than.replaceChildren(...phan.filter(Boolean));
    nen.scrollTop = 0;
  };

  veLuoi();
  if (moCay && nd.cay[moCay]) veChiTiet(moCay); // mở thẳng trang 1 cây (bấm từ mục Có ở shop ở tab Vườn)
}

let _vpKieu = false;
function vpKieu() {
  if (_vpKieu) return; _vpKieu = true;
  document.head.append(h('style', {}, `
html.vp-mo, html.vp-mo body { overflow: hidden; }
.vp-lop { position: fixed; inset: 0; z-index: 70; background: var(--nen, #f6f8f3); overflow-y: auto; -webkit-overflow-scrolling: touch; }
.vp-than { max-width: 520px; margin: 0 auto; padding: 12px 14px 40px; }
.vp-dau { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.vp-dau h2 { margin: 6px 0; color: var(--xanh-dam); }
.vp-dong { min-height: 44px; background: none; border: 1px solid var(--vien, #ddd); border-radius: 99px; padding: 6px 14px; font: inherit; color: var(--xanh-dam); cursor: pointer; }
.vp-luoi { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
@media (min-width: 440px) { .vp-luoi { grid-template-columns: repeat(3, 1fr); } }
.vp-the { display: flex; flex-direction: column; align-items: center; gap: 4px; background: #fff; border: 1px solid var(--vien, #e3e8de); border-radius: 18px; padding: 10px 8px 12px; font: inherit; cursor: pointer; text-align: center; }
.vp-the b { font-size: 14px; line-height: 1.25; }
.vp-khung, .vp-anh-lon { position: relative; display: block; width: 100%; }
.vp-khung img { display: block; width: 100%; aspect-ratio: 1; object-fit: contain; }
/* Bước R (anh duyệt 18/12/2026): cây "Có ở shop" hiện MÀU TƯƠI, phân biệt bằng nhãn 🏷️ (câu giới thiệu đã đổi theo) – bỏ lớp xám nhạt */
.vp-shop { margin: 22px 2px 8px; }
.vp-shop-dau { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.vp-shop-dau h3 { margin: 0; font-size: 16px; }
.vp-shop-mo { min-height: 44px; padding: 0 4px; background: none; border: 0; font: inherit; font-weight: 700; color: var(--pb-rung, #0e5a2c); cursor: pointer; }
.vp-shop > p.nho { margin: 4px 0 10px; }
.vp-shop-hang { display: flex; gap: 10px; overflow-x: auto; padding: 2px 2px 8px; scroll-snap-type: x proximity; }
.vp-shop-hang .vp-the { flex: none; width: 132px; scroll-snap-align: start; min-height: 44px; }
.vp-vuong-mien { position: absolute; top: 2px; right: 4px; font-size: 26px; filter: drop-shadow(0 1px 2px rgba(0,0,0,.3)); }
.vp-anh-lon { max-width: 300px; margin: 6px auto 0; }
.vp-anh-lon img { display: block; width: 100%; aspect-ratio: 1; object-fit: contain; }
.vp-anh-lon .vp-vuong-mien { font-size: 40px; }
.vp-nhan { display: inline-block; font-size: 12px; font-weight: 700; border-radius: 99px; padding: 2px 10px; background: var(--ok-nen, #e6f4ea); color: var(--xanh-dam); }
.vp-nhan.shop { background: #fff4d6; color: #7a5600; }
.vp-ve { margin: 4px 0 6px; }
.vp-mua { display: grid; gap: 8px; }
.vp-link { background: none; border: 0; font: inherit; font-weight: 700; color: var(--xanh-dam); text-decoration: underline; cursor: pointer; padding: 0; min-height: 44px; }
`));
}
