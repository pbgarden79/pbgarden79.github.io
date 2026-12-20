// NHẬT KÝ CHĂM CÂY (hướng B, 06/12/2026 – thay thẻ sao/cấp/huy hiệu và màn Nhiệm vụ cũ; xem DE_XUAT_HUONG_B.md đợt 2).
// Số liệu từ máy chủ (supabase/32_nhat_ky_thay_sao.sql): hàm nhat_ky_cua_toi + kết quả ghi_cham (khóa cham). Câu chữ: noi-dung/nhat-ky-cham.json.
// Không điểm, không cấp: chỉ đếm số lần kiểm tra nước, số lần đúng hẹn, chuỗi chăm đều và 3 dấu mốc chăm cây thật.
// Chỉ máy ĐÃ kích hoạt; chủ shop /chu thấy số liệu mẫu. Không lưu gì trên máy khách, không gửi dữ liệu ra ngoài.
// Gắn vào: app.js → veTrangTab gọi nkGanHomNay(); hom-nay.js / vuon-luoi.js / vuon.js gọi nkSauCham() sau khi bấm "Đã kiểm tra nước".
// File này còn chứa vườn 2D (đổi mùa, ảnh cây, nhãn tình trạng) – chỉ là trang trí, miễn phí.

let _nkChu = null, _nkDL = null, _nkLang = null;
const nkThay = (s, o) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : ''));
/** Giữ số và đơn vị liền nhau (dấu cách không ngắt U+00A0) trong mọi chữ của file: "Đúng hẹn 3 lần", "đúng hẹn {d} lần" không rớt "lần" xuống dòng (18/12/2026, lỗi Android khổ 360). Không đổi chữ nhìn thấy. */
function nkNoiLien(v) {
  if (typeof v === 'string') return v.replace(/(\d|\{\w+\}) (ngày|giờ|phút|lần|cây)(?![\p{L}])/gu, '$1 $2');
  if (Array.isArray(v)) return v.map(nkNoiLien);
  if (v && typeof v === 'object') { const o = {}; Object.keys(v).forEach(k => { o[k] = nkNoiLien(v[k]); }); return o; }
  return v;
}
function nkChu() {
  if (!_nkChu) _nkChu = layNoiDungMotFile('nhat-ky-cham.json').then(nkNoiLien).catch(e => { _nkChu = null; throw e; }); // 20/12: có thử lại 2 lần; lỗi thì xóa bộ nhớ để lần sau tải lại
  return _nkChu;
}
/** Nhật ký của khách: { so_lan, dung_hen, chuoi, chuoi_max, moc[{ma, ngay}] } (null nếu chưa đăng nhập/lỗi). moi = đọc lại từ máy chủ. */
function nkDuLieu(moi) {
  if (moi || !_nkDL) _nkDL = goiHam('nhat_ky_cua_toi', {}, false).then(r => (r.ok && r.data && r.data.ok ? r.data : null)).catch(() => null);
  return _nkDL;
}
const nkBinh = () => '/hinh/game/binh-vang.webp'; // bình tưới cố định (không còn đổi theo cấp)

/** Hộp nhắc sau khi bấm "Đã kiểm tra nước". d = r.data của ghi_cham (có d.cham). Không làm gì nếu không có d.cham (bấm trùng trong 1 giờ). */
async function nkSauCham(d) {
  try {
    const s = d && d.cham;
    if (!s) return;
    const C = await nkChu();
    nkKieu();
    const kq = C.ket_qua;
    const hop = h('div', { class: 'gs-hop' });
    hop.append(h('div', { class: 'gs-khung-binh' },
      h('img', { class: 'gs-binh', src: nkBinh(), alt: '' }),
      [1, 2, 3, 4, 5, 6].map(i => h('span', { class: 'gs-giot g' + i }))));
    hop.append(h('p', { class: 'gs-cau' }, nkThay(kq[s.ket_qua] || '', { ngay: s.hen_toi ? ngayVN(s.hen_toi) : '' })));
    (s.moc_moi || []).forEach(ma => {
      const m = C.moc.find(x => x.ma === ma);
      if (m) hop.append(h('p', { class: 'gs-mung' }, nkThay(kq.moc_dat, { ten: m.ten })));
    });
    if (d.chu_shop) hop.append(h('p', { class: 'nho' }, kq.thu));
    const nen = h('div', { class: 'gs-nen', role: 'dialog', 'aria-modal': 'true' }, hop);
    let hen = null;
    const dong = () => { clearTimeout(hen); nen.remove(); document.dispatchEvent(new Event('nhat-ky-doi')); };
    hop.append(h('button', { class: 'nut', type: 'button', onclick: dong }, kq.dong));
    nen.onclick = e => { if (e.target === nen) dong(); };
    document.body.append(nen);
    if (!(s.moc_moi || []).length) hen = setTimeout(dong, 6000); // chỉ có lời nhắc: tự đóng; có dấu mốc mới: chờ khách bấm
  } catch (e) { /* hiệu ứng lỗi thì thôi, việc ghi nhật ký đã xong */ }
}

/** Hàng 2 nút phụ nhỏ: Vườn cây của tôi (vuon-pb.js) + Góc cây của tôi (goc-cay.js). Chữ 2 nút do 2 file đó nạp từ json → đợi xong rồi mới thay emoji đầu chữ bằng biểu tượng nét (không sửa 2 file đó). */
function nkHangNut(nd) {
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

/** Thẻ "📒 Nhật ký chăm cây" ở đầu tab Hôm nay + màn nhật ký ở #hom-nay/nhat-ky. tab = vùng tab Hôm nay (khung-tab.js). */
function nkGanHomNay(tab, nd, conHan) {
  nkKieu();
  const the = h('div', { class: 'gs-goc' }), man = h('div', { class: 'gs-man', hidden: '' });
  const than = tab.querySelector('.hn-than'), chao = tab.querySelector('.hn-chao');
  // Bước R (anh duyệt 18/12/2026): bố cục Hôm nay mới (.pa2-hn) không còn thẻ nhật ký (đã có ở tab Thêm → Cây của tôi); màn #hom-nay/nhat-ky vẫn giữ
  const boThe = !!tab.querySelector('.pa2-hn');
  if (boThe) { /* không gắn thẻ */ } else if (than) than.append(the); else if (chao) chao.after(the); else tab.prepend(the); // gọn tab: nhật ký nằm CUỐI .hn-than (sau Việc hôm nay + gợi ý theo ngày) // kiểu B: thẻ nằm đầu .hn-than (nổi trên mảng xanh)
  tab.append(man);
  const moNK = () => location.hash.startsWith('#hom-nay/nhat-ky');
  const tomTat = (C, D) => D.so_lan > 0 ? nkThay(C.the.tom_tat, { n: D.so_lan, d: D.dung_hen }) : C.the.chua_co;

  const veThe = async moi => {
    if (boThe) return; // Bước R: không vẽ thẻ ở Hôm nay mới (đỡ gọi dữ liệu)
    const [C, D] = await Promise.all([nkChu(), nkDuLieu(moi)]);
    if (!D) { the.replaceChildren(); return; }
    const mocHomNay = (D.moc || []).filter(x => x.ngay === homNay()).map(x => (C.moc.find(m => m.ma === x.ma) || {}).ten).filter(Boolean);
    // Màn Hôm nay "Bầu trời Nha Trang" (10/12/2026): tiêu đề (bấm mở màn nhật ký) + câu tóm tắt + 3 dấu mốc nối bằng một CÀNH (✓ xanh khi đạt, lá xám khi chưa; không phải huy hiệu) + 2 nút phụ. Chữ giữ nguyên nhat-ky-cham.json
    const co = {}; (D.moc || []).forEach(x => { co[x.ma] = x.ngay; });
    const n = C.moc.length, cuoiDat = C.moc.reduce((k, m, i) => (co[m.ma] ? i : k), -1); // cành xanh chạy tới dấu mốc đạt cuối cùng
    const canh = h('div', { class: 'hm-canh', style: '--n:' + n + ';--f:' + (n > 1 ? Math.max(0, cuoiDat) / (n - 1) : 0) },
      ...C.moc.map(m => h('div', { class: 'hm-moc' + (co[m.ma] ? ' dat' : '') }, h('span', {}, typeof bt === 'function' ? bt(co[m.ma] ? 'viec' : 'la') : (co[m.ma] ? '✅' : '○')), m.ten)));
    the.replaceChildren(h('section', { class: 'the gs-the gt-nk hm-nk tc-hien' },
      h('button', { class: 'gt-nk-dau', type: 'button', 'aria-label': C.the.nut, onclick: () => { location.hash = 'hom-nay/nhat-ky'; } },
        h('h3', {}, BTT(C.the.tieu_de)), h('span', { class: 'gt-mui', 'aria-hidden': 'true' }, '›')),
      h('p', { class: 'hm-nk-tom' }, tomTat(C, D)),
      canh,
      ...mocHomNay.map(ten => h('p', { class: 'gs-moi' }, nkThay(C.the.moc_moi, { ten }))),
      D.mau ? h('p', { class: 'nho' }, C.man.mau) : '',
      nkHangNut(nd))); // "Vườn cây của tôi" + "Góc cây của tôi" thành 2 nút phụ nhỏ cạnh nhau
    if (typeof tcHienDan === 'function') tcHienDan(the); else the.querySelectorAll('.tc-hien').forEach(e => e.classList.add('da')); // hiện dần khi cuộn tới (không có hàm thì hiện luôn)
  };

  const veMan = async () => {
    const [C, D] = await Promise.all([nkChu(), nkDuLieu(true)]);
    if (!D) { man.replaceChildren(h('a', { class: 'nut-chu', href: '#hom-nay' }, C.man.ve)); return; }
    const phan = [h('a', { class: 'nut-chu', href: '#hom-nay' }, C.man.ve), h('h2', {}, BTT(C.man.tieu_de)),
      h('section', { class: 'the gs-the' }, h('div', { class: 'gs-dau' }, h('div', {}, h('b', { class: 'gs-cap' }, tomTat(C, D)))),
        D.chuoi >= 2 ? h('p', { class: 'nho' }, nkThay(C.the.chuoi, { k: D.chuoi })) : '')];
    if (D.mau) phan.push(h('p', { class: 'bao xanh' }, C.man.mau));
    // 20/12 (Bước R, rà an-ninh L2): bỏ 2 nút Cây nhà tôi / Góc cây ở màn nhật ký (Cây nhà tôi đã gộp vào cuối tab Vườn, Góc cây ở tab Thêm)

    // Việc hôm nay: cây tới hẹn / ngày mai / trễ
    const viec = h('section', { class: 'the' }, h('h3', {}, BTT(C.man.viec)));
    phan.push(viec);
    if (typeof layVuon === 'function' && typeof hnTrangThai === 'function') {
      const dsGoc = await layVuon(), loiVuon = !!(dsGoc && dsGoc.loi); // 20/12 (C3): cờ .loi = lỗi mạng/máy chủ
      const ds = dsGoc.filter(c => nd.cay[c.cay]);
      const can = ds.map(c => ({ c, cay: nd.cay[c.cay], s: hnTrangThai(c, nd.cay[c.cay]) })).filter(x => x.s.con <= 1 && x.s.t.cuoi !== homNay());
      if (!conHan) viec.append(h('p', { class: 'vd-khoa' }, C.man.het_han));
      else if (!can.length) viec.append(h('p', { class: 'nho' }, loiVuon && nd.loiNhan && nd.loiNhan.he_thong_cham ? nd.loiNhan.he_thong_cham : C.man.khong_viec));
      else {
        viec.append(h('p', { class: 'nho' }, nkThay(C.man.co_viec, { n: can.length })));
        can.forEach(x => viec.append(h('div', { class: 'gs-viec' },
          h('span', {}, (x.cay.bieu_tuong || '🌿') + ' ' + x.cay.ten.replace(/\s*\(.*\)$/, '') + ' · ' + x.c.ma),
          h('a', { class: 'nut phu', href: '#vuon/' + x.c.ma }, C.man.nut_di))));
      }
    }

    // Dấu mốc chăm cây (chỉ có dấu ✅ khi đã đạt, không dùng hình huy hiệu)
    const co = {}; (D.moc || []).forEach(x => { co[x.ma] = x.ngay; });
    phan.push(h('section', { class: 'the' }, h('h3', {}, BTT(C.man.moc)),
      h('div', { class: 'nk-moc' }, C.moc.map(m => {
        const ngay = co[m.ma];
        return h('div', { class: 'nk-moc-dong' + (ngay ? ' dat' : '') },
          h('span', { class: 'nk-dau', 'aria-hidden': 'true' }, ngay ? '✅' : '○'),
          h('div', {}, h('b', {}, m.ten), h('span', { class: 'nho' }, m.dieu_kien),
            h('span', { class: 'gs-tt' }, ngay ? nkThay(C.man.da_dat, { ngay: ngayVN(ngay) }) : C.man.chua_dat)));
      }))));

    // Cách tính đúng hẹn + ghi nguồn hình
    phan.push(h('section', { class: 'the' }, h('h3', {}, BTT(C.man.cach_tinh)), h('ul', { class: 'gs-luat' }, C.cach_tinh.map(t => h('li', {}, t)))),
      h('p', { class: 'nho gs-nguon' }, C.man.nguon));
    man.replaceChildren(...phan);
  };

  const dinhTuyen = () => {
    const vao = moNK();
    Array.from(tab.children).forEach(el => { if (el !== man) el.hidden = vao; });
    man.hidden = !vao;
    if (vao) { veMan(); scrollTo(0, 0); }
  };
  if (_nkLang) { window.removeEventListener('hashchange', _nkLang); document.removeEventListener('nhat-ky-doi', _nkLang.cap); }
  _nkLang = dinhTuyen;
  window.addEventListener('hashchange', dinhTuyen);
  const capNhat = () => { if (!the.isConnected) { document.removeEventListener('nhat-ky-doi', capNhat); return; } veThe(true); };
  _nkLang.cap = capNhat;
  document.addEventListener('nhat-ky-doi', capNhat);
  veThe(false);
  dinhTuyen();
  if (typeof tkSanSang === 'function') tkSanSang(); // khách đã kích hoạt cũng đồng bộ góc cây / cây ở nhà với tài khoản
}

// ───── VƯỜN 2D (gộp vào Bước 2, anh duyệt 02/12/2026): hình cây vẽ đặt trên nền mùa ─────
// Mùa: mặc định TỰ ĐỔI THEO THÁNG (Nha Trang: Xuân 1–3, Hè 4–7, Thu 8–9, Đông = mùa mưa 10–12);
// khách tự chọn mùa để trải nghiệm → lưu trên máy (localStorage 'pb_mua'), chọn "Tự động" là quay về theo tháng.
const NK_MUA = ['xuan', 'he', 'thu', 'dong'];
const nkMuaTheoThang = m => (m <= 3 ? 'xuan' : m <= 7 ? 'he' : m <= 9 ? 'thu' : 'dong');
function nkMuaChon() { try { const c = localStorage.getItem('pb_mua'); return NK_MUA.includes(c) ? c : 'tu-dong'; } catch (e) { return 'tu-dong'; } }
function nkMua() { const c = nkMuaChon(); return c === 'tu-dong' ? nkMuaTheoThang(+homNay().slice(5, 7)) : c; }
function nkApMua() { document.documentElement.style.setProperty('--gs-nen', 'url("/hinh/game/nen-' + nkMua() + '.webp")'); }
/** Hình vẽ của loại cây (khóa trong cay.json): philodendron-ring-of-fire → cay-ring-of-fire.webp */
const nkHinhCay = k => (typeof VP_ANH_RIENG !== 'undefined' && VP_ANH_RIENG[k]) || '/hinh/game/cay-' + String(k).replace(/^philodendron-/, '') + '.webp'; // 20/12: 3 loại mới dùng ảnh thật (VP_ANH_RIENG ở vuon-pb.js)

/** Cảnh 2D: nền mùa + cây. ty = tỉ lệ khung (vd '3/4'), phong = độ phóng nền (1 = vừa khung), tren = % cắt bớt phía trên.
 * Vị trí cây theo hinh/game/NGUON.md: rộng 57% nền, mép dưới ở 66,5% chiều cao nền, căn giữa (chậu đứng trên bàn gỗ). */
function nkCanh(k, ty, phong, tren) {
  nkKieu(); nkApMua();
  const img = h('img', { class: 'gs-canh-cay', src: nkHinhCay(k), alt: '', decoding: 'async' });
  img.onerror = () => img.remove();
  return h('div', { class: 'gs-canh', style: 'aspect-ratio:' + ty },
    h('div', { class: 'gs-canh-nen', style: 'width:' + phong * 100 + '%;margin-left:' + (-(phong - 1) / 2 * 100) + '%;margin-top:-' + tren + '%' }, img));
}

/** Ô ảnh của thẻ cây ở tab Vườn: cảnh 2D + nhãn Vui / Khát / Cần xem theo màu trạng thái (ok / sap / tre). */
function nkAnhVuon(k, mau) {
  const chip = h('span', { class: 'gs-tam ' + mau });
  nkChu().then(C => { chip.textContent = (C.tam_trang || {})[mau] || ''; if (!chip.textContent) chip.remove(); }).catch(() => chip.remove());
  return h('div', { class: 'vl-anh gs-vl-anh' }, nkCanh(k, '1/1', 1.3, 70), chip);
}

/** Ô "Đổi mùa cho vườn": Tự động + 4 mùa. Đổi xong mọi cảnh trên trang đổi nền ngay (biến CSS --gs-nen). */
function nkChonMua() {
  const khung = h('details', { class: 'gs-mua', open: '' }); // đợt 4 nhóm 8: mở sẵn, hiện sẵn chip (CSS .man-xanh .gs-mua thu gọn như mẫu)
  nkChu().then(C => {
    const M = C.mua; if (!M) return khung.remove();
    const chips = h('div', { class: 'gs-chips' });
    [['tu-dong', M.tu_dong], ['xuan', M.xuan], ['he', M.he], ['thu', M.thu], ['dong', M.dong]].forEach(([ma, ten]) => {
      const b = h('button', { type: 'button', class: 'gs-chip' + (nkMuaChon() === ma ? ' dang' : '') }, ten);
      b.onclick = () => {
        try { if (ma === 'tu-dong') localStorage.removeItem('pb_mua'); else localStorage.setItem('pb_mua', ma); } catch (e) { /* chế độ riêng tư: đổi tạm */ }
        if (typeof tkDanhDau === 'function') tkDanhDau('mua'); // Bước 4: đồng bộ lên tài khoản
        document.documentElement.style.setProperty('--gs-nen', 'url("/hinh/game/nen-' + (ma === 'tu-dong' ? nkMuaTheoThang(+homNay().slice(5, 7)) : ma) + '.webp")');
        document.querySelectorAll('.gs-mua .gs-chip').forEach(x => x.classList.remove('dang'));
        document.querySelectorAll('.gs-mua').forEach(d => d.querySelectorAll('.gs-chip')[['tu-dong', ...NK_MUA].indexOf(ma)].classList.add('dang'));
      };
      chips.append(b);
    });
    khung.append(h('summary', {}, BTT(M.tieu_de)), h('p', { class: 'nho' }, M.hoi), chips, h('p', { class: 'nho' }, M.giai_thich));
  }).catch(() => khung.remove());
  return khung;
}

/** Dòng ghi nguồn hình vẽ (bắt buộc: CC BY 4.0 Yercaud-elango cho dáng lá White Knight). */
function nkDongNguon() {
  const p = h('p', { class: 'nho gs-nguon' });
  nkChu().then(C => { p.textContent = C.man.nguon; }).catch(() => p.remove());
  return p;
}

let _nkKieu = false;
function nkKieu() {
  if (_nkKieu) return; _nkKieu = true;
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
.gt-nk-dau { all: unset; box-sizing: border-box; cursor: pointer; min-height: 44px; display: flex; align-items: center; width: 100%; margin-bottom: 8px; -webkit-tap-highlight-color: transparent; }
.gt-nk-dau h3 { margin: 0; flex: 1; }
.gt-mui { margin-left: auto; font-size: 18px; line-height: 1; color: var(--pb-chu-phu, #5a6a5c); }
.dauvet { display: flex; gap: 8px; flex-wrap: wrap; }
.dauvet span { background: #fff; border: 1px solid var(--pb-vien, #e8e4d8); border-radius: 99px; padding: 7px 12px; font-size: 15px; font-weight: 600; color: var(--pb-chu-phu, #5a6a5c); }
.dauvet span.dat { color: var(--pb-rung, #0e5a2c); background: var(--pb-nen-xanh, #edf5e8); }
.hn-than .gs-the .hang-nut { margin-top: 8px; }
.gs-thanh { height: 12px; border-radius: 99px; background: var(--vien); overflow: hidden; margin: 10px 0 4px; }
.gs-thanh span { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #f4b400, #7bc043); transition: width .5s; }
.gs-moi { background: var(--ok-nen); color: var(--xanh-dam); border-radius: 10px; padding: 6px 10px; font-weight: 600; font-size: 14px; }
.gs-viec { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 8px 0; border-top: 1px solid var(--vien); }
.gs-viec .nut { width: auto; padding: 6px 12px; font-size: 14px; min-height: 44px; min-width: 44px; }
.gs-the .hang-nut > .nut { min-height: 44px; }
a.nut-chu[href="#hom-nay"] { min-height: 44px; min-width: 44px; box-sizing: border-box; }
.gs-mua summary { min-height: 44px; box-sizing: border-box; padding: 10px 0; }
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
.gs-chip { min-height: 44px; border: 1.5px solid var(--vien); background: #fff; border-radius: 99px; padding: 5px 12px; font-size: 13.5px; cursor: pointer; color: inherit; font-family: inherit; }
.nk-moc-dong { display: flex; gap: 10px; align-items: flex-start; padding: 10px 0; border-top: 1px solid var(--vien); }
.nk-moc-dong:first-child { border-top: 0; }
.nk-moc-dong .nho, .nk-moc-dong .gs-tt { display: block; }
.nk-moc-dong .gs-tt { font-size: 12px; font-weight: 700; color: var(--sap); margin-top: 2px; }
.nk-moc-dong.dat .gs-tt { color: var(--xanh-dam); }
.nk-dau { font-size: 18px; line-height: 1.3; flex: none; width: 22px; text-align: center; color: var(--vien); }
.gs-chip.dang { border-color: var(--xanh); background: var(--ok-nen); color: var(--xanh-dam); font-weight: 700; }
@media (prefers-reduced-motion: reduce) { .gs-binh, .gs-giot, .gs-cong, .gs-hh-moi img, .gs-nen { animation: none; } .gs-giot { display: none; } }
`));
}
