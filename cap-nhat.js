// TỰ NHẬN BẢN MỚI (17/12/2026, anh duyệt phương án A). Không đổi giao diện, không hiện chữ gì cho khách.
// Khi mở app và khi quay lại app từ nền: hỏi /phien-ban.json (không dùng bản lưu). Số khác số đang chạy → tải lại 1 lần
// (kèm tham số chống bộ đệm) để lên bản mới, khách không cần mở link có đuôi.
// Số đang chạy = số ?v= của giao-dien.css trong index.html (cùng nguồn với mọi ?v= khác → không thể lệch).
// phien-ban.json phải = số ?v= mỗi lần tải (scripts\kiem_tra_tai_app.ps1 -Buoc truoc bắt lỗi nếu lệch).
// An toàn: sessionStorage nhớ số đã tải lại (không lặp vòng); lỗi mạng/JSON hỏng → bỏ qua im lặng; không tải lại khi khách đang nhập dở.
(function () {
  'use strict';
  try { // mọi lỗi trong file này phải im lặng, không bao giờ chặn app chạy
  var KHOA = 'pb_cn_da', GIAN_CACH = 30000, lanCuoi = 0;
  var lk = document.querySelector('link[rel="stylesheet"][href*="giao-dien.css"]');
  var m = lk && (lk.getAttribute('href') || '').match(/[?&]v=(\w+)/);
  var dang = m ? m[1] : '';
  if (!dang || !window.fetch || !window.URL) return;

  // Mở bằng địa chỉ có tham số _pb (vừa tự tải lại) → bỏ tham số khỏi thanh địa chỉ cho gọn, giữ nguyên phần còn lại.
  try {
    var u0 = new URL(location.href);
    if (u0.searchParams.has('_pb')) { u0.searchParams.delete('_pb'); history.replaceState(history.state, '', u0.pathname + u0.search + u0.hash); }
  } catch (e) { /* bỏ qua */ }

  // Khách đang gõ dở (SĐT, mã, câu hỏi) hoặc đã chọn ảnh → không tải lại giữa chừng; lần quay lại sau sẽ kiểm tiếp.
  function dangNhapDo() {
    var ds = document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea');
    for (var i = 0; i < ds.length; i++) if (ds[i].value) return true;
    return false;
  }

  function kiem(tuNen) {
    var bay = Date.now();
    if (tuNen && bay - lanCuoi < GIAN_CACH) return;
    lanCuoi = bay;
    var hoi = fetch('/phien-ban.json?t=' + bay, { cache: 'no-store' });
    var doc = hoi.then(function (r) { return r.ok ? r.json() : null; });
    var xong = doc.then(function (j) {
      var moi = j && typeof j.v === 'string' && /^\w{3,12}$/.test(j.v) ? j.v : '';
      if (!moi || moi === dang) return;
      var da = ''; try { da = sessionStorage.getItem(KHOA) || ''; } catch (e) { return; }
      if (da === moi) return;                 // số này đã thử tải lại 1 lần rồi → không lặp
      if (tuNen && dangNhapDo()) return;      // đang nhập dở → để lần sau
      try { sessionStorage.setItem(KHOA, moi); } catch (e) { return; } // không ghi được dấu → không tải lại (tránh vòng lặp)
      var u = new URL(location.href); u.searchParams.set('_pb', moi);
      location.replace(u.toString());
    });
    xong.catch(function () { /* mạng lỗi: bỏ qua im lặng */ });  }

  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') kiem(true); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) kiem(true); });
  kiem(false);
  } catch (e) { /* im lặng */ }
})();
