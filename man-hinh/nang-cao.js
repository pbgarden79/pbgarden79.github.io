// Màn hình NÂNG CAO: đã kích hoạt, còn hạn. Đếm ngày còn lại, nhắc lịch, gửi ảnh nhờ khám.
function manHinhNangCao(nd, ma, han) {
  const cay = nd.cay[nd.combo[ma].cay];
  const conLai = soNgayConLai(han);
  return h('section', { class: 'the nang-cao' },
    h('h3', {}, BTT('⭐ Phần nâng cao')),
    h('p', { class: 'han' }, 'Còn ' + conLai + ' ngày · dùng đến hết ' + ngayVN(han)),
    h('h3', {}, BTT('📅 Lịch nhắc kiểm tra nước')),
    h('p', {}, 'Dạ anh/chị thêm lịch nhắc ' + cay.kiem_tra_ngay + ' ngày một lần vào điện thoại nhé ạ. Lịch chỉ nằm trên máy của anh/chị ạ.'),
    h('button', { class: 'nut', onclick: () => taiLichNhac(cay, ma) }, BTT('📅 Thêm vào lịch điện thoại', 'nut')),
    h('a', { class: 'nut phu', href: linkGoogleLich(cay, ma), target: '_blank', rel: 'noopener' }, 'Hoặc thêm vào Google Lịch'),
    h('h3', {}, BTT('🩺 Nhờ shop khám cây')),
    // 03/12/2026 (lỗi 10, anh duyệt): dẫn sang tab "Cây có vấn đề?" (gửi ảnh ngay trong app) thay vì Messenger
    h('p', {}, 'Dạ anh/chị chụp 3 ảnh (cả cây, cận chỗ lạ, mặt dưới lá), vào mục Cây có vấn đề? chọn dấu hiệu rồi gửi shop ngay trong app ạ.'),
    h('a', { class: 'nut phu', href: '#van-de/' + encodeURIComponent(ma) }, BTT('🩺 Mở mục Cây có vấn đề?', 'nut')));
}

function soNgayConLai(han) {
  return Math.max(0, Math.round((Date.parse(han + 'T00:00:00+07:00') - Date.parse(homNay() + 'T00:00:00+07:00')) / 864e5));
}

function ngayVN(iso) { const [y, m, d] = String(iso).split('-'); return d + '/' + m + '/' + y; }

// 1221e: cây gắn bảng gỗ (Tai hươu) có câu riêng trong hom-nay.json → cay_rieng; chưa tải được / cây khác → câu chậu tự tưới như cũ
try { setTimeout(() => { try { if (typeof hnChu === 'function' && typeof layNoiDungMotFile === 'function') hnChu().catch(() => {}); } catch (e) { /* bỏ qua */ } }, 0); } catch (e) { /* bỏ qua */ }
function nhacText(cay, ma) {
  let r = null;
  try { if (typeof hnRieng === 'function' && typeof hnChuNgay === 'function') r = hnRieng(hnChuNgay(), '', cay); } catch (e) { r = null; }
  if (r && r.nhac_tieu_de && r.nhac_mo_ta)
    return { tieuDe: String(r.nhac_tieu_de).replace('{ten}', cay.ten), moTa: r.nhac_mo_ta + ' ' + location.origin + '/c/' + ma, bao: r.nhac_bao || 'Kiểm tra giá thể cây' };
  return { tieuDe: '🌿 Kiểm tra nước bể – ' + cay.ten,
    moTa: 'Dạ xem bể nước chậu tự tưới: bể gần cạn mới châm; đất mặt ướt sũng thì chờ vài ngày ạ. ' + location.origin + '/c/' + ma, bao: 'Kiểm tra nước bể cây' }; // lỗi 6: bỏ câu không có nguồn
}

// Ngày mai theo giờ VN, dạng yyyymmdd (tính trên mốc 12:00 UTC để không lệch ngày)
function ngayMai() { return new Date(Date.parse(homNay() + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10).replace(/-/g, ''); }

function taiLichNhac(cay, ma) {
  const t = nhacText(cay, ma), ngay = ngayMai();
  // 03/12/2026 (lỗi 10): khai báo múi giờ VN (+7, không đổi giờ) để app lịch nào cũng đặt đúng 8 giờ sáng
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pb Garden 79//App cham cay//VI',
    'BEGIN:VTIMEZONE', 'TZID:Asia/Ho_Chi_Minh', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0700', 'TZOFFSETTO:+0700', 'TZNAME:ICT', 'END:STANDARD', 'END:VTIMEZONE',
    'BEGIN:VEVENT',
    'UID:' + ma + '-' + Date.now() + '@pbgarden79', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
    'DTSTART;TZID=Asia/Ho_Chi_Minh:' + ngay + 'T080000', 'DURATION:PT10M', 'RRULE:FREQ=DAILY;INTERVAL=' + cay.kiem_tra_ngay,
    'SUMMARY:' + t.tieuDe.replace(/[,;]/g, ' '), 'DESCRIPTION:' + t.moTa.replace(/,/g, '\\,'),
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + t.bao,'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = h('a', { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'PbGarden79-' + ma + '.ics' });
  document.body.appendChild(a); a.click(); a.remove();
}

function linkGoogleLich(cay, ma) {
  const t = nhacText(cay, ma), ngay = ngayMai();
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(t.tieuDe) +
    '&details=' + encodeURIComponent(t.moTa) + '&dates=' + ngay + 'T010000Z/' + ngay + 'T011000Z' +
    '&recur=' + encodeURIComponent('RRULE:FREQ=DAILY;INTERVAL=' + cay.kiem_tra_ngay);
}
