// BIỂU TƯỢNG NÉT thay emoji đầu tiêu đề thẻ / nút (đợt 4 nhóm 2, 06/12/2026). Chỉ đổi phần nhìn: chữ giữ nguyên.
// Thiếu file này thì app.js dùng BTT() trả nguyên chuỗi (giữ emoji). 20 nét vẽ từ thiet-ke/bo-nhan-dien.html.
const BT_NET = {
  mo: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 6.8-1.2M12 14.5v2"/>',
  la: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19 14 10"/>',
  nuoc: '<path d="M12 3.5s-6 6.6-6 10.6a6 6 0 0 0 12 0c0-4-6-10.6-6-10.6z"/><path d="M9.5 14.5a2.6 2.6 0 0 0 2.5 2.5"/>',
  am: '<path d="M8 4s-3.5 4-3.5 6.5a3.5 3.5 0 0 0 7 0C11.5 8 8 4 8 4z"/><path d="M16.5 11s-3 3.5-3 5.7a3 3 0 0 0 6 0c0-2.2-3-5.7-3-5.7z"/>',
  phan: '<path d="M12 21v-9"/><path d="M12 12c0-3.5-2.5-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5z"/><path d="M12 14c0-3 2.2-5 5.5-5 0 3-2.2 5-5.5 5z"/>',
  an: '<path d="M12 3l7 3v5.5c0 4.3-3 7.7-7 9.5-4-1.8-7-5.2-7-9.5V6z"/><path d="m9 12 2 2 4-4"/>',
  nang: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M2.5 12h2M19.5 12h2M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  mua: '<path d="M7 15.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.4A3.4 3.4 0 0 1 17 15.5z"/><path d="M8.5 18.5l-1 2M12.5 18.5l-1 2M16.5 18.5l-1 2"/>',
  ghim: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  viec: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8.5 12.2 2.4 2.4 4.8-5"/>',
  nha: '<path d="M4 11 12 4.5 20 11"/><path d="M6 9.5V19.5h12V9.5"/><path d="M12 19.5v-3.5c0-1.7 1-3 3-3.5-.3 2-1.3 3-3 3.5"/>',
  goc: '<path d="M5 11V9a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v2"/><path d="M3.5 12.5a1.5 1.5 0 0 1 3 0V14h11v-1.5a1.5 1.5 0 0 1 3 0V17a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z"/><path d="M6 18v1.5M18 18v1.5"/>',
  co: '<path d="M6 21V4"/><path d="M6 4.5h10.5l-2 3.5 2 3.5H6"/>',
  sao: '<path d="m12 3.8 2.5 5.1 5.6.8-4 4 .9 5.6L12 16.7l-5 2.6.9-5.6-4-4 5.6-.8z"/>',
  qua: '<rect x="4" y="9" width="16" height="4" rx="1"/><path d="M5.5 13v7h13v-7M12 9v11"/><path d="M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zM12 9c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z"/>',
  sach: '<path d="M12 6.5c-2-1.5-4.5-2-8-1.8v13c3.5-.2 6 .3 8 1.8 2-1.5 4.5-2 8-1.8v-13c-3.5-.2-6 .3-8 1.8z"/><path d="M12 6.5v13"/>',
  nhan: '<path d="M5 18.5V7a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 7v6.5a2.5 2.5 0 0 1-2.5 2.5H9z"/><path d="M9 9.5h6M9 12.5h4"/>',
  tim: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  khoa: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14.5v2"/>',
  anh: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.3L9.3 5h5.4l1.5 2h2.3A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.3"/>',
  kham: '<path d="M6 4v5a4 4 0 0 0 8 0V4"/><path d="M10 13v2.5a4.5 4.5 0 0 0 9 0V13"/><circle cx="19" cy="11" r="2"/><path d="M5 4h2M13 4h2"/>',
  lich: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><path d="M8 13.5h2M14 13.5h2M8 16.5h2"/>',
  han: '<path d="M7 3.5h10M7 20.5h10"/><path d="M8 3.5c0 4 8 4.5 8 8.5s-8 4.5-8 8.5M16 3.5c0 4-8 4.5-8 8.5s8 4.5 8 8.5"/>',
  chau: '<path d="M6.5 14h11l-1.6 7H8.1z"/><path d="M12 14V9"/><path d="M12 10c0-3.3 2.2-5.5 6.5-5.5 0 3.3-2.2 5.5-6.5 5.5z"/><path d="M12 11.5c0-2.7-1.8-4.5-5.5-4.5 0 2.7 1.8 4.5 5.5 4.5z"/>',
  lui: '<path d="M14.5 6 8.5 12l6 6"/>',
  toi: '<path d="M9.5 6l6 6-6 6"/>',
  // 5 nét mới (hoàn thiện tổng thể đợt 1, chép từ thiet-ke/mau-hoan-thien.html)
  hoi: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.3 2.4c-.6.3-.9.8-.9 1.4v.5M12 16.6v.3"/>',
  luoi: '<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>',
  gio: '<path d="M4 9h10.5a2.5 2.5 0 1 0-2.5-2.5M4 13h13.5a2.5 2.5 0 1 1-2.5 2.5M4 17h6"/>',
  dt: '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.5h2"/>',
  bo: '<ellipse cx="12" cy="13.5" rx="4.5" ry="5.5"/><path d="M12 8V19M8 5.5l2 2.5M16 5.5l-2 2.5M7.5 12H4.5M19.5 12h-3M7.5 16l-2.5 1.5M16.5 16l2.5 1.5"/>',
  // 4 nét thời tiết (đợt A giao diện 08/12/2026): thay emoji ☁️🌫️… trong chip nhiệt độ (emoji sương mù hiện thành ô xám mờ)
  may: '<path d="M7 18a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.4A3.3 3.3 0 0 1 17 18z"/>',
  nangmay: '<circle cx="9" cy="8.5" r="3"/><path d="M9 2.5v1.2M3 8.5h1.2M4.8 4.3l.9.9M13.2 4.3l-.9.9"/><path d="M8 19a3.6 3.6 0 0 1-.3-7.2 5 5 0 0 1 9.6 1.2A3 3 0 0 1 16.8 19z"/>',
  trang: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  suong: '<path d="M7 12a4 4 0 0 1-.4-7.5 5.5 5.5 0 0 1 10.6 1.4A3 3 0 0 1 17 12z"/><path d="M4 15.5h16M6 19h12"/>',
};
// emoji đầu chuỗi → [tên biểu tượng, màu cam?]
const BT_EMOJI = {
  '🌿': ['la'], '🌟': ['sao'], '💧': ['nuoc'], '☀': ['nang'], '🌧': ['mua'], '📍': ['ghim'], '✅': ['viec'], '🏡': ['nha'],
  '🛋': ['goc'], '🪴': ['chau'], '🎯': ['co'], '⭐': ['sao'], '🎁': ['qua', 1], '📚': ['sach'], '📒': ['sach'], '💬': ['nhan', 1],
  '🔎': ['tim'], '🔒': ['khoa'], '🔐': ['khoa'], '🔓': ['mo'], '📸': ['anh'], '📷': ['anh'], '🩺': ['kham'], '📅': ['lich'], '⏳': ['han']
};
/** Ô biểu tượng: bt('la') hoặc bt('nhan', true) (cam). */
function bt(ten, cam, kieu) {
  const s = document.createElement('span');
  s.className = 'bt' + (cam ? ' cam' : '') + (kieu ? ' ' + kieu : '');
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = '<svg viewBox="0 0 24 24" focusable="false">' + (BT_NET[ten] || '') + '</svg>';
  return s;
}
/** Chuỗi bắt đầu bằng emoji có trong bảng → [ô biểu tượng + phần chữ còn lại]; không thì trả nguyên chuỗi.
 *  kieu = 'nut' → biểu tượng trần (không ô nền) để đặt trong nút. */
function btT(chu, kieu) {
  if (typeof chu !== 'string') return chu;
  const dau = Array.from(chu)[0];
  const k = BT_EMOJI[dau];
  if (!k) return chu;
  const con = chu.slice(dau.length).replace(/^\uFE0F?\s*/, '');
  const o = document.createElement('span');
  o.className = 'bt-t';
  const t = document.createElement('span');
  t.textContent = con;
  o.append(bt(k[0], k[1], kieu === 'nut' ? 'bt-nut' : ''), t);
  return o;
}