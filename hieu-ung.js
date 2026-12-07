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
