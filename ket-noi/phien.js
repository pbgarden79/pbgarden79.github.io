// Phiên đăng nhập ẩn danh: mỗi điện thoại một phiên, lưu trong máy khách (localStorage).
// Chỉ tạo phiên khi khách bấm kích hoạt, không tạo cho mọi người xem trang.
// Chế độ chủ shop (ket-noi/chu-shop.js, 27/11): phiên chủ shop nằm cùng chỗ, có thêm chu: true (ghi đè phiên ẩn danh của máy đó).
const PHIEN_KHOA = 'pb_phien';
const XEM_KHACH_KHOA = 'pb_xem_khach';

function docPhienGoc() {
  try { return JSON.parse(localStorage.getItem(PHIEN_KHOA) || 'null'); } catch (e) { return null; }
}

/** Chủ shop bấm "Xem như khách mới" (chỉ trong tab đang mở) → trang coi như máy chưa có phiên. */
function xemNhuKhach() {
  try { return sessionStorage.getItem(XEM_KHACH_KHOA) === '1' && !!(docPhienGoc() || {}).chu; } catch (e) { return false; }
}

function docPhien() { return xemNhuKhach() ? null : docPhienGoc(); }

/** Mã ảo "XEM-<loại cây>": chủ shop xem thử 1 loại cây chưa có combo (app.js tạo từ /?cay=…, chỉ khi có phiên chủ). */
function laMaXem(ma) { return typeof ma === 'string' && ma.startsWith('XEM-'); }

function luuPhien(d, chu) {
  if (!d || !d.access_token) return null;
  const p = { access_token: d.access_token, refresh_token: d.refresh_token,
    het_luc: d.expires_at ? d.expires_at * 1000 : Date.now() + (d.expires_in || 3600) * 1000 };
  if (chu) p.chu = true;
  try { localStorage.setItem(PHIEN_KHOA, JSON.stringify(p)); } catch (e) { /* trình duyệt chặn lưu → dùng trong lúc mở trang */ }
  // 27/11: xin trình duyệt giữ bộ nhớ lâu dài (bớt bị Safari tự xóa phiên). Không hỏi khách, máy không hỗ trợ thì bỏ qua.
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) { /* bỏ qua */ }
  return p;
}

/** Trả token còn hạn; hết hạn thì làm mới; chưa có và taoMoi=true thì đăng nhập ẩn danh. */
// 20/12/2026 (lỗi 2): làm mới token gặp lỗi mạng (status 0) hoặc máy chủ 5xx → KHÔNG tạo phiên ẩn danh mới, KHÔNG xóa phiên cũ.
// layTokenKq trả { token, loi } (loi = { status } khi lỗi mạng/5xx) ngay trong kết quả, không dùng biến chung (hai lần gọi chồng nhau không lẫn). goiHam/taiAnhLenKho trả lỗi CÓ status
// (app.js hiện câu "hệ thống chậm" + nút Thử lại), không báo "chưa kích hoạt".
async function layTokenKq(taoMoi) {
  let p = docPhienGoc();
  if (p && p.het_luc - Date.now() > 60000) return { token: p.access_token, loi: null };
  if (p && p.refresh_token) {
    const r = await sbFetch('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: p.refresh_token } });
    if (r.ok) { const s = luuPhien(r.data, p.chu); return { token: s ? s.access_token : null, loi: null }; }
    if (r.status === 0 || r.status >= 500) return { token: null, loi: { status: r.status } }; // lỗi mạng/máy chủ ≠ phiên hỏng: giữ phiên cũ, không đăng ký mới
    if (p.chu && (r.status === 400 || r.status === 401)) { try { localStorage.removeItem(PHIEN_KHOA); } catch (e) { /* bỏ qua */ } return { token: null, loi: null }; } // phiên chủ hết hạn → đăng nhập lại
  }
  if (!taoMoi) return { token: null, loi: null };
  const r = await sbFetch('/auth/v1/signup', { method: 'POST', body: {} });
  const s = r.ok ? luuPhien(r.data) : null;
  return { token: s ? s.access_token : null, loi: null };
}

/** Trả token còn hạn; hết hạn thì làm mới; chưa có và taoMoi=true thì đăng nhập ẩn danh. (Giữ nguyên kiểu trả về cũ: chuỗi token hoặc null.) */
async function layToken(taoMoi) { return (await layTokenKq(taoMoi)).token; }
/** Gọi hàm máy chủ (RPC) bằng phiên của khách. Đang "xem như khách mới" thì không gọi (không tạo phiên ẩn danh đè phiên chủ). */
async function goiHam(ten, thamSo, taoMoi) {
  if (xemNhuKhach()) return { ok: false, data: { loi: 'xem_thu' } };
  const kq = await layTokenKq(taoMoi), token = kq.token;
  if (!token && kq.loi) return { ok: false, status: kq.loi.status, data: { loi: 'loi_mang' } }; // làm mới token lỗi mạng/5xx (xem layTokenKq)
  if (!token) return { ok: false, data: { loi: taoMoi ? 'chua_dang_nhap' : 'chua_co_phien' } };
  return sbFetch('/rest/v1/rpc/' + ten, { method: 'POST', body: thamSo || {}, token });
}

/** Tải ảnh lên Storage bằng phiên của khách (bước 5 "Gửi ảnh cho shop"). Giống goiHam nhưng gửi file, không gọi RPC. */
async function taiAnhLenKho(bucket, duongDan, blob) {
  if (xemNhuKhach()) return { ok: false, data: { loi: 'xem_thu' } };
  const kq = await layTokenKq(false), token = kq.token;
  if (!token && kq.loi) return { ok: false, status: kq.loi.status, data: { loi: 'loi_mang' } };
  if (!token) return { ok: false, data: { loi: 'chua_co_phien' } };
  return sbTaiAnhLen(bucket, duongDan, blob, token);
}
