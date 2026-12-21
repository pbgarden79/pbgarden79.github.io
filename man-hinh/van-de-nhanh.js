// "CÂY ĐANG CÓ VẤN ĐỀ?" CHO MÁY CHƯA KÍCH HOẠT (22/12/2026, anh chọn qua CEO 21/12; P2 giao c406) – CHƯA TẢI, chờ anh duyệt bản xem trước.
// Mở bằng vdnMo(nd) từ trang chủ: (1) ô "Cây đang có vấn đề?" trong lưới tiện ích, (2) dòng phụ dưới nút quét QR "Cây có vấn đề? Hỏi shop miễn phí" (anh chọn câu B, 22/12).
// Chọn 1 trong 3 dấu hiệu MIỄN PHÍ có sẵn trong noi-dung/van-de.json (mien_phi:true: vàng lá, rũ héo, cháy mép) → nguyên nhân + việc nên làm + nguồn,
// ĐÚNG NGUYÊN VĂN van-de.json (không có chữ mới ở phần này), cuối trang có câu hỏi shop + nút nhắn Messenger (nutLienHe có sẵn).
// Không cần máy chủ, không cần cây/mã. Không đụng nhánh máy đã kích hoạt (man-hinh/van-de-tab.js giữ nguyên). Không đếm sự kiện (pbPhieu cần thêm SQL, bỏ theo đề bài).
// Màn phủ toàn màn dùng lại lớp .tc-tvm của Thư viện (giao-dien.css), giống man-hinh/cay-trong-nha.js. Mọi hàm ngoài đều kiểm typeof; thiếu thì không lỗi.
let _vdnChu = null;
function vdnChu() {
  if (typeof layNoiDungMotFile !== 'function') return Promise.reject(new Error('thiếu hàm nạp'));
  if (!_vdnChu) _vdnChu = layNoiDungMotFile('van-de.json').catch(e => { _vdnChu = null; throw e; });
  return _vdnChu;
}

function vdnKieu() {
  if (document.getElementById('kieu-van-de-nhanh')) return;
  const s = document.createElement('style');
  s.id = 'kieu-van-de-nhanh';
  s.textContent = '.vdn-luoi{display:flex;flex-direction:column;gap:10px;margin:12px 0 0;padding:0;list-style:none}'
    + '.vdn-dh{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 14px;background:var(--pb-mat,#fff);border:1.5px solid var(--vien);border-radius:16px;cursor:pointer;-webkit-tap-highlight-color:transparent;font-weight:700;font-size:17px;color:var(--pb-rung,#0e5a2c)}'
    + '.vdn-dh:active{background:var(--pb-nen-xanh,#edf5e8)}.vdn-dh i{font-style:normal;font-size:24px;flex:none}.vdn-dh span{flex:1;min-width:0}.vdn-dh em{flex:none;font-style:normal;font-size:20px;color:var(--nhat)}'
    + '.vdn-kq h2{margin:8px 0 4px;font-size:22px;color:var(--pb-rung,#0e5a2c)}'
    + '.vdn-khoi{margin:14px 0}.vdn-khoi h3{margin:0 0 6px;font-size:17px}.vdn-khoi ul{margin:0;padding-left:20px;line-height:1.5}.vdn-khoi li{margin:4px 0}'
    + '.vdn-lui{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;min-height:44px;padding:0 4px;color:var(--pb-rung,#0e5a2c);font-weight:700;cursor:pointer}'
    + '.vdn-nguon{margin:0;display:flex;flex-direction:column;align-items:flex-start}.vdn-nguon>span{padding-top:6px}.vdn-nguon a{display:inline-flex;align-items:center;min-height:44px;padding:0 2px;color:var(--pb-rung,#0e5a2c)}'
    // dòng phụ dưới nút quét QR ở trang chủ (cùng nút chữ gạch chân như "hoặc gõ mã in trên thẻ")
    + '.tc-a-benh{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 12px;margin-top:2px;font-size:14px;font-weight:700;line-height:1.3;text-align:center;max-width:100%;padding-top:8px;padding-bottom:8px;color:var(--pb-rung,#0e5a2c);text-decoration:underline;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    // tiêu đề màn dài hơn "Cây trong nhà": giữ nút "‹ Quay lại" trên 1 dòng
    + '.vdn-man .tc-tvm-lui{white-space:nowrap;flex:none}.vdn-man .tc-tvm-dau b{min-width:0;font-size:15px;line-height:1.25}';
  document.head.append(s);
}

/** Màn phủ toàn màn. 4 trạng thái: đang tải / trống / lỗi / xong. Nút Quay lại của điện thoại đi lùi: kết quả → danh sách → đóng. */
let _vdn = null;
function vdnMo(nd) {
  if (typeof h !== 'function') return;
  vdnKieu();
  if (!_vdn) {
    const than = h('div', { class: 'tc-tvm-than' });
    const man = h('div', { class: 'tc-tvm vdn-man', role: 'dialog', 'aria-label': 'Cây đang có vấn đề?' });
    const dong = () => { man.classList.remove('mo'); document.documentElement.classList.remove('tc-tvm-khoa'); window.scrollTo(0, _vdn.y); };
    const lui = () => { if (history.state && history.state.vdn) history.back(); else dong(); };
    man.append(h('div', { class: 'tc-tvm-dau' }, h('button', { class: 'tc-tvm-lui', type: 'button', onclick: lui }, '‹ Quay lại'), h('b', {}, 'Cây đang có vấn đề?')), than);
    window.addEventListener('popstate', () => {
      if (!man.classList.contains('mo')) return;
      const st = history.state;
      if (!(st && st.vdn)) dong();
      else if (st.vdn === 1 && _vdn.veDs) { _vdn.veDs(); man.scrollTop = 0; }
    });
    document.body.append(man);
    _vdn = { man, than, y: 0, veDs: null };
  }
  const { man, than } = _vdn;
  _vdn.y = window.scrollY;
  try { history.pushState({ vdn: 1 }, ''); } catch (e) { /* không có lịch sử cũng không sao */ }
  document.documentElement.classList.add('tc-tvm-khoa');
  man.classList.add('mo');
  man.scrollTop = 0;
  const loi = () => than.replaceChildren(h('p', { class: 'nho' }, (nd && nd.loiNhan && nd.loiNhan.loi_mang) || '')); // loi_mang = câu đã duyệt (noi-dung/loi-nhan.json), không viết chữ mới
  than.replaceChildren(h('p', { class: 'nho' }, 'Đang tải…'));
  vdnChu().then(j => {
    const cc = (j && j.cau_chu) || {};
    const ds = (j && Array.isArray(j.dau_hieu)) ? j.dau_hieu.filter(d => d && d.mien_phi === true) : [];
    if (!ds.length) return loi();
    const lienHe = () => (typeof nutLienHe === 'function' && nd && nd.lienHe) ? nutLienHe(nd.lienHe) : '';
    const veKq = d => {
      const khoi = (tieuDe, mang) => mang && mang.length ? h('div', { class: 'vdn-khoi' }, h('h3', {}, tieuDe), h('ul', {}, ...mang.map(x => h('li', {}, x)))) : '';
      const lk = h('button', { class: 'vdn-lui', type: 'button', onclick: () => { if (history.state && history.state.vdn === 2) history.back(); else veDs(); } }, (cc.tab || {}).quay_lai || '‹ Chọn dấu hiệu khác');
      than.replaceChildren(lk, h('section', { class: 'vdn-kq' },
        h('h2', {}, d.bieu_tuong + ' ' + d.ten),
        typeof abAnh === 'function' && d.anh ? abAnh(d.anh, 'nho') : '',
        khoi(cc.nguyen_nhan, d.nguyen_nhan), khoi(cc.nen_lam, d.nen_lam),
        (d.nguon || []).length ? h('div', { class: 'vdn-nguon nho' }, h('span', {}, 'Nguồn:'), ...d.nguon.map(n => h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten))) : '', // mỗi nguồn 1 dòng, không có dấu "·" lẻ
        h('p', { class: 'vd-hoi' }, cc.hoi_shop), lienHe(), h('p', { class: 'nho' }, cc.ghi_chu)));
      man.scrollTop = 0;
    };
    const veDs = () => {
      than.replaceChildren(h('p', { class: 'nho' }, cc.gioi_thieu),
        h('div', { class: 'vdn-luoi' }, ...ds.map(d => h('button', { class: 'vdn-dh', type: 'button',
          onclick: () => { try { history.pushState({ vdn: 2 }, ''); } catch (e) { /* bỏ qua */ } veKq(d); } },
        h('i', { 'aria-hidden': 'true' }, d.bieu_tuong), h('span', {}, d.ten), h('em', { 'aria-hidden': 'true' }, '›')))),
        h('p', { class: 'nho' }, cc.ghi_chu));
    };
    _vdn.veDs = veDs;
    veDs();
  }).catch(loi);
}
