// THƯ VIỆN "CÂY TRONG NHÀ" (1221f, anh duyệt 20/12/2026): 9 loài, mỗi loài 1 thẻ mở ra xem: câu cho khách đã duyệt + độc/không độc với chó mèo (link ASPCA) + nguồn + Hỏi shop.
// Chữ: noi-dung/cay-trong-nha.json (nguyên văn bản duyệt thu-vien-cay-trong-nha-dot1-2012.md). Không giá, không thuốc, không chữ game/chơi.
// Mở bằng ctnMo(nd) từ trang chủ (man-hinh/trang-chu.js, ô "Cây trong nhà"). Màn phủ toàn màn dùng lại lớp .tc-tvm của Thư viện (giao-dien.css).
// Chạy được khi chưa kích hoạt. Mọi hàm ngoài (h, nutLienHe, layNoiDungMotFile) đều kiểm typeof; thiếu thì không lỗi.
let _ctnChu = null;
function ctnChu() {
  if (typeof layNoiDungMotFile !== 'function') return Promise.reject(new Error('thiếu hàm nạp'));
  if (!_ctnChu) _ctnChu = layNoiDungMotFile('cay-trong-nha.json').catch(e => { _ctnChu = null; throw e; });
  return _ctnChu;
}

function ctnKieu() {
  if (document.getElementById('kieu-cay-trong-nha')) return;
  const s = document.createElement('style');
  s.id = 'kieu-cay-trong-nha';
  s.textContent = '.ctn-ds{display:flex;flex-direction:column;gap:10px;margin:0;padding:0;list-style:none}'
    + '.ctn-the{background:var(--pb-mat,#fff);border:1.5px solid var(--vien);border-radius:16px;overflow:hidden}'
    + '.ctn-dau{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;min-height:64px;padding:10px 12px;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '.ctn-dau:active{background:var(--pb-nen-xanh,#edf5e8)}'
    + '.ctn-dau>span:first-child{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}'
    + '.ctn-dau b{font-size:17px;line-height:1.25;color:var(--pb-rung,#0e5a2c)}'
    + '.ctn-kh{font-size:14px;font-style:italic;color:var(--nhat);line-height:1.3}'
    + '.ctn-chip{align-self:flex-start;margin-top:4px;padding:3px 10px;border-radius:999px;font-size:13px;font-weight:700;line-height:1.3}'
    + '.ctn-chip.co{background:var(--sap-nen);color:var(--sap)}.ctn-chip.khong{background:var(--ok-nen);color:var(--ok)}'
    + '.ctn-mui{flex:none;font-size:20px;color:var(--nhat);transition:transform .2s}.ctn-the.mo .ctn-mui{transform:rotate(90deg)}'
    + '.ctn-than{padding:0 12px 12px;border-top:1px dashed var(--vien)}'
    + '.ctn-cau{margin:10px 0;padding:10px 12px;background:var(--pb-nen-xanh,#edf5e8);border-radius:12px;line-height:1.5}'
    + '.ctn-than a.ctn-lk{display:inline-flex;align-items:center;min-height:44px;padding:0 4px;color:var(--pb-rung,#0e5a2c);font-weight:700}'
    + '.ctn-nguon{margin:0;display:flex;align-items:flex-start;gap:6px}.ctn-nguon>span:first-child{flex:none;min-height:44px;display:flex;align-items:center}'
    + '.ctn-nguon-ds{display:flex;flex-direction:column;align-items:flex-start}.ctn-nguon a{display:inline-flex;align-items:center;min-height:44px;padding:0 2px;color:var(--pb-rung,#0e5a2c)}'
    + '@media (prefers-reduced-motion: reduce){.ctn-mui{transition:none}}';
  document.head.append(s);
}

function ctnThe(nd, c, T) {
  const the = h('li', { class: 'ctn-the' });
  const than = h('div', { class: 'ctn-than', hidden: '' },
    h('p', { class: 'ctn-cau' }, c.cau),
    h('a', { class: 'ctn-lk', href: c.aspca, target: '_blank', rel: 'noopener' }, T.aspca),
    h('div', { class: 'nho ctn-nguon' }, h('span', {}, T.nguon), h('span', { class: 'ctn-nguon-ds' }, ...(c.nguon || []).map(n => h('a', { href: n.link, target: '_blank', rel: 'noopener' }, n.ten)))),
    typeof nutLienHe === 'function' && nd && nd.lienHe ? nutLienHe(nd.lienHe) : '');
  const dau = h('button', { class: 'ctn-dau', type: 'button', 'aria-expanded': 'false' },
    h('span', {}, h('b', {}, c.ten), h('span', { class: 'ctn-kh' }, c.khoa_hoc), h('span', { class: 'ctn-chip ' + (c.doc ? 'co' : 'khong') }, c.doc ? T.doc_co : T.doc_khong)),
    h('span', { class: 'ctn-mui', 'aria-hidden': 'true' }, '›'));
  dau.onclick = () => {
    const mo = than.hidden;
    than.hidden = !mo; dau.setAttribute('aria-expanded', mo ? 'true' : 'false'); the.classList.toggle('mo', mo);
  };
  the.append(dau, than);
  return the;
}

/** Màn "Cây trong nhà" phủ toàn màn. 4 trạng thái: đang tải / trống / lỗi / xong. */
let _ctn = null;
function ctnMo(nd) {
  if (typeof h !== 'function') return;
  ctnKieu();
  if (!_ctn) {
    const than = h('div', { class: 'tc-tvm-than' });
    const man = h('div', { class: 'tc-tvm', role: 'dialog', 'aria-label': 'Cây trong nhà' });
    const dong = () => { man.classList.remove('mo'); document.documentElement.classList.remove('tc-tvm-khoa'); window.scrollTo(0, _ctn.y); };
    const lui = () => { if (history.state && history.state.ctn) history.back(); else dong(); };
    man.append(h('div', { class: 'tc-tvm-dau' }, h('button', { class: 'tc-tvm-lui', type: 'button', onclick: lui }, '‹ Quay lại'), h('b', {}, 'Cây trong nhà')), than);
    window.addEventListener('popstate', () => { if (man.classList.contains('mo') && !(history.state && history.state.ctn)) dong(); });
    document.body.append(man);
    _ctn = { man, than, y: 0 };
  }
  const { man, than } = _ctn;
  _ctn.y = window.scrollY;
  try { history.pushState({ ctn: 1 }, ''); } catch (e) { /* không có lịch sử cũng không sao */ }
  document.documentElement.classList.add('tc-tvm-khoa');
  man.classList.add('mo');
  man.scrollTop = 0;
  const loi = () => than.replaceChildren(h('p', { class: 'nho' }, (nd && nd.loiNhan && nd.loiNhan.loi_mang) || 'Dạ chưa tải được, anh/chị thử lại sau giúp shop ạ.'));
  than.replaceChildren(h('p', { class: 'nho' }, 'Đang tải…'));
  ctnChu().then(j => {
    const ds = (j && Array.isArray(j.cay)) ? j.cay : [];
    if (!ds.length) return loi();
    than.replaceChildren(h('ul', { class: 'ctn-ds' }, ...ds.map(c => ctnThe(nd, c, j.chu || {}))));
  }).catch(loi);
}
