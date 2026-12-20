// QUÉT MÃ QR NGAY TRONG APP (anh duyệt Cách 1, 08/12/2026). Chỉ được nạp khi khách bấm nút "Quét mã trên thẻ cây" (man-hinh/trang-chu.js).
// - Camera sau qua getUserMedia (GitHub Pages là https). Ảnh chỉ xem tạm trên màn hình để đọc mã: KHÔNG lưu, KHÔNG gửi đi đâu.
// - Có BarcodeDetector (Chrome/Android) thì dùng; không có (iPhone) thì nạp ket-noi/jsQR.js (thư viện đặt trong kho, không gọi web ngoài).
// - Khách từ chối camera / máy không có camera / lỗi → mở ô gõ mã tay (opts.khiGoTay).
// - Đọc được mã thì vào /c/<mã> như quét link QR trên thẻ. Đóng lớp quét là tắt camera.
(function () {
  const SRC = (document.currentScript && document.currentScript.src) || '';
  const V = (SRC.match(/\?v=([\w-]+)/) || [])[1];
  let jsqrCho = null;

  /** Lấy mã cây từ nội dung QR: link .../c/C001, /?c=C001 (cùng trang của shop) hoặc chính mã C001. Khác → '' (bỏ qua, quét tiếp). */
  function maTuChuoi(s) {
    s = String(s || '').trim();
    try {
      const u = new URL(s);
      if (u.hostname !== location.hostname && !/(^|\.)pbgarden79\.github\.io$/.test(u.hostname)) return '';
      const m = u.pathname.match(/^\/c\/([A-Za-z0-9]{1,10})\/?$/) || (u.searchParams.get('c') || '').match(/^([A-Za-z0-9]{1,10})$/);
      return m ? m[1].toUpperCase() : '';
    } catch (e) { /* không phải link → thử mã trần */ }
    return /^[A-Za-z0-9]{1,10}$/.test(s) ? s.toUpperCase() : '';
  }

  function napJsQR() {
    if (typeof jsQR === 'function') return Promise.resolve();
    if (!jsqrCho) jsqrCho = new Promise((xong, loi) => {
      const s = document.createElement('script'); s.src = '/ket-noi/jsQR.js' + (V ? '?v=' + V : '');
      s.onload = () => (typeof jsQR === 'function' ? xong() : loi(new Error('jsQR'))); s.onerror = () => { jsqrCho = null; loi(new Error('jsQR')); };
      document.head.append(s);
    });
    return jsqrCho;
  }

  function pbQuetMo(opts) {
    opts = opts || {};
    if (document.querySelector('.tc-quet')) return;
    const mk = (tag, cls, chu) => { const e = document.createElement(tag); if (cls) e.className = cls; if (chu) e.textContent = chu; return e; };
    const q = mk('div', 'tc-quet'), video = mk('video', 'tc-cam'), khung = mk('div', 'tc-khung');
    q.setAttribute('role', 'dialog');
    video.setAttribute('playsinline', ''); video.muted = true; video.autoplay = true;
    khung.append(mk('i'), mk('i'), mk('i'), mk('i'), mk('span', 'tc-tia'));
    const goTay = mk('button', 'chinh', '⌨️ Gõ mã tay'), dongNut = mk('button', '', 'Đóng');
    goTay.type = dongNut.type = 'button';
    const hang = mk('div', 'tc-hang'); hang.append(goTay, dongNut);
    q.append(video, khung, mk('p', '', 'Đưa mã QR trên thẻ cây vào khung'), hang);
    document.body.append(q);
    requestAnimationFrame(() => q.classList.add('mo'));
    // 20/12/2026 (Đợt 3, vuốt lùi): mở camera = 1 bước lịch sử; Back / vuốt lùi → tắt camera (popstate). Đóng bằng nút/đọc được mã: không gọi history.back() (tránh đua với tấm gõ tay / chuyển trang), bước còn lại là 'bước chết' và được lùi qua ở bộ nghe cuối file.
    try { history.pushState({ qr: 1 }, ''); } catch (e) { /* không có lịch sử cũng không sao */ }
    const luiTat = () => { try { if (!(history.state && history.state.qr)) tat(); } catch (e) { tat(); } };
    addEventListener('popstate', luiTat);

    let dong = false, stream = null, timer = 0;
    const tat = () => {
      if (dong) return; dong = true; clearTimeout(timer);
      if (stream) stream.getTracks().forEach(t => t.stop()); // tắt camera
      video.srcObject = null; q.classList.remove('mo');
      document.removeEventListener('visibilitychange', anDi); removeEventListener('pagehide', tat); removeEventListener('popstate', luiTat);
      setTimeout(() => q.remove(), 300);
    };
    const anDi = () => { if (document.hidden) tat(); }; // chuyển app / khóa màn hình → tắt camera
    // trả bước lịch sử {qr} khi đóng bằng nút (Đóng / Gõ mã tay): lùi 1 bước rồi mới làm tiếp, để khách không phải vuốt thừa; thiếu popstate thì sau 400 ms vẫn làm tiếp
    const traBuoc = tiep => {
      tat();
      let co = false; try { co = !!(history.state && history.state.qr); } catch (e) { co = false; }
      if (!co) return tiep && tiep();
      // đợi popstate LẮNG (150 ms không có thêm) rồi mới làm tiếp: nếu bước dưới là bước tcTam chết, bộ nghe của trang-chu.js tự lùi thêm 1 bước; mở tấm giữa chừng sẽ bị bước lùi đó nuốt mất
      let xong = false, tm = 0; const chay = () => { if (xong) return; xong = true; removeEventListener('popstate', lam); clearTimeout(tm); if (tiep) tiep(); };
      const lam = () => { clearTimeout(tm); tm = setTimeout(chay, 150); };
      addEventListener('popstate', lam); tm = setTimeout(chay, 600);
      try { history.back(); } catch (e) { chay(); }
    };
    const nhapTay = () => traBuoc(() => { if (opts.khiGoTay) opts.khiGoTay(); });
    goTay.onclick = nhapTay; dongNut.onclick = () => traBuoc();
    document.addEventListener('visibilitychange', anDi); addEventListener('pagehide', tat);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return nhapTay();
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }).then(async s => {
      if (dong) { s.getTracks().forEach(t => t.stop()); return; }
      stream = s; video.srcObject = s;
      try { await video.play(); } catch (e) { /* iPhone đôi khi chờ cử chỉ; autoplay+muted thường đủ */ }

      let doc = null; // doc(): trả về chuỗi QR hoặc ''
      if ('BarcodeDetector' in window) {
        try { const bd = new BarcodeDetector({ formats: ['qr_code'] }); doc = async () => { const r = await bd.detect(video); return r && r[0] ? r[0].rawValue : ''; }; } catch (e) { doc = null; }
      }
      if (!doc) {
        try { await napJsQR(); } catch (e) { return nhapTay(); }
        const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
        doc = async () => {
          const w0 = video.videoWidth, h0 = video.videoHeight; if (!w0 || !h0) return '';
          const k = Math.min(1, 480 / w0); cv.width = Math.round(w0 * k); cv.height = Math.round(h0 * k);
          cx.drawImage(video, 0, 0, cv.width, cv.height);
          const r = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'dontInvert' });
          return r ? r.data : '';
        };
      }
      const quay = async () => {
        if (dong) return;
        let ma = '';
        try { ma = maTuChuoi(await doc()); } catch (e) { /* khung hình lỗi: quét tiếp */ }
        if (dong) return;
        if (ma) { tat(); try { if (history.state && history.state.qr) history.replaceState(null, ''); } catch (e) { /* bỏ qua */ } location.href = '/c/' + ma; return; } // đổi bước {qr} thành bước thường rồi chuyển trang (không để bước chết)
        timer = setTimeout(quay, 250);
      };
      quay();
    }).catch(() => nhapTay()); // từ chối / không có camera
  }
  // bước lịch sử {qr} còn sót khi camera đã đóng (bấm Đóng / gõ mã tay / đọc xong) → lùi qua, không bắt khách vuốt thừa 1 lần
  addEventListener('popstate', () => { try { if (history.state && history.state.qr && !document.querySelector('.tc-quet')) history.back(); } catch (e) { /* bỏ qua */ } });
  window.pbQuetMo = pbQuetMo;
  window.pbQuetMaTuChuoi = maTuChuoi; // để thử
})();
