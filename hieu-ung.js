// HIỆU ỨNG CHUNG – giao diện hướng C "Vườn sống" (đợt 2 giao diện, 07/12/2026). Chỉ để dễ nhìn, không thưởng điểm.
// Kiểu CSS tương ứng nằm cuối giao-dien.css (.hv-*, .giot, .gon, .man.vao/.lui/.ra). Chỉ animate transform/opacity.
// Hàm: demSo(root) · banGiot(nut) · chuyenMan(cu, moi, huong). Tôn trọng "Giảm chuyển động" của máy.

const hvGiam = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

/** Số đếm lên: mọi phần tử [data-dem="n"] trong root chạy 0 → n trong 800ms (ease-out bậc 3). Giảm chuyển động: hiện thẳng số. */
function demSo(root) {
  (root || document).querySelectorAll('[data-dem]').forEach(el => {
    const n = +el.dataset.dem;
    if (!isFinite(n)) return;
    if (hvGiam()) { el.textContent = n; return; }
    let t0 = 0;
    const f = t => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / 800);
      el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
      if (k < 1 && el.isConnected) requestAnimationFrame(f); else el.textContent = n;
    };
    el.textContent = '0';
    requestAnimationFrame(f);
  });
}

/** Giọt nước bắn + gợn tròn khi bấm nút "Đã kiểm tra nước". Phần tử tự xóa sau ~1 giây. */
function banGiot(nut) {
  if (hvGiam() || !nut) return;
  const cha = nut.parentElement || nut;
  const g = document.createElement('span');
  g.className = 'hv-gon'; // (không dùng tên "gon": trùng ô gập details.gon có sẵn → làm cả trang rộng ra trên iPhone)
  nut.appendChild(g);
  setTimeout(() => g.remove(), 900);
  for (let i = 0; i < 6; i++) {
    const s = document.createElement('span');
    s.className = 'giot';
    s.style.setProperty('--x', (Math.random() * 120 - 60).toFixed(0) + 'px');
    s.style.setProperty('--tre', (i * 40) + 'ms');
    cha.appendChild(s);
    setTimeout(() => s.remove(), 900);
  }
}

/** Chuyển màn kiểu trượt: moi trượt vào từ phải (huong 'vao') / màn cũ lùi 24% mờ; huong 'ra' = màn cũ trượt ra rồi gỡ.
 *  cu, moi là phần tử .man cùng cha (cha đặt position:relative; overflow:hidden). Chưa dùng ở đợt 1 (để đợt Chi tiết cây). */
function chuyenMan(cu, moi, huong) {
  if (!moi) return;
  if (hvGiam() || !cu) { if (cu && huong === 'ra') cu.remove(); return; }
  if (huong === 'ra') {
    cu.classList.add('ra');
    setTimeout(() => cu.remove(), 300);
    moi.classList.remove('lui');
    return;
  }
  moi.classList.add('vao');
  cu.classList.add('lui');
  setTimeout(() => moi.classList.remove('vao'), 380);
}

// MÀN MỞ ĐẦU – hướng A "Chồi mọc từ logo" (anh chọn 08/12/2026, DE_XUAT_MAN_MO_DAU.md). Kiểu CSS: khối md-* cuối giao-dien.css.
// Chạy ngay khi file này nạp (trước app.js, nên app.js vẫn tải dữ liệu song song bên dưới). Mỗi lần mở app 1 lần (sessionStorage md_da):
// chuyển tab / tải lại không chạy lại. 3,5 s, chạm bất kỳ đâu để bỏ qua. Giảm chuyển động → chỉ mờ dần 1 s. Không có chữ mới.
/** Ở 2,03 s (mở app): đo ô xanh đầu trang + ô logo đầu trang → nền thu về ô xanh, logo bay về chỗ logo. Chưa vẽ xong → chỉ mờ dần. */
function mdThuVe(mo) {
  const dau = document.querySelector('#app .man-xanh'), H = innerHeight, r = dau && dau.getBoundingClientRect();
  // ô xanh có lề âm (top ≈ -8px) nên cho phép hơi âm
  if (!r || r.height < 40 || r.top < -60 || r.top > H * .5) { mo.classList.add('md-mo-dan'); return false; }
  const st = mo.style, hd = document.querySelector('body > header');
  const hr = hd && getComputedStyle(hd).display !== 'none' ? hd.getBoundingClientRect() : null; // máy đã kích hoạt: đầu trang ẩn (body.co-tab)
  st.setProperty('--md-y', r.top + 'px');
  st.setProperty('--md-k', (Math.min(r.height, H) / H).toFixed(4));
  const lg = mo.querySelector('.md-logo').getBoundingClientRect(), cx = lg.left + lg.width / 2, cy = lg.top + lg.height / 2;
  let tx = r.left + 33, ty = r.top + 30; // không có đầu trang: logo thu về góc trên-trái ô xanh rồi mờ đi
  if (hr) { const cs = getComputedStyle(hd); tx = hr.left + 16 + 17; ty = (hr.top + parseFloat(cs.paddingTop) + hr.bottom - parseFloat(cs.paddingBottom)) / 2; } // header::before 34px, cách trái 16px
  st.setProperty('--md-lx', (tx - cx) + 'px');
  st.setProperty('--md-ly', (ty - cy) + 'px');
  st.setProperty('--md-ls', (34 / lg.width).toFixed(3));
  if (!hr) mo.classList.add('md-an-logo');
  mo.classList.add('md-thu');
  return true;
}
(function mdMoDau() {
  try {
    const ts = new URLSearchParams(location.search), b = document.body;
    if (!b || ts.has('chu') || ts.has('cay')) return; // chủ shop đăng nhập / xem thử cây: không cần
    try { if (sessionStorage.getItem('md_da')) return; sessionStorage.setItem('md_da', '1'); } catch (e) { return; } // không nhớ được → không chạy (tránh lặp)
    const giam = hvGiam(), qr = !!ts.get('c');
    const mo = document.createElement('div');
    mo.className = 'md-mo ' + (giam ? 'md-giam' : qr ? 'md-qr' : 'md-app');
    mo.setAttribute('aria-hidden', 'true');
    mo.innerHTML = (qr && !giam ? '<div class="md-n1"></div><div class="md-n2"></div>' : '<div class="md-nen"></div>') +
      '<div class="md-logo"><svg class="md-la" viewBox="0 0 24 24"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z" fill="#4fa82e"/>' +
      '<path class="md-gan" pathLength="1" d="M5 19 15 9M9 15h3.5M9 15v-3.5M12 12h3M12 12V9" stroke="#fff" stroke-width="1.3" stroke-linecap="round" fill="none"/></svg></div>' +
      '<div class="md-ten"><b>Pb Garden 79</b><small>Mang không gian xanh vào nhà bạn</small></div>';
    b.append(mo);
    const hen = [];
    const go = () => { hen.forEach(clearTimeout); b.classList.remove('md-dang'); mo.remove(); };
    if (giam) { hen.push(setTimeout(go, 1020)); return; }
    b.classList.add('md-dang');
    mo.addEventListener('pointerdown', () => { hen.forEach(clearTimeout); b.classList.remove('md-dang'); mo.classList.add('md-bo'); setTimeout(go, 160); }, { once: true });
    // 3,5 s (08/12/2026 anh thử: 1,5 s rồi 2,5 s vẫn nhanh): lá mọc 0–1,4 s, tên shop 1,4–2 s, thu về 2,03–3,03 s, mờ 3,03–3,43 s
    hen.push(setTimeout(() => b.classList.remove('md-dang'), 2170));
    if (!qr) hen.push(setTimeout(() => { if (mdThuVe(mo)) hen.push(setTimeout(() => mo.classList.add('md-het'), 1000)); }, 2030));
    hen.push(setTimeout(go, 3500));
  } catch (e) { /* lỗi thì thôi: CSS mdTat tự ẩn ở 1,5 s */ }
})();

// ĐỒ CHUNG 5 MÀN (đợt 0912b, DE_XUAT_5_MAN.md mục 2; kiểu CSS: khối kt-* cuối giao-dien.css). Chỉ trả chuỗi HTML, không tự gắn vào trang.
/** Lá trôi trong ô đầu màn. o: {x, y, w, mau, sau (độ sâu cuộn, data-sau), t (giây), dx, dy, r0, r1 (độ), mo (độ mờ), ben:'left'|'right', duoi (đặt theo đáy)} */
function ktLa(o) {
  const p = o.ben === 'right' ? 'right:' + o.x + 'px;' : 'left:' + o.x + 'px;';
  const q = o.duoi ? 'bottom:' + o.y + 'px;' : 'top:' + o.y + 'px;';
  return '<div class="kt-la" data-sau="' + (o.sau || 0) + '" style="' + p + q + 'opacity:' + (o.mo || .7) + '"><svg width="' + o.w + '" height="' + Math.round(o.w * 1.28) + '" viewBox="0 0 70 90" style="--t:' + (o.t || 10) + 's;--dx:' + (o.dx || 8) + 'px;--dy:' + (o.dy || 10) + 'px;--r0:' + (o.r0 || -8) + 'deg;--r1:' + (o.r1 || 6) + 'deg">'
    + '<path d="M35 2C8 22 2 58 35 88 68 58 62 22 35 2Z" fill="' + (o.mau || '#4fa82e') + '"/><path d="M35 8v76M35 30l-14-9M35 30l14-9M35 50l-17-10M35 50l17-10" stroke="#0a4321" stroke-width="1.6" opacity=".35" fill="none"/></svg></div>';
}
/** Vòng nước (cùng màu ncVong). con = số ngày tới hẹn kiểm tra nước (âm = trễ); vuaXong = vừa kiểm tra (vòng đầy). r = bán kính (mặc định 21). */
function ktVong(con, vuaXong, r) {
  r = r || 21; const C = 2 * Math.PI * r, s = r * 2 + 6, c = s / 2;
  const day = vuaXong ? 1 : Math.max(0, Math.min(1, con / 7)), mau = con < 0 ? 'tre' : con <= 1 ? 'sap' : 'ok';
  return '<svg class="kt-vong ' + mau + '" viewBox="0 0 ' + s + ' ' + s + '" aria-hidden="true"><circle class="nen" cx="' + c + '" cy="' + c + '" r="' + r + '"/>'
    + '<circle class="day" cx="' + c + '" cy="' + c + '" r="' + r + '"/>'
    + (day > .01 ? '<circle class="cung" cx="' + c + '" cy="' + c + '" r="' + r + '" transform="rotate(-90 ' + c + ' ' + c + ')" stroke-dasharray="' + (day * C).toFixed(1) + ' ' + C.toFixed(1) + '"/>' : '') + '</svg>';
}
