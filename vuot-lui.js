// VUỐT TỪ MÉP TRÁI SANG PHẢI = LÙI (Đợt 3, anh yêu cầu 20/12/2026: "vuốt màn hình từ cạnh trái sang phải => trở lại trang trước", cho cả app khách và app quản trị).
// Vì sao cần: iPhone cài app ra màn hình chính (standalone) KHÔNG có cử chỉ vuốt lùi của Safari. Android và trình duyệt thường đã có lùi hệ thống → file này KHÔNG bật ở đó.
// Không có chữ cho khách (chỉ mũi tên ‹). Không đổi luồng ?c= / kích hoạt. Mọi chỗ bọc try; listener thụ động (passive), không chặn cuộn.
// Chặn lặp 300 ms giữa 2 lần lùi; không bắt khi chạm đầu nằm trong bất kỳ vùng cuộn ngang nào (kể cả sát mép trái của vùng đó). Ngưỡng giống app quản trị: chạm đầu trong ≤ 20px sát mép trái, kéo ngang > 60px, lệch dọc < 40px, trong ≤ 600 ms.
// "Lùi được" khi: đang ở màn con (địa chỉ # khác Hôm nay) hoặc đang mở tấm/Thư viện/Góc cây/Cây nhà tôi (có dấu trong history.state). Ở gốc (Hôm nay, không tấm) thì không làm gì → không thoát app.
(function () {
  try {
    const ua = navigator.userAgent || '';
    const laIos = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const standalone = navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    if (!laIos || !standalone) return; // chỉ iPhone/iPad đã cài ra màn hình chính

    const MEP = 20, NGANG = 60, DOC = 40, GIO = 600;
    const giam = () => { try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    let bat = null, mui = null, luiLuc = -1e9; // luiLuc: mốc lần lùi gần nhất (chặn lặp 300 ms, giống app quản trị)

    // Có chỗ để lùi không? Gốc = địa chỉ trống / #hom-nay và không có tấm nào đang giữ bước lịch sử.
    const luiDuoc = () => {
      try {
        const st = history.state || {};
        if (st.tcTam || st.tcTv || st.gc || st.vp || st.qr) return true; // đang mở tấm / Thư viện / Góc cây / Cây nhà tôi / camera quét QR
        const h = location.hash;
        if (h === '' || h === '#' || h === '#hom-nay') return false; // gốc: không thoát app
        return history.length > 1;
      } catch (e) { return false; }
    };

    // Chạm bắt đầu trong ô nhập, hoặc trong vùng cuộn ngang (dải Vườn của tôi, dải thẻ, ảnh lướt) → không bắt.
    const trongVungKhongBat = el => {
      for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
        const t = n.tagName;
        if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || n.isContentEditable) return true;
        if (n.scrollWidth > n.clientWidth + 2) {
          const ox = getComputedStyle(n).overflowX;
          if (ox === 'auto' || ox === 'scroll') return true;
        }
      }
      return false;
    };

    const goMui = () => { if (mui) { mui.remove(); mui = null; } };
    const veMui = y => {
      if (mui) return;
      mui = document.createElement('div');
      mui.setAttribute('aria-hidden', 'true');
      mui.textContent = '‹';
      mui.style.cssText = 'position:fixed;left:0;top:' + Math.max(40, y - 24) + 'px;width:34px;height:48px;border-radius:0 24px 24px 0;background:rgba(15,81,50,.88);color:#fff;font:700 30px/46px system-ui,sans-serif;text-align:center;z-index:2147483000;pointer-events:none;opacity:0;transform:translateX(-34px)';
      document.body.append(mui);
    };

    document.addEventListener('touchstart', e => {
      try {
        bat = null; goMui();
        if (!e.touches || e.touches.length !== 1) return;
        const t = e.touches[0];
        if (t.clientX > MEP) return;
        if (trongVungKhongBat(e.target)) return;
        if (!luiDuoc()) return;
        bat = { x: t.clientX, y: t.clientY, t: performance.now() }; // đồng hồ đơn điệu, không lệ thuộc giờ máy
      } catch (x) { bat = null; }
    }, { passive: true });

    document.addEventListener('touchmove', e => {
      try {
        if (!bat) return;
        const t = e.touches[0], dx = t.clientX - bat.x, dy = t.clientY - bat.y;
        if (Math.abs(dy) > DOC * 2 && Math.abs(dy) > Math.abs(dx)) { bat = null; goMui(); return; } // đang cuộn dọc
        if (dx > 8) {
          veMui(t.clientY);
          if (mui) {
            const k = Math.min(1, dx / NGANG);
            mui.style.opacity = String(k);
            if (!giam()) mui.style.transform = 'translateX(' + Math.round(-34 + 34 * k) + 'px)'; // giảm chuyển động: đứng yên, chỉ hiện dần
            else mui.style.transform = 'none';
          }
        }
      } catch (x) { /* bỏ qua */ }
    }, { passive: true });

    document.addEventListener('touchend', e => {
      try {
        const b = bat; bat = null; goMui();
        if (!b) return;
        const t = (e.changedTouches && e.changedTouches[0]) || null;
        if (!t) return;
        const dx = t.clientX - b.x, dy = t.clientY - b.y;
        const bay = performance.now();
        if (dx > NGANG && Math.abs(dy) < DOC && bay - b.t <= GIO && bay - luiLuc > 300 && luiDuoc()) { luiLuc = bay; history.back(); }
      } catch (x) { /* bỏ qua */ }
    }, { passive: true });

    document.addEventListener('touchcancel', () => { bat = null; goMui(); }, { passive: true });
  } catch (e) { /* không có vuốt lùi cũng không sao */ }
})();
