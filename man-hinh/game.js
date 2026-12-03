// GAME "VƯỜN PB" – Bước 0: 1 cây ảo, lưu trên máy khách (localStorage), không gọi máy chủ, không dữ liệu cá nhân.
// Lối vào ẩn: /?game=1 (thêm &thu=1 để hiện nút thử "Sang ngày mới"). Câu chữ + thông số: noi-dung/game.json.
// Kiến thức chăm lấy từ cay.json của loại cây ở game.json → "cay".

const GM_KHOA = 'pb_game';

function gmNgaySo(s) { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); }
function gmChu(t, n) { return String(t || '').replace('{n}', n); }
function gmDoc() { try { return JSON.parse(localStorage.getItem(GM_KHOA)) || null; } catch (e) { return null; } }
function gmGhi(st) {
  try { localStorage.setItem(GM_KHOA, JSON.stringify(st)); } catch (e) { /* hết chỗ/chế độ riêng tư: chơi tiếp, không lưu */ }
  if (typeof tkDanhDau === 'function') tkDanhDau('game'); // Bước 4: đồng bộ lên tài khoản (ket-noi/tai-khoan.js)
}

/** Áp các ngày đã trôi qua kể từ lần mở trước: vắng mặt, đặt sai chỗ → trừ sức khỏe; vắng quá 1 ngày → mất chuỗi. */
function gmQuaNgay(st, homNaySo, gd) {
  const bao = [];
  if (st.ngay >= homNaySo) return bao;
  const troi = homNaySo - st.ngay;
  const vang = Math.max(0, homNaySo - st.ngayCham - 1);
  const choDung = (gd.cho_dat.find(c => c.ma === st.cho) || {}).dung;
  let tru = 10 * Math.min(vang, 5) + (choDung ? 0 : 10 * Math.min(troi, 5));
  if (vang > 0) bao.push(gd.vang_mat);
  if (!choDung) bao.push(gd.sai_cho);
  st.sk = Math.max(10, st.sk - tru);
  if (st.ngayCham < homNaySo - 1) st.chuoi = 0;
  st.ngay = homNaySo;
  st.hn = { kiem: false, xong: false, kq: '' };
  return bao;
}

function gmSoLa(st) { return 3 + Math.floor(st.la / 30); }

/** Hiệu ứng chăm cây trên cảnh 2D (anh duyệt 02/12/2026, CSS thuần, không thêm chữ):
 * màu cây theo sức khỏe · Sờ thử đất: ngón tay chạm chậu + bong bóng 💧 (ẩm) / 🏜️ (khô) ·
 * Tưới đẫm: bình tưới nghiêng rót nước xuống chậu · chăm đúng: lá lấp lánh + "+10 🍃" (+ cây nảy, 🌿 khi ra lá mới) ·
 * chăm sai: cây rũ, nhạt màu một lúc + ☁️. Vị trí theo hình/nền (hinh/game/NGUON.md): cây rộng 57%, mép dưới ở 66,5% nền. */
function gmTrangTri(canh, st, hu) {
  const nen = canh.querySelector('.gs-canh-nen'), cay = canh.querySelector('.gs-canh-cay');
  if (!nen) return;
  gmKieuHieuUng();
  if (cay && st) cay.classList.add('gm-sk-' + (st.sk >= 70 ? 'khoe' : st.sk >= 40 ? 'met' : 'yeu'));
  if (!hu || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  const them = (lop, noi, kieu) => nen.append(h('span', { class: 'gm-hu ' + lop, style: kieu || '' }, noi || ''));
  if (hu.kiem) { them('gm-ngon', '👆'); them('gm-bong', hu.kho ? '🏜️' : '💧'); return; }
  let tre = 0;
  if (hu.tuoi) {
    nen.append(h('img', { class: 'gm-hu gm-binh-tuoi', src: '/hinh/game/binh-vang.webp', alt: '' }));
    [0, 1, 2, 3, 4].forEach(i => them('gm-giot', '', 'left:' + (53 + i * 2.2) + '%;animation-delay:' + (0.55 + i * 0.12).toFixed(2) + 's'));
    tre = 1.6;
  }
  if (hu.dung) {
    [[32, 40], [64, 38], [46, 33], [68, 48], [29, 50]].forEach(([x, y], i) =>
      them('gm-lap-lanh', '✨', 'left:' + x + '%;top:' + y + '%;animation-delay:' + (tre + i * 0.12).toFixed(2) + 's'));
    them('gm-cong', '+10 🍃', 'animation-delay:' + tre + 's');
    if (hu.laMoi && cay) { cay.style.setProperty('--tre', (tre + 0.4) + 's'); cay.classList.add('gm-nay'); them('gm-la-moi', '🌿', 'animation-delay:' + (tre + 0.5) + 's'); }
  } else if (cay) {
    cay.style.setProperty('--tre', tre + 's'); cay.classList.add('gm-ru');
    them('gm-may', '☁️', 'animation-delay:' + tre + 's');
  }
}

let _gmKieuHU = false;
function gmKieuHieuUng() {
  if (_gmKieuHU) return; _gmKieuHU = true;
  document.head.append(h('style', {}, `
.gm-hu { position: absolute; pointer-events: none; transform: translate(-50%, -50%); line-height: 1; }
.gs-canh .gs-canh-nen img.gs-canh-cay.gm-sk-met { filter: saturate(.8) brightness(.97); }
.gs-canh .gs-canh-nen img.gs-canh-cay.gm-sk-yeu { filter: saturate(.55) brightness(.93); }
.gm-ngon { left: 50%; top: 54%; font-size: 34px; animation: gm-cham 1.3s ease-in-out both; }
.gm-bong { left: 68%; top: 47%; width: 48px; height: 48px; font-size: 28px; display: grid; place-items: center; background: #fff; border-radius: 50%; box-shadow: 0 2px 10px rgba(0,0,0,.18); animation: gm-hien 2.6s .9s both; }
.gs-canh .gs-canh-nen img.gm-binh-tuoi { left: 70%; top: 30%; width: 32%; height: auto; transform-origin: 50% 60%; animation: gm-rot 1.9s ease-in-out both; }
.gm-giot { top: 31%; width: 6px; height: 10px; border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%; background: #4aa8e8; opacity: 0; animation: gm-roi .7s ease-in 2 both; }
.gm-lap-lanh { font-size: 20px; opacity: 0; animation: gm-lap 1.2s both; }
.gm-cong { left: 50%; top: 30%; font-size: 20px; font-weight: 800; color: #2e7d32; background: rgba(255,255,255,.9); border-radius: 99px; padding: 4px 12px; white-space: nowrap; opacity: 0; animation: gm-bay 1.9s both; }
.gm-la-moi { left: 50%; top: 36%; font-size: 36px; opacity: 0; animation: gm-lap 1.5s both; }
.gm-may { left: 50%; top: 27%; font-size: 38px; opacity: 0; animation: gm-hien 2s both; }
.gs-canh .gs-canh-nen img.gs-canh-cay.gm-nay { animation: gm-nay-cay .8s var(--tre, 0s) backwards; }
.gs-canh .gs-canh-nen img.gs-canh-cay.gm-ru { transform-origin: 50% 100%; animation: gm-ru-cay 1.9s var(--tre, 0s) backwards; }
@keyframes gm-cham { 0% { opacity: 0; transform: translate(-50%, -130%); } 25% { opacity: 1; transform: translate(-50%, -50%); } 40% { transform: translate(-50%, -75%); } 55% { transform: translate(-50%, -50%); } 85% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -80%); } }
@keyframes gm-hien { 0% { opacity: 0; transform: translate(-50%, -50%) scale(.3); } 18% { opacity: 1; transform: translate(-50%, -50%) scale(1.12); } 28% { transform: translate(-50%, -50%) scale(1); } 85% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -50%); } }
@keyframes gm-rot { 0% { opacity: 0; transform: translate(-30%, -90%) scaleX(-1); } 15% { opacity: 1; transform: translate(-50%, -50%) scaleX(-1); } 32% { transform: translate(-50%, -50%) scaleX(-1) rotate(28deg); } 80% { opacity: 1; transform: translate(-50%, -50%) scaleX(-1) rotate(28deg); } 100% { opacity: 0; transform: translate(-50%, -50%) scaleX(-1); } }
@keyframes gm-roi { 0% { top: 31%; opacity: 0; } 20% { opacity: .9; } 100% { top: 54%; opacity: 0; } }
@keyframes gm-lap { 0% { opacity: 0; transform: translate(-50%, -50%) scale(.2); } 40% { opacity: 1; transform: translate(-50%, -50%) scale(1.25) rotate(20deg); } 100% { opacity: 0; transform: translate(-50%, -50%) scale(.6) rotate(45deg); } }
@keyframes gm-bay { 0% { opacity: 0; transform: translate(-50%, 0); } 20% { opacity: 1; } 80% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -170%); } }
@keyframes gm-nay-cay { 0%, 100% { transform: none; } 40% { transform: translateY(-6%) scale(1.05); } 70% { transform: scale(.98); } }
@keyframes gm-ru-cay { 0%, 100% { transform: none; filter: none; } 30%, 70% { transform: rotate(-4deg) scaleY(.95); filter: saturate(.45) brightness(.9); } }
`));
}

async function manHinhGame(goc, nd) {
  const gd = await fetch('noi-dung/game.json', { cache: 'no-cache' }).then(r => r.json());
  const cay = nd.cay[gd.cay];
  const thu = new URLSearchParams(location.search).get('thu') === '1';
  // Bước 4: có tài khoản → kéo tiến trình mới hơn từ tài khoản về trước khi đọc (tối đa 4 giây) + thẻ "🔐 Lưu tiến trình chơi"
  if (typeof tkSanSang === 'function') await tkSanSang();
  goc.textContent = '';
  goc.append(h('style', {}, GM_CSS));
  if (typeof tkThe === 'function') goc.append(h('h2', { class: 'gm-tieu-de' }, gd.tieu_de), tkThe(nd));
  const khung = h('div', { class: 'gm' });
  goc.append(khung);

  let st = gmDoc();
  const homNaySo = () => gmNgaySo(homNay()) + ((st && st.lech) || 0);
  let baoNgay = st ? gmQuaNgay(st, homNaySo(), gd) : [];
  let baoLaMoi = false;
  let hieu = null; // hiệu ứng chạy 1 lần ở lần vẽ kế tiếp: { kiem, kho } hoặc { tuoi, dung, laMoi }
  if (st) gmGhi(st);

  const ve = () => {
    khung.textContent = '';
    if (typeof tkThe !== 'function') khung.append(h('h2', { class: 'gm-tieu-de' }, gd.tieu_de)); // có tài khoản (Bước 4): tiêu đề nằm trên thẻ tài khoản
    if (!st) return veBatDau();
    if (!st.cho) return veChonCho();
    veCay(); veViec(); veCho(); veKienThuc(); veThu();
  };

  const anhCayGame = () => {
    // Bước 2 vườn 2D (man-hinh/game-sao.js): hình vẽ cây trên nền mùa + ô đổi mùa + ghi nguồn hình vẽ
    if (typeof gsCanh === 'function') {
      const canh = gsCanh(gd.cay, '3/4', 1, 25);
      const hu = hieu; hieu = null;
      gmTrangTri(canh, st, hu);
      if (hu) setTimeout(() => canh.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30); // đang ở nút bên dưới → kéo lên cho thấy cây
      return h('div', {}, canh, gsChonMua(), gsDongNguon());
    }
    if (!cay.anh) return h('div', { class: 'gm-anh gm-anh-trong' }, cay.bieu_tuong || '🪴');
    return h('div', {},
      h('img', { class: 'gm-anh', src: cay.anh.link, alt: cay.ten }),
      h('p', { class: 'nho gm-ghi-cong' }, 'Ảnh: ', h('a', { href: cay.anh.trang, target: '_blank', rel: 'noopener' }, cay.anh.tac_gia), ' · ' + cay.anh.giay_phep));
  };

  const veBatDau = () => {
    khung.append(h('section', { class: 'the' }, anhCayGame(), h('h3', {}, cay.ten), h('p', {}, gd.gioi_thieu),
      h('button', { class: 'nut', onclick: () => {
        const n = homNaySo();
        st = { v: 1, cay: gd.cay, batDau: n, ngay: n, ngayCham: n - 1, tuoiNgay: n - 1, cho: '', sk: 80, la: 0, chuoi: 0, lech: 0, hn: { kiem: false, xong: false, kq: '' } };
        gmGhi(st); ve();
      } }, gd.nut_bat_dau)));
  };

  const nutCho = (sauKhiChon) => gd.cho_dat.map(c => h('button', { class: 'nut phu gm-cho' + (st.cho === c.ma ? ' dang-chon' : ''), onclick: () => {
    st.cho = c.ma; st.choLoi = c.loi; gmGhi(st); sauKhiChon();
  } }, c.ten));

  const veChonCho = () => {
    khung.append(h('section', { class: 'the' }, h('h3', {}, gd.hoi_cho_dat), nutCho(ve)));
  };

  const veCay = () => {
    const sk = st.sk >= 70 ? 'khoe' : st.sk >= 40 ? 'met' : 'yeu';
    const soLa = gmSoLa(st);
    khung.append(h('section', { class: 'the gm-cay' },
      anhCayGame(),
      h('div', { class: 'gm-ten' }, h('b', {}, cay.ten), h('span', { class: 'gm-sk gm-' + sk }, gd.suc_khoe[sk])),
      h('div', { class: 'gm-thanh' }, h('span', { class: 'gm-' + sk, style: 'width:' + st.sk + '%' })),
      h('div', { class: 'gm-la' }, '🍃'.repeat(Math.min(soLa, 15)), h('span', { class: 'nho' }, ' ' + gmChu(gd.so_la, soLa))),
      h('div', { class: 'gm-chip' }, h('span', {}, gmChu(gd.chuoi, st.chuoi)), h('span', {}, gmChu(gd.la_xanh, st.la))),
      baoLaMoi ? h('p', { class: 'bao xanh' }, gd.la_moi) : '',
      ...baoNgay.map(t => h('p', { class: 'gm-nhac' }, t))));
  };

  const xongViec = (dung, loi, tuoi) => {
    const n = homNaySo();
    const truocLa = gmSoLa(st);
    if (dung) { st.la += 10; st.sk = Math.min(100, st.sk + 10); } else st.sk = Math.max(10, st.sk - 15);
    st.chuoi = st.ngayCham === n - 1 ? st.chuoi + 1 : 1;
    st.ngayCham = n;
    st.hn.xong = true; st.hn.kq = loi; st.hn.dung = dung;
    baoLaMoi = gmSoLa(st) > truocLa;
    hieu = { tuoi, dung, laMoi: baoLaMoi };
    baoNgay = [];
    gmGhi(st); ve();
  };

  const veViec = () => {
    const n = homNaySo();
    const kho = n - st.tuoiNgay >= gd.ngay_dat_kho;
    const the = h('section', { class: 'the' }, h('h3', {}, gd.tieu_de_viec));
    if (st.hn.xong) {
      the.append(h('p', { class: st.hn.dung ? 'gm-dung' : 'gm-sai' }, st.hn.kq), h('p', { class: 'bao xanh' }, gd.xong_hom_nay));
    } else if (!st.hn.kiem) {
      the.append(h('button', { class: 'nut', onclick: () => { st.hn.kiem = true; hieu = { kiem: true, kho }; gmGhi(st); ve(); } }, gd.nut_kiem_dat));
    } else {
      the.append(h('p', { class: 'gm-dat ' + (kho ? 'gm-dat-kho' : 'gm-dat-am') }, kho ? gd.dat_kho : gd.dat_am), h('p', {}, gd.hoi_tuoi),
        h('div', { class: 'gm-hai-nut' },
          h('button', { class: 'nut', onclick: () => { st.tuoiNgay = n; xongViec(kho, kho ? gd.dung_tuoi : gd.sai_tuoi, true); } }, gd.nut_tuoi),
          h('button', { class: 'nut phu', onclick: () => xongViec(!kho, kho ? gd.sai_chua_tuoi : gd.dung_chua_tuoi, false) }, gd.nut_chua_tuoi)));
    }
    khung.append(the);
  };

  const veCho = () => {
    const c = gd.cho_dat.find(x => x.ma === st.cho) || {};
    const the = h('section', { class: 'the' }, h('h3', {}, gd.tieu_de_cho), h('p', {}, c.ten || ''),
      h('p', { class: c.dung ? 'gm-dung' : 'gm-sai' }, c.loi || ''));
    const doi = h('details', {}, h('summary', {}, gd.nut_doi_cho), ...nutCho(ve));
    the.append(doi);
    khung.append(the);
  };

  const veKienThuc = () => {
    khung.append(h('section', { class: 'the' },
      h('p', { class: 'nho' }, gd.mo_phong),
      h('p', { class: 'nho' }, gd.kien_thuc),
      h('ul', { class: 'nho' }, (cay.nguon || []).map(s => h('li', {}, h('a', { href: s.link, target: '_blank', rel: 'noopener' }, s.ten)))),
      typeof vpNut === 'function' ? vpNut(nd) : '', // Bước 4 "Vườn cây của tôi" + vương miện (vuon-pb.js)
      typeof gcNut === 'function' ? gcNut(nd) : '', // Bước 3 "Góc cây của tôi" (goc-cay.js)
      h('a', { class: 'nut phu', href: '/' }, gd.ve_trang_chu)));
  };

  const veThu = () => {
    if (!thu) return;
    khung.append(h('section', { class: 'the gm-thu' },
      h('button', { class: 'nut phu', onclick: () => { st.lech = (st.lech || 0) + 1; baoNgay = gmQuaNgay(st, homNaySo(), gd); baoLaMoi = false; gmGhi(st); ve(); } }, gd.thu_sang_ngay),
      h('button', { class: 'nut phu', onclick: () => { localStorage.removeItem(GM_KHOA); st = null; baoNgay = []; baoLaMoi = false; ve(); } }, gd.thu_xoa),
      // Bước 4 (chỉ ?thu=1): giả "Safari xóa dữ liệu" – xóa tiến trình + phiên trên máy, để thử vào lại bằng PIN
      typeof tkThe === 'function' ? h('button', { class: 'nut phu', onclick: () => {
        try { ['pb_game', 'pb_goc', 'pb_mua', 'pb_cay_nha', 'pb_dong_bo', 'pb_phien'].forEach(k => localStorage.removeItem(k)); } catch (e) { /* bỏ qua */ }
        location.reload();
      } }, '🧪 Thử: xóa dữ liệu trình duyệt') : ''));
  };

  ve();
}

const GM_CSS = `
.gm-tieu-de { color: var(--xanh-dam); margin: 8px 0 0; }
.gm-anh { display: block; width: 100%; max-height: 300px; object-fit: cover; border-radius: 14px; background: var(--nen); }
.gm-anh-trong { height: 160px; display: grid; place-items: center; font-size: 72px; }
.gm-ghi-cong { margin: 4px 0 0; font-size: 11.5px; }
.gm-ten { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: 10px; }
.gm-sk { font-size: 12.5px; font-weight: 700; border-radius: 8px; padding: 2px 8px; white-space: nowrap; }
.gm-sk.gm-khoe { background: var(--ok-nen); color: var(--ok); }
.gm-sk.gm-met { background: var(--sap-nen); color: var(--sap); }
.gm-sk.gm-yeu { background: var(--tre-nen); color: var(--tre); }
.gm-thanh { height: 10px; border-radius: 99px; background: var(--vien); overflow: hidden; margin: 8px 0; }
.gm-thanh span { display: block; height: 100%; border-radius: 99px; transition: width .4s; }
.gm-thanh .gm-khoe { background: var(--ok); } .gm-thanh .gm-met { background: var(--sap); } .gm-thanh .gm-yeu { background: var(--tre); }
.gm-la { font-size: 20px; letter-spacing: 1px; line-height: 1.5; }
.gm-chip { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.gm-chip span { background: var(--ok-nen); color: var(--xanh-dam); font-weight: 700; font-size: 13.5px; border-radius: 99px; padding: 4px 12px; }
.gm-nhac { background: var(--sap-nen); color: #7a4200; border-radius: 12px; padding: 8px 12px; font-size: 14px; }
.gm-dat { border-radius: 12px; padding: 10px 12px; font-weight: 600; }
.gm-dat-am { background: #e7f1fb; color: #1f4f7a; }
.gm-dat-kho { background: #f9eeda; color: #7a4a00; }
.gm-hai-nut { display: grid; gap: 8px; }
.gm-dung { background: var(--ok-nen); color: var(--ok); border-radius: 12px; padding: 10px 12px; }
.gm-sai { background: var(--tre-nen); color: var(--tre); border-radius: 12px; padding: 10px 12px; }
.gm-cho { margin: 8px 0; text-align: left; }
.gm-cho.dang-chon { background: var(--ok-nen); }
.gm details summary { cursor: pointer; color: var(--xanh-dam); font-weight: 600; margin-top: 6px; }
.gm-thu { border: 1.5px dashed var(--sap); display: grid; gap: 8px; }
`;
