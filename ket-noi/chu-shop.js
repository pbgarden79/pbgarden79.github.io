// CHẾ ĐỘ CHỦ SHOP (anh duyệt Cách A, 27/11/2026). Lối vào kín: gõ pbgarden79.github.io/chu (404.html → /?chu=1), không có nút nào cho khách thấy.
// Đăng nhập bằng CÙNG tài khoản trang quản trị /bdk/: email + mật khẩu → mã 6 số Google Authenticator (bắt buộc, chưa cài thì cài ở /bdk/ trước).
// Xong → phiên chủ (aal2) lưu vào 'pb_phien' (ghi đè phiên ẩn danh của máy này); máy chủ thấy la_chu_shop() → mở mọi mã cây, không hết hạn
// (supabase/15_che_do_chu_shop.sql). Thanh nhỏ đầu trang: "Xem như khách mới" (chỉ tab này) · "Đăng xuất". Không lưu email/mật khẩu.

function chuShopLoi(loi) {
  return { xem_thu: 'Đang xem như khách mới bằng tài khoản chủ shop — không kích hoạt thật được. Bấm "Về chế độ chủ shop" ở đầu trang.',
    chu_shop: 'Tài khoản chủ shop không dùng để kích hoạt combo của khách.' }[loi] || '';
}

const _diaChiKhongChu = () => { const u = new URL(location.href); u.searchParams.delete('chu'); return u.pathname + u.search + u.hash; };
// Cùng địa chỉ (vd đang ở #hom-nay của khung tab) thì replace chỉ nhảy trong trang, không tải lại → phải reload.
const _taiLai = url => {
  const dich = url || _diaChiKhongChu();
  if (dich === location.pathname + location.search + location.hash) location.reload(); else location.replace(dich);
};

function _xemKhach(bat) {
  try { bat ? sessionStorage.setItem(XEM_KHACH_KHOA, '1') : sessionStorage.removeItem(XEM_KHACH_KHOA); } catch (e) { /* bỏ qua */ }
  _taiLai();
}

async function _dangXuatChu() {
  const p = docPhienGoc();
  if (p && p.access_token) await sbFetch('/auth/v1/logout?scope=local', { method: 'POST', token: p.access_token });
  try { localStorage.removeItem(PHIEN_KHOA); sessionStorage.removeItem(XEM_KHACH_KHOA); } catch (e) { /* bỏ qua */ }
  _taiLai();
}

/** Thanh nhỏ dưới đầu trang khi máy đang có phiên chủ shop. */
function _thanhChu() {
  const xem = xemNhuKhach();
  const thanh = h('div', { class: 'thanh-chu' + (xem ? ' xem' : '') },
    h('span', {}, xem ? '👀 Đang xem như khách mới' : '👑 Chế độ chủ shop'),
    xem ? h('button', { type: 'button', onclick: () => _xemKhach(false) }, 'Về chế độ chủ shop')
        : h('button', { type: 'button', onclick: () => _xemKhach(true) }, 'Xem như khách mới'),
    h('button', { type: 'button', onclick: _dangXuatChu }, 'Đăng xuất'));
  // "🌿 Các loại cây": mở trang đầy đủ của từng loại cây đang bán (kể cả loại chưa có combo) → /?cay=<mã loại> (app.js tạo mã ảo XEM-…)
  const ds = h('div', { class: 'ds-cay-chu', hidden: '' });
  const nutCay = h('button', { type: 'button', 'aria-expanded': 'false' }, '🌿 Các loại cây');
  nutCay.onclick = async () => {
    const mo = ds.hidden;
    ds.hidden = !mo; nutCay.setAttribute('aria-expanded', String(mo));
    if (!mo || ds.childElementCount) return;
    try {
      const cay = await fetch('/noi-dung/cay.json', { cache: 'no-cache' }).then(r => r.json());
      const dang = new URLSearchParams(location.search).get('cay');
      ds.append(...Object.entries(cay).filter(([, c]) => c && c.ten).map(([k, c]) =>
        h('a', { href: '/?cay=' + encodeURIComponent(k), class: k === dang ? 'dang' : '' }, (c.bieu_tuong || '🌿') + ' ' + c.ten.replace(/\s*\(.*\)$/, ''))));
    } catch (e) { ds.append(h('span', {}, 'Chưa tải được danh sách, thử lại.')); }
  };
  thanh.insertBefore(nutCay, thanh.children[1]);
  thanh.append(ds);
  // "🔑 Đặt lại PIN" (Game Bước 4, 03/12/2026): khách quên PIN tài khoản Vườn Pb → máy chủ tạo PIN TẠM ngẫu nhiên (hiện 1 lần,
  // hết hạn 24 giờ, đăng xuất mọi máy của khách đó); khách vào bằng PIN tạm thì bắt buộc đặt PIN mới (supabase/25, chu_dat_lai_pin).
  if (!xem && false) { // TẠM ẨN (hướng B, anh duyệt H3 06/12/2026): tài khoản PIN chưa dùng; bật lại thì bỏ "&& false"
    const khungPin = h('div', { class: 'ds-cay-chu', hidden: '' });
    const nutPin = h('button', { type: 'button', 'aria-expanded': 'false' }, '🔑 Đặt lại PIN');
    const oSdt = h('input', { type: 'tel', inputmode: 'numeric', placeholder: 'SĐT khách', maxlength: '20', style: 'max-width:150px' });
    const kq = h('span', {});
    const LOI = { khong_co: 'Số này chưa có tài khoản Vườn Pb.', da_kich_hoat: 'Số này đã kích hoạt combo → khách vào bằng mã kích hoạt trong ô vàng trên thẻ ("Khôi phục trên máy này").',
      sdt_sai: 'SĐT chưa đúng (10 số, bắt đầu bằng 0).', khong_quyen: 'Phiên chủ shop hết hạn – đăng nhập lại.' };
    const tao = h('button', { type: 'button' }, 'Tạo PIN tạm');
    tao.onclick = async () => {
      let s = oSdt.value.replace(/[^0-9]/g, '').replace(/^00/, ''); if (/^84\d{9}$/.test(s)) s = '0' + s.slice(2);
      if (!confirm('Tạo PIN tạm cho số ' + s + '? Mọi máy đang vào tài khoản này sẽ bị đăng xuất.')) return;
      tao.disabled = true; kq.textContent = '…';
      const r = await goiHam('chu_dat_lai_pin', { p_sdt: s }, false).catch(() => null);
      tao.disabled = false;
      const d = r && r.data;
      kq.textContent = d && d.ok ? 'PIN tạm: ' + d.pin + ' · hết hạn sau 24 giờ · khách vào xong phải đổi PIN. Mã chỉ hiện 1 lần.'
        : (d && LOI[d.loi]) || 'Lỗi mạng, thử lại.';
    };
    khungPin.append(oSdt, tao, kq);
    nutPin.onclick = () => { const mo = khungPin.hidden; khungPin.hidden = !mo; nutPin.setAttribute('aria-expanded', String(mo)); if (!mo) kq.textContent = ''; };
    thanh.insertBefore(nutPin, thanh.children[2]);
    thanh.append(khungPin);
  }
  document.querySelector('header').after(thanh);
}

// GIỚI HẠN THỬ SAI PHÍA MÁY KHÁCH (11/12/2026): sai email/mật khẩu hoặc mã 6 số tổng cộng 5 lần → khóa 15 phút trên máy này.
// Chỉ là lớp chặn thêm (xóa dữ liệu trình duyệt là hết khóa); giới hạn thật nằm ở Supabase Auth + bắt buộc mã 2 bước.
const CHU_SAI_KHOA = 'pb_chu_sai', CHU_SAI_TOI_DA = 5, CHU_KHOA_PHUT = 15;
function _chuConKhoa() { // số phút còn bị khóa (0 = không khóa)
  try {
    const s = JSON.parse(localStorage.getItem(CHU_SAI_KHOA) || 'null');
    return s && s.den > Date.now() ? Math.ceil((s.den - Date.now()) / 60000) : 0;
  } catch (e) { return 0; }
}
function _chuGhiSai() {
  try {
    let s = JSON.parse(localStorage.getItem(CHU_SAI_KHOA) || 'null') || { n: 0, den: 0 };
    if (s.den && s.den <= Date.now()) s = { n: 0, den: 0 }; // hết khóa → đếm lại từ đầu
    s.n += 1;
    if (s.n >= CHU_SAI_TOI_DA) s = { n: 0, den: Date.now() + CHU_KHOA_PHUT * 60000 };
    localStorage.setItem(CHU_SAI_KHOA, JSON.stringify(s));
  } catch (e) { /* bỏ qua */ }
}
function _chuXoaSai() { try { localStorage.removeItem(CHU_SAI_KHOA); } catch (e) { /* bỏ qua */ } }
const _chuTinKhoa = phut => 'Nhập sai nhiều lần, máy này tạm khóa đăng nhập chủ shop. Thử lại sau ' + phut + ' phút.';

/** Màn đăng nhập chủ shop (thay chỗ nội dung trang cho tới khi xong hoặc bấm Quay lại). */
function _manDangNhapChu() {
  if (document.querySelector('.vo-chu')) return; // đã mở rồi (giữ logo nhiều lần)
  const main = document.getElementById('app');
  const vo = h('div', { class: 'vo-chu' });
  main.hidden = true;
  main.before(vo);
  const bao = h('p', { class: 'bao', role: 'alert' });
  const quayLai = h('button', { type: 'button', class: 'nut phu', onclick: () => _taiLai() }, 'Quay lại');
  const ve = (...con) => vo.replaceChildren(h('section', { class: 'the' }, h('h3', {}, '👑 Đăng nhập chủ shop'), ...con, bao, quayLai));

  // Bước 1: email + mật khẩu
  const email = h('input', { type: 'email', autocomplete: 'username', autocapitalize: 'none' });
  const mk = h('input', { type: 'password', autocomplete: 'current-password' });
  const nut1 = h('button', { class: 'nut', type: 'submit' }, 'Tiếp tục');
  const form1 = h('form', {}, h('p', { class: 'nho' }, 'Dùng cùng tài khoản trang quản trị.'),
    h('label', {}, 'Email', email), h('label', {}, 'Mật khẩu', mk), nut1);
  form1.onsubmit = async ev => {
    ev.preventDefault();
    const kh = _chuConKhoa();
    if (kh) { bao.textContent = _chuTinKhoa(kh); return; }
    bao.textContent = ''; nut1.disabled = true;
    const r = await sbFetch('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: email.value.trim(), password: mk.value } });
    nut1.disabled = false;
    if (!r.ok || !r.data || !r.data.access_token) {
      if (r.status !== 0) _chuGhiSai(); // rớt mạng không tính là nhập sai
      const k2 = _chuConKhoa();
      bao.textContent = k2 ? _chuTinKhoa(k2) : r.status === 0 ? 'Chưa kết nối được, kiểm tra mạng rồi thử lại.' : 'Email hoặc mật khẩu chưa đúng.';
      return;
    }
    mk.value = '';
    const f = ((r.data.user && r.data.user.factors) || []).find(x => x.factor_type === 'totp' && x.status === 'verified');
    if (!f) { bao.textContent = 'Tài khoản chưa bật xác minh 2 bước. Anh mở trang quản trị /bdk/ cài Google Authenticator trước.'; return; }
    buoc2(r.data.access_token, f.id);
  };

  // Bước 2: mã 6 số Google Authenticator → phiên aal2
  const buoc2 = (token1, factorId) => {
    const ma = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '6' });
    const nut2 = h('button', { class: 'nut', type: 'submit' }, 'Xác minh');
    const form2 = h('form', {}, h('label', {}, 'Mã 6 số trong Google Authenticator', ma), nut2);
    form2.onsubmit = async ev => {
      ev.preventDefault();
      const kh = _chuConKhoa();
      if (kh) { bao.textContent = _chuTinKhoa(kh); return; }
      bao.textContent = ''; nut2.disabled = true;
      const c = await sbFetch('/auth/v1/factors/' + factorId + '/challenge', { method: 'POST', body: {}, token: token1 });
      const v = c.ok && c.data && c.data.id ? await sbFetch('/auth/v1/factors/' + factorId + '/verify',
        { method: 'POST', body: { challenge_id: c.data.id, code: ma.value.replace(/\D/g, '') }, token: token1 }) : c;
      nut2.disabled = false;
      if (!v.ok || !v.data || !v.data.access_token) {
        if (v.status !== 0) _chuGhiSai();
        const k2 = _chuConKhoa();
        bao.textContent = k2 ? _chuTinKhoa(k2) : 'Mã chưa đúng hoặc đã hết hạn, chờ mã mới rồi nhập lại.'; ma.value = ''; return;
      }
      const k = await sbFetch('/rest/v1/rpc/la_chu_shop', { method: 'POST', body: {}, token: v.data.access_token });
      if (!(k.ok && k.data === true)) {
        await sbFetch('/auth/v1/logout?scope=local', { method: 'POST', token: v.data.access_token });
        bao.textContent = 'Tài khoản này chưa có quyền chủ shop.'; return;
      }
      _chuXoaSai();
      luuPhien(v.data, true); // ghi đè phiên ẩn danh của máy này
      try { sessionStorage.removeItem(XEM_KHACH_KHOA); } catch (e) { /* bỏ qua */ }
      _taiLai();
    };
    ve(form2);
    ma.focus();
  };

  ve(form1);
}

(function () {
  const st = document.createElement('style');
  st.textContent = '.thanh-chu{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;max-width:560px;margin:8px auto 0;padding:6px 10px;'
    + 'background:#fff8e1;border:1px solid #f0d58a;border-radius:12px;font-size:13px;color:#6b4e00}'
    + '.thanh-chu span{flex:1 1 auto;font-weight:700}.thanh-chu.xem{background:#e8f1fb;border-color:#b5cdea;color:#1f4a78}'
    + '.thanh-chu button{background:#fff;border:1px solid currentColor;border-radius:9px;padding:4px 9px;min-height:44px;font:inherit;font-size:12px;color:inherit;cursor:pointer}'
    + '.ds-cay-chu{flex:1 0 100%;display:flex;flex-wrap:wrap;gap:6px;padding-top:4px}.ds-cay-chu[hidden]{display:none}'
    + '.ds-cay-chu a{background:#fff;border:1px solid currentColor;border-radius:14px;padding:4px 10px;min-height:44px;display:inline-flex;align-items:center;color:inherit;text-decoration:none}'
    + '.ds-cay-chu a.dang{font-weight:700;background:#fdf0d8}'
    + '.vo-chu{max-width:560px;margin:0 auto;padding:8px 16px 24px}'
    + '.vo-chu input[type=email],.vo-chu input[type=password]{display:block;width:100%;margin-top:4px;padding:11px 12px;font-size:16px;border:1px solid #c9d4c4;border-radius:10px}';
  document.head.append(st);

  // LỐI VÀO KÍN TRONG BIỂU TƯỢNG MÀN HÌNH CHÍNH (anh duyệt 11/12/2026): giữ logo/đầu trang ~3 giây → màn đăng nhập chủ shop
  // (iOS tách bộ nhớ biểu tượng khỏi Safari nên gõ /chu không dùng được ở đó). Không nút, không chữ, không rung/hiệu ứng cho khách thấy.
  // Bật ở mọi chế độ (không chỉ standalone) vì chủ shop cũng cần trên Android/Safari; chặn bấm nhầm bằng: giữ đủ 3 giây, ngón tay không
  // trượt quá 12 px, nhả/hủy là thôi; đăng nhập vẫn đủ email + mật khẩu + mã 6 số, sai 5 lần khóa 15 phút (hàm _chuGhiSai).
  st.textContent += 'header{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}';
  (function () {
    const GIU_MS = 3000, TRUOT_PX = 12;
    let hen = null, x0 = 0, y0 = 0;
    const huy = () => { if (hen) { clearTimeout(hen); hen = null; } };
    document.addEventListener('pointerdown', e => {
      huy();
      if (!e.isPrimary || !(e.target.closest && e.target.closest('header'))) return;
      const pc = docPhienGoc(); if (pc && pc.chu) return; // đã là chủ shop thì thôi
      x0 = e.clientX; y0 = e.clientY;
      hen = setTimeout(() => { hen = null; _manDangNhapChu(); }, GIU_MS);
    }, { passive: true });
    document.addEventListener('pointermove', e => { if (hen && Math.hypot(e.clientX - x0, e.clientY - y0) > TRUOT_PX) huy(); }, { passive: true });
    ['pointerup', 'pointercancel', 'scroll', 'visibilitychange'].forEach(t => document.addEventListener(t, huy, { passive: true, capture: true }));
    document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('header')) e.preventDefault(); });
  })();

  // MÁY TRỐNG MỞ TỪ BIỂU TƯỢNG (anh duyệt hướng 11/12/2026; chữ ở noi-dung/loi-nhan.json → mo_lai_may, anh đã duyệt bản dài 11/12/2026): chạy ở app đã cài
  // (standalone), vào thẳng "/", chưa có phiên/cây → thêm 1 dòng nhắc dưới câu mời nhập mã. Không thấy thẻ nhập mã thì không làm gì.
  (function () {
    const dangCai = (window.navigator && navigator.standalone === true) || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    if (!dangCai || location.pathname !== '/' || new URLSearchParams(location.search).size || docPhien()) return;
    const goc = document.getElementById('app');
    if (!goc) return;
    let chu = null, xong = false;
    fetch('/noi-dung/loi-nhan.json', { cache: 'no-cache' }).then(r => r.json()).then(j => { chu = j.mo_lai_may || ''; thu(); }).catch(() => {});
    const thu = () => {
      if (xong || !chu) return;
      const the = Array.from(goc.children).find(e => e.matches && e.matches('section.the') && e.querySelector('input'));
      const p1 = the && the.querySelector('input') && the.querySelector('p');
      if (!p1) return;
      xong = true; mo.disconnect();
      p1.after(h('p', { class: 'nho mo-lai-may' }, chu));
    };
    const mo = new MutationObserver(thu);
    mo.observe(goc, { childList: true });
    setTimeout(() => mo.disconnect(), 20000);
    thu();
  })();

  const p = docPhienGoc();
  if (p && p.chu) _thanhChu();
  if (new URLSearchParams(location.search).has('chu')) {
    if (p && p.chu) history.replaceState(null, '', _diaChiKhongChu()); // đã đăng nhập rồi → bỏ ?chu trên địa chỉ
    else _manDangNhapChu();
  }
})();
