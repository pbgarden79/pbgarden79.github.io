// GAME "VƯỜN PB" – BƯỚC 3 "GÓC CÂY CỦA TÔI" (02/12/2026).
// Khách chọn góc nhà (mỗi góc 1 mức sáng) → CHẠM ô ＋ để đặt cây/chậu/kệ/đèn/thiết bị/phụ kiện → app nhắc ánh sáng theo
// dòng ☀️ trong cay.json (kèm nguồn). Đồ trang trí đẹp mở bằng sao Bước 2 (game_cua_toi). Lưu ảnh góc (canvas, trên máy).
// Nút "Gửi góc này cho shop báo giá" (RPC gui_goc_bao_gia, supabase/24_goc_bao_gia.sql) – TẮT với khách tới khi có giá thật
// (noi-dung/goc-cay.json → bao_gia_bat), chủ shop /chu luôn thấy để thử.
// Góc bày lưu TRÊN MÁY KHÁCH (localStorage 'pb_goc'), không gửi lên máy chủ. Câu chữ + số liệu: noi-dung/goc-cay.json.
// Mở bằng gcMo(nd) (lớp phủ toàn màn, nút Quay lại của điện thoại đóng lớp phủ). Nút vào: gcNut(nd) ở nhat-ky-cham.js, game.js.

const GC_KHOA = 'pb_goc';
const GC_TL = 1029 / 768; // tỉ lệ cao/rộng của hình góc nhà
let _gcJ = null;
function gcJson() {
  if (!_gcJ) _gcJ = layNoiDungMotFile('goc-cay.json').catch(e => { _gcJ = null; throw e; }); // 20/12: có thử lại 2 lần; lỗi thì xóa bộ nhớ để lần sau tải lại
  return _gcJ;
}
const gcThay = (s, o) => String(s || '').replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : ''));
function gcDoc() { try { return JSON.parse(localStorage.getItem(GC_KHOA)) || {}; } catch (e) { return {}; } }
function gcGhi(st) {
  try { localStorage.setItem(GC_KHOA, JSON.stringify(st)); } catch (e) { /* chế độ riêng tư: chơi tạm, không lưu */ }
  if (typeof tkDanhDau === 'function') tkDanhDau('goc'); // Bước 4: đồng bộ lên tài khoản (ket-noi/tai-khoan.js)
}
const gcChuShop = () => { try { return !!((typeof docPhienGoc === 'function' && docPhienGoc()) || {}).chu && !(typeof xemNhuKhach === 'function' && xemNhuKhach()); } catch (e) { return false; } };
const gcThu = () => new URLSearchParams(location.search).get('thu') === '1';
const gcTenCay = (nd, k) => ((nd.cay[k] || {}).ten || k).replace(/\s*\(.*\)$/, '');
const gcDong = (nd, k, bt) => ((nd.cay[k] || {}).cham || []).find(t => t.startsWith(bt)) || '';
const gcBoBieuTuong = t => t.replace(/^\S+\s*/, '').replace(/[.;]\s*$/, '');

/** Nút "🛋️ Góc cây của tôi" (chữ lấy từ json). */
function gcNut(nd, kieu) {
  const b = h('button', { class: kieu || 'nut phu', type: 'button', onclick: () => gcMo(nd) }, '🛋️ Thử đặt cây vào góc nhà');
  gcJson().then(J => { b.textContent = J.cau_chu.nut_vao; }).catch(() => {});
  return b;
}

/** Thẻ "🛋️ Góc cây của tôi" ở trang chủ (Bước 6, 05/12/2026, anh duyệt câu chữ): công cụ bày cây, mở cho mọi người, KHÔNG có cây ảo. */
function gcTheTrangChu(nd) {
  const the = h('section', { class: 'the' }, h('h2', {}, '🛋️ Thử đặt cây vào góc nhà'));
  const p = h('p', {});
  the.append(p, gcNut(nd, 'nut'), typeof vpNut === 'function' ? vpNut(nd) : '');
  gcJson().then(J => { the.firstChild.textContent = J.cau_chu.trang_chu_tieu_de; p.textContent = J.cau_chu.trang_chu_gioi_thieu; }).catch(() => {});
  return the;
}

/** Bỏ cây ảo cũ khỏi mọi góc (hướng B, 06/12/2026: không còn cây ảo; dọn khỏi góc đã lưu trên máy). */
function gcBoCayAo() {
  const st = gcDoc();
  Object.values(st.ds || {}).forEach(b => { const o = (b && b.o) || {}; Object.keys(o).forEach(id => { if (o[id] && o[id].ao) delete o[id]; }); });
  gcGhi(st);
}

/** opts (03/12/2026): cham = mở luôn bảng chăm cây ảo · khiDong = gọi khi đóng Góc cây (trang game vẽ lại tình trạng).
 *  ao (05/12/2026, Bước 6): chỉ trang game ẩn /?game=1 truyền ao: true → có cây ảo; mở từ trang chủ / tab Hôm nay thì không. */
async function gcMo(nd, opts) {
  opts = opts || {};
  if (typeof pbDem === 'function') pbDem('goc'); // đếm quay lại (app.js), mỗi máy 1 lần/tuần
  if (typeof pbPhieu === 'function') pbPhieu('mo_goc_cay'); // đo phễu ẩn danh (ket-noi/phieu-do.js)
  const J = await gcJson();
  gcKieu();
  const C = J.cau_chu;
  const sao = Infinity; // hướng B (06/12/2026): mọi món và Đổi mùa mở sẵn cho mọi người, không còn khóa bằng sao
  const gd = null; // không còn cây ảo
  gcBoCayAo(); // dọn cây ảo cũ còn trong góc đã lưu trên máy
  const st = gcDoc();
  if (!st.goc || !J.goc.find(g => g.ma === st.goc)) st.goc = J.goc[0].ma;
  st.ds = st.ds || {};
  const MON = {}; J.mon.forEach(m => { MON[m.ma] = m; });
  const CAY = Object.keys(J.cay_hop).filter(k => k[0] !== '_' && nd.cay[k]);
  const hinhCay = (k, g) => '/hinh/game/cay-' + k.replace(/^philodendron-/, '') + (g ? '-' + String(g).padStart(3, '0') : '') + '.webp';
  // ── 05/12/2026 (anh duyệt 03/12): XOAY TỪNG 45° cho cây có hình nhiều góc (J.goc_hinh[mã cây] = các góc đã vẽ, ngoài góc 0°).
  // v.goc = 0,45,…,315 (lưu trên máy). Góc 225° và 270° lấy hình 135° và 90° rồi lật ngang; mọi góc khác cần hình riêng.
  // Cây chưa có hình nhiều góc → vẫn 🔄 lật 2 mặt như cũ (v.lat). v.lat cũ của cây nhiều góc vẫn hiểu là góc 0° lật ngang.
  const GOC_LAT = { 225: 135, 270: 90 };
  const gocCoHinh = k => (J.goc_hinh || {})[k] || (J.goc_mon || {})[k] || null;
  const gocHopLe = (k, g) => { const co = gocCoHinh(k); return g === 0 || !!co && (co.includes(g) || (GOC_LAT[g] && co.includes(GOC_LAT[g]))); };
  const gocCay = v => { const g = ((Math.round((+v.goc || 0) / 45) * 45) % 360 + 360) % 360; return gocHopLe(v.ma, g) ? g : 0; };
  // hình + chiều lật của cây v: { f: hình cây, lat: có lật ngang không }
  const hinhGoc = v => {
    if (!gocCoHinh(v.ma)) return { f: hinhCay(v.ma), lat: !!v.lat };
    const g = gocCay(v);
    if (g === 0) return { f: hinhCay(v.ma), lat: !!v.lat };
    return GOC_LAT[g] && !gocCoHinh(v.ma).includes(g) ? { f: hinhCay(v.ma, GOC_LAT[g]), lat: true } : { f: hinhCay(v.ma, g), lat: false };
  };
  // ── 05/12/2026: món KHÔNG phải cây (thiết bị…) cũng xoay 45° khi có hình nhiều góc: J.goc_mon[mã món] = các góc đã vẽ;
  // hình góc g = <m.hinh bỏ .webp>-<góc 3 số>.webp (vd thiet-bi-quat-hoi-nuoc-045.webp). Món chưa có thì vẫn 🔄 lật 2 mặt.
  const hinhMonGoc = (m, v) => {
    const tep = g => m.hinh.replace(/\.webp$/, '') + (g ? '-' + String(g).padStart(3, '0') : '') + '.webp';
    if (!(J.goc_mon || {})[m.ma]) return { f: '/hinh/game/' + m.hinh, tep: m.hinh, lat: !!(v && v.lat), g: 0 };
    const g = gocCay(v || { ma: m.ma });
    if (g === 0) return { f: '/hinh/game/' + m.hinh, tep: m.hinh, lat: !!(v && v.lat), g: 0 };
    const gg = GOC_LAT[g] && !gocCoHinh(m.ma).includes(g) ? GOC_LAT[g] : g, lat = gg !== g;
    return { f: '/hinh/game/' + tep(gg), tep: tep(gg), lat, g: gg }; // g = góc của hình thật dùng (225/270 → 135/90, lật ngang)
  };
  const gocKe = v => { let g = gocCay(v); for (let i = 0; i < 8; i++) { g = (g + 45) % 360; if (gocHopLe(v.ma, g)) return g; } return 0; };
  // nhớ trước hình góc kế tiếp để bấm 🔄 không bị chớp
  const nap = f => { try { const i = new Image(); i.src = f; } catch (e) { /* bỏ qua */ } };
  // ── Kích thước THẬT (03/12/2026): mỗi món có cao_cm (chiều cao thật) + hinh_cao (phần hình có vật / cả khung).
  // Mỗi ô có rong_cm = bề ngang khung cảnh tính bằng cm ở đúng độ sâu của ô → bề ngang hình (%) = khung cm / rong_cm.
  // Nhờ vậy cùng một món luôn cùng cỡ thật, chỉ nhỏ dần khi đặt xa (phối cảnh), không theo cỡ ô nữa.
  const khungCm = m => (m.cao_cm || 30) / (m.hinh_cao || 0.93);
  const rongPhanTram = (m, s) => khungCm(m) / (s.rong_cm || 200) * 100;
  const CAY_KICH = J.cay_kich || { cao_cm: 45, hinh_cao: 0.93 };
  const kichCay = k => Object.assign({}, CAY_KICH, (J.cay_kich_rieng || {})[k] || {});
  // ── 03/12/2026 (anh yêu cầu): CHẠM vào cây/món → thanh nhỏ ➖ ➕ (cỡ 0,6–1,6 lần cỡ thật, v.co) · 🔄 xoay mặt (v.lat, lật ngang
  // có hiệu ứng quay 3D; 2 lần = 1 vòng) · ✏️ đổi món (khay cũ). Lưu trên máy cùng góc (pb_goc).
  // Bóng đổ dưới chân món, vùng sáng vàng của đèn, tự tránh đè chồng: dùng số đo hình J.do_hinh ([trái, trên, phải, dưới, chân trái, chân phải]).
  const CO_MIN = 0.6, CO_MAX = 1.6;
  const coV = v => Math.min(CO_MAX, Math.max(CO_MIN, +(v && v.co) || 1));
  const tenTep = src => String(src).split('/').pop();
  const doHinh = (f, lat) => {
    const d = (J.do_hinh || {})[tenTep(f)] || [0.07, 0.04, 0.93, 0.96, 0.3, 0.7];
    return lat ? [1 - d[2], d[1], 1 - d[0], d[3], 1 - d[5], 1 - d[4]] : d;
  };
  let quayGoc = false; // lần xoay vừa rồi là xoay 45° (hiệu ứng nhẹ) hay lật 2 mặt (hiệu ứng nửa vòng)
  let lech = {}, chon = null, quay = null; // lech: dịch ngang (%) để tránh đè · chon: món đang mở thanh chỉnh · quay: món vừa bấm xoay

  const nen = h('div', { class: 'gc-lop', role: 'dialog', 'aria-modal': 'true' });
  const than = h('div', { class: 'gc-than' });
  nen.append(than);
  document.body.append(nen);
  document.documentElement.classList.add('gc-mo');
  let dong = false;
  const tat = () => {
    if (dong) return; dong = true; window.removeEventListener('popstate', tat); nen.remove(); document.documentElement.classList.remove('gc-mo');
    document.querySelectorAll('.gm-bang-nen').forEach(x => x.remove());
    if (opts.khiDong) opts.khiDong();
  };
  try { history.pushState({ gc: 1 }, ''); } catch (e) { /* bỏ qua */ }
  window.addEventListener('popstate', tat);
  const quayLai = () => { if (history.state && history.state.gc) history.back(); else tat(); };

  const gocHien = () => J.goc.find(g => g.ma === st.goc);
  const bay = () => (st.ds[st.goc] = st.ds[st.goc] || { o: {} });
  // ── 07/12/2026 (anh duyệt): BẤM DẤU ＋ NÀO CŨNG CHỌN ĐƯỢC MỌI MÓN. Ô vẫn có `loai` trong json = loại mở sẵn ở khay;
  // mọi chỗ khác xét theo MÓN đang đặt (loaiMon), không theo ô. Kệ đặt ở ô nào cũng có ô cây trên kệ: ô 'ke' giữ mã cũ
  // k0, k1 (tiến trình cũ không đổi), ô khác là <mã ô>k0, <mã ô>k1 (vd c1k0). Đèn cần mặt bàn (dat: 'ban') chỉ đặt ở ô có
  // chỗ bàn (s.ban) hoặc ô không nằm trên sàn (bậu cửa, mặt bàn – đo bằng phoi_canh).
  const loaiMon = v => (v && (nd.cay[v.ma] ? 'cay' : (MON[v.ma] || {}).loai)) || '';
  const laKe = v => loaiMon(v) === 'ke';
  const idTren = (sid, i) => (sid === 'ke' ? '' : sid) + 'k' + i;
  const chaTren = id => { const r = /^(.*)k(\d)$/.exec(id); return r ? (r[1] || 'ke') : null; };
  const boTren = (o, sid, tu) => Object.keys(o).filter(k => chaTren(k) === sid && +k.slice(-1) >= (tu || 0)).forEach(k => delete o[k]);
  const coDen = o => Object.keys(o).some(k => !chaTren(k) && loaiMon(o[k]) === 'den');
  const mucSang = g => { let m = g.sang; const o = bay().o; if (coDen(o) && m <= 2) m += 1; return m; };

  // ── CÂY ẢO trong góc (03/12/2026): 1 mục trong ô cây có ao: true. Sức khỏe/lá/chuỗi ở pb_game (game.js).
  const coGame = !!(opts.ao && gd && typeof gmDoc === 'function' && typeof gmMoBangCham === 'function');
  const timAo = () => { for (const g of J.goc) { const o = (st.ds[g.ma] || {}).o || {}; for (const id of Object.keys(o)) if (o[id] && o[id].ao) return { gma: g.ma, id }; } return null; };
  const mucSangGoc = gma => { const g = J.goc.find(x => x.ma === gma); const o = (st.ds[gma] || {}).o || {}; let m = g.sang; if (coDen(o) && m <= 2) m += 1; return m; };
  const datAo = (gma, cu) => { // đặt cây ảo vào ô cây trống (c1 rồi c2) của góc gma; kín chỗ → false
    const o = (st.ds[gma] = st.ds[gma] || { o: {} }).o;
    const id = ['c1', 'c2'].find(k => !o[k]);
    if (!id) return false;
    o[id] = Object.assign({ chau: 'chau-gom', dia: false }, cu || {}, { ma: gd.cay, ao: true });
    delete o[id].vt;
    return true;
  };
  // Cây ảo đã nuôi mà chưa có chỗ trong góc (cây nuôi trước 03/12, hoặc Góc cây bị xóa) → đặt vào góc theo chỗ cũ / góc đang xem
  const damBaoAo = () => {
    if (!coGame || !gmDoc() || timAo()) return;
    const cu = (gd.goc_cu || {})[gmDoc().cho];
    const dich = cu && J.goc.find(g => g.ma === cu) ? cu : st.goc;
    if (!datAo(dich)) { const o = st.ds[dich].o; o.c2 = { ma: gd.cay, chau: 'chau-gom', dia: false, ao: true }; } // kín chỗ: thay cây trang trí ở ô 2
    st.goc = dich;
  };
  // Ghi cây ảo đúng/sai góc cho game (gmQuaNgay trừ sức khỏe khi sai): hợp hoặc tạm được = đúng
  const capNhatChoDung = () => {
    const a = coGame && gmDoc() && timAo(); if (!a) return;
    const dung = ((J.cay_hop[gd.cay] || [])[mucSangGoc(a.gma) - 1] || 'hop') !== 'chua';
    const s = gmDoc(); if (s.choDung !== dung) { s.choDung = dung; gmGhi(s); }
  };
  const theAnhSangAo = () => {
    const a = timAo(); if (!a) return '';
    const ms = mucSangGoc(a.gma), tt = (J.cay_hop[gd.cay] || [])[ms - 1] || 'hop';
    const ten = gcTenCay(nd, gd.cay), dong = gcBoBieuTuong(gcDong(nd, gd.cay, '☀️'));
    const g = J.goc.find(x => x.ma === a.gma);
    return h('div', { class: 'gc-the ' + tt }, h('p', {}, h('b', {}, g.ten + ' · ' + J.muc_sang[ms])), h('p', {}, gcThay(C[tt], { ten, dong, sang: J.muc_sang[ms] })),
      tt !== 'hop' && gd.sai_cho && tt === 'chua' ? h('p', { class: 'nho' }, gd.sai_cho) : '',
      h('p', { class: 'nho' }, C.nguon + ' ', ...(nd.cay[gd.cay].nguon || []).map((n, i) => [i ? ' · ' : '', h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)])));
  };
  const moBangAo = () => {
    const a = timAo(); if (!a) return;
    if (st.goc !== a.gma) { st.goc = a.gma; ve(); }
    gmMoBangCham(nd, {
      theAnhSang: theAnhSangAo,
      cacGoc: () => J.goc.map(g => ({ ma: g.ma, ten: g.ten, dang: (timAo() || {}).gma === g.ma })),
      doiGoc: gma => {
        const cu = timAo(); if (!cu || cu.gma === gma) return '';
        const v = st.ds[cu.gma].o[cu.id];
        delete st.ds[cu.gma].o[cu.id];
        if (!datAo(gma, v)) { st.ds[cu.gma].o[cu.id] = v; return gd.het_cho; }
        st.goc = gma;
        return '';
      },
      lamMoi: () => ve(),
      khiDong: () => ve(),
    });
  };
  damBaoAo();
  const muaTheoThang = () => (typeof nkMuaTheoThang === 'function' ? nkMuaTheoThang(+homNay().slice(5, 7)) : 'xuan');

  // ── Tính các ô (kể cả ô trên kệ) với vị trí tuyệt đối trong khung (% ngang, % dọc) ──
  const dsO = g => {
    const o = bay().o, ra = [];
    g.o.forEach(s => {
      ra.push(Object.assign({ z: Math.round(s.y * 10) }, s));
      const vk = o[s.id];
      if (laKe(vk)) { // 07/12/2026: kệ ở ô nào cũng có ô trên kệ (ô 'ke' giữ mã k0, k1 như cũ)
        const k = MON[vk.ma], pk = viTri(g, s, vk, k), w = rongPhanTram(k, pk) * coV(vk), imgH = w / GC_TL;
        const yDay = pk.y + (1 - (k.day || 1)) * imgH; // mép dưới hình kệ (kệ đã kéo thì theo chỗ mới; kệ phóng to/nhỏ, xoay mặt thì ô trên kệ theo)
        const hmk = hinhMonGoc(k, vk), tr = ((k.tren_goc || {})[hmk.g]) || k.tren || []; // ô cây trên kệ theo góc xoay của kệ (k.tren_goc[góc]), 225/270 lật ngang
        tr.forEach((t, i) => ra.push({ id: idTren(s.id, i), loai: 'cay', x: pk.x - w / 2 + (hmk.lat ? 1 - t.x : t.x) * w, y: yDay - (1 - t.y) * imgH, rong_cm: pk.rong_cm, z: pk.z + 2 + i, trenKe: true }));
      }
    });
    return ra;
  };

  // ── Vị trí thật của món trong ô (03/12/2026): đèn bàn lên ô den.ban, đèn thả treo trên ô c1; khách đã GIỮ RỒI KÉO
  // thì dùng chỗ mới v.vt {x, y}. Món đứng trên SÀN (ô có rong_cm khớp phối cảnh sàn) kéo xa/gần thì nhỏ/to theo
  // phoi_canh của góc; món trên bậu/bàn/kệ giữ nguyên cỡ. Đèn thả chỉ kéo ngang. ──
  const rongSan = (g, y) => g.phoi_canh ? g.phoi_canh.k / Math.max(1, y - g.phoi_canh.chan_troi) : 0;
  // 07/12/2026: ô nằm trên SÀN (bề ngang khung ở ô khớp phối cảnh sàn) hay trên mặt bàn/bậu cửa · ô đặt được đèn cần mặt bàn
  const laSan = (g, s) => { const rs = rongSan(g, s.y); return !!rs && Math.abs(rs - s.rong_cm) / s.rong_cm < 0.1; };
  const coBan = (g, s) => !s.trenKe && (!!s.ban || !laSan(g, s));
  // đèn thả: ở ô đèn thì treo trên ô c1 như cũ; ở ô khác thì treo ngay trên ô đó (07/12/2026)
  const treoTai = (g, s) => { const c1 = g.o.find(q => q.id === 'c1'); return s.loai === 'den' && c1 ? c1 : s; };
  const viTri = (g, s, v, m) => {
    const c1 = treoTai(g, s);
    const p = Object.assign({ z: Math.round(s.y * 10) }, s,
      m && m.dat === 'ban' && s.ban ? s.ban : m && m.treo && c1 ? { x: c1.x, rong_cm: c1.rong_cm } : {});
    const rs = rongSan(g, p.y);
    p.san = !!rs && !s.trenKe && !(m && m.treo) && Math.abs(rs - p.rong_cm) / p.rong_cm < 0.1;
    p.treo = !!(m && m.treo);
    if (v && v.vt) {
      p.x = v.vt.x;
      if (!p.treo) {
        p.y = v.vt.y;
        if (p.san) p.rong_cm = rongSan(g, p.y);
        p.z = Math.round(p.y * 10) + (s.trenKe ? 2 : 0);
      }
    }
    if (lech[s.id]) p.x += lech[s.id]; // tự tránh đè chồng (tinhLech)
    // 03/12/2026 (anh báo ghế đẩu + cây đè lên sofa): món đứng trên SÀN có chân rơi vào đồ vẽ sẵn của hình nền (g.cam: sofa,
    // bàn tròn, gầm bàn) → bật ra mép trái/phải hoặc lên phía trước, chọn chỗ gần nhất (kéo thả cũng vậy).
    // 04/12/2026 (anh báo ghế đẩu vẫn đè lên sofa): món khác cây (ghế đẩu, kệ, thiết bị…) rộng nên tính cả BỀ NGANG hình
    // (rl/rr = mép trái/phải so với tâm), không chỉ điểm tâm; cây vẫn tính điểm tâm như cũ.
    let rl = 0, rr = 0;
    if (m && p.san) { const w = rongPhanTram(m, p) * coV(v), hm = hinhMonGoc(m, v), d = doHinh(hm.tep, hm.lat); rl = (d[0] - 0.5) * w; rr = (d[2] - 0.5) * w; }
    if (p.san && g.cam) g.cam.forEach(c => {
      const trai = p.x + rl, phai = p.x + rr;
      const trongVung = p.y > c[1] && p.y < c[3] && (rr > rl ? phai > c[0] && trai < c[2] : p.x > c[0] - 2 && p.x < c[2] + 2);
      if (!trongVung) return;
      const ra = [{ x: c[0] - 3 - rr, y: p.y }, { x: c[2] + 3 - rl, y: p.y }, { x: p.x, y: c[3] + 2 }]
        .filter(q => q.x + rl > 1 && q.x + rr < 99 && q.x > 2 && q.x < 98 && q.y <= 100)
        .sort((a, b) => Math.hypot(a.x - p.x, (a.y - p.y) * 1.5) - Math.hypot(b.x - p.x, (b.y - p.y) * 1.5));
      if (!ra[0]) return;
      p.x = ra[0].x;
      if (ra[0].y !== p.y) { p.y = ra[0].y; p.rong_cm = rongSan(g, p.y); p.z = Math.round(p.y * 10); }
    });
    return p;
  };

  const anh = (src, x, y, w, day, z, lop) => {
    const imgH = w / GC_TL;
    const el = h('img', { class: 'gc-mon ' + (lop || ''), src, alt: '', decoding: 'async', draggable: 'false' });
    el.style.cssText = 'left:' + (x - w / 2) + '%;width:' + w + '%;bottom:' + (100 - y - (1 - (day || 1)) * imgH) + '%;z-index:' + z;
    return el;
  };
  // Khung phần có vật của 1 hình đặt tại (x, mép dưới y) – % ngang/dọc của khung cảnh. tren = mép trên hình (đèn thả).
  const hopVat = (f, lat, x, y, w, day, tren) => {
    const d = doHinh(f, lat), ih = w / GC_TL, top = tren !== undefined ? tren : y + (1 - (day || 1)) * ih - ih;
    return { l: x - w / 2 + d[0] * w, r: x - w / 2 + d[2] * w, t: top + d[1] * ih, b: top + d[3] * ih };
  };
  // Bóng đổ mềm dưới chân món (đứng trên sàn/bậu/bàn/kệ), rộng theo chân đế đo được; chân quá hẹp (kệ 4 chân) thì theo bề ngang vật.
  const veBong = (f, lat, x, y, w, z) => {
    const d = doHinh(f, lat), l = x - w / 2, vl = l + d[0] * w, vr = l + d[2] * w;
    let a = l + d[4] * w, b = l + d[5] * w;
    if (b - a < (vr - vl) * 0.45) { const c = (vl + vr) / 2, n = (vr - vl) * 0.85; a = c - n / 2; b = c + n / 2; }
    const rw = (b - a) * 1.35, rh = rw * 0.24 / GC_TL;
    const el = h('span', { class: 'gc-bong' });
    el.style.cssText = 'left:' + ((a + b) / 2 - rw / 2) + '%;width:' + rw + '%;top:' + (y - rh * 0.6) + '%;height:' + rh + '%;z-index:' + z;
    return el;
  };
  // Vùng sáng VÀNG của đèn: nón sáng từ bóng đèn chiếu xuống + quầng sáng trên mặt đặt (sàn/bàn/bậu) + loé ở bóng đèn.
  // m.bong_den = { x, y: tâm miệng chao đèn (tỉ lệ hình), rong: bề ngang miệng chao, lech: lệch quầng sáng }.
  const veAnhSang = (m, lat, x, tren, w, yNen, z, bdGoc) => {
    const bd = bdGoc || m.bong_den; if (!bd) return []; // bdGoc: vị trí bóng đèn riêng của góc xoay (m.bong_goc[góc])
    const ih = w / GC_TL, bx = x - w / 2 + (lat ? 1 - bd.x : bd.x) * w, by = tren + bd.y * ih;
    if (yNen <= by + 2) return [];
    const tw = bd.rong * w, cao = yNen - by, pw = tw + cao * GC_TL * 0.62, px = bx + (lat ? -1 : 1) * (bd.lech || 0) * w;
    const L = Math.min(bx - tw / 2, px - pw / 2), R = Math.max(bx + tw / 2, px + pw / 2), rr = R - L;
    const pt = v => ((v - L) / rr * 100).toFixed(1) + '%';
    const non = h('span', { class: 'gc-non-sang' });
    non.style.cssText = 'left:' + L + '%;width:' + rr + '%;top:' + by + '%;height:' + cao + '%;z-index:' + z
      + ';clip-path:polygon(' + pt(bx - tw / 2) + ' 0,' + pt(bx + tw / 2) + ' 0,' + pt(px + pw / 2) + ' 100%,' + pt(px - pw / 2) + ' 100%)';
    non.dataset.ve = [bx - tw / 2, by, bx + tw / 2, by, px + pw / 2, yNen, px - pw / 2, yNen].map(n => n.toFixed(2)).join(','); // cho Lưu ảnh
    const vw = pw * 1.3, vh = vw * 0.3 / GC_TL;
    const quang = h('span', { class: 'gc-vung-sang' });
    quang.style.cssText = 'left:' + (px - vw / 2) + '%;width:' + vw + '%;top:' + (yNen - vh / 2) + '%;height:' + vh + '%;z-index:2';
    const lw = tw * 1.7, lh = lw / GC_TL;
    const loe = h('span', { class: 'gc-loe-sang' });
    loe.style.cssText = 'left:' + (bx - lw / 2) + '%;width:' + lw + '%;top:' + (by - lh / 2) + '%;height:' + lh + '%;z-index:' + (z + 3);
    return [quang, non, loe];
  };
  // TỰ TRÁNH ĐÈ CHỒNG: 2 món đứng cùng độ sâu (bề ngang khung ở chỗ đặt chênh < 12%) mà chồng lên nhau quá 15% bề ngang
  // → dịch món ít ưu tiên hơn (cây > kệ > đèn > thiết bị > phụ kiện) sang bên trống. Món ở xa/gần khác nhau thì che nhau như thật.
  const UU = { cay: 5, ke: 4, den: 3, tb: 2, pk: 1 };
  const tinhLech = g => {
    lech = {};
    const o = bay().o, ds = [];
    g.o.forEach(s => {
      const v = o[s.id]; if (!v) return;
      const lm = loaiMon(v), m = lm === 'cay' ? null : MON[v.ma]; // 07/12/2026: theo món đang đặt, không theo ô
      if (!lm || (m && m.treo)) return;
      const p = viTri(g, s, v, m), k = m || kichCay(v.ma), w = rongPhanTram(k, p) * coV(v);
      const hg = m ? hinhMonGoc(m, v) : hinhGoc(v), f = m ? hg.tep : hg.f, lt = hg.lat, hv = hopVat(f, lt, p.x, p.y, w, m ? m.day : (k.day || 0.96));
      if (lm === 'den') { const dh = doHinh(f, lt), c = p.x - w / 2 + (dh[4] + dh[5]) / 2 * w, n = (dh[5] - dh[4]) * w * 1.3; hv.l = c - n / 2; hv.r = c + n / 2; } // đèn đứng: chỉ chân đèn chiếm chỗ, cần đèn vươn trên cao
      ds.push({ id: s.id, rong: p.rong_cm || 200, l: hv.l, r: hv.r, uu: UU[lm] || 0 });
    });
    ds.sort((a, b) => b.uu - a.uu);
    const daDat = [];
    ds.forEach(d => {
      const cung = daDat.filter(e => Math.max(e.rong, d.rong) / Math.min(e.rong, d.rong) < 1.12); // cùng độ sâu
      const de = dx => cung.reduce((t, e) => t + Math.max(0, Math.min(e.r, d.r + dx) - Math.max(e.l, d.l + dx) - 0.15 * Math.min(e.r - e.l, d.r - d.l)), 0);
      const minDx = Math.min(0, 1 - d.l), maxDx = Math.max(0, 99 - d.r); // không đẩy ra ngoài khung (món vốn tràn mép thì giữ)
      let dx = 0;
      if (de(0) > 0) { // thử sát trái/phải từng món cùng độ sâu → chọn chỗ không đè gần chỗ cũ nhất; không có thì chỗ đè ít nhất
        const thu = [0];
        cung.forEach(e => thu.push(e.l - 1 - d.r, e.r + 1 - d.l));
        const ung = thu.map(x => Math.min(maxDx, Math.max(minDx, x))).map(x => ({ x, de: de(x) }))
          .sort((a, b) => (a.de > 0.01) - (b.de > 0.01) || (a.de > 0.01 ? a.de - b.de : Math.abs(a.x) - Math.abs(b.x)));
        dx = ung[0].x;
      }
      if (Math.abs(dx) > 0.2) lech[d.id] = dx;
      daDat.push({ rong: d.rong, l: d.l + dx, r: d.r + dx });
    });
  };

  // ── GIỮ RỒI KÉO (03/12/2026, anh yêu cầu): giữ ~0,4 giây trên cây/món → nhấc lên, kéo tới đâu cũng được trong khung.
  // Chạm nhanh vẫn mở khay chọn món như cũ. Kéo xong lưu v.vt (trên máy khách) rồi vẽ lại. ──
  let dangKeo = null, boClick = false;
  // 03/12/2026 (anh: "ghế đẩu, kệ dùng để chậu cây hoặc phụ kiện"): thả cây/thiết bị/phụ kiện GẦN mặt kệ → tự ngồi lên ô trống
  // của kệ (hết chỗ thì đứng yên như kéo thường). Nhấc món đang ở trên kệ ra chỗ khác → xuống sàn, vào ô trống cùng loại.
  const thaLenKe = (g, s, v, nx, ny) => {
    const o = bay().o, m = MON[v.ma];
    if (m && (m.treo || m.loai === 'ke' || m.loai === 'den')) return false; // 07/12/2026: xét theo món, không theo ô
    const gan = dsO(g).filter(q => q.trenKe && (!o[q.id] || q.id === s.id))
      .map(q => ({ q, d: Math.hypot(q.x - nx, (q.y - ny) * 1.3) })).filter(t => t.d < 10).sort((a, b) => a.d - b.d)[0];
    if (gan) {
      if (gan.q.id === s.id) { delete v.vt; return true; }
      const v2 = Object.assign({}, v); delete v2.vt; delete o[s.id]; o[gan.q.id] = v2; chon = null; return true;
    }
    if (s.trenKe) { // nhấc từ kệ xuống sàn
      const loai = loaiMon(v), dich = g.o.find(q => q.loai === loai && !o[q.id]) || g.o.find(q => !o[q.id]); // ô trống cùng loại, không có thì ô trống bất kỳ
      if (dich) { const v2 = Object.assign({}, v, { vt: { x: Math.round(nx * 10) / 10, y: Math.round(ny * 10) / 10 } }); delete o[s.id]; o[dich.id] = v2; chon = null; }
      return true; // hết ô trống cùng loại → giữ nguyên trên kệ
    }
    return false;
  };
  const ganKeo = (canh, g, nhom, v, p, s) => {
    const pc = g.phoi_canh || {};
    nhom.forEach(el => el.addEventListener('pointerdown', e => {
      if (e.button > 0 || dangKeo) return;
      const x0 = e.clientX, y0 = e.clientY, id = e.pointerId;
      let hen = setTimeout(batDau, 380);
      const thoiCho = () => { clearTimeout(hen); window.removeEventListener('pointermove', thu); window.removeEventListener('pointerup', thoiCho); window.removeEventListener('pointercancel', thoiCho); };
      const thu = ev => { if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > 10) thoiCho(); };
      window.addEventListener('pointermove', thu); window.addEventListener('pointerup', thoiCho); window.addEventListener('pointercancel', thoiCho);
      function batDau() {
        thoiCho();
        const r = canh.getBoundingClientRect();
        const fx = r.left + p.x / 100 * r.width, fy = r.top + p.y / 100 * r.height;
        nhom.forEach(n => { const b = n.getBoundingClientRect(); n.style.transformOrigin = (fx - b.left) + 'px ' + (fy - b.top) + 'px'; n.classList.add('gc-keo'); });
        try { el.setPointerCapture(id); } catch (er) { /* bỏ qua */ }
        dangKeo = { nx: p.x, ny: p.y };
        if (navigator.vibrate) navigator.vibrate(15);
        const keo = ev => {
          if (ev.pointerId !== id) return;
          const nx = Math.min(97, Math.max(3, p.x + (ev.clientX - x0) / r.width * 100));
          let ny = p.treo ? p.y : p.y + (ev.clientY - y0) / r.height * 100;
          const ry = ny; // chỗ ngón tay thật (chưa chặn theo mép sàn) – để nhận ra đang thả lên tầng kệ cao
          ny = Math.min(100, Math.max(p.san ? (pc.san_tu || 0) : 8, ny));
          const k = p.san && pc.chan_troi !== undefined ? (ny - pc.chan_troi) / (p.y - pc.chan_troi) : 1;
          const dx = (nx - p.x) / 100 * r.width, dy = (ny - p.y) / 100 * r.height;
          nhom.forEach(n => { n.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')' + (n.classList.contains('gc-lat') ? ' scaleX(-1)' : ''); });
          dangKeo = { nx, ny, ry };
        };
        const tha = ev => {
          if (ev.pointerId !== id) return;
          window.removeEventListener('pointermove', keo); window.removeEventListener('pointerup', tha); window.removeEventListener('pointercancel', tha);
          if (!(s && thaLenKe(g, s, v, dangKeo.nx, dangKeo.ry !== undefined ? dangKeo.ry : dangKeo.ny))) v.vt = { x: Math.round(dangKeo.nx * 10) / 10, y: Math.round(dangKeo.ny * 10) / 10 };
          dangKeo = null; boClick = true; setTimeout(() => { boClick = false; }, 450);
          ve();
        };
        window.addEventListener('pointermove', keo); window.addEventListener('pointerup', tha); window.addEventListener('pointercancel', tha);
      }
    }));
  };

  // ── Vẽ toàn màn ──
  const ve = () => {
    const g = gocHien(), o = bay().o, ms = mucSang(g);
    const canh = h('div', { class: 'gc-canh' });
    const lopNen = ['url("/hinh/game/' + g.hinh + '")'];
    if (g.canh_mua) lopNen.push('url("/hinh/game/nen-' + (bay().mua && sao >= J.sao_doi_mua ? bay().mua : muaTheoThang()) + '.webp") center top / 100% auto no-repeat');
    canh.style.background = lopNen.join(', ');
    canh.style.backgroundSize = g.canh_mua ? '100% 100%, 100% auto' : '100% 100%';

    tinhLech(g);
    const hopMon = {}, oTrong = []; // khung phần có vật của từng món đã đặt (cho thanh chỉnh + dời dấu ＋ khỏi chỗ có đồ)
    const chonMon = (s, ao) => () => { if (boClick) return; if (ao) { moBangAo(); return; } chon = chon === s.id ? null : s.id; ve(); };
    dsO(g).forEach(s => {
      const v = o[s.id];
      if (!v) { oTrong.push(s); return; }
      if (v.ao && !coGame) return; // cây ảo chỉ hiện khi mở từ trang game ẩn (Bước 6); ô vẫn giữ chỗ, không ghi đè
      const lat = v.lat ? ' gc-lat' : '', co = coV(v);
      if (nd.cay[v.ma]) { // cây (ở ô cây hoặc trên kệ); món khác (thiết bị/phụ kiện, kể cả đặt trên kệ) vẽ ở nhánh dưới
        const p = viTri(g, s, v);
        const nhom = [], kc = kichCay(v.ma), wc = rongPhanTram(kc, p) * co;
        const hg = hinhGoc(v), lat = hg.lat ? ' gc-lat' : '', fCay = hg.f; // hình + chiều lật theo góc xoay (v.goc) của cây
        // bóng dưới chân chậu (có dĩa lót thì bóng theo dĩa)
        // 03/12/2026 (anh báo chậu không lồng vào dĩa): dĩa hạ xuống để đáy chậu nằm ở lòng dĩa (độ cao 'long' của hình dĩa),
        // rồi vẽ lại thành dĩa phía trước (từ 'vien_truoc' trở xuống) đè lên chân chậu → chậu ngồi TRONG dĩa.
        const DL = J.dia_lot, dw = wc * DL.w, dy = p.y + ((DL.day || 0.8) - (DL.long || 0.58)) * dw / GC_TL;
        nhom.push(v.dia ? veBong(DL.hinh, hg.lat, p.x, dy, dw, p.z - 1) : veBong(fCay, hg.lat, p.x, p.y, wc, p.z - 1));
        if (v.dia) nhom.push(anh('/hinh/game/' + DL.hinh, p.x, dy, dw, DL.day, p.z, lat));
        const ch = J.chau.find(c => c.ma === v.chau);
        const yCay = p.y - (ch && ch.nang ? ch.nang * wc / GC_TL : 0); // chậu cao hơn (chậu tự tưới) → nâng cây cho mặt đất ngang miệng chậu
        nhom.push(anh(fCay, p.x, yCay, wc, kc.day || 0.96, p.z + 1, lat));
        hopMon[s.id] = hopVat(fCay, hg.lat, p.x, yCay, wc, kc.day || 0.96);
        hopMon[s.id].b = Math.max(hopMon[s.id].b, p.y);
        if (ch && ch.phu) { // chậu nhựa phủ đúng chậu gốm (rộng phu_w, cao phu_h theo cạnh hình cây)
          const pw = wc * ch.phu_w, ph = (ch.phu_h ? wc * ch.phu_h : pw) / GC_TL;
          const el = h('img', { class: 'gc-mon gc-phu' + lat, src: '/hinh/game/' + ch.phu, alt: '', decoding: 'async', draggable: 'false' });
          el.style.cssText = 'left:' + (p.x - pw / 2) + '%;width:' + pw + '%;height:' + ph + '%;bottom:' + (100 - p.y - (1 - (ch.phu_day || 1)) * ph) + '%;z-index:' + (p.z + 1);
          nhom.push(el);
          // 03/12/2026 (anh báo chậu đè lên cây): vẽ lại LỚP LÁ (hình cây đã bỏ chậu gốm + đất: hinh/game/la-*.webp) đè lên vỏ chậu mới
          // → lá rủ phía trước chậu vẫn hiện, chỉ chậu gốm cũ bị che.
          nhom.push(anh(fCay.replace('/cay-', '/la-'), p.x, yCay, wc, kc.day || 0.96, p.z + 3, 'gc-la' + lat));
        }
        if (v.dia) { // thành dĩa phía trước
          const cat = DL.vien_truoc || 0.6, vt = anh('/hinh/game/' + DL.hinh, p.x, dy, dw, DL.day, p.z + 2, 'gc-dia-truoc' + lat);
          vt.style.clipPath = 'inset(' + (cat * 100) + '% 0 0 0)'; vt.dataset.cat = cat;
          nhom.push(vt);
        }
        const tt = (J.cay_hop[v.ma] || [])[ms - 1];
        const dau = h('span', { class: 'gc-dau ' + tt }, tt === 'hop' ? '✓' : tt === 'tam' ? '!' : '⚠️');
        dau.style.cssText = 'left:' + (p.x + wc * 0.2) + '%;bottom:' + (100 - yCay + wc / GC_TL * 0.32) + '%;z-index:' + (p.z + 4);
        nhom.push(dau);
        // Cây ảo: nhãn "Cây ảo của bạn", màu theo sức khỏe, bong bóng 💧 khi hôm nay chưa chăm; chạm → bảng chăm (không mở khay, không bỏ ra)
        const ao = v.ao && coGame && gmDoc();
        if (ao) {
          nhom.filter(el => el.tagName === 'IMG' && /\/(cay|la)-/.test(el.src)).forEach(x => x.classList.add('gc-ao', 'gm-sk-' + gmMucSk(ao))); // cả lớp lá
          const cao = wc / GC_TL * 0.9;
          const nhan = h('span', { class: 'gc-nhan-ao' }, gd.nhan_cay_ao);
          nhan.style.cssText = 'left:' + p.x + '%;bottom:' + Math.min(96, 100 - yCay + cao) + '%;z-index:' + (p.z + 4);
          nhom.push(nhan);
          if (!ao.hn.xong) {
            const giot = h('span', { class: 'gc-giot-ao' }, '💧');
            giot.style.cssText = 'left:' + (p.x - wc * 0.22) + '%;bottom:' + (100 - yCay + cao * 0.7) + '%;z-index:' + (p.z + 4);
            nhom.push(giot);
          }
        }
        nhom.forEach(el => { el.onclick = chonMon(s, ao); el.dataset.o = s.id; canh.append(el); });
        ganKeo(canh, g, nhom, v, p, s);
        return;
      }
      const m = MON[v.ma]; if (!m) return;
      const p = viTri(g, s, v, m);
      const hm = hinhMonGoc(m, v), lt = hm.lat, latM = lt ? ' gc-lat' : ''; // hình + chiều lật theo góc xoay (món có goc_mon) hoặc v.lat
      const w = rongPhanTram(m, p) * co, f = hm.f;
      const tren = m.treo ? -(m.dinh || 0) * w / GC_TL : p.y + (1 - (m.day || 1)) * w / GC_TL - w / GC_TL; // mép trên hình
      const el = m.treo ? h('img', { class: 'gc-mon' + latM, src: f, alt: '', draggable: 'false' }) : anh(f, p.x, p.y, w, m.day, p.z, latM);
      if (m.treo) el.style.cssText = 'left:' + (p.x - w / 2) + '%;width:' + w + '%;top:' + tren + '%;z-index:' + p.z;
      const nhom = [el];
      if (!m.treo) nhom.unshift(veBong(f, lt, p.x, p.y, w, p.z - 1));
      // đèn: nón sáng vàng xuống mặt đặt – đèn đứng/đèn bàn: chỗ đặt đèn; đèn thả: sàn dưới ô cây 1
      if (m.bong_den) {
        const c1 = treoTai(g, s); // đèn thả ở ô đèn: sàn dưới ô cây 1; ở ô khác: mặt đặt của chính ô đó (07/12/2026)
        veAnhSang(m, lt, p.x, tren, w, m.treo ? (c1 ? c1.y : 95) : p.y, p.z - 1, (m.bong_goc || {})[hm.g]).forEach(x => { x.dataset.o = s.id; canh.append(x); });
      }
      hopMon[s.id] = hopVat(f, lt, p.x, p.y, w, m.day, m.treo ? tren : undefined);
      nhom.forEach(x => { x.onclick = chonMon(s); x.dataset.o = s.id; canh.append(x); });
      ganKeo(canh, g, nhom, v, p, s);
    });
    // Dấu ＋ của ô trống: nằm đè lên món đã đặt thì dời sang bên cạnh cho dễ thấy, dễ bấm
    const trungMon = (x, y) => Object.values(hopMon).some(b => x > b.l - 2 && x < b.r + 2 && y > b.t - 2 && y < b.b + 2);
    oTrong.forEach(s => {
      let x = s.x, y = s.y - (s.loai === 'den' ? 14 : 5);
      if (trungMon(x, y)) {
        const thu = [[8, 0], [-8, 0], [15, 0], [-15, 0], [0, -9], [22, 0], [-22, 0], [8, -9], [-8, -9]]
          .map(([dx, dy]) => [x + dx, y + dy]).find(([a, b]) => a > 6 && a < 94 && b > 6 && !trungMon(a, b));
        if (thu) [x, y] = thu;
      }
      const nut = h('button', { class: 'gc-cong', type: 'button', 'aria-label': C.o[s.loai] }, '＋');
      nut.style.cssText = 'left:' + x + '%;top:' + y + '%;z-index:' + (s.z + 500);
      nut.dataset.o = s.id;
      nut.onclick = () => { chon = null; moKhay(s); };
      canh.append(nut);
    });
    // Thanh chỉnh của món đang chọn: ➖ cỡ ➕ · 🔄 xoay mặt · ✏️ đổi món
    const sChon = chon && o[chon] && dsO(g).find(q => q.id === chon), bChon = chon && hopMon[chon];
    if (sChon && bChon) {
      const v = o[chon];
      canh.querySelectorAll('[data-o="' + chon + '"]').forEach(x => { if (x.tagName === 'IMG') x.classList.add('gc-dang-chon'); });
      const doiCo = d => e => { e.stopPropagation(); v.co = Math.round(Math.min(CO_MAX, Math.max(CO_MIN, coV(v) + d)) * 10) / 10; if (v.co === 1) delete v.co; ve(); };
      const nutCu = (chu, nhan, bam, tat) => { const b = h('button', { type: 'button', 'aria-label': nhan }, chu); b.onclick = bam; if (tat) b.disabled = true; return b; };
      const thanh = h('div', { class: 'gc-cong-cu' },
        nutCu('➖', C.cu_nho || 'Nhỏ lại', doiCo(-0.1), coV(v) <= CO_MIN),
        h('span', {}, (C.cu_co || 'Cỡ') + ' ' + Math.round(coV(v) * 100) + '%'),
        nutCu('➕', C.cu_to || 'To lên', doiCo(0.1), coV(v) >= CO_MAX),
        nutCu(C.cu_xoay || '🔄', C.cu_xoay_nhan || 'Xoay mặt', e => {
          e.stopPropagation();
          if (nd.cay[v.ma] && gocCoHinh(v.ma)) { // cây nhiều góc: xoay tiếp 45° (hết vòng 315° thì về 0°)
            v.goc = gocKe(v); if (!v.goc) delete v.goc; delete v.lat;
            const g2 = gocKe(v), h2 = hinhGoc(Object.assign({}, v, { goc: g2 })).f; nap(h2); nap(h2.replace('/cay-', '/la-'));
            quayGoc = true;
          } else if (MON[v.ma] && gocCoHinh(v.ma)) { // thiết bị nhiều góc: xoay tiếp 45°
            v.goc = gocKe(v); if (!v.goc) delete v.goc; delete v.lat;
            nap(hinhMonGoc(MON[v.ma], Object.assign({}, v, { goc: gocKe(v) })).f);
            quayGoc = true;
          } else { v.lat = !v.lat; if (!v.lat) delete v.lat; quayGoc = false; }
          quay = chon; ve();
        }),
        nutCu(C.cu_doi || '✏️', C.cu_doi_nhan || 'Đổi món', e => { e.stopPropagation(); const s0 = sChon; chon = null; ve(); moKhay(s0); }));
      thanh.onclick = e => e.stopPropagation();
      thanh.style.cssText = 'left:' + Math.min(78, Math.max(22, (bChon.l + bChon.r) / 2)) + '%;' + (bChon.t > 14 ? 'top:' + (bChon.t - 1) + '%;transform:translate(-50%,-100%)' : 'top:' + Math.min(88, bChon.b + 1) + '%;transform:translateX(-50%)');
      canh.append(thanh);
    }
    canh.onclick = e => { if (chon && e.target === canh) { chon = null; ve(); } }; // chạm chỗ trống → đóng thanh chỉnh
    canh.addEventListener('touchmove', e => { if (dangKeo) e.preventDefault(); }, { passive: false });
    canh.addEventListener('contextmenu', e => e.preventDefault());

    // Nhắc ánh sáng cho từng cây trong góc (nguyên văn dòng ☀️ của cay.json + nguồn)
    const nhac = h('div', { class: 'gc-nhac' });
    const daNhac = {};
    dsO(g).forEach(s => {
      const v = o[s.id];
      if (!v || !nd.cay[v.ma] || daNhac[v.ma]) return; // cây đặt ở ô nào cũng được nhắc (07/12/2026)
      daNhac[v.ma] = 1;
      const tt = (J.cay_hop[v.ma] || [])[ms - 1] || 'hop';
      const ten = gcTenCay(nd, v.ma), dong = gcBoBieuTuong(gcDong(nd, v.ma, '☀️'));
      const the = h('div', { class: 'gc-the ' + tt }, h('p', {}, gcThay(C[tt], { ten, dong, sang: J.muc_sang[ms] })));
      if (tt !== 'hop') the.append(h('p', { class: 'nho' }, C.nguon + ' ', ...(nd.cay[v.ma].nguon || []).map((n, i) => [i ? ' · ' : '', h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)])));
      nhac.append(the);
    });

    const chips = h('div', { class: 'gc-chips' }, J.goc.map(x => {
      const b = h('button', { type: 'button', class: 'gc-chip' + (x.ma === st.goc ? ' dang' : '') }, x.ten);
      b.onclick = () => { st.goc = x.ma; chon = null; gcGhi(st); ve(); };
      return b;
    }));

    const phan = [
      h('div', { class: 'gc-dau-trang' }, h('button', { class: 'nut phu gc-ve', type: 'button', onclick: quayLai }, C.ve), h('h2', {}, C.tieu_de)),
      h('p', { class: 'nho' }, C.huong_dan), chips,
      h('p', { class: 'gc-sang' }, gcThay(C.muc_sang, { sang: J.muc_sang[ms] })),
      coDen(o) && g.sang <= 2 ? h('p', { class: 'nho gc-den' }, C.den_nang, ' ', h('a', { href: J.nguon_den.link, target: '_blank', rel: 'noopener' }, J.nguon_den.ten)) : '',
      canh];
    // Cây ảo (03/12/2026): chưa nuôi → dải mời nhận nuôi (đặt vào ô cây trống của góc đang xem); đã nuôi → nút "Chăm cây ảo"
    if (coGame) {
      capNhatChoDung();
      const sAo = gmDoc();
      if (!sAo) {
        const tbAo = h('p', { class: 'gc-tb', hidden: '' });
        phan.splice(phan.length - 1, 0, h('section', { class: 'gc-ao-moi' }, h('p', {}, gd.gioi_thieu),
          h('button', { class: 'nut', type: 'button', onclick: () => {
            if (!datAo(st.goc)) { tbAo.textContent = gd.het_cho; tbAo.hidden = false; return; }
            gmNhanNuoi(gd); ve(); moBangAo();
          } }, gd.nut_bat_dau), tbAo));
      } else if (timAo()) {
        phan.push(h('button', { class: 'nut gc-cham-ao' + (sAo.hn.xong ? ' phu' : ''), type: 'button', onclick: moBangAo }, gd.nut_cham_cay));
      }
    }
    if (Object.keys(o).length) phan.push(h('p', { class: 'nho gc-keo-hd' }, C.huong_dan_keo, C.huong_dan_chinh ? ' ' + C.huong_dan_chinh : ''));
    if (Object.keys(o).some(k => o[k] && o[k].vt)) phan.push(h('button', { class: 'nut phu gc-xep-lai', type: 'button', onclick: () => { Object.keys(o).forEach(k => { if (o[k]) delete o[k].vt; }); ve(); } }, C.xep_lai));
    phan.push(nhac);

    if (g.canh_mua) phan.push(veMua());
    phan.push(h('button', { class: 'nut', type: 'button', onclick: luuAnh }, C.luu_anh));
    if (J.bao_gia_bat || gcChuShop()) phan.push(veBaoGia());
    if (J.gia_dk) { try { phan.push(veGiaDuKien(J.gia_dk)); } catch (e) { /* thẻ đợt mở bán lỗi thì bỏ, không chặn Góc cây */ } }
    phan.push(h('p', { class: 'nho gc-nguon' }, C.nguon_hinh));
    than.replaceChildren(...phan);
    gcGhi(st);
    const cu = than.querySelector('.gc-cong-cu'); // thanh chỉnh không lòi ra ngoài khung cảnh
    if (cu) {
      const kc = cu.parentElement.getBoundingClientRect(), b = cu.getBoundingClientRect();
      const d = b.left < kc.left + 4 ? kc.left + 4 - b.left : b.right > kc.right - 4 ? kc.right - 4 - b.right : 0;
      if (d) cu.style.marginLeft = d + 'px';
    }
    // vừa bấm 🔄: quay nửa vòng kiểu 3D từ mặt cũ sang mặt mới (2 lần = đủ 1 vòng)
    if (quay) {
      const id = quay; quay = null;
      if (!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches))
        than.querySelectorAll('.gc-canh img[data-o="' + id + '"]').forEach(x => {
          const l = x.classList.contains('gc-lat') ? ' scaleX(-1)' : '';
          if (x.animate) x.animate([{ transform: 'perspective(700px) rotateY(' + (quayGoc ? -45 : -180) + 'deg)' + l }, { transform: 'perspective(700px) rotateY(0deg)' + l }], { duration: quayGoc ? 380 : 650, easing: 'ease-in-out' });
        });
    }
  };

  // ── Cảnh mùa ngoài cửa sổ: mùa theo tháng luôn có; tự chọn mùa cần J.sao_doi_mua sao ──
  const veMua = () => {
    const mo = sao >= J.sao_doi_mua;
    const ten = { xuan: '🌸 Xuân', he: '☀️ Hè', thu: '🍂 Thu', dong: '🌧️ Đông' };
    const khung = h('div', { class: 'gc-mua' }, h('b', {}, C.canh_mua));
    if (!mo) { khung.append(h('p', { class: 'nho' }, gcThay(C.mua_khoa, { n: J.sao_doi_mua }))); return khung; }
    const dang = bay().mua || muaTheoThang();
    khung.append(h('div', { class: 'gc-chips' }, Object.keys(ten).map(m => {
      const b = h('button', { type: 'button', class: 'gc-chip' + (m === dang ? ' dang' : '') }, ten[m]);
      b.onclick = () => { bay().mua = m; ve(); };
      return b;
    })));
    return khung;
  };

  // ── Khay chọn món cho 1 ô ──
  // 07/12/2026 (anh duyệt): hàng nút chuyển loại ở đầu khay – mở sẵn ở loại của món đang đặt, chưa có món thì loại của ô (json).
  // Ô trên kệ chỉ có Cây · Chậu & phụ kiện · Thiết bị (không đặt kệ/đèn lên kệ).
  const LOAI_KHAY = ['cay', 'pk', 'ke', 'den', 'tb'];
  const TEN_LOAI = { cay: 'Cây', pk: 'Chậu & phụ kiện', ke: 'Kệ', den: 'Đèn', tb: 'Thiết bị' };
  const moKhay = s => {
    const o = bay().o, g = gocHien();
    const dsLoai = s.trenKe ? ['cay', 'pk', 'tb'] : LOAI_KHAY;
    let tab = loaiMon(o[s.id]) || s.loai;
    if (!dsLoai.includes(tab)) tab = dsLoai[0];
    const lop = h('div', { class: 'gc-khay-nen' });
    const khay = h('div', { class: 'gc-khay' });
    lop.append(khay);
    const xong = () => { lop.remove(); ve(); };
    lop.onclick = e => { if (e.target === lop) xong(); };
    const ve2 = () => {
      const v2 = o[s.id];
      const ds = h('div', { class: 'gc-luoi' });
      const oMon = (ma, ten, hinh, shop, can, chon, bam, moPhong, canBan) => {
        const khoa = can > sao;
        const b = h('button', { type: 'button', class: 'gc-o' + (chon ? ' chon' : '') + (khoa ? ' khoa' : '') + (canBan ? ' can-ban' : '') },
          h('img', { src: hinh, alt: '', loading: 'lazy' }), h('span', {}, ten),
          khoa ? h('em', {}, gcThay(C.khoa, { n: can })) : canBan ? h('em', { class: 'can-ban' }, C.can_ban || 'Cần đặt trên bàn')
            : shop ? h('em', { class: 'shop' }, C.nhan_shop) : '');
        b.onclick = () => {
          if (khoa) { thongBao(gcThay(C.khoa_giai_thich, { n: sao })); return; }
          if (canBan) { thongBao(C.can_ban_giai_thich || C.can_ban || 'Cần đặt trên bàn'); return; }
          bam();
          if (moPhong) thongBao(phanBon());
        };
        ds.append(b);
      };
      if (tab === 'cay') {
        CAY.forEach(k => oMon(k, gcTenCay(nd, k), hinhCay(k), true, 0, v2 && v2.ma === k, () => {
          const cu = v2 && nd.cay[v2.ma] ? v2 : null; // đổi cây → giữ chậu, dĩa, chỗ kéo, cỡ như cũ; món khác đổi sang cây thì bắt đầu mới
          if (laKe(v2)) boTren(o, s.id);
          o[s.id] = Object.assign({ chau: 'chau-gom', dia: false }, cu || {}, { ma: k }); ve2();
          if (typeof pbPhieu === 'function') pbPhieu('bay_cay'); // đo phễu: đặt ≥1 cây vào góc
        }));
      } else {
        J.mon.filter(m => m.loai === tab).forEach(m => oMon(m.ma, m.ten, '/hinh/game/' + m.hinh, m.shop, m.sao || 0, v2 && v2.ma === m.ma,
          () => {
            const cuKe = laKe(v2);
            o[s.id] = { ma: m.ma };
            if (m.loai === 'ke') boTren(o, s.id, (m.tren || []).length); else if (cuKe) boTren(o, s.id);
            if (!m.mo_phong) xong(); else ve2();
          }, m.mo_phong, m.dat === 'ban' && !coBan(g, s)));
      }
      const tabs = h('div', { class: 'gc-chips gc-tab-loai', role: 'tablist' }, dsLoai.map(l => {
        const b = h('button', { type: 'button', role: 'tab', 'aria-selected': String(l === tab), class: 'gc-chip' + (l === tab ? ' dang' : '') }, (C.loai_nut || {})[l] || TEN_LOAI[l]);
        b.onclick = () => { if (tab === l) return; tab = l; ve2(); };
        return b;
      }));
      const phan = [tabs, h('h3', {}, C.o[tab]), ds];
      if (tab === 'cay' && v2 && nd.cay[v2.ma]) { // chậu/dĩa chỉ cho cây
        const hang = (nhan, lua) => h('div', { class: 'gc-hang' }, h('b', {}, nhan), h('div', { class: 'gc-chips' }, lua));
        phan.push(hang(C.chau, J.chau.map(c => {
          const b = h('button', { type: 'button', class: 'gc-chip' + (v2.chau === c.ma ? ' dang' : '') }, c.ten);
          b.onclick = () => { v2.chau = c.ma; ve2(); };
          return b;
        })));
        phan.push(hang(C.dia_lot, [[true, C.co], [false, C.khong]].map(([g, t]) => {
          const b = h('button', { type: 'button', class: 'gc-chip' + (!!v2.dia === g ? ' dang' : '') }, t);
          b.onclick = () => { v2.dia = g; ve2(); };
          return b;
        })));
      }
      const tb = h('p', { class: 'gc-tb', hidden: '' });
      phan.push(tb);
      const nut = h('div', { class: 'gc-hai-nut' });
      if (v2) nut.append(h('button', { class: 'nut phu', type: 'button', onclick: () => { if (laKe(o[s.id])) boTren(o, s.id); delete o[s.id]; xong(); } }, C.bo_ra));
      nut.append(h('button', { class: 'nut', type: 'button', onclick: xong }, C.xong));
      phan.push(nut);
      khay.replaceChildren(...phan);
      function thongBao(t) { tb.textContent = t; tb.hidden = false; }
    };
    ve2();
    document.body.append(lop);
  };

  const phanBon = () => {
    const o = bay().o;
    const k = Object.keys(o).map(id => o[id]).find(v => v && nd.cay[v.ma]);
    if (!k) return C.phan_bon_chung;
    return gcThay(C.phan_bon, { ten: gcTenCay(nd, k.ma), dong: gcBoBieuTuong(gcDong(nd, k.ma, '🧪')) });
  };

  // ── Danh sách món "Có ở shop" của góc đang bày (cho tin báo giá) ──
  const monShop = () => {
    const o = bay().o, dem = {};
    const them = ma => { dem[ma] = (dem[ma] || 0) + 1; };
    Object.keys(o).forEach(id => {
      const v = o[id]; if (!v || v.ao) return; // cây ảo không vào báo giá
      if (chaTren(id) && !laKe(o[chaTren(id)])) return; // món trên kệ đã bỏ ra: không tính (07/12/2026: kệ ở ô nào cũng được)
      if (nd.cay[v.ma]) {
        them(v.ma);
        const ch = J.chau.find(c => c.ma === v.chau); if (ch && ch.shop) them(ch.ma);
        if (v.dia) them(J.dia_lot.ma);
      } else if (MON[v.ma] && MON[v.ma].shop) them(v.ma);
    });
    return Object.keys(dem).map(ma => ({ ma, sl: dem[ma] }));
  };

  const veBaoGia = () => {
    const khung = h('section', { class: 'the gc-bg' });
    const tb = h('p', { class: 'nho', hidden: '' });
    const ds = h('div', {});
    const nap = async () => {
      const r = await goiHam('goc_bao_gia_cua_toi', {}, false).catch(() => null);
      const a = r && r.ok && Array.isArray(r.data) ? r.data : [];
      ds.replaceChildren(...(a.length ? [h('h3', {}, C.bao_gia_ds), ...a.map(x => h('div', { class: 'gc-bg-dong' },
        h('b', {}, '#' + x.id + ' · ' + x.gui_luc), h('p', { class: 'nho' }, x.trang_thai === 'da_tra_loi' ? C.bao_gia_tra_loi + ' ' + x.tra_loi : C.bao_gia_cho)))] : []));
    };
    const nut = h('button', { class: 'nut', type: 'button' }, C.bao_gia);
    nut.onclick = async () => {
      if (typeof pbPhieu === 'function') pbPhieu('bam_bao_gia'); // đo phễu (nút này đang TẮT với khách; chủ shop không tính)
      const mon = monShop();
      tb.hidden = false;
      if (!mon.length) { tb.textContent = C.bao_gia_trong; return; }
      nut.disabled = true;
      const r = await goiHam('gui_goc_bao_gia', { p_goc: st.goc, p_mon: mon }, false).catch(() => null);
      nut.disabled = false;
      const loi = r && r.data && r.data.loi;
      tb.textContent = r && r.ok && r.data && r.data.ok ? C.bao_gia_xong
        : loi === 'qua_nhieu' ? C.bao_gia_qua_nhieu : (loi === 'chua_dang_nhap' || loi === 'chua_co_phien') ? C.bao_gia_kich_hoat : C.bao_gia_loi;
      nap();
    };
    khung.append(nut, tb);
    if (gcChuShop()) khung.append(h('p', { class: 'nho' }, C.chu_shop));
    khung.append(ds);
    nap();
    return khung;
  };

  // ── T2 Thử thị trường (07/12/2026): giá dự kiến + Đăng ký nhận đợt đầu + khảo sát giá (đếm ẩn danh qua pbPhieu) ──
  const veGiaDuKien = G => {
    const dem = (sk, m) => { if (typeof pbPhieu === 'function') pbPhieu(sk, m); };
    const coGia = Array.isArray(G.combo) && G.combo.length > 0; // 21/12/2026: anh chọn ẩn giá đến 15/02/2027 → không có combo thì không vẽ danh sách giá + khảo sát
    const tb = h('p', { class: 'nho', hidden: '' }, G.cam_on || '');
    const huongDan = h('p', { class: 'nho', hidden: '' }, G.dang_ky_huong_dan);
    const dangKy = h('a', { class: 'nut', href: G.messenger, target: '_blank', rel: 'noopener',
      onclick: () => { dem('dang_ky_dot_dau'); huongDan.hidden = false; } }, G.nut_dang_ky);
    const cauDan = G.cau_dan ? h('p', { class: 'nho' }, G.cau_dan) : null; // câu dẫn ngay trên nút
    if (!coGia) {
      return h('section', { class: 'the gdk' },
        h('h3', {}, G.tieu_de), h('p', { class: 'nho' }, G.gioi_thieu),
        ...(cauDan ? [cauDan] : []), dangKy, huongDan);
    }
    const khaoSat = h('div', { class: 'gdk-muc' }, G.combo.map((c, i) => h('button', { class: 'nut phu', type: 'button',
      onclick: () => { dem('khao_sat_gia', i + 1); tb.hidden = false; } }, c.ten + ' · ' + c.gia)));
    return h('section', { class: 'the gdk' },
      h('h3', {}, G.tieu_de), h('p', { class: 'nho' }, G.gioi_thieu),
      h('ul', { class: 'gdk-ds' }, G.combo.map(c => h('li', {}, h('b', {}, c.ten), ' · ' + c.gia))),
      ...(cauDan ? [cauDan] : []), dangKy, huongDan,
      h('p', {}, G.hoi_gia), khaoSat, tb);
  };

  // ── Lưu ảnh: ghép nền + mọi món đang hiện (đúng vị trí trên màn) vào canvas 768 px ──
  const luuAnh = async () => {
    const canh = than.querySelector('.gc-canh');
    if (!canh) return;
    const W = 768, H = Math.round(W * GC_TL), k = W / canh.clientWidth;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    const tai = src => new Promise((ok, loi) => { const i = new Image(); i.onload = () => ok(i); i.onerror = loi; i.src = src; });
    try {
      const g = gocHien();
      if (g.canh_mua) {
        const m = await tai('/hinh/game/nen-' + (bay().mua && sao >= J.sao_doi_mua ? bay().mua : muaTheoThang()) + '.webp');
        x.drawImage(m, 0, 0, W, W * m.height / m.width);
      }
      x.drawImage(await tai('/hinh/game/' + g.hinh), 0, 0, W, H);
      const goc = canh.getBoundingClientRect();
      // 03/12/2026: vẽ theo thứ tự lớp như trên màn – bóng đổ, vùng sáng đèn, rồi hình (hình đã xoay mặt thì lật lại cho đúng)
      const ds = Array.from(canh.querySelectorAll('img.gc-mon, .gc-bong, .gc-vung-sang, .gc-non-sang, .gc-loe-sang'))
        .sort((a, b) => (+a.style.zIndex || 0) - (+b.style.zIndex || 0));
      const elip = (r, mau) => {
        const cx = (r.left - goc.left + r.width / 2) * k, cy = (r.top - goc.top + r.height / 2) * k, rx = r.width / 2 * k, ry = r.height / 2 * k;
        x.save(); x.translate(cx, cy); x.scale(1, ry / rx);
        const gr = x.createRadialGradient(0, 0, 0, 0, 0, rx); mau.forEach(([o, c]) => gr.addColorStop(o, c));
        x.fillStyle = gr; x.beginPath(); x.arc(0, 0, rx, 0, Math.PI * 2); x.fill(); x.restore();
      };
      for (const el of ds) {
        const r = el.getBoundingClientRect();
        if (el.classList.contains('gc-bong')) { elip(r, [[0, 'rgba(40,30,20,.38)'], [0.6, 'rgba(40,30,20,.16)'], [1, 'rgba(40,30,20,0)']]); continue; }
        if (el.classList.contains('gc-vung-sang')) { elip(r, [[0, 'rgba(255,205,90,.5)'], [0.55, 'rgba(255,205,90,.2)'], [1, 'rgba(255,205,90,0)']]); continue; }
        if (el.classList.contains('gc-loe-sang')) { elip(r, [[0, 'rgba(255,240,180,.85)'], [1, 'rgba(255,220,120,0)']]); continue; }
        if (el.classList.contains('gc-non-sang')) {
          const p = (el.dataset.ve || '').split(',').map(Number); if (p.length < 8) continue;
          const X = v => v / 100 * W, Y = v => v / 100 * H;
          const gr = x.createLinearGradient(0, Y(p[1]), 0, Y(p[5]));
          gr.addColorStop(0, 'rgba(255,214,102,.5)'); gr.addColorStop(0.7, 'rgba(255,214,102,.16)'); gr.addColorStop(1, 'rgba(255,214,102,0)');
          x.fillStyle = gr; x.beginPath(); x.moveTo(X(p[0]), Y(p[1])); x.lineTo(X(p[2]), Y(p[3])); x.lineTo(X(p[4]), Y(p[5])); x.lineTo(X(p[6]), Y(p[7])); x.closePath(); x.fill();
          continue;
        }
        const im = await tai(el.getAttribute('src')), L = (r.left - goc.left) * k, T = (r.top - goc.top) * k;
        const cat = +el.dataset.cat || 0, rw = r.width * k, rh = r.height * k; // cat: phần trên bị cắt (thành dĩa phía trước)
        const ve1 = (X, Y) => x.drawImage(im, 0, im.height * cat, im.width, im.height * (1 - cat), X, Y + rh * cat, rw, rh * (1 - cat));
        if (el.classList.contains('gc-lat')) { x.save(); x.translate(L + rw, T); x.scale(-1, 1); ve1(0, 0); x.restore(); }
        else ve1(L, T);
      }
      const chu = C.dong_anh;
      x.font = '600 22px system-ui, -apple-system, "Segoe UI", sans-serif';
      const rw = x.measureText(chu).width + 28;
      x.fillStyle = 'rgba(255,255,255,.88)';
      x.beginPath(); (x.roundRect ? x.roundRect(W - rw - 16, H - 52, rw, 36, 18) : x.rect(W - rw - 16, H - 52, rw, 36)); x.fill();
      x.fillStyle = '#1f5a36'; x.textBaseline = 'middle'; x.fillText(chu, W - rw - 2, H - 34);
      const blob = await new Promise(ok => cv.toBlob(ok, 'image/png'));
      const tep = new File([blob], 'goc-cay-pb-garden-79.png', { type: 'image/png' });
      // 03/12/2026 (lỗi 4 BAO_CAO_LOI_0312): chỉ báo "đã lưu" khi thật sự lưu/chia sẻ được. Khách bấm Hủy → im lặng;
      // máy chặn bảng chia sẻ (vd Safari hết "lượt bấm" vì chờ tải hình) → tự tải file ảnh về máy.
      const taiVe = () => { const a = h('a', { href: URL.createObjectURL(blob), download: tep.name }); document.body.append(a); a.click(); a.remove(); };
      let daLuu = false;
      if (navigator.canShare && navigator.canShare({ files: [tep] })) {
        try { await navigator.share({ files: [tep] }); daLuu = true; } catch (e) { if (!e || e.name !== 'AbortError') { taiVe(); daLuu = true; } }
      } else { taiVe(); daLuu = true; }
      if (!daLuu) return;
      const p = than.querySelector('.gc-luu-xong') || h('p', { class: 'bao xanh gc-luu-xong' }, C.luu_xong);
      canh.after(p);
    } catch (e) { /* lỗi tải hình: bỏ qua */ }
  };

  ve();
  if (opts.cham && coGame && gmDoc() && timAo()) moBangAo(); // trang game bấm "Chăm cây ảo" → mở luôn bảng chăm
}

let _gcKieu = false;
function gcKieu() {
  if (_gcKieu) return; _gcKieu = true;
  document.head.append(h('style', {}, `
html.gc-mo, html.gc-mo body { overflow: hidden; }
.gc-ao-moi { background: #fff; border: 2px solid var(--ok, #2e7d32); border-radius: 16px; padding: 10px 12px; margin: 8px 0; display: grid; gap: 8px; }
.gc-ao-moi p { margin: 0; }
.gc-nhan-ao { position: absolute; transform: translateX(-50%); background: rgba(255,255,255,.92); color: var(--xanh-dam, #1f5a36); font-size: 11.5px; font-weight: 800; border-radius: 99px; padding: 2px 8px; white-space: nowrap; box-shadow: 0 1px 4px rgba(0,0,0,.2); cursor: pointer; }
.gc-giot-ao { position: absolute; transform: translateX(-50%); font-size: 22px; filter: drop-shadow(0 1px 2px rgba(0,0,0,.3)); animation: gc-giot-nhun 1.4s ease-in-out infinite; cursor: pointer; }
@keyframes gc-giot-nhun { 0%, 100% { transform: translate(-50%, 0); } 50% { transform: translate(-50%, -6px); } }
.gc-mon.gc-ao.gm-sk-met { filter: saturate(.8) brightness(.97); }
.gc-mon.gc-ao.gm-sk-yeu { filter: saturate(.55) brightness(.93); }
.gc-cham-ao { margin-top: 8px; }
@media (prefers-reduced-motion: reduce) { .gc-giot-ao { animation: none; } }
.gc-lop { position: fixed; inset: 0; z-index: 70; background: var(--nen, #f6f8f3); overflow-y: auto; -webkit-overflow-scrolling: touch; }
.gc-than { max-width: 520px; margin: 0 auto; padding: 12px 14px 40px; }
.gc-dau-trang { display: flex; align-items: center; gap: 10px; }
.gc-dau-trang h2 { margin: 0; font-size: 20px; }
.gc-ve { width: auto; padding: 6px 12px; margin: 0; flex: none; white-space: nowrap; }
.gc-chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0; }
.gc-chip { border: 1.5px solid var(--vien, #dfe6da); background: #fff; border-radius: 99px; padding: 6px 14px; min-height: 44px; display: inline-flex; align-items: center; font-size: 14px; cursor: pointer; color: inherit; font-family: inherit; }
.gc-chip.dang { border-color: var(--xanh, #2e8b57); background: var(--ok-nen, #e7f5ea); color: var(--xanh-dam, #1f5a36); font-weight: 700; }
.gc-sang { font-weight: 700; color: var(--xanh-dam, #1f5a36); margin: 6px 0 2px; }
.gc-den { margin: 2px 0 6px; }
.gc-canh { position: relative; width: 100%; aspect-ratio: 768 / 1029; border-radius: 18px; overflow: hidden; background-color: #eef6ea; margin: 8px 0; user-select: none; -webkit-user-select: none; }
.gc-mon { position: absolute; height: auto; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.gc-canh img, .gc-canh span { -webkit-touch-callout: none; -webkit-user-drag: none; }
.gc-keo { z-index: 900 !important; filter: drop-shadow(0 10px 10px rgba(0,0,0,.28)); cursor: grabbing; transition: none; }
.gc-mon { filter: drop-shadow(0 1px 1.5px rgba(0,0,0,.16)); }
.gc-lat { transform: scaleX(-1); }
.gc-bong, .gc-non-sang, .gc-vung-sang, .gc-loe-sang { position: absolute; pointer-events: none; }
.gc-bong { border-radius: 50%; background: radial-gradient(closest-side, rgba(40,30,20,.38), rgba(40,30,20,.16) 60%, rgba(40,30,20,0)); }
.gc-non-sang { background: linear-gradient(to bottom, rgba(255,214,102,.5), rgba(255,214,102,.16) 70%, rgba(255,214,102,0)); filter: blur(1.5px); }
.gc-vung-sang { border-radius: 50%; background: radial-gradient(closest-side, rgba(255,205,90,.5), rgba(255,205,90,.2) 55%, rgba(255,205,90,0)); }
.gc-loe-sang { border-radius: 50%; background: radial-gradient(closest-side, rgba(255,240,180,.85), rgba(255,220,120,0)); }
.gc-mon.gc-dang-chon { filter: drop-shadow(0 0 2px #fff) drop-shadow(0 0 5px rgba(79,168,46,.95)); }
.gc-cong-cu { position: absolute; z-index: 950; display: flex; align-items: center; gap: 4px; background: rgba(255,255,255,.97); border-radius: 99px; padding: 4px 6px; box-shadow: 0 3px 12px rgba(0,0,0,.25); white-space: nowrap; }
.gc-cong-cu button { width: 44px; height: 44px; border-radius: 50%; border: 1.5px solid var(--vien, #dfe6da); background: #fff; font-size: 16px; padding: 0; cursor: pointer; font-family: inherit; line-height: 1; }
.gc-cong-cu button:disabled { opacity: .35; }
.gc-cong-cu span { font-size: 12.5px; font-weight: 700; color: var(--xanh-dam, #1f5a36); min-width: 56px; text-align: center; }
.gc-keo-hd { margin: 0 0 6px; }
.gc-xep-lai { width: auto; padding: 6px 12px; margin: 0 0 8px; }
.gc-cong { position: absolute; transform: translate(-50%, -50%); width: 44px; height: 44px; border-radius: 50%; border: 2px dashed #fff; background: rgba(46, 139, 87, .78); color: #fff; font-size: 24px; line-height: 1; cursor: pointer; box-shadow: 0 2px 8px rgba(0,0,0,.2); animation: gc-nhip 1.8s ease-in-out infinite; font-family: inherit; padding: 0; }
@keyframes gc-nhip { 0%, 100% { transform: translate(-50%, -50%) scale(1); } 50% { transform: translate(-50%, -50%) scale(1.12); } }
.gc-dau { position: absolute; min-width: 22px; height: 22px; padding: 0 4px; border-radius: 99px; font-size: 13px; font-weight: 800; display: grid; place-items: center; background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,.25); pointer-events: none; }
.gc-dau.hop { color: var(--ok, #2e8b57); } .gc-dau.tam { color: var(--sap, #d98a00); } .gc-dau.chua { color: var(--tre, #c0392b); }
.gc-nhac { display: grid; gap: 8px; margin-bottom: 10px; }
.gc-the { border-radius: 14px; padding: 10px 12px; background: #fff; border: 1.5px solid var(--vien, #dfe6da); }
.gc-the p { margin: 0 0 4px; line-height: 1.5; }
.gc-the.hop { border-color: var(--ok, #2e8b57); background: var(--ok-nen, #e7f5ea); }
.gc-the.tam { border-color: #f0c36b; background: #fff8e6; }
.gc-the.chua { border-color: #e8a29a; background: #fdeeec; }
.gc-mua { margin: 4px 0 12px; }
.gc-bg { margin-top: 12px; }
.gc-bg-dong { border-top: 1px solid var(--vien, #dfe6da); padding: 6px 0; }
.gc-bg-dong p { margin: 2px 0 0; }
.gc-thu { margin-top: 12px; background: #fffbe8; }
.gc-nguon { margin: 14px 0 0; font-size: 11.5px; }
.gc-khay-nen { position: fixed; inset: 0; z-index: 80; background: rgba(12, 40, 24, .45); display: flex; align-items: flex-end; justify-content: center; }
.gc-khay { background: #fff; width: 100%; max-width: 520px; max-height: 78vh; overflow-y: auto; border-radius: 20px 20px 0 0; padding: 14px 14px 18px; animation: gc-len .22s ease-out both; }
@keyframes gc-len { from { transform: translateY(40px); opacity: 0; } to { transform: none; opacity: 1; } }
.gc-khay h3 { margin: 0 0 8px; }
.gc-luoi { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.gc-o { display: flex; flex-direction: column; align-items: center; gap: 2px; border: 1.5px solid var(--vien, #dfe6da); background: #fff; border-radius: 14px; padding: 6px 4px; cursor: pointer; font-family: inherit; color: inherit; font-size: 12.5px; line-height: 1.25; text-align: center; }
.gc-o img { width: 64px; height: 64px; object-fit: contain; }
.gc-o em { font-style: normal; font-size: 11px; font-weight: 700; color: var(--xanh-dam, #1f5a36); }
.gc-o em.shop { color: #b5651d; }
.gc-o.chon { border-color: var(--xanh, #2e8b57); background: var(--ok-nen, #e7f5ea); }
.gc-o.khoa img { filter: grayscale(1); opacity: .4; }
.gc-o.khoa em { color: var(--sap, #d98a00); }
.gc-tab-loai { flex-wrap: nowrap; overflow-x: auto; gap: 5px; margin: 0 -14px 10px; padding: 0 14px 2px; scrollbar-width: none; }
.gc-tab-loai::-webkit-scrollbar { display: none; }
.gc-tab-loai .gc-chip { flex: 0 0 auto; white-space: nowrap; padding: 6px 8px; font-size: 13.5px; }
.gc-o.can-ban img { filter: grayscale(1); opacity: .4; }
.gc-o.can-ban span { opacity: .6; }
.gc-o em.can-ban { color: var(--sap, #d98a00); }
.gc-hang { margin-top: 10px; }
.gc-tb { background: var(--ok-nen, #e7f5ea); border-radius: 10px; padding: 8px 10px; margin: 10px 0 0; line-height: 1.5; }
.gc-hai-nut { display: flex; gap: 8px; margin-top: 12px; }
.gc-hai-nut .nut { margin: 0; }
@media (prefers-reduced-motion: reduce) { .gc-cong, .gc-khay { animation: none; } }
`));
}
