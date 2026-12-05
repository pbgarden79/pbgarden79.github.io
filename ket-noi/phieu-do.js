// ĐO PHỄU ẨN DANH — đợt "Thử thị trường 6 tuần" (T1, 05/12/2026, anh duyệt hướng đi).
// Mỗi máy có 1 MÃ MÁY NGẪU NHIÊN (32 ký tự, sinh trên máy, lưu localStorage 'pb_phieu') — KHÔNG gắn SĐT, tên, mã combo, IP.
// Mỗi máy, mỗi sự kiện, mỗi ngày chỉ gửi 1 lần → Supabase hàm ghi_phieu (supabase/30_phieu_do.sql) cộng 1 dòng.
// Sự kiện: vao_app · mo_goc_cay · bay_cay · bam_bao_gia · bam_co_o_shop · dang_ky_dot_dau · khao_sat_gia (kèm mức 1/2/3).
// Nguồn đến: đọc ?nguon=fb1 trên link, gửi kèm lượt vao_app (máy chủ chỉ giữ ở lượt vao_app ĐẦU TIÊN của máy).
// Lỗi gửi → bỏ qua im lặng (KHÔNG gọi pbBaoLoi, không chặn app). Chủ shop (/chu) và link thử (?thu=…) không tính.
const PB_PHIEU_KHOA = 'pb_phieu';
const PB_PHIEU_SK = { vao_app: 1, mo_goc_cay: 1, bay_cay: 1, bam_bao_gia: 1, bam_co_o_shop: 1, dang_ky_dot_dau: 1, khao_sat_gia: 1 };

function _pbPhieuMa() {
  try {
    const b = new Uint8Array(16); crypto.getRandomValues(b);
    return Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  } catch (e) {
    let s = ''; for (let i = 0; i < 32; i++) s += Math.floor(Math.random() * 16).toString(16);
    return s;
  }
}
function _pbPhieuDoc() { try { return JSON.parse(localStorage.getItem(PB_PHIEU_KHOA) || '{}') || {}; } catch (e) { return {}; } }

/** Đếm 1 sự kiện (sk), riêng 'khao_sat_gia' truyền thêm muc 1/2/3. Không trả gì, không ném lỗi. */
function pbPhieu(sk, muc) {
  try {
    if (!PB_PHIEU_SK[sk] || typeof SB === 'undefined' || typeof homNay !== 'function') return;
    const q = new URLSearchParams(location.search);
    if (q.get('chu') || q.get('thu')) return; // chủ shop / link thử → không tính
    if (typeof docPhienGoc === 'function' && (docPhienGoc() || {}).chu) return;
    muc = sk === 'khao_sat_gia' ? +muc : 0;
    if (sk === 'khao_sat_gia' && !(muc >= 1 && muc <= 3)) return;
    const st = _pbPhieuDoc();
    if (!/^[a-f0-9]{32}$/.test(st.id || '')) st.id = _pbPhieuMa();
    st.g = st.g || {};
    const ngay = homNay(), khoa = sk + (muc ? '|' + muc : '');
    if (st.g[khoa] === ngay) return;
    Object.keys(st.g).forEach(k => { if (st.g[k] !== ngay) delete st.g[k]; }); // chỉ nhớ trong ngày → máy nhẹ
    st.g[khoa] = ngay; // đánh dấu trước để bấm nhiều lần không gửi trùng
    try { localStorage.setItem(PB_PHIEU_KHOA, JSON.stringify(st)); } catch (e) { return; } // không lưu được mã máy → không đếm (tránh đếm trùng)
    const nguon = sk === 'vao_app' ? (q.get('nguon') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 20) : '';
    const huy = () => { const s2 = _pbPhieuDoc(); if (s2.g && s2.g[khoa] === ngay) { delete s2.g[khoa]; try { localStorage.setItem(PB_PHIEU_KHOA, JSON.stringify(s2)); } catch (e) { /* bỏ qua */ } } };
    fetch(SB.url + '/rest/v1/rpc/ghi_phieu', {
      method: 'POST', keepalive: true,
      headers: { apikey: SB.key, 'Content-Type': 'application/json', Authorization: 'Bearer ' + SB.key },
      body: JSON.stringify({ p_may: st.id, p_su_kien: sk, p_muc: muc, p_nguon: nguon || null }),
    }).then(r => { if (r.status >= 500) huy(); }, huy); // đứt mạng / máy chủ hỏng → lần mở sau gửi lại; lỗi khác thì thôi
  } catch (e) { /* đếm không được thì thôi, không ảnh hưởng app */ }
}
