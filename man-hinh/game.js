// GAME "VƯỜN PB" – Bước 0: 1 cây ảo, lưu trên máy khách (localStorage), không gọi máy chủ, không dữ liệu cá nhân.
// Lối vào ẩn: /?game=1 (thêm &thu=1 để hiện nút thử "Sang ngày mới"). Câu chữ + thông số: noi-dung/game.json.
// Kiến thức chăm lấy từ cay.json của loại cây ở game.json → "cay".

const GM_KHOA = 'pb_game';

function gmNgaySo(s) { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); }
function gmChu(t, n) { return String(t || '').replace('{n}', n); }
function gmDoc() { try { return JSON.parse(localStorage.getItem(GM_KHOA)) || null; } catch (e) { return null; } }
function gmGhi(st) { try { localStorage.setItem(GM_KHOA, JSON.stringify(st)); } catch (e) { /* hết chỗ/chế độ riêng tư: chơi tiếp, không lưu */ } }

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

async function manHinhGame(goc, nd) {
  const gd = await fetch('noi-dung/game.json', { cache: 'no-cache' }).then(r => r.json());
  const cay = nd.cay[gd.cay];
  const thu = new URLSearchParams(location.search).get('thu') === '1';
  goc.textContent = '';
  goc.append(h('style', {}, GM_CSS));
  const khung = h('div', { class: 'gm' });
  goc.append(khung);

  let st = gmDoc();
  const homNaySo = () => gmNgaySo(homNay()) + ((st && st.lech) || 0);
  let baoNgay = st ? gmQuaNgay(st, homNaySo(), gd) : [];
  let baoLaMoi = false;
  if (st) gmGhi(st);

  const ve = () => {
    khung.textContent = '';
    khung.append(h('h2', { class: 'gm-tieu-de' }, gd.tieu_de));
    if (!st) return veBatDau();
    if (!st.cho) return veChonCho();
    veCay(); veViec(); veCho(); veKienThuc(); veThu();
  };

  const anhCayGame = () => {
    // Bước 2 vườn 2D (man-hinh/game-sao.js): hình vẽ cây trên nền mùa + ô đổi mùa + ghi nguồn hình vẽ
    if (typeof gsCanh === 'function') return h('div', {}, gsCanh(gd.cay, '3/4', 1, 25), gsChonMua(), gsDongNguon());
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

  const xongViec = (dung, loi) => {
    const n = homNaySo();
    const truocLa = gmSoLa(st);
    if (dung) { st.la += 10; st.sk = Math.min(100, st.sk + 10); } else st.sk = Math.max(10, st.sk - 15);
    st.chuoi = st.ngayCham === n - 1 ? st.chuoi + 1 : 1;
    st.ngayCham = n;
    st.hn.xong = true; st.hn.kq = loi; st.hn.dung = dung;
    baoLaMoi = gmSoLa(st) > truocLa;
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
      the.append(h('button', { class: 'nut', onclick: () => { st.hn.kiem = true; gmGhi(st); ve(); } }, gd.nut_kiem_dat));
    } else {
      the.append(h('p', { class: 'gm-dat ' + (kho ? 'gm-dat-kho' : 'gm-dat-am') }, kho ? gd.dat_kho : gd.dat_am), h('p', {}, gd.hoi_tuoi),
        h('div', { class: 'gm-hai-nut' },
          h('button', { class: 'nut', onclick: () => { st.tuoiNgay = n; xongViec(kho, kho ? gd.dung_tuoi : gd.sai_tuoi); } }, gd.nut_tuoi),
          h('button', { class: 'nut phu', onclick: () => xongViec(!kho, kho ? gd.sai_chua_tuoi : gd.dung_chua_tuoi) }, gd.nut_chua_tuoi)));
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
      h('a', { class: 'nut phu', href: '/' }, gd.ve_trang_chu)));
  };

  const veThu = () => {
    if (!thu) return;
    khung.append(h('section', { class: 'the gm-thu' },
      h('button', { class: 'nut phu', onclick: () => { st.lech = (st.lech || 0) + 1; baoNgay = gmQuaNgay(st, homNaySo(), gd); baoLaMoi = false; gmGhi(st); ve(); } }, gd.thu_sang_ngay),
      h('button', { class: 'nut phu', onclick: () => { localStorage.removeItem(GM_KHOA); st = null; baoNgay = []; baoLaMoi = false; ve(); } }, gd.thu_xoa)));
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
