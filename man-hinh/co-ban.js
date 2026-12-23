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
  try { return cqTrang(nd, ma, combo, cay, cachCham[cachCham.length - 1]); } catch (e) { /* lỗi vẽ kiểu mới → quay về kiểu B cũ bên dưới */ }
  return h('div', { class: 'cb' },
    h('div', { class: 'man-xanh' }, h('p', {}, 'Mã ' + ma + ' · ' + combo.goi), h('h2', {}, cay.bieu_tuong + ' ' + cay.ten)),
    h('div', { class: 'man-than cb-than' }, anhCay(cay), h('div', { class: 'cb-khe' }), h('section', { class: 'the' }, ...cachCham)));
}
/* ===== TRANG CÂY "Chân dung cây" (đợt 0912b, anh duyệt 08/12/2026). Kiểu CSS: khối cq-* cuối giao-dien.css.
 * Ảnh cây tràn đầu trang, 5 nút tròn "vòng chăm", cách chăm thành thẻ theo nhóm. Chữ nguyên văn cay.json (bỏ emoji đầu câu, thay biểu tượng nét).
 * Thẻ "Phần nâng cao", Cây có vấn đề?, Thư viện do app.js đặt vào → chỉ đổi kiểu bằng CSS. Các hàm tc… và kt… gọi qua typeof. */
const CQ_NHOM = [
  { id: 'nang', ten: 'Ánh sáng', bt: 'nang', mau: 'vang', em: ['☀', '🪴'] },
  { id: 'nuoc', ten: 'Tưới nước', bt: 'nuoc', mau: 'nuoc', em: ['💧', '🚫'] },
  { id: 'am', ten: 'Độ ẩm', bt: 'am', mau: 'nuoc', em: ['💦', '🌡'] },
  { id: 'phan', ten: 'Bón phân', bt: 'phan', mau: '', em: ['🧪'] },
  { id: 'an', ten: 'An toàn', bt: 'an', mau: 'cam', em: ['🐾', '🧤'] },
];
const cqEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cqIc = (ten, mau) => '<span class="bt' + (mau ? ' cq-' + mau : '') + '" aria-hidden="true"><svg viewBox="0 0 24 24">'
  + ((typeof BT_NET !== 'undefined' && BT_NET[ten]) || '') + '</svg></span>';
/* 1223a (anh duyệt nguyên văn 22/12/2026): dòng độc/không độc với chó mèo của 10 cây = cay.json → "doc_tinh" {doc, nhan, cau, ghi_chu, aspca:{ten,link}}.
 * Có doc_tinh hợp lệ → nhóm "An toàn" HIỆN doc_tinh thay các dòng 🐾/🧤 cũ (dòng cũ vẫn nằm trong cay.json, chỉ không hiện ở 2 màn này). Không có / sai dạng → như cũ. */
function dtHopLe(cay) {
  const d = cay && cay.doc_tinh, ok = s => typeof s === 'string' && s.trim();
  if (!d || typeof d !== 'object' || !ok(d.nhan) || !ok(d.cau) || !d.aspca || !ok(d.aspca.ten) || !/^https:\/\//.test(d.aspca.link || '')) return null;
  return d;
}
/** Phần "Xem thêm": Câu, ghi chú, link ASPCA (dạng chuỗi HTML đã escape, cho trang cây). */
function dtThemHtml(d) {
  return '<p>' + cqEsc(d.cau) + '</p>' + (d.ghi_chu ? '<p>' + cqEsc(d.ghi_chu) + '</p>' : '')
    + '<p><a href="' + cqEsc(d.aspca.link) + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;min-height:44px">' + cqEsc(d.aspca.ten) + '</a></p>';
}
/** Nhãn ⚠️/✅ dùng lại kiểu chip của thư viện Cây trong nhà (ctnKieu), không thêm màu. */
function dtChipHtml(d) {
  if (typeof ctnKieu === 'function') { try { ctnKieu(); } catch (e) { /* thiếu kiểu thì hiện chữ thường */ } }
  return '<span class="ctn-chip ' + (d.doc ? 'co' : 'khong') + '">' + cqEsc(d.nhan) + '</span>';
}
/** Tab Chăm sóc máy đã kích hoạt: nhãn + "Xem thêm ›" (Câu, ghi chú, link ASPCA). Dùng lại kiểu details của dòng Nguồn (ht-nguon-ct). Trả về mảng nút DOM. */
function dtVuon(d) {
  if (typeof ctnKieu === 'function') { try { ctnKieu(); } catch (e) { /* hiện chữ thường */ } }
  return [h('p', {}, h('span', { class: 'ctn-chip ' + (d.doc ? 'co' : 'khong') }, d.nhan)),
    h('details', { class: 'ht-nguon-ct' }, h('summary', {}, 'Xem thêm ›'),
      h('p', {}, d.cau), d.ghi_chu ? h('p', {}, d.ghi_chu) : '',
      h('p', {}, h('a', { href: d.aspca.link, target: '_blank', rel: 'noopener', style: 'display:inline-flex;align-items:center;min-height:44px' }, d.aspca.ten)))];
}
function cqNhom(cay) {
  const g = CQ_NHOM.map(n => ({ ...n, ds: [] }));
  (cay.cham || []).forEach(d => {
    const e = Array.from(d)[0];
    (g.find(n => n.em.includes(e)) || g[0]).ds.push(String(d).replace(/^\p{Extended_Pictographic}️?\s*/u, ''));
  });
  const dt = dtHopLe(cay);
  if (dt) { const a = g.find(n => n.id === 'an'); a.ds = []; a.dt = dt; }
  return g.filter(n => n.ds.length || n.dt);
}
/** Gập các thẻ cách chăm: hiện CÂU ĐẦU nguyên văn (không cắt chữ); còn câu sau → nút "Xem thêm ›" (bấm: mở các câu sau tại chỗ; "Thu gọn ‹": gập lại). */
function cqGapCham(cham) {
  if (!document.getElementById('kieu-cq-gap')) {
    const st = document.createElement('style'); st.id = 'kieu-cq-gap';
    st.textContent = '.cq-them[hidden]{display:none}.cq-xt{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;min-height:44px;padding:0 2px;margin-top:2px;font-weight:700;font-size:15px;color:var(--pb-rung,#0e5a2c);cursor:pointer;-webkit-tap-highlight-color:transparent}.cq-xt-mt{display:inline-block;margin-left:4px;transition:transform .2s}.cq-xt[aria-expanded="true"] .cq-xt-mt{transform:rotate(90deg)}@media (prefers-reduced-motion:reduce){.cq-xt-mt{transition:none}}';
    document.head.append(st);
  }
  cham.querySelectorAll('.cq-the').forEach(the => {
    const d1 = the.querySelector('.cq-d1'), them = the.querySelector('.cq-them');
    if (them) them.hidden = true;
    if (!them) return; // chỉ 1 câu → không có gì để gập
    // chỉ 1 nhãn "Xem thêm ›" (ít chữ mới nhất): bấm lần nữa để gập lại; mũi tên xoay xuống khi đang mở
    const nut = document.createElement('button'); nut.type = 'button'; nut.className = 'cq-xt'; nut.setAttribute('aria-expanded', 'false');
    const mt = document.createElement('span'); mt.className = 'cq-xt-mt'; mt.textContent = '›'; nut.append('Xem thêm ', mt);
    nut.onclick = () => {
      const mo = !the.classList.contains('mo');
      the.classList.toggle('mo', mo); them.hidden = !mo; nut.setAttribute('aria-expanded', mo ? 'true' : 'false');
    };
    (them || d1).after(nut);
  });
}
function cqTrang(nd, ma, combo, cay, khoiHoi) {
  const giamCd = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const kq = /^(.*?)\s*\((.*)\)\s*$/.exec(cay.ten || ''), ten = kq ? kq[1] : (cay.ten || ''), phu = kq ? kq[2] : '';
  const la = o => (typeof ktLa === 'function' ? ktLa(o) : '');
  const goc = document.createElement('div'); goc.className = 'cb cq';

  // 1) ô đầu: ảnh cây tràn (hoặc nền xanh + biểu tượng cây), lá trôi, mã, tên
  const dau = document.createElement('div'); dau.className = 'man-xanh cq-dau';
  const khungAnh = document.createElement('div'); khungAnh.className = 'cq-anh'; khungAnh.dataset.sau = '0.3';
  const bt = document.createElement('div'); bt.className = 'cq-bt'; bt.setAttribute('aria-hidden', 'true'); bt.textContent = cay.bieu_tuong || '🌿';
  khungAnh.append(bt);
  const fig = anhCay(cay);
  // 20/12/2026 (anh duyệt cách B): cài đặt riêng ảnh đầu trang của từng cây, khóa "anh_dau" trong cay.json (hiện chỉ Siam Mint).
  //   vi_tri "x% y%" → object-position · phong_to:false → tắt phóng to/chuyển động của ảnh · dich_len "n%" → dời ảnh lên n% chiều cao (chỉ khi phong_to:false).
  // Thiếu khóa, sai dạng hoặc lỗi → bỏ qua, giữ hành vi cũ của mọi cây.
  try {
    const ad = cay.anh_dau, im0 = fig && fig.querySelector && fig.querySelector('img');
    if (im0 && ad && typeof ad === 'object') {
      if (typeof ad.vi_tri === 'string' && /^\d{1,3}(\.\d+)?%\s+\d{1,3}(\.\d+)?%$/.test(ad.vi_tri.trim())) im0.style.objectPosition = ad.vi_tri.trim();
      if (ad.phong_to === false) {
        im0.style.animation = 'none';
        im0.style.transform = (typeof ad.dich_len === 'string' && /^\d{1,2}(\.\d+)?%$/.test(ad.dich_len.trim())) ? 'translateY(-' + ad.dich_len.trim() + ')' : 'none';
      }
    }
  } catch (e) { /* giữ hành vi cũ */ }
  let ghi = null;
  if (fig) {
    ghi = fig.querySelector('figcaption'); if (ghi) { ghi.remove(); ghi.className = 'cq-ghi'; }
    khungAnh.append(fig);
    const im = fig.querySelector('img');
    if (im) im.addEventListener('error', () => { dau.classList.add('ve-nen'); if (ghi) ghi.remove(); });
  } else dau.classList.add('ve-nen');
  const phuDau = document.createElement('div'); phuDau.className = 'cq-phu';
  dau.append(khungAnh, phuDau);
  dau.insertAdjacentHTML('beforeend',
    la({ x: -14, y: 150, w: 46, mau: '#b7ec8f', sau: .14, mo: .35, t: 11 })
    + la({ x: -36, y: 300, w: 84, mau: '#4fa82e', sau: -.12, mo: .55, ben: 'right', r0: -28, r1: -16, dx: -10 })
    + la({ x: -40, y: 150, w: 80, mau: '#2f8a3c', sau: -.2, mo: .75, duoi: 1, r0: 24, r1: 38, t: 12 })
    + '<div class="cq-tren"><span class="tc-chip">Mã ' + cqEsc(ma) + '</span></div>'
    + '<div class="cq-chu"><small>' + cqEsc(combo.goi) + '</small><h2>' + cqEsc(ten) + '</h2>' + (phu ? '<p>' + cqEsc(phu) + '</p>' : '') + '</div>');
  if (ghi) dau.append(ghi);

  // 2) thân: vòng chăm (5 nút tròn), chip chậu/giá thể, cách chăm theo nhóm, nguồn, khe thẻ nâng cao, Hỏi shop
  const than = document.createElement('div'); than.className = 'man-than cb-than cq-than';
  const nhom = cqNhom(cay);
  const vong = document.createElement('div'); vong.className = 'cq-vong';
  vong.innerHTML = nhom.map(n => '<button class="cq-nut" type="button" data-n="' + n.id + '"><span>' + cqIc(n.bt, n.mau) + '</span><b>' + n.ten + '</b></button>').join('');
  than.append(vong);
  const chip = [combo.chau, combo.gia_the].filter(Boolean);
  if (chip.length) { const c = document.createElement('div'); c.className = 'cq-combo'; c.innerHTML = chip.map(x => '<span>' + cqEsc(x) + '</span>').join(''); than.append(c); }
  const muc = document.createElement('div'); muc.className = 'kt-muc tc-hien'; muc.innerHTML = '<h3>Cách chăm cây này</h3>'; muc.style.order = '3';
  const cham = document.createElement('div'); cham.className = 'cq-cham';
  // 22/12/2026 (anh nhắn CEO 21/12 "Chữ nhiều bị rối… rút ngắn gọn"): mỗi thẻ chỉ hiện CÂU ĐẦU nguyên văn (kẹp 3 dòng); các câu sau + phần cắt của câu dài mở bằng "Xem thêm ›" ngay tại chỗ. Không viết lại câu nào.
  // BẢN 2: cay.json có khóa "cham_ngan" {nang|nuoc|am|phan|an: "câu chính ngắn"} (rút ý từ câu đã duyệt) → hiện câu đó; TOÀN VĂN cũ nằm trong "Xem thêm ›" (trừ câu trùng đúng câu chính). Thiếu khóa → câu đầu như bản 1.
  const chinh = n => { const t = cay.cham_ngan && cay.cham_ngan[n.id]; return typeof t === 'string' && t.trim() ? t.trim() : ''; };
  cham.innerHTML = nhom.map(n => {
    if (n.dt) return '<section class="cq-the tc-hien" id="cq-' + n.id + '-' + cqEsc(ma) + '">' + cqIc(n.bt, n.mau) + '<div><h4>' + n.ten + '</h4>'
      + '<p class="cq-d1">' + dtChipHtml(n.dt) + '</p><div class="cq-them">' + dtThemHtml(n.dt) + '</div></div></section>';
    const c = chinh(n), main = c || n.ds[0], rest = c ? n.ds.filter(d => d !== c) : n.ds.slice(1);
    return '<section class="cq-the tc-hien" id="cq-' + n.id + '-' + cqEsc(ma) + '">' + cqIc(n.bt, n.mau) + '<div><h4>' + n.ten + '</h4>'
      + '<p class="cq-d1">' + cqEsc(main) + '</p>'
      + (rest.length ? '<div class="cq-them">' + rest.map(d => '<p>' + cqEsc(d) + '</p>').join('') + '</div>' : '')
      + '</div></section>';
  }).join('');
  try { cqGapCham(cham); } catch (e) { /* lỗi gập thì hiện đủ như cũ */ cham.querySelectorAll('.cq-them').forEach(x => { x.hidden = false; }); }
  than.append(muc, cham);
  // 20/12/2026: loại có nhiều cây (vd Tai hươu: 3 cây) → dải ảnh từng cây, tên riêng dưới ảnh. Tên rỗng thì KHÔNG vẽ dòng tên (không chữ "undefined", không khoảng trống). Không chữ mới cho khách.
  try {
    const con = Array.isArray(cay.cay_con) ? cay.cay_con.filter(x => x && /^https:\/\//.test(x.anh || '')) : [];
    if (con.length > 1) {
      if (!document.getElementById('kieu-cay-con')) {
        const st = document.createElement('style'); st.id = 'kieu-cay-con';
        st.textContent = '.cq-con{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 14px}.cq-con figure{margin:0;min-width:0}.cq-con img{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:14px;background:#eef3ea}.cq-con figcaption{margin-top:4px;font-size:13px;line-height:1.3;text-align:center;color:#2f4a38;overflow-wrap:anywhere}';
        document.head.append(st);
      }
      const dai = h('div', { class: 'cq-con tc-hien' }, con.map(x => {
        const ten = String(x.ten == null ? '' : x.ten).trim();
        const fig = h('figure', {}, h('img', { src: x.anh, alt: ten || ('Ảnh minh họa ' + cay.ten), loading: 'lazy', decoding: 'async' }), ten ? h('figcaption', {}, ten) : '');
        fig.querySelector('img').onerror = () => fig.remove();
        return fig;
      }));
      dai.style.order = '2';
      than.append(dai);
    }
  } catch (e) { /* không có dải ảnh cũng không sao */ }
  if (cay.nguon) {
    const ng = h('p', { class: 'nho cq-nguon tc-hien' }, 'Nguồn: ', ...cay.nguon.flatMap((n, i) => [
      i ? ' · ' : '', h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)]));
    than.append(ng);
  }
  than.append(h('div', { class: 'cb-khe' }));
  const hoi = h('section', { class: 'cq-hoi tc-hien' }, khoiHoi);
  than.append(hoi);
  goc.append(dau, than);
  Array.from(vong.querySelectorAll('.cq-nut')).forEach(b => b.onclick = () => {
    Array.from(vong.querySelectorAll('.cq-nut')).forEach(x => x.classList.toggle('dang', x === b));
    const t = cham.querySelector('[id^="cq-' + b.dataset.n + '-"]'); if (!t) return;
    t.classList.add('da');
    t.scrollIntoView({ behavior: giamCd ? 'auto' : 'smooth', block: 'center' });
    t.classList.remove('nhay'); void t.offsetWidth; t.classList.add('nhay');
  });

  // 3) hiện dần + chiều sâu khi cuộn: dùng hàm của trang chủ mới nếu có (gọi sau khi app.js đã đặt các thẻ vào); không có thì hiện thẳng
  setTimeout(() => {
    if (!goc.isConnected) return;
    if (typeof tcHienDan === 'function') tcHienDan(goc); else goc.querySelectorAll('.tc-hien').forEach(e => e.classList.add('da'));
    if (typeof tcChieuSau === 'function' && goc.querySelector('[data-sau]')) tcChieuSau(goc);
  }, 0);
  return goc;
}

/** Ảnh cây (mục "anh" trong cay.json) + dòng ghi công bắt buộc theo giấy phép CC. Không có ảnh → bỏ qua.
 *  Ảnh lỗi tải → ẩn cả khung, trang vẫn hiện biểu tượng như cũ. */
function anhCay(cay) {
  const a = cay.anh;
  if (!a || !/^https:\/\//.test(a.link || '')) return '';
  const khung = h('figure', { class: 'anh-cay' },
    h('img', { src: a.link, alt: 'Ảnh minh họa ' + cay.ten, loading: 'eager', decoding: 'async' }), // ảnh đầu trang (màn đầu) → tải ngay, hiện mờ dần (đợt A 08/12/2026)
    h('figcaption', { class: 'nho' }, a.giay_phep === 'ảnh của shop' ? String(a.tac_gia || '') : 'Ảnh: ', // 20/12: ảnh của shop → chỉ câu tác giả ("Ảnh thật tại shop Pb Garden 79"), hết lặp
      a.giay_phep === 'ảnh của shop' ? '' : a.trang ? h('a', { href: a.trang, target: '_blank', rel: 'noopener' },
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
