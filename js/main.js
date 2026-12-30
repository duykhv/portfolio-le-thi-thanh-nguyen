(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));
/* cây phô mai cuối trang: nắm rồi kéo, kéo quá dài thì đứt */
const keo = $('#keo'), kT = $('#kT'), kP = $('#kP'), soiV = $$('#soiKeo .v'), soiR = $$('#soiKeo .r'), NEN = 26; let gian = NEN, dich = NEN, van = 0, nam = false, x0 = 0, g0 = 0, dut = false, chayK = false;
const veKeo = () => { kT.setAttribute('transform', `translate(${-gian} 0)`); kP.setAttribute('transform', `translate(${gian} 0)`); const d = Math.max(0, gian - NEN); [-40, -20, 0, 20, 40].forEach((y, i) => { const w = Math.max(3, (i % 2 ? 17 : 24) * (1 - d / 330)), v = 8 + d * (.12 + i * .1), p = dut ? '' : `M${-gian + 6} ${y}Q0 ${y * .7 + v} ${gian - 6} ${y}`; soiV[i].setAttribute('d', p); soiR[i].setAttribute('d', p); soiV[i].setAttribute('stroke-width', w + 9); soiR[i].setAttribute('stroke-width', w); }); };
const chayKeo = () => { van = (van + (dich - gian) * .14) * .8; gian = Math.max(4, gian + van); veKeo(); if (nam || Math.abs(van) > .05 || Math.abs(dich - gian) > .3) requestAnimationFrame(chayKeo); else { chayK = false; gian = dich; veKeo(); } }; const goiKeo = () => { if (!chayK) { chayK = true; requestAnimationFrame(chayKeo); } };
const dutKeo = () => { dut = true; nam = false; dich = 300; goiKeo(); const r = keo.getBoundingClientRect(); if (!TINH) for (let i = 0; i < 18; i++) banManh(r.left + r.width / 2, r.top + r.height / 2, 190); setTimeout(() => { dut = false; dich = NEN; goiKeo(); }, 700); };
const tl = () => 1120 / keo.getBoundingClientRect().width;
keo.addEventListener('pointerdown', e => { if (dut) return; nam = true; x0 = e.clientX; g0 = gian; keo.setPointerCapture(e.pointerId); dich = gian + 16; goiKeo(); });
keo.addEventListener('pointermove', e => { if (!nam) return; const phia = x0 > keo.getBoundingClientRect().left + keo.getBoundingClientRect().width / 2 ? 1 : -1; dich = kep(g0 + (e.clientX - x0) * phia * tl(), 10, 330); goiKeo(); if (dich > 262) dutKeo(); });
['pointerup', 'pointercancel'].forEach(k => keo.addEventListener(k, () => { if (!nam) return; nam = false; if (Math.abs(dich - g0) < 20) { dich = 170; goiKeo(); setTimeout(() => { if (!nam && !dut) { dich = NEN; goiKeo(); } }, 420); } else { dich = NEN; goiKeo(); } }));
keo.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!dut) dutKeo(); } }); veKeo();
/* mảnh vụn: tim, phô mai */
let conManh = 0; const HINH = ['<path d="M0 12C-26 -6 -14 -26 0 -12C14 -26 26 -6 0 12Z" fill="#e8628c"/>', '<path d="M-16 8Q-18 -10 0 -12Q18 -12 17 4Q10 18 -16 8Z" fill="#ffdf80"/>', '<path d="M-6 -16Q0 -22 6 -16V14Q0 20 -6 14Z" fill="#f4ad5c"/>'];
function banManh(x, y, xa) { if (conManh > 30) return; conManh++; const d = document.createElement('i'), c = ng(20, 38); d.className = 'manh'; d.style.cssText = `left:${x - c / 2}px;top:${y - c / 2}px;width:${c}px`; d.innerHTML = `<svg viewBox="-24 -24 48 48" stroke="#5b2a3c" stroke-width="4" stroke-linejoin="round">${HINH[ng(0, 3) | 0]}</svg>`; document.body.append(d); const a = ng(0, 6.3), r = ng(.3, 1) * xa; d.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 30}px) rotate(${ng(-120, 120)}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.cos(a) * r * 1.2}px,${Math.sin(a) * r + 90}px) rotate(${ng(-220, 220)}deg) scale(.6)`, opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => { d.remove(); conManh--; }; }

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };
/* cán cân phô mai: nghiêng theo chuột, chạm thì đòn cân bị kéo dài */
const dau = $('#dau'), can = $('#can'), don = $('#don'), nT = $('#don .nT'), nP = $('#don .nP'), dk = $('#donKeo'), dia = [[$('#canTrai'), -1], [$('#canPhai'), 1]].map(([e, s]) => [s, $('.vien-day', e), $('.day-can', e), $('.dia', e), 0, 0]);
let gm = 0, goc = 0, vg = 0, keoD = 0, vk = 0, tc = 0; theoChuot.push((x, y) => { if (dau.classList.contains('song')) gm = (x / innerWidth * 2 - 1) * 8; });
const veCan = t => { requestAnimationFrame(veCan); if (!dau.classList.contains('song') || html.classList.contains('mo') && t < 1200) return; const dt = Math.min(2.4, (t - tc) / 16.7); tc = t;
  vg = (vg + (gm + Math.sin(t / 1500) * 2.4 - goc) * .018 * dt) * .955; goc += vg * dt; vk = (vk - keoD * .05 * dt) * .9; keoD += vk * dt; const r = goc * Math.PI / 180, R = 300 + keoD;
  don.setAttribute('transform', `translate(450 205) rotate(${goc.toFixed(2)})`); nT.setAttribute('transform', `translate(${(-56 - keoD).toFixed(1)} 0)`); nP.setAttribute('transform', `translate(${(56 + keoD).toFixed(1)} 0)`); dk.setAttribute('transform', `scale(${(1 + keoD / 56).toFixed(3)} ${(1 - keoD / 260).toFixed(3)})`);
  for (const d of dia) { const s = d[0], ex = 450 + s * R * Math.cos(r) - 40 * Math.sin(r), ey = 205 + s * R * Math.sin(r) + 40 * Math.cos(r); d[5] = (d[5] + (-vg * 1.6 * s - d[4]) * .05 * dt) * .95; d[4] += d[5] * dt; const a = d[4] * .12, px = ex + Math.sin(a) * 330, py = ey + 330, p = `M${ex.toFixed(1)} ${ey.toFixed(1)}L${(px - 100).toFixed(1)} ${(py - 14).toFixed(1)}M${ex.toFixed(1)} ${ey.toFixed(1)}L${(px + 100).toFixed(1)} ${(py - 14).toFixed(1)}`; d[1].setAttribute('d', p); d[2].setAttribute('d', p); d[3].setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(-a * 40).toFixed(2)})`); } }; requestAnimationFrame(veCan);
can.addEventListener('pointerdown', e => { vk = 9; vg += (e.clientX > innerWidth * .7 ? 1 : -1) * .9; for (let i = 0; i < 7; i++) banManh(e.clientX, e.clientY, 110); });
/* chạm chỗ trống thì rơi tim và phô mai */
addEventListener('pointerdown', e => { if (hop.open || e.target.closest('dialog,#can,#keo,a,button')) return; for (let i = 0; i < 6; i++) banManh(e.clientX, e.clientY, 80); }, { passive: true });

})();
