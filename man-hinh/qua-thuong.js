// GAME "VƯỜN PB" – BƯỚC 5: QUÀ THẬT (03/12/2026, thiết kế DE_XUAT_GAME_BUOC5.md – anh duyệt).
// Điều kiện, mức trần, mã giảm giá đều nằm trên máy chủ (supabase/27_qua_thuong.sql: qua_cua_toi, nhan_qua) – app chỉ hiển thị.
// Câu chữ: noi-dung/qua-thuong.json. Gắn vào: game-sao.js (màn Nhiệm vụ + thẻ Vườn Pb), game.js (khung khóa cho người chưa kích hoạt).

let _qtJ = null;
const qtThay = (s, o) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : ''));
const qtNgay = iso => { const p = String(iso || '').slice(0, 10).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ''; };
function qtJson() {
  if (!_qtJ) _qtJ = fetch('/noi-dung/qua-thuong.json', { cache: 'no-cache' }).then(r => r.json()).catch(e => { _qtJ = null; throw e; });
  return _qtJ;
}
function qtDuLieu() {
  return goiHam('qua_cua_toi', {}, false).then(r => (r.ok && r.data && r.data.ok ? r.data : null)).catch(() => null);
}
// Mốc → các lựa chọn quà (khóa giống SQL _qua_loai)
const QT_CHON = { tuan_dau: ['7_ngay'], cham_4_tuan: ['30_ngay', 'giam_10'], du_7_loai: ['chau_mini', 'phan_bon'] };
const QT_LOAI = { '7_ngay': 'them_ngay', '30_ngay': 'them_ngay', giam_10: 'ma_giam', chau_mini: 'hien_vat', phan_bon: 'hien_vat' };
// Mốc còn bấm Nhận được: chưa nhận, bị từ chối; chủ shop thử lại được sau khi dòng thử đã xong
const qtConNhan = (m, chu) => !m.qua || m.qua.trang_thai === 'tu_choi' || (chu && ['da_cong', 'da_dung', 'het_han'].includes(m.qua.trang_thai));

/** Dòng "🎁 Có quà chờ nhận" cho thẻ Vườn Pb (ẩn nếu không có). */
function qtCoQua() {
  const p = h('p', { class: 'qt-co-qua', hidden: '' });
  Promise.all([qtJson(), qtDuLieu()]).then(([J, D]) => {
    if (!D || !D.da_kich_hoat || D.chu_shop) return p.remove();
    const co = (D.moc || []).some(m => m.dat && !m.qua);
    if (!co) return p.remove();
    p.textContent = J.co_qua; p.hidden = false;
    p.onclick = () => { location.hash = 'hom-nay/nhiem-vu'; };
  }).catch(() => p.remove());
  return p;
}

/** Mục "🎁 Quà Vườn Pb" trong màn Nhiệm vụ. conHan = đang còn hạn nâng cao (hết hạn mà nhận ngày gói → tải lại trang để mở lại). */
function qtGanNhiemVu(nd, conHan) {
  qtKieu();
  const sec = h('section', { class: 'the qt-the' });
  const ve = async () => {
    const [J, D] = await Promise.all([qtJson(), qtDuLieu()]);
    if (!D || !D.da_kich_hoat) { sec.remove(); return; }
    const phan = [h('h3', {}, J.tieu_de), h('p', { class: 'nho' }, J.gioi_thieu)];
    if (D.chu_shop) phan.push(h('p', { class: 'bao xanh' }, J.chu_shop));
    (D.moc || []).forEach(m => phan.push(veMoc(J, D, m)));
    sec.replaceChildren(...phan);
  };

  const veMoc = (J, D, m) => {
    const T = J.moc[m.moc] || {}, q = m.qua, tt = q && q.trang_thai;
    const o = h('div', { class: 'qt-moc' + (m.dat ? ' dat' : '') },
      h('div', { class: 'qt-dau' }, h('b', {}, T.ten), h('span', { class: 'qt-td' }, m.dat ? '' : qtThay(J.tien_do, { a: m.a, b: m.b }))),
      h('p', { class: 'nho' }, T.dk), h('p', { class: 'qt-qua' }, '🎁 ' + T.qua));
    if (tt === 'da_cong') o.append(h('p', { class: 'bao xanh' }, qtThay(J.da_cong, { n: q.so_ngay, ngay: qtNgay(q.den_ngay) })));
    else if (tt === 'cho_duyet') o.append(h('p', { class: 'qt-cho' }, J.cho_duyet));
    else if (tt === 'da_duyet' || tt === 'da_dung' || tt === 'het_han') o.append(veMa(J, q));
    if (tt === 'tu_choi') o.append(h('p', { class: 'qt-cho' }, J.tu_choi));
    if (!m.dat) o.append(h('p', { class: 'qt-chua' }, J.chua_dat));
    else if (qtConNhan(m, D.chu_shop)) o.append(veNhan(J, D, m));
    return o;
  };

  const veMa = (J, q) => {
    const giam = q.loai === 'ma_giam';
    const k = h('div', { class: 'qt-ma-khung' + (q.trang_thai === 'da_duyet' ? '' : ' xong') },
      h('p', { class: 'qt-ma-tieu' }, giam ? J.ma_giam_tieu_de : J.hien_vat_tieu_de),
      h('p', { class: 'qt-ma' }, q.ma || ''));
    if (q.trang_thai === 'da_dung') k.append(h('p', { class: 'qt-xong' }, qtThay(J.da_dung, { ngay: qtNgay(q.dung_ngay) })));
    else if (q.trang_thai === 'het_han') k.append(h('p', { class: 'qt-xong' }, qtThay(J.het_han_ma, { ngay: qtNgay(q.het_han) })));
    else {
      k.append(h('p', { class: 'nho' }, giam ? qtThay(J.ma_giam_ghi_chu, { ngay: qtNgay(q.het_han) })
        : qtThay(J.hien_vat_ghi_chu, { qua: (J.ten_hien_vat || {})[q.chi_tiet] || '', ngay: qtNgay(q.het_han) })));
      if (q.chi_tiet === 'phan_bon') k.append(h('p', { class: 'nho' }, J.phan_bon_ghi_chu));
      const baoChep = h('span', { class: 'nho qt-da-chep', hidden: '' }, J.da_sao_chep);
      const chep = h('button', { class: 'nut phu', type: 'button', onclick: () => qtChep(q.ma).then(ok => { if (ok) { baoChep.hidden = false; setTimeout(() => { baoChep.hidden = true; }, 2500); } }) }, J.nut_sao_chep);
      const lh = nd && nd.lienHe && nd.lienHe.messenger;
      k.append(h('div', { class: 'qt-nut' }, chep, lh ? h('a', { class: 'nut phu', href: lh, target: '_blank', rel: 'noopener' }, J.nut_nhan_shop) : ''), baoChep);
    }
    return k;
  };

  const veNhan = (J, D, m) => {
    const khung = h('div', { class: 'qt-nhan' });
    const baoLoi = h('p', { class: 'qt-loi', hidden: '' });
    const ds = QT_CHON[m.moc] || [];
    const gui = async (chon, nut) => {
      khung.querySelectorAll('button').forEach(b => { b.disabled = true; });
      baoLoi.hidden = true;
      const r = await goiHam('nhan_qua', { p_moc: m.moc, p_chon: chon }, false).catch(() => null);
      const d = r && r.data;
      if (r && r.ok && d && d.ok) {
        document.dispatchEvent(new Event('qua-doi'));
        await ve();
        if (QT_LOAI[chon] === 'them_ngay' && !conHan && !D.chu_shop) setTimeout(() => location.reload(), 3500); // hết hạn → mở lại phần nâng cao
        return;
      }
      baoLoi.textContent = d && d.loi === 'het_luot' ? J.het_luot : J.loi;
      baoLoi.hidden = false;
      khung.querySelectorAll('button').forEach(b => { b.disabled = false; });
      if (nut) nut.focus();
    };
    const nutNhan = h('button', { class: 'nut', type: 'button' }, J.nut_nhan);
    if (ds.length === 1) { nutNhan.onclick = () => gui(ds[0], nutNhan); khung.append(nutNhan, baoLoi); return khung; }

    // Mốc có 2 lựa chọn: bấm Nhận → hiện 2 nút chọn quà
    const chon = h('div', { class: 'qt-chon', hidden: '' }, h('p', {}, J.hoi_chon));
    let coHet = false;
    ds.forEach(c => {
      const het = (D.het_luot || {})[QT_LOAI[c]] && !D.chu_shop;
      const b = h('button', { class: 'nut phu', type: 'button' }, J.chon[c]);
      if (het) { b.disabled = true; coHet = true; } else b.onclick = () => gui(c, b);
      chon.append(b);
      if (c === 'giam_10' && !het) chon.append(h('p', { class: 'nho' }, J.ghi_chu_giam));
    });
    if (coHet) chon.append(h('p', { class: 'nho qt-cho' }, J.het_luot));
    chon.append(h('button', { class: 'nut phu', type: 'button', onclick: () => { chon.hidden = true; nutNhan.hidden = false; } }, J.nut_huy));
    nutNhan.onclick = () => { nutNhan.hidden = true; chon.hidden = false; };
    khung.append(nutNhan, chon, baoLoi);
    return khung;
  };

  ve().catch(() => sec.remove());
  return sec;
}

/** Khung "🔒 Quà Vườn Pb" cho người chưa kích hoạt (trang /?game=1). Đã kích hoạt → không hiện gì (quà ở màn Nhiệm vụ). */
function qtKhoa(nd) {
  qtKieu();
  const sec = h('section', { class: 'the qt-the qt-khoa', hidden: '' });
  const tt = typeof tkTrangThai === 'function' ? tkTrangThai(false) : Promise.resolve({ co: false });
  Promise.all([qtJson(), tt]).then(([J, t]) => {
    if (t && (t.da_kich_hoat || t.chu_shop)) return sec.remove();
    const ds = Object.values(J.moc).map(m => h('li', {}, m.ten + ' — ' + m.qua));
    const nut = typeof vpMo === 'function' ? h('button', { class: 'nut phu', type: 'button', onclick: () => vpMo(nd) }, J.khoa_nut) : '';
    sec.replaceChildren(h('h3', {}, J.khoa_tieu_de), h('ul', { class: 'qt-ds-khoa' }, ds), h('p', { class: 'nho' }, J.khoa_moi), nut);
    sec.hidden = false;
  }).catch(() => sec.remove());
  return sec;
}

/** Sao chép mã (iPhone cũ không có clipboard API → chọn chữ trong ô tạm). */
async function qtChep(ma) {
  try { await navigator.clipboard.writeText(ma); return true; } catch (e) { /* thử cách cũ */ }
  try {
    const t = h('textarea', { readonly: '', style: 'position:fixed;opacity:0;top:0' }); t.value = ma;
    document.body.append(t); t.select(); t.setSelectionRange(0, 99);
    const ok = document.execCommand('copy'); t.remove(); return ok;
  } catch (e) { return false; }
}

let _qtKieu = false;
function qtKieu() {
  if (_qtKieu) return; _qtKieu = true;
  document.head.append(h('style', {}, `
.qt-the { background: linear-gradient(135deg, #fff4e0, #fffdf6); }
.qt-moc { border: 1px solid var(--vien); border-radius: 14px; padding: 10px 12px; margin-top: 10px; background: #fff; }
.qt-moc.dat { border-color: #f4b400; }
.qt-dau { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
.qt-td { font-weight: 700; color: var(--sap); font-size: 13.5px; white-space: nowrap; }
.qt-moc .nho { margin: 4px 0; }
.qt-qua { margin: 4px 0 6px; font-weight: 600; color: var(--xanh-dam); }
.qt-chua { margin: 4px 0 0; font-size: 13px; color: var(--sap); font-weight: 700; }
.qt-cho { background: var(--sap-nen, #fff3d6); border-radius: 10px; padding: 6px 10px; font-size: 14px; margin: 6px 0; }
.qt-loi { color: var(--tre); font-size: 14px; margin: 6px 0 0; }
.qt-chon { display: flex; flex-direction: column; gap: 6px; margin-top: 6px; }
.qt-chon p { margin: 0; }
.qt-ma-khung { border: 2px dashed #f4b400; border-radius: 14px; padding: 10px; margin: 8px 0 4px; text-align: center; background: #fffbea; }
.qt-ma-khung.xong { border-color: var(--vien); background: #f6f6f6; }
.qt-ma-khung.xong .qt-ma { text-decoration: line-through; color: #888; }
.qt-ma-tieu { margin: 0; font-weight: 700; color: var(--xanh-dam); }
.qt-ma { margin: 6px 0; font-size: 24px; font-weight: 800; letter-spacing: 2px; font-family: ui-monospace, Menlo, Consolas, monospace; user-select: all; -webkit-user-select: all; }
.qt-xong { margin: 4px 0 0; font-weight: 700; }
.qt-nut { display: flex; gap: 8px; margin-top: 6px; }
.qt-nut > * { flex: 1; }
.qt-da-chep { display: block; margin-top: 4px; color: var(--ok); font-weight: 700; }
.qt-co-qua { background: #fff4e0; color: #a86b00; border-radius: 10px; padding: 6px 10px; font-weight: 700; font-size: 14px; cursor: pointer; }
.qt-khoa .qt-ds-khoa { margin: 6px 0; padding-left: 18px; line-height: 1.6; color: #777; }
`));
}
