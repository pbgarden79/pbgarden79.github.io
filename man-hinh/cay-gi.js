// NÚT "ĐÂY LÀ CÂY GÌ?" (25/12/2026, anh duyệt 1A + 2A; P2 giao). CHƯA TẢI – chờ anh duyệt chữ + ảnh màn, rồi qua kiểm + an-ninh.
// Khách chụp/chọn ảnh → thu nhỏ trên máy → gửi tới Edge Function `cay-gi` (khóa Pl@ntNet nằm ở Secret trên Supabase, KHÔNG có trong app) → tên loài.
// Khớp thư viện ĐÃ DUYỆT (noi-dung/cay-trong-nha.json, noi-dung/cay.json, bảng nối ở noi-dung/cay-gi.json → "khop") thì hiện đúng cách chăm đã duyệt;
// không khớp thì hiện tên + câu "shop đang bổ sung" + nút nhắn shop. KHÔNG nói bệnh, KHÔNG nói thuốc. Ảnh cây bệnh đi luồng cũ (tab "Cây có vấn đề?").
// KHÔNG giới hạn theo máy (anh chốt 25/12): chỉ trần chung cả app đếm ở máy chủ (SQL 48) + chống bấm liên tục. Chạy được khi chưa kích hoạt. Mọi hàm ngoài kiểm typeof; thiếu thì không lỗi.
// Mở bằng cgMo(nd); nút đặt ở trang đầu bằng cgNut(nd) (man-hinh/trang-chu.js). Màn phủ toàn màn dùng lại lớp .tc-tvm (giống cay-trong-nha.js).
let _cgChu = null, _cgTv = null;
function cgChu() {
  if (typeof layNoiDungMotFile !== 'function') return Promise.reject(new Error('thiếu hàm nạp'));
  if (!_cgChu) _cgChu = layNoiDungMotFile('cay-gi.json').catch(e => { _cgChu = null; throw e; });
  return _cgChu;
}
function cgThuVien() { // thư viện "Cây trong nhà" (có thể thiếu → chỉ dùng cay.json)
  if (typeof layNoiDungMotFile !== 'function') return Promise.resolve(null);
  if (!_cgTv) _cgTv = layNoiDungMotFile('cay-trong-nha.json').catch(() => null);
  return _cgTv;
}

let _cgLoai = null;
/** 29/12/2026 (1229d): bài riêng từng loài (gói nâng cao). KHÓA MỀM ở máy (anh chọn A): chỉ tải noi-dung/cay-gi-loai.json khi khách đã kích hoạt và còn hạn (cùng cách thu-vien.js hỏi han_su_dung); chưa kích hoạt/hết hạn/lỗi → null → hiện bài theo chi như cũ. */
function cgLoai() {
  if (typeof docPhien !== 'function' || typeof goiHam !== 'function' || typeof homNay !== 'function' || typeof layNoiDungMotFile !== 'function') return Promise.resolve(null);
  if (!_cgLoai) _cgLoai = Promise.resolve().then(() => docPhien() ? goiHam('han_su_dung', {}, false) : null)
    .then(r => (r && r.ok && r.data && r.data >= homNay()) ? layNoiDungMotFile('cay-gi-loai.json') : null)
    .catch(() => null).then(x => { if (!x) _cgLoai = null; return x; });
  return _cgLoai;
}
/** Tên khoa học → mục "loai" (khớp 2 từ đầu: chi + loài, bỏ giống/tác giả). */
function cgLoaiKhop(LO, khoaHoc) {
  const t = String(khoaHoc || '').toLowerCase().trim().replace(/\s+/g, ' ').split(' ').slice(0, 2).join(' ');
  return ((LO && LO.loai) || []).find(x => (x.khoa_hoc || []).includes(t) && Array.isArray(x.net_rieng) && x.net_rieng.length) || null;
}

const CG_CANH = 1024, CG_CHAT = 0.8; // thu nhỏ cạnh dài 1024 px, JPEG → ~150–300 KB (hàm nhận tối đa 1,5 MB)
const cgNgay = () => new Date().toISOString().slice(0, 10); // ngày UTC: khớp giờ làm mới hạn mức Pl@ntNet (00:00 UTC = 07:00 giờ VN) và SQL 48

/** Mã máy ngẫu nhiên (chỉ để đếm lượt, không nối với SĐT/tên). */
function cgMay() {
  try {
    let m = localStorage.getItem('pb_cg_may');
    if (!m || !/^[A-Za-z0-9-]{8,64}$/.test(m)) {
      m = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : (Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
      localStorage.setItem('pb_cg_may', m);
    }
    return m;
  } catch (e) { return 'tam-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
}

function cgKieu() {
  if (document.getElementById('kieu-cay-gi')) return;
  const s = document.createElement('style');
  s.id = 'kieu-cay-gi';
  s.textContent = '.cg-nut-trang{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:14px;width:calc(100% - 32px);max-width:520px;min-height:72px;margin:16px auto 4px;padding:12px 16px;border-radius:22px;background:var(--pb-rung,#0e5a2c);color:#fff;cursor:pointer;-webkit-tap-highlight-color:transparent;box-shadow:0 6px 18px rgba(14,90,44,.28)}'
    + '.cg-nut-trang:active{transform:scale(.98)}.cg-nut-trang .cg-ic{flex:none;width:48px;height:48px;border-radius:16px;background:rgba(255,255,255,.18);display:grid;place-items:center;font-size:26px}'
    + '.cg-nut-trang .cg-ch{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.cg-nut-trang b{font-size:18px;line-height:1.2}.cg-nut-trang small{font-size:14px;line-height:1.3;opacity:.92}.cg-nut-trang em{flex:none;font-style:normal;font-size:24px;opacity:.85}'
    + '.cg-man .tc-tvm-lui{white-space:nowrap;flex:none}'
    + '.cg-nut{all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:56px;margin:12px 0 4px;padding:10px 16px;border-radius:16px;background:var(--pb-rung,#0e5a2c);color:#fff;font-size:18px;font-weight:800;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '.cg-nut:active{transform:scale(.98)}.cg-nut[disabled]{opacity:.5;cursor:default}.cg-nut.phu{background:var(--pb-nen-xanh,#edf5e8);color:var(--pb-rung,#0e5a2c)}'
    + '.cg-meo{margin:10px 0;padding:10px 12px;background:var(--pb-nen-xanh,#edf5e8);border-radius:12px;line-height:1.5}'
    + '.cg-anh{display:block;width:100%;max-height:260px;object-fit:cover;border-radius:16px;margin:10px 0}'
    + '.cg-quay{display:flex;align-items:center;gap:10px;margin:12px 0;font-weight:700;color:var(--pb-rung,#0e5a2c)}'
    + '.cg-vong{flex:none;width:22px;height:22px;border-radius:50%;border:3px solid var(--vien);border-top-color:var(--pb-rung,#0e5a2c);animation:cg-xoay .9s linear infinite}'
    + '@keyframes cg-xoay{to{transform:rotate(360deg)}}@media (prefers-reduced-motion: reduce){.cg-vong{animation:none}}'
    + '.cg-kq h2{margin:8px 0 2px;font-size:22px;line-height:1.25;color:var(--pb-rung,#0e5a2c)}.cg-kh{font-size:15px;font-style:italic;color:var(--nhat);line-height:1.35}'
    + '.cg-kq h3{margin:16px 0 6px;font-size:17px}.cg-kq ul{margin:0;padding-left:20px;line-height:1.5}.cg-kq li{margin:4px 0}'
    + '.cg-chip{display:inline-block;margin-top:8px;padding:3px 10px;border-radius:999px;font-size:13px;font-weight:700;line-height:1.3}.cg-chip.co{background:var(--sap-nen);color:var(--sap)}.cg-chip.khong{background:var(--ok-nen);color:var(--ok)}'
    + '.cg-cau{margin:10px 0;padding:10px 12px;background:var(--pb-nen-xanh,#edf5e8);border-radius:12px;line-height:1.5}'
    + '.cg-vang{margin:12px 0;padding:10px 12px;background:var(--sap-nen);border-radius:12px;line-height:1.5}'
    + '.cg-lk{display:inline-flex;align-items:center;min-height:44px;padding:0 4px;color:var(--pb-rung,#0e5a2c);font-weight:700}'
    + '.cg-nguon{margin:0;display:flex;flex-direction:column;align-items:flex-start}.cg-nguon>span{padding-top:6px}.cg-nguon a{display:inline-flex;align-items:center;min-height:44px;padding:0 2px;color:var(--pb-rung,#0e5a2c)}'
    + '.cg-ds{display:flex;flex-direction:column;gap:10px;margin:10px 0;padding:0;list-style:none}'
    + '.cg-dong{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;min-height:56px;padding:10px 14px;background:var(--pb-mat,#fff);border:1.5px solid var(--vien);border-radius:16px;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '.cg-dong>span{flex:1;min-width:0;display:flex;flex-direction:column}.cg-dong b{font-size:17px;color:var(--pb-rung,#0e5a2c)}.cg-dong:active{background:var(--pb-nen-xanh,#edf5e8)}.cg-dong em{flex:none;font-style:normal;font-size:20px;color:var(--nhat)}'
    + '.cg-ngg{margin:14px 0 4px;border-top:1px solid var(--vien)}.cg-ngg>summary{display:flex;align-items:center;min-height:44px;padding:0 2px;color:var(--pb-rung,#0e5a2c);font-weight:700;cursor:pointer;list-style:none}.cg-ngg>summary::-webkit-details-marker{display:none}.cg-ngg>summary::after{content:"+";margin-left:auto;font-size:22px;line-height:1}.cg-ngg[open]>summary::after{content:"\\2212"}.cg-ngg p{margin:4px 0 8px;line-height:1.5}'
    + '.cg-doc{margin:10px 0;padding:10px 12px;border-radius:12px;font-weight:700;line-height:1.4}.cg-doc.co{background:var(--sap-nen);color:var(--sap)}.cg-doc.khong{background:var(--ok-nen);color:var(--ok)}'
    + '.cg-kq ul.cg-bieu{list-style:none;padding-left:0}.cg-ct{margin-top:10px}.cg-ct>summary{min-height:48px}'
    + '.cg-lui{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;min-height:44px;padding:0 4px;color:var(--pb-rung,#0e5a2c);font-weight:700;cursor:pointer}';
  document.head.append(s);
}

/** Nút lớn ở trang đầu. */
function cgNut(nd) {
  if (typeof h !== 'function') return '';
  cgKieu();
  const b = h('button', { class: 'cg-nut-trang', type: 'button', 'aria-label': 'Đây là cây gì? Chụp ảnh, thử đoán tên cây', onclick: () => cgMo(nd) },
    h('span', { class: 'cg-ic', 'aria-hidden': 'true' }, '📷'),
    h('span', { class: 'cg-ch' }, h('b', {}, 'Đây là cây gì?'), h('small', {}, 'Chụp ảnh, thử đoán tên cây')), h('em', { 'aria-hidden': 'true' }, '›'));
  cgChu().then(j => { const c = (j && j.chu) || {}; if (c.nut_trang_chu) b.querySelector('b').textContent = c.nut_trang_chu; if (c.nut_trang_chu_phu) b.querySelector('small').textContent = c.nut_trang_chu_phu; }).catch(() => {}); // chữ lấy từ file đã duyệt; lỗi thì giữ chữ mặc định
  return b;
}

/** Thu nhỏ ảnh về cạnh dài CG_CANH, xuất JPEG (trình duyệt mới tự xoay đúng chiều theo EXIF). */
function cgThuNho(tep) {
  return new Promise((ok, loi) => {
    const url = URL.createObjectURL(tep), img = new Image();
    img.onload = () => {
      const tl = Math.min(1, CG_CANH / Math.max(img.naturalWidth, img.naturalHeight)), cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.round(img.naturalWidth * tl)); cv.height = Math.max(1, Math.round(img.naturalHeight * tl));
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      cv.toBlob(b => (b ? ok(b) : loi(new Error('khong_xuat'))), 'image/jpeg', CG_CHAT);
    };
    img.onerror = () => { URL.revokeObjectURL(url); loi(new Error('khong_doc')); };
    img.src = url;
  });
}

/** Gửi ảnh tới Edge Function cay-gi. Trả { ok, ket_qua } hoặc { ok:false, loi }. */
async function cgGoi(blob) {
  const ac = typeof AbortController === 'function' ? new AbortController() : null, hen = ac && setTimeout(() => ac.abort(), 45000);
  try {
    const fd = new FormData();
    fd.append('anh', blob, 'anh.jpg'); fd.append('may', cgMay());
    const r = await fetch(SB.url + '/functions/v1/cay-gi', { method: 'POST', headers: { apikey: SB.key, Authorization: 'Bearer ' + SB.key }, body: fd, signal: ac ? ac.signal : undefined });
    const j = await r.json().catch(() => null);
    return j && typeof j === 'object' ? j : { ok: false, loi: 'dich_vu' };
  } catch (e) { return { ok: false, loi: 'mang' }; } finally { if (hen) clearTimeout(hen); }
}

/** Tên khoa học → mục trong bảng "khop" (khớp đúng loài, hoặc theo chi nếu bảng ghi 1 từ). */
function cgKhop(j, khoaHoc) {
  const t = String(khoaHoc || '').toLowerCase().trim().replace(/\s+/g, ' '), chi = t.split(' ')[0];
  return ((j && j.khop) || []).find(k => (k.khoa_hoc || []).some(x => x === t || (x.indexOf(' ') < 0 && x === chi))) || null;
}

/** Màn "Đây là cây gì?" phủ toàn màn. 4 trạng thái: chờ chụp / đang nhận / lỗi / xong. */
let _cg = null;
function cgMo(nd) {
  if (typeof h !== 'function') return;
  cgKieu();
  if (!_cg) {
    const than = h('div', { class: 'tc-tvm-than' });
    const man = h('div', { class: 'tc-tvm cg-man', role: 'dialog', 'aria-label': 'Đây là cây gì?' });
    const dong = () => { man.classList.remove('mo'); document.documentElement.classList.remove('tc-tvm-khoa'); window.scrollTo(0, _cg.y); };
    const lui = () => { if (history.state && history.state.cg) history.back(); else dong(); };
    man.append(h('div', { class: 'tc-tvm-dau' }, h('button', { class: 'tc-tvm-lui', type: 'button', onclick: lui }, '‹ Quay lại'), h('b', {}, 'Đây là cây gì?')), than);
    window.addEventListener('popstate', () => {
      if (!man.classList.contains('mo')) return;
      const st = history.state;
      if (!(st && st.cg)) dong();
      else if (st.cg === 1 && _cg.veDau) { (_cg.buoc === 'ds' && _cg.veDs ? _cg.veDs : _cg.veDau)(); man.scrollTop = 0; }
    });
    document.body.append(man);
    _cg = { man, than, y: 0, veDau: null };
  }
  const { man, than } = _cg;
  _cg.y = window.scrollY;
  try { history.pushState({ cg: 1 }, ''); } catch (e) { /* không có lịch sử cũng không sao */ }
  document.documentElement.classList.add('tc-tvm-khoa');
  man.classList.add('mo');
  man.scrollTop = 0;
  const lienHe = () => (typeof nutLienHe === 'function' && nd && nd.lienHe) ? nutLienHe(nd.lienHe) : '';
  const loiMang = () => (nd && nd.loiNhan && nd.loiNhan.loi_mang) || '';
  than.replaceChildren(h('p', { class: 'nho' }, 'Đang tải…'));
  Promise.all([cgChu(), cgThuVien(), cgLoai()]).then(([j, tv, LO]) => {
    const C = j.chu || {}, GH = j.gioi_han || {}, CHAC = GH.diem_chac || 0.5, TOI_THIEU = GH.diem_toi_thieu || 0.2;
    const nguonNhan = () => h('details', { class: 'cg-ngg nho' }, h('summary', {}, C.nguon_goc_nut || 'Nguồn gốc'), h('p', {}, C.tham_khao), h('p', {}, C.nguon_nhan), h('p', {}, C.ghi_chu_anh)); // 27/12/2026: gộp 4 dòng cuối thành 1 nút "Nguồn gốc" bấm mới mở, chữ giữ nguyên; // 26/12/2026: bỏ link plantnet.org (anh tưởng phải cài app khác); chỉ còn chữ nhỏ ghi nguồn
    const nguonDs = ds => (ds || []).length ? h('div', { class: 'cg-nguon nho' }, h('span', {}, C.nguon), ...ds.map(n => h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten || n.link))) : '';
    const khoi = (tieuDe, mang) => mang && mang.length ? h('div', {}, h('h3', {}, tieuDe), h('ul', {}, ...mang.map(x => h('li', {}, x)))) : '';

    // 28/12/2026 (1228a): màn kết quả GỌN – chữ chính chỉ 1 dòng/mục, bản đầy đủ (đúng chữ đã duyệt) nằm trong nút "Xem chi tiết".
    const cauDau = t => ((String(t || '').match(/[^.!?]+[.!?]?/g) || []).map(s => s.trim()).filter(s => s && !/^Chưa có nguồn/.test(s))[0]) || ''; // câu đầu của đoạn đã duyệt (bỏ câu "Chưa có nguồn riêng…" – câu đó vẫn nằm trong Xem chi tiết)
    const bo = t => String(t || '').replace(/^\s*Dạ\s+/, '').replace(/^./, ch => ch.toUpperCase()); // bỏ "Dạ" đầu dòng khi đứng thành gạch đầu dòng
    const cauDoc = t => /độc/.test(t); // câu nói về độc/không độc với chó mèo
    const bangDoc = (doc, chu, tre, luuY) => h('div', {}, h('p', { class: 'cg-doc ' + (doc ? 'co' : 'khong') }, doc ? (tre && C.doc_co_tre_ngan ? C.doc_co_tre_ngan : C.doc_co_ngan) : chu), luuY ? h('p', { class: 'cg-cau' }, luuY) : ''); // luuY: câu đã duyệt kèm cảnh báo (vd kim ngân "có thể buồn nôn…") giữ ngay dưới dòng chính
    const dongNgan = (nhan, y) => h('li', {}, nhan ? h('b', {}, nhan + ': ') : '', y);
    const cat = t => String(t || '').split(/[;]|\.\s/)[0].replace(/\.$/, ''); // mục chăm: chỉ lấy ý chính trước dấu ; hoặc dấu chấm
    const chiTiet = (...phan) => { const p = phan.flat().filter(Boolean); return p.length ? h('details', { class: 'cg-ngg cg-ct' }, h('summary', {}, C.nut_chi_tiet), ...p) : ''; };

    /** Phần "cách chăm đã duyệt" cho 1 mục thư viện; trả null nếu thiếu dữ liệu. Trả { ten, kh, than } – than đã gọn + nút Xem chi tiết. */
    const veThuVien = (k, coRieng) => {
      // 29/12/2026: dòng ghi rõ "chung của chi" – bài theo chi (k.chi) hiện câu chi_chung; khách có bài riêng loài (coRieng) và bài là của chi (k.chi hoặc mục 'rieng' như Anthurium) hiện câu chi_chung_rieng. {chi} = tên chi.
      const tenChi = k.ten_chi || String((k.khoa_hoc || [''])[0]).replace(/^./, ch => ch.toUpperCase());
      // Khóa chữ MỚI *_chi (có {chi}) tách khỏi khóa cũ chi_chung / chi_chung_rieng (chữ Philodendron nguyên bản): máy khách còn mã cũ đọc file chữ mới vẫn thấy đúng chữ, không lòi "{chi}".
      const chiDong = () => { const t = coRieng ? (C.chi_chung_rieng_chi || C.chi_chung_rieng) : (k.chi ? (C.chi_chung_chi || C.chi_chung) : ''); return t && (k.chi || k.nguon === 'rieng') ? h('p', { class: 'cg-cau' }, String(t).replace('{chi}', tenChi)) : ''; };
      if (k.nguon === 'ctn' || k.nguon === 'rieng') { // 'ctn' = thư viện "Cây trong nhà"; 'rieng' (27/12) = bài chăm nằm ngay trong cay-gi.json
        let c, T = C, ds, aspca = null, ten, kh = '';
        if (k.nguon === 'ctn') { c = tv && Array.isArray(tv.cay) ? tv.cay.find(x => x.ma === k.ma) : null; if (!c) return null; T = (tv && tv.chu) || {}; ds = c.nguon; aspca = c.aspca; ten = c.ten; kh = c.khoa_hoc; }
        else { if (!k.cau) return null; c = k; ds = k.nguon_ds; ten = k.ten; }
        const cs = (c.cau.match(/[^.!?]+[.!?]?/g) || []).map(s => s.trim()).filter(Boolean), docCau = cs.filter(cauDoc), chamCau = cs.filter(s => !cauDoc(s));
        return { ten, kh, than: [
          chiDong(),
          bangDoc(c.doc, c.doc ? '' : T.doc_khong, /trẻ nhỏ|tầm tay/.test(c.cau), c.doc ? '' : docCau.filter(s => /nếu|buồn nôn|nôn/.test(s)).join(' ')),
          h('h3', {}, C.da_duyet), h('ul', {}, ...chamCau.map(s => h('li', {}, bo(s)))),
          chiTiet(h('p', { class: 'cg-cau' }, c.cau), aspca ? h('a', { class: 'cg-lk', href: aspca, target: '_blank', rel: 'noopener' }, T.aspca) : '', nguonDs(ds))] };
      }
      const c = nd && nd.cay ? nd.cay[k.ma] : null; if (!c) return null;
      // 27/12 (1227c): "môi trường sống phù hợp" đủ 4 mục đã duyệt (ánh sáng, nhiệt độ, độ ẩm, chỗ đặt) thay vì 3 mục đầu; thêm câu ghi chú nguồn nếu có
      const DM = ['anh_sang', 'nhiet_do', 'do_am', 'cho_dat'], ms = (c.moi_truong && c.moi_truong.muc || []).filter(m => DM.includes(m.ma)).sort((a, b) => DM.indexOf(a.ma) - DM.indexOf(b.ma));
      const dt = c.doc_tinh, gcNguon = c.moi_truong && c.moi_truong.ghi_chu_nguon, mt = ms.map(m => m.tieu_de + ': ' + m.y);
      // 29/12/2026 (1229b): k.chi = "bài theo chi" (Philodendron chung) – dùng lại đúng chữ đã duyệt của mục Melano (nguồn vốn nói về cả chi), ghi rõ là cách chăm chung của chi
      return { ten: k.ten || String(c.ten || '').replace(/^Philodendron /, ''), kh: '', than: [
        chiDong(),
        dt && dt.nhan ? bangDoc(dt.doc, dt.nhan, /trẻ nhỏ|tầm tay/.test(dt.cau || ''), dt.doc ? '' : (dt.cau || '')) : '',
        ms.length ? h('div', {}, h('h3', {}, C.moi_truong), h('ul', {}, ...ms.map(m => dongNgan(m.tieu_de, cauDau(m.y))))) : '',
        (c.cham || []).length ? h('div', {}, h('h3', {}, C.cham), h('ul', { class: 'cg-bieu' }, ...c.cham.map(x => h('li', {}, x)))) : '', // giữ đủ từng dòng cách chăm đã duyệt (kiem-dinh 28/12: cắt giữa câu làm mất ý tưới/ổ bào tử)
        chiTiet(dt && dt.cau ? h('p', { class: 'cg-vang' }, dt.cau) : '', khoi(C.moi_truong, mt), mt.length && gcNguon && !k.chi ? h('p', { class: 'nho' }, gcNguon) : '', khoi(C.cham, c.cham), nguonDs(c.nguon))] };
    };

    /** Kết quả cho 1 loài do Pl@ntNet trả. */
    const veKq = (cd, veLai) => {
      const k = cgKhop(j, cd.khoa_hoc), ln = k && LO ? cgLoaiKhop(LO, cd.khoa_hoc) : null, tvm = k ? veThuVien(k, !!ln) : null; // ln: bài riêng loài, chỉ có khi khách đã kích hoạt còn hạn
      const tenAnh = (cd.ten_thuong || [])[0] || '';
      const ds = [veLai ? h('button', { class: 'cg-lui', type: 'button', onclick: veLai }, '‹ ' + 'Xem lại danh sách') : ''];
      const netRieng = ln ? h('div', {}, h('h3', {}, C.net_rieng), h('ul', { class: 'cg-bieu' }, ...ln.net_rieng.map(x => h('li', {}, x))), h('p', { class: 'nho' }, ln.ghi || C.net_rieng_ghi), nguonDs(ln.nguon)) : '';
      if (tvm) ds.push(h('section', { class: 'cg-kq' }, h('h2', {}, k.chi || (ln && k.nguon === 'rieng') ? cd.khoa_hoc : tvm.ten), h('div', { class: 'cg-kh' }, C.ten_khoa_hoc + ': ' + (tvm.kh || cd.khoa_hoc)), ...tvm.than, netRieng, lienHe(), nguonNhan()));
      else ds.push(h('section', { class: 'cg-kq' }, h('h2', {}, cd.khoa_hoc), tenAnh ? h('div', { class: 'cg-kh' }, C.ten_anh + ': ' + tenAnh) : '', cd.ho ? h('div', { class: 'nho' }, C.ho + ': ' + cd.ho) : '',
        h('p', { class: 'cg-vang' }, C.chua_co_thu_cung) /* 29/12/2026: anh bảo bỏ câu "Dạ shop đang bổ sung cách chăm…" (C.chua_co) */, lienHe(), nguonNhan()));
      than.replaceChildren(...ds, h('button', { class: 'cg-nut phu', type: 'button', onclick: veDau }, '📷 ' + C.nut_chup_lai));
      man.scrollTop = 0;
    };

    const baoLoi = (cau, kemNutShop) => { than.replaceChildren(h('p', { class: 'bao' }, cau), kemNutShop ? lienHe() : '', h('button', { class: 'cg-nut phu', type: 'button', onclick: veDau }, '📷 ' + C.nut_chup_lai)); };

    let dangXuLy = false;
    const xuLy = async tep => {
      if (dangXuLy) return; dangXuLy = true; try { await xuLy1(tep); } finally { dangXuLy = false; }
    };
    const xuLy1 = async tep => {
      const xem = h('img', { class: 'cg-anh', alt: '', src: '' });
      try { xem.src = URL.createObjectURL(tep); } catch (e) { /* không xem trước cũng được */ }
      than.replaceChildren(xem, h('div', { class: 'cg-quay', role: 'status' }, h('span', { class: 'cg-vong', 'aria-hidden': 'true' }), h('span', {}, C.dang_nhan)));
      let blob; try { blob = await cgThuNho(tep); } catch (e) { return baoLoi(C.loi_chung); }
      const kq = await cgGoi(blob);
      if (kq.ok) {
        const ds = (kq.ket_qua || []).filter(x => x.diem >= TOI_THIEU);
        if (!ds.length) return baoLoi(C.khong_nhan_ra || C.khong_thay, true);   // dưới 0,2: không đoán, mời nhắn shop + mẹo chụp
        if (ds[0].diem >= CHAC) return veKq(ds[0], null);                       // 26/12/2026: chỉ ≥ 0,5 mới hiện 1 tên như chắc chắn; 0,2–0,5 luôn là danh sách "chưa chắc" (kể cả chỉ còn 1 gợi ý)
        // chưa chắc: cho khách chọn trong tối đa 3 gợi ý (mỗi lần chọn thêm 1 bước lịch sử để nút Quay lại về danh sách)
        const veDs = () => { _cg.buoc = 'ds'; than.replaceChildren(h('p', { class: 'bao' }, C.khong_chac), h('div', { class: 'cg-ds' }, ...ds.map(cd => h('button', { class: 'cg-dong', type: 'button',
          onclick: () => { try { history.pushState({ cg: 2 }, ''); } catch (e) { /* bỏ qua */ } veKq(cd, () => history.back()); } },
          h('span', {}, h('b', {}, cd.khoa_hoc), (cd.ten_thuong || [])[0] ? h('span', { class: 'cg-kh' }, cd.ten_thuong[0]) : ''), h('em', { 'aria-hidden': 'true' }, '›')))),
          h('button', { class: 'cg-nut phu', type: 'button', onclick: veDau }, '📷 ' + C.nut_chup_lai)); man.scrollTop = 0; };
        _cg.veDs = veDs; return veDs();
      }
      if (kq.loi === 'qua_nhanh') return baoLoi(C.qua_nhanh);
      if (kq.loi === 'het_luot_ngay' || kq.loi === 'het_luot_dich_vu' || kq.loi === 'het_luot_mang') return baoLoi(C.het_luot_ngay, true);
      if (kq.loi === 'khong_thay_cay' || kq.loi === 'anh') return baoLoi(C.khong_thay);
      if (kq.loi === 'chua_cai') return baoLoi(C.chua_cai, true);
      if (kq.loi === 'mang') return baoLoi(loiMang() || C.loi_chung);
      return baoLoi(C.loi_chung, true);
    };

    const veDau = () => {
      _cg.buoc = '';
      // Cố ý KHÔNG đặt `capture`: iPhone/Android hỏi "Chụp ảnh" hoặc "Thư viện" → khách chọn được cả ảnh cũ trong máy.
      const chon = h('input', { type: 'file', accept: 'image/*', hidden: '' });
      chon.onchange = () => { const t = chon.files && chon.files[0]; if (t) xuLy(t); };
      const nut = h('button', { class: 'cg-nut', type: 'button', onclick: () => chon.click() }, '📷 ' + C.nut_chup);
      than.replaceChildren(h('p', {}, C.gioi_thieu), h('p', { class: 'cg-meo' }, C.meo), chon, nut,
        h('p', { class: 'nho' }, C.nguon_nhan));
    };
    _cg.veDau = veDau; _cg.veDs = null;
    veDau();
  }).catch(() => than.replaceChildren(h('p', { class: 'nho' }, (nd && nd.loiNhan && nd.loiNhan.loi_mang) || '')));
}
