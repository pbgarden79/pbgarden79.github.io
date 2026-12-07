// Kết nối Supabase (dự án pb-garden-79-app, Singapore).
// Khóa "publishable" được phép công khai: quyền thật do RLS và hàm máy chủ quyết định.
// TUYỆT ĐỐI không đặt khóa bí mật (secret / service_role) vào bất kỳ file nào của trang.
const SB = {
  url: 'https://pkxxneeonhvoratigpye.supabase.co',
  key: 'sb_publishable_FTv3P9BqWo1kcDoLWKFIdg_Gk5BXlsJ',
};

// 05/12/2026: iOS Safari cắt fetch khi khách chuyển sang app khác → "Load failed" bị báo nhầm (lỗi han_su_dung / vuon_cua_toi 14:38).
// Trang đang ẩn (document.visibilityState = 'hidden') thì KHÔNG báo lỗi mạng. Hàm chỉ ĐỌC (không ghi gì) được thử lại 1 lần.
const sbAn = () => typeof document !== 'undefined' && document.visibilityState === 'hidden';
const SB_DOC = /\/rpc\/(han_su_dung|combo_cong_khai|game_luu_doc|\w+_cua_toi)$/; // hàm chỉ đọc → thử lại an toàn, không sợ ghi 2 lần

/** Gọi API Supabase. token = phiên của khách (nếu có). Trả { ok, status, data }.
 *  Dự phòng 2 (27/11): chờ tối đa 12 giây (Supabase treo → trả lỗi thay vì trang đứng mãi); lỗi máy chủ báo về shop (bao-loi.js). */
async function sbFetch(path, opts = {}, lan = 0) {
  const { method = 'GET', body, token } = opts;
  const ac = typeof AbortController === 'function' ? new AbortController() : null;
  const hen = ac && setTimeout(() => ac.abort(), 12000);
  const ten = path.replace(/\?.*$/, ''); // chỉ tên hàm, không tham số
  try {
    const r = await fetch(SB.url + path, {
      method,
      headers: { apikey: SB.key, 'Content-Type': 'application/json', Authorization: 'Bearer ' + (token || SB.key) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ac ? ac.signal : undefined,
    });
    const text = await r.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (r.status >= 500 && window.pbBaoLoi) pbBaoLoi('supabase_' + r.status, ten);
    return { ok: r.ok, status: r.status, data };
  } catch (e) {
    const hetGio = e && e.name === 'AbortError';
    if (hen) clearTimeout(hen);
    // đứt mạng (không phải hết giờ) ở hàm chỉ đọc → chờ 0,8 giây rồi thử lại 1 lần
    // 08/12/2026: POST /auth/v1/token (đăng nhập / làm mới phiên) cũng thử lại 1 lần — đứt mạng nghĩa là chưa tới máy chủ, thử lại không gây ghi 2 lần
    if (!hetGio && lan === 0 && (method === 'GET' || SB_DOC.test(ten) || ten === '/auth/v1/token')) {
      await new Promise(xong => setTimeout(xong, 800));
      return sbFetch(path, opts, 1);
    }
    if (window.pbBaoLoi && navigator.onLine !== false && !sbAn()) pbBaoLoi(hetGio ? 'supabase_het_gio' : 'supabase_mang', ten);
    return { ok: false, status: 0, data: { loi: hetGio ? 'het_gio' : 'loi_mang' } };
  } finally { if (hen) clearTimeout(hen); }
}

/** Tải 1 ảnh (Blob) lên Supabase Storage (bước 5 "Gửi ảnh cho shop", 28/11). token = phiên của khách.
 *  Chờ tối đa 20 giây (ảnh nặng hơn gọi RPC thường). Trả { ok, status, data }. */
async function sbTaiAnhLen(bucket, duongDan, blob, token) {
  const ac = typeof AbortController === 'function' ? new AbortController() : null;
  const hen = ac && setTimeout(() => ac.abort(), 20000);
  try {
    const r = await fetch(SB.url + '/storage/v1/object/' + bucket + '/' + duongDan, {
      method: 'POST',
      headers: { apikey: SB.key, Authorization: 'Bearer ' + (token || SB.key), 'Content-Type': blob.type || 'image/jpeg' },
      body: blob,
      signal: ac ? ac.signal : undefined,
    });
    const text = await r.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (r.status >= 500 && window.pbBaoLoi) pbBaoLoi('supabase_storage_' + r.status, 'tai_anh');
    return { ok: r.ok, status: r.status, data };
  } catch (e) {
    const hetGio = e && e.name === 'AbortError';
    if (window.pbBaoLoi && navigator.onLine !== false && !sbAn()) pbBaoLoi(hetGio ? 'supabase_het_gio' : 'supabase_mang', 'tai_anh'); // trang ẩn → không báo nhầm
    return { ok: false, status: 0, data: { loi: hetGio ? 'het_gio' : 'loi_mang' } };
  } finally { if (hen) clearTimeout(hen); }
}
