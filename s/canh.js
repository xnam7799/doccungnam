/* Cảnh 3D đợt 2 (26/12/2026) — three.js r160 (giấy phép MIT: /s/three-LICENSE.txt), tự lưu trên trang, không gọi máy chủ nào khác.
   Tệp này CHỈ được tải khi máy có WebGL2 và khách không bật "giảm chuyển động", "chế độ tối giản" hay tiết kiệm dữ liệu (xem cuối choi.js).
   Ba cảnh, cảnh nào cũng chỉ VẼ đè lên phần đã có sẵn trong trang (lớp DOM giữ nguyên cho máy đọc màn hình và cho máy không vẽ được):
     giayBay  — trang giấy bay và bụi sáng sau vòng sách đầu trang chủ (thay lớp bụi 2D của dong.js)
     vongXoay — hàng "Dạo một vòng tủ sách" thành một vòng sách kéo xoay được
     sachCam  — bìa sách ở trang một cuốn thành cuốn sách cầm xoay được
     trangBa  — mặt trăng ở Phòng nghe thành một quả cầu có hố, có bóng, quay chậm, có hai đốm sáng bay quanh
   Mỗi cảnh chỉ vẽ khi đang nằm trên màn hình và thẻ đang mở. Máy vẽ chậm: hạ độ nét trước, vẫn chậm thì gỡ cảnh
   (phần phẳng bên dưới hiện lại) rồi báo cho choi.js để mời khách bật chế độ tối giản. */
import * as T from "./three-r160.min.js";

const PI = Math.PI, kep = (v, a, b) => Math.min(b, Math.max(a, v)), tron = (a, b, t) => a + (b - a) * t;
const tam = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")] };
const toi = () => document.documentElement.dataset.nen === "toi";
const gieo = s => { let a = s | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } };
const anh = src => new Promise((ok, loi) => { const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = loi; i.src = src });
const ic = (t) => (window.DCNx && window.DCNx.ic) ? window.DCNx.ic(t) : "";
const PHONG = '"Be Vietnam Pro",system-ui,sans-serif';

/* ---- khung chung: canvas + máy vẽ + vòng lặp chỉ chạy khi cảnh đang được nhìn thấy + tự đo tốc độ vẽ ---- */
function may(cho, lop, o = {}) {
  const cv = document.createElement("canvas"); cv.className = lop; cv.setAttribute("aria-hidden", "true");
  /* tự xin ngữ cảnh vẽ trước: máy chỉ vẽ được bằng phần mềm (chậm, tốn pin) thì thôi, không báo lỗi gì */
  const gl = cv.getContext("webgl2", { alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true, powerPreference: "default", failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  let R; try { R = new T.WebGLRenderer({ canvas: cv, context: gl, alpha: true, antialias: true }) } catch { return null }
  R.setClearColor(0, 0);
  const M = { cv, R, W: 1, H: 1, net: Math.min(o.dpr || 2, devicePixelRatio || 1), hong: false, thay: false, chay: false, aniso: Math.min(8, R.capabilities.getMaxAnisotropy()) };
  let khung = 0, truoc = 0, dem = 0, tong = 0, xau = 0, daDo = false;
  const co = () => { M.W = Math.max(1, cho.clientWidth * (o.rong || 1)); M.H = Math.max(1, cho.clientHeight * (o.cao || 1)); R.setPixelRatio(M.net); R.setSize(M.W, M.H, false); if (M.cam) { M.cam.aspect = M.W / M.H; M.khiCo?.(); M.cam.updateProjectionMatrix() } };
  const vong = now => {
    khung = 0; if (!M.chay) return;
    const th = now - truoc; truoc = now;
    /* đo 60 khung một lần (bỏ 24 khung đầu và những khung bị trình duyệt hãm): trung bình dưới 29 khung/giây là chậm.
       Khung vẽ nhỏ (giuNet: cuốn sách cầm xoay, mặt trăng) thì không hạ độ nét, vì hạ cũng chẳng nhẹ hơn mà hình lại nhòe. */
    if (!daDo && th < 250 && ++dem > 24) { tong += th; if (dem >= 84) { const tb = tong / 60; dem = 0; tong = 0; if (tb <= 34) daDo = true; else if (++xau === 1 && M.net > 1 && !o.giuNet) { M.net = 1; co() } else if (xau >= 3) { M.hu(true); return } } }
    try { M.ve(Math.min(.05, th / 1000), now / 1000); R.render(M.canh, M.cam) } catch { M.hu(); return }
    khung = requestAnimationFrame(vong);
  };
  const bat = () => { if (!M.chay && M.thay && !document.hidden && !M.hong) { M.chay = true; truoc = performance.now(); khung = requestAnimationFrame(vong) } };
  const tat = () => { M.chay = false; if (khung) cancelAnimationFrame(khung); khung = 0 };
  const xem = new IntersectionObserver(([e]) => { M.thay = e.isIntersecting; M.thay ? bat() : tat() }, { rootMargin: "40px" });
  const an = () => document.hidden ? tat() : bat(), ro = new ResizeObserver(co), mat = e => { e.preventDefault(); M.hu() };
  const mau = new MutationObserver(() => M.khiNen?.());
  M.mo = () => { co(); ro.observe(cho); xem.observe(cho); document.addEventListener("visibilitychange", an); cv.addEventListener("webglcontextlost", mat); mau.observe(document.documentElement, { attributes: true, attributeFilter: ["data-nen"] }) };
  M.hu = cham => { if (M.hong) return; M.hong = true; tat(); xem.disconnect(); ro.disconnect(); mau.disconnect(); document.removeEventListener("visibilitychange", an); cv.removeEventListener("webglcontextlost", mat); try { M.khiHu?.() } catch { /* bỏ qua */ } cv.remove(); try { R.dispose(); R.forceContextLoss() } catch { /* bỏ qua */ } if (cham) o.cham?.() };
  M.hv = (c, lap) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = M.aniso; if (lap) t.wrapS = t.wrapT = T.RepeatWrapping; return t };
  return M;
}

/* ---- một cuốn sách dạng hộp: mặt trước là ảnh bìa, gáy lấy màu bìa và chạy tên sách, ba cạnh còn lại là ruột giấy ---- */
function xuong(M) {
  const mep = doc => { const [c, x] = tam(64, 64); x.fillStyle = "#f6efdf"; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 64; i += 2) { x.fillStyle = `rgba(120,96,70,${.07 + ((i * 37) % 11) / 90})`; doc ? x.fillRect(i, 0, 1, 64) : x.fillRect(0, i, 64, 1) } return M.hv(c) };
  const mDoc = new T.MeshStandardMaterial({ map: mep(true), roughness: .9 }), mNgang = new T.MeshStandardMaterial({ map: mep(false), roughness: .9 });
  const mauBia = img => { const [, x] = tam(4, 8); x.drawImage(img, 0, 0, Math.max(1, img.naturalWidth * .1), img.naturalHeight, 0, 0, 4, 8); const d = x.getImageData(0, 0, 4, 8).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2] } const n = d.length / 4; return [r / n, g / n, b / n] };
  /* vẽ ảnh bìa qua một canvas (cắt vừa khung như object-fit:cover): đưa thẳng thẻ <img> cho three.js thì bìa ra trong suốt (bài học ở ba.js) */
  const veBia = (img, r) => { const nw = img.naturalWidth, nh = img.naturalHeight, w = kep(nw, 256, 512), h = Math.round(w / r), [c, x] = tam(w, h), k = Math.max(w / nw, h / nh); x.drawImage(img, (w - nw * k) / 2, (h - nh * k) / 2, nw * k, nh * k); return M.hv(c) };
  const veGay = (ten, m, H, day) => {
    const w = Math.max(28, Math.round(512 * day / H)), [c, x] = tam(w, 512), sg = (m[0] * 299 + m[1] * 587 + m[2] * 114) / 1000 > 150;
    x.fillStyle = `rgb(${m.map(v => Math.round(v * .86)).join(",")})`; x.fillRect(0, 0, w, 512);
    const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(0,0,0,.3)"); g.addColorStop(.32, "rgba(255,255,255,.1)"); g.addColorStop(1, "rgba(0,0,0,.2)"); x.fillStyle = g; x.fillRect(0, 0, w, 512);
    x.save(); x.translate(w / 2, 256); x.rotate(PI / 2); x.fillStyle = sg ? "rgba(30,18,36,.9)" : "rgba(255,255,255,.94)"; x.textAlign = "center"; x.textBaseline = "middle";
    let co = Math.min(30, Math.round(w * .5)); x.font = `700 ${co}px ${PHONG}`; while (x.measureText(ten).width > 440 && co > 14) { co -= 2; x.font = `700 ${co}px ${PHONG}` }
    let t = ten; while (x.measureText(t + "…").width > 440 && t.length > 4) t = t.slice(0, -2); x.fillText(t === ten ? ten : t.trimEnd() + "…", 0, 1); x.restore(); return M.hv(c);
  };
  /* bìa sau (chỉ cuốn sách cầm xoay cần, vì nó quay đủ vòng): màu loang lấy từ chính bìa trước, khung mảnh, tên sách và tác giả. Không bịa lời giới thiệu. */
  const veSau = (img, ten, tg, r, m) => {
    const w = 384, h = Math.round(w / r), [c, x] = tam(w, h), [nc, nx] = tam(3, 4), [tc, tx_] = tam(24, 32), sg = (m[0] * 299 + m[1] * 587 + m[2] * 114) / 1000 > 150, muc = sg ? "38,22,44" : "255,250,244";
    nx.imageSmoothingQuality = tx_.imageSmoothingQuality = x.imageSmoothingQuality = "high"; nx.drawImage(img, 0, 0, 3, 4); tx_.drawImage(nc, -4, -5, 32, 42);
    x.save(); x.translate(w, 0); x.scale(-1, 1); x.drawImage(tc, -w * .06, -h * .06, w * 1.12, h * 1.12); x.restore();   // ảnh bìa thu còn 3×4 điểm rồi phóng to hai lần: thành mảng màu loang êm (chữ trên bìa không còn hằn thành vệt), lật ngang cho liền với gáy
    x.fillStyle = sg ? "rgba(255,250,244,.34)" : "rgba(22,12,30,.36)"; x.fillRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(255,255,255,.06)"); g.addColorStop(.86, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.22)"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    const le = Math.round(w * .075); x.strokeStyle = `rgba(${muc},.34)`; x.lineWidth = 1.5; x.strokeRect(le, le, w - le * 2, h - le * 2);
    x.fillStyle = `rgba(${muc},.94)`; x.textAlign = "center"; x.textBaseline = "alphabetic";
    const rong = w - le * 4, chia = co => { x.font = `800 ${co}px "Playfair Display",Georgia,serif`; const ds = []; let d = ""; for (const t of ten.split(/\s+/)) { const th = d ? d + " " + t : t; if (d && x.measureText(th).width > rong) { ds.push(d); d = t } else d = th } if (d) ds.push(d); return ds };
    let co = 40, ds = chia(co); while ((ds.length > 4 || ds.some(d => x.measureText(d).width > rong)) && co > 20) { co -= 2; ds = chia(co) } ds = ds.slice(0, 5);
    const cao = co * 1.22, y0 = h * .36 - (ds.length - 1) * cao / 2; ds.forEach((d, i) => x.fillText(d, w / 2, y0 + i * cao, rong + 8));
    let y = y0 + (ds.length - 1) * cao + co * .7; x.fillStyle = `rgba(${muc},.5)`; x.fillRect(w / 2 - 22, y, 44, 2);
    if (tg) { x.fillStyle = `rgba(${muc},.82)`; let cg = 19; x.font = `600 ${cg}px ${PHONG}`; while (x.measureText(tg).width > rong && cg > 12) { cg -= 1; x.font = `600 ${cg}px ${PHONG}` } x.fillText(tg, w / 2, y + 2 + cg * 1.9, rong + 8) }
    x.fillStyle = `rgba(${muc},.42)`; for (const dx of [-14, 0, 14]) { x.beginPath(); x.arc(w / 2 + dx, h - le - 26, 2.2, 0, PI * 2); x.fill() }
    return M.hv(c);
  };
  return (img, ten, { r = .685, day = .16, sau = false, tg = "" } = {}) => {
    const H = 1 / r, m = mauBia(img);
    const s = new T.Mesh(new T.BoxGeometry(1, H, day), [mDoc, new T.MeshStandardMaterial({ map: veGay(ten, m, H, day), roughness: .72 }), mNgang, mNgang,
      new T.MeshStandardMaterial({ map: veBia(img, r), roughness: .56 }), sau ? new T.MeshStandardMaterial({ map: veSau(img, ten, tg, r, m), roughness: .62 }) : new T.MeshStandardMaterial({ color: new T.Color().setRGB(m[0] * .8 / 255, m[1] * .8 / 255, m[2] * .8 / 255, T.SRGBColorSpace), roughness: .72 })]);
    s.userData.H = H; return s;
  };
}
const bongTron = M => { const [c, x] = tam(128, 64); x.scale(1, .5); const g = x.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, "rgba(40,16,48,.55)"); g.addColorStop(.55, "rgba(40,16,48,.2)"); g.addColorStop(1, "rgba(40,16,48,0)"); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return M.hv(c) };

/* ================= 1. TRANG GIẤY BAY sau vòng sách đầu trang chủ ================= */
export function giayBay(hero, o = {}) {
  const M = may(hero, "troi3", { dpr: 1.5, cham: o.cham }); if (!M) return null;
  const NHO = matchMedia("(max-width:820px)").matches, N = NHO ? 11 : 24, NB = NHO ? 34 : 72, rd = gieo(2612), CHUOT = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const canh = M.canh = new T.Scene(), cam = M.cam = new T.PerspectiveCamera(36, 1, .1, 40), TAN = Math.tan(18 * PI / 180); cam.position.set(0, 0, 10);
  const troi = new T.HemisphereLight(0xffffff, 0xf2cfc4, 2.4), den = new T.DirectionalLight(0xfff0da, 1.5); den.position.set(-.5, .8, .9); canh.add(troi, den);
  const veTrang = chu => { const [c, x] = tam(128, 180); x.fillStyle = "#fffdf7"; x.fillRect(0, 0, 128, 180); if (chu) { x.fillStyle = "rgba(96,74,110,.2)"; for (let k = 0, y = 26; y < 158; y += 11, k++) x.fillRect(16, y, 96 * (k % 5 === 4 ? .5 : .88 + rd() * .12), 3) } return M.hv(c) };
  const tChu = veTrang(true), tTrang = veTrang(false);
  /* ba kiểu cong của tờ giấy */
  const hinh = [.22, -.16, .34].map((k, j) => { const g = new T.PlaneGeometry(1, 1.4, 10, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, k * (x * x * 4 - .25) + (j === 2 ? .08 * Math.sin(x * 2 * PI) : 0)) } g.computeVertexNormals(); return g });
  const la = Array.from({ length: N }, (_, i) => {
    const l = new T.Mesh(hinh[i % 3], new T.MeshStandardMaterial({ map: i % 3 ? tChu : tTrang, side: T.DoubleSide, roughness: .95, transparent: true, depthWrite: false }));
    l.userData = { x: rd() * 2 - 1, y: rd() * 2 - 1, z: -7 + rd() * 9.5, vy: .09 + rd() * .2, lac: rd() * 6.28, bx: .2 + rd() * .45, wx: (rd() - .5) * .7, wy: (rd() - .5) * .9, wz: (rd() - .5) * .5 };
    l.rotation.set(rd() * 6.28, rd() * 6.28, rd() * 6.28); l.scale.setScalar(.32 + rd() * .34); canh.add(l); return l;
  });
  /* bụi sáng */
  const bp = new Float32Array(NB * 3), bm = new Float32Array(NB * 4), bui = Array.from({ length: NB }, () => ({ x: rd() * 2 - 1, y: rd() * 2 - 1, z: -6 + rd() * 9, v: .03 + rd() * .09, p: rd() * 6.28, n: .45 + rd() * .55 }));
  const bg = new T.BufferGeometry(); bg.setAttribute("position", new T.BufferAttribute(bp, 3)); bg.setAttribute("color", new T.BufferAttribute(bm, 4));
  const [dc, dx] = tam(64, 64), dg = dx.createRadialGradient(32, 32, 0, 32, 32, 32); dg.addColorStop(0, "rgba(255,255,255,1)"); dg.addColorStop(.35, "rgba(255,255,255,.5)"); dg.addColorStop(1, "rgba(255,255,255,0)"); dx.fillStyle = dg; dx.fillRect(0, 0, 64, 64);
  const bmt = new T.PointsMaterial({ size: .2, map: M.hv(dc), transparent: true, depthWrite: false, vertexColors: true, sizeAttenuation: true }), diem = new T.Points(bg, bmt); diem.frustumCulled = false; canh.add(diem);
  let dem_ = 1, mauBui = [1, 1, 1];
  M.khiNen = () => { const d = toi(); dem_ = d ? .62 : 1; troi.intensity = d ? 1.4 : 2.4; den.intensity = d ? 1.1 : 1.5; for (const l of la) l.material.color.set(d ? 0xc3b4de : 0xffffff); mauBui = d ? [1, .86, .7] : [1, 1, 1]; bmt.blending = d ? T.AdditiveBlending : T.NormalBlending; bmt.needsUpdate = true };
  M.khiNen();
  /* chỗ chữ thì để yên: giấy và bụi chỉ hiện ở nửa có vòng sách (bên phải trên máy tính, phía dưới trên điện thoại) */
  const che = (nx, ny) => NHO ? kep((-ny - .02) / .3, 0, 1) : kep((nx + .1) / .3, 0, 1);
  let mx = 0, my = 0;
  const chuot = e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 };
  if (CHUOT) hero.addEventListener("pointermove", chuot, { passive: true });
  M.khiHu = () => hero.removeEventListener("pointermove", chuot);
  M.ve = (dt, t) => {
    const cuon = kep(scrollY / M.H, 0, 1.2);
    cam.position.x += (mx * .9 - cam.position.x) * Math.min(1, dt * 2.2); cam.position.y += (-my * .5 - cuon * 1.3 - cam.position.y) * Math.min(1, dt * 2.2); cam.lookAt(cam.position.x * .3, cam.position.y * .3, 0);
    for (const l of la) {
      const u = l.userData, hh = TAN * (10 - u.z), hw = hh * cam.aspect;
      u.y += u.vy * dt / (hh + 1); if (u.y > 1) { u.y = -1; u.x = rd() * 2 - 1 }
      const x = u.x * hw * 1.08 + Math.sin(t * .35 + u.lac) * u.bx, y = u.y * (hh + 1);
      l.position.set(x, y, u.z); l.rotation.x += u.wx * dt; l.rotation.y += u.wy * dt; l.rotation.z += u.wz * dt;
      l.material.opacity = tron(.4, .95, (u.z + 7) / 9.5) * che(x / hw, y / hh) * dem_;
    }
    for (let i = 0; i < NB; i++) {
      const u = bui[i], hh = TAN * (10 - u.z), hw = hh * cam.aspect;
      u.y += u.v * dt / (hh + .5); if (u.y > 1) { u.y = -1; u.x = rd() * 2 - 1 }
      const x = u.x * hw + Math.sin(t * .5 + u.p) * .25, y = u.y * (hh + .5);
      bp[i * 3] = x; bp[i * 3 + 1] = y; bp[i * 3 + 2] = u.z;
      bm[i * 4] = mauBui[0]; bm[i * 4 + 1] = mauBui[1]; bm[i * 4 + 2] = mauBui[2]; bm[i * 4 + 3] = u.n * (.5 + .5 * Math.sin(t * 1.3 + u.p)) * che(x / hw, y / hh) * (dem_ < 1 ? .8 : .9);
    }
    bg.attributes.position.needsUpdate = true; bg.attributes.color.needsUpdate = true;
  };
  hero.prepend(M.cv); M.mo(); return M;
}

/* ================= 2. DẠO MỘT VÒNG TỦ SÁCH: hàng sách thường thành một dãy sách 3D lật qua lật lại, kéo được ================= */
export function vongXoay(hang, o = {}) {
  const as = [...hang.querySelectorAll(":scope > a")].filter(a => a.querySelector("img")); if (as.length < 8) return null;
  const M = may(hang, "vx3", { dpr: 2, cham: o.cham }); if (!M) return null;
  const N = as.length, tao = xuong(M), CHUOT = matchMedia("(hover:hover) and (pointer:fine)").matches, cv = M.cv, D = 4.7, LECH = -.42, NGHIENG = 1.02, KE = .6;
  const canh = M.canh = new T.Scene(), cam = M.cam = new T.PerspectiveCamera(30, 1, .5, 40), nhom = new T.Group(); canh.add(nhom);
  const troi = new T.HemisphereLight(0xffffff, 0xe9dcef, 2.3), den = new T.DirectionalLight(0xfff3e2, 1.7); den.position.set(-.3, 1, 1.6); canh.add(troi, den);
  M.khiNen = () => { troi.intensity = toi() ? 1.5 : 2.3; den.intensity = toi() ? 1.25 : 1.7 }; M.khiNen();
  M.khiCo = () => { cam.position.set(0, LECH, D); cam.lookAt(0, LECH, 0) };          // máy quay hạ thấp một chút: dãy sách nằm ở phần trên, phía dưới chừa chỗ cho tên sách
  const bongHV = bongTron(M), bongH = new T.PlaneGeometry(1.7, .8);
  const sach = as.map((a, i) => ({ a, i, ten: a.querySelector("b")?.textContent || "", tg: a.querySelector("small")?.textContent.trim() || "", src: a.querySelector("img").getAttribute("src"), r: parseFloat(a.querySelector(".q")?.style.getPropertyValue("--r")) || .685, g: new T.Group(), l: null, pha: i * 2.399 }));
  const nap = s => anh(s.src).then(img => {
    if (M.hong) return; s.l = tao(img, s.ten, { r: s.r, day: .13 + (s.i * 7 % 5) * .022 }); s.l.position.y = s.l.userData.H / 2 - .73;
    const b = new T.Mesh(bongH, new T.MeshBasicMaterial({ map: bongHV, transparent: true, depthWrite: false, opacity: toi() ? .5 : .62 })); b.rotation.x = -PI / 2; b.position.y = -.75; s.g.add(s.l, b); s.g.visible = false; nhom.add(s.g);
  }).catch(() => { /* thiếu một bìa thì dãy sách vẫn chạy */ });

  /* chữ dưới dãy sách: cuốn đang ở chính giữa */
  const ten = document.createElement("div"); ten.className = "vx-ten"; ten.innerHTML = `<b></b><small></small><a class="lk" href="#">Mở cuốn này${ic("phai")}</a>`;
  const [tb, ts, tl] = ten.children, mt0 = document.querySelector(`[data-hang="${hang.id}"]`), mt = document.createElement("span"); mt.className = "mt vx-mt";
  mt.innerHTML = `<button class="tron" type="button" aria-label="Lật sang cuốn bên trái">${ic("mt-trai")}</button><button class="tron" type="button" aria-label="Lật sang cuốn bên phải">${ic("mt-phai")}</button>`;
  /* vt = dãy sách đang trượt tới đâu, tính bằng số cuốn: cuốn i nằm ở ô (i + vt), ô 0 là chính giữa */
  let vt = 0, van = 0, dich = null, keo = false, x0 = 0, v0 = 0, xa = 0, tx = 0, tv = 0, cho = 0, dung = false, hien = -1, nx = 0, ny = 0, tnx = 0, tny = 0, tren = false;
  const o_ = i => { let u = ((i + vt) % N + N) % N; if (u > N / 2) u -= N; return u };
  const pxBuoc = () => M.H / (2 * D * Math.tan(cam.fov * PI / 360)) * .92;       // kéo chừng này px thì dãy sách trượt đúng một cuốn
  const doiTen = i => { hien = i; const s = sach[i]; tb.textContent = s.ten; ts.textContent = s.tg; tl.href = s.a.getAttribute("href"); tl.setAttribute("aria-label", "Mở cuốn " + s.ten); ten.classList.remove("doi"); void ten.offsetWidth; ten.classList.add("doi") };
  const buoc = k => { dich = Math.round(dich ?? vt) + k; van = 0; cho = 0 };
  const den_ = i => { dich = Math.round(vt - o_(i)); van = 0; cho = 0 };
  const tia = new T.Raycaster(), diem = new T.Vector2();
  const trung = e => { const r = cv.getBoundingClientRect(); diem.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); tia.setFromCamera(diem, cam); const tr = tia.intersectObjects(sach.filter(s => s.l && s.g.visible).map(s => s.l), false)[0]; return tr ? sach.find(s => s.l === tr.object) : null };
  cv.addEventListener("pointerdown", e => { if (e.button) return; keo = true; dich = null; van = 0; x0 = tx = e.clientX; v0 = vt; xa = 0; tv = performance.now(); try { cv.setPointerCapture(e.pointerId) } catch { /* bỏ qua */ } cv.classList.add("keo") });
  cv.addEventListener("pointermove", e => {
    const r = cv.getBoundingClientRect(); tnx = (e.clientX - r.left) / r.width - .5; tny = (e.clientY - r.top) / r.height - .5;
    if (!keo) { if (CHUOT) cv.style.cursor = trung(e) ? "pointer" : ""; return }
    const now = performance.now(), dx = e.clientX - tx; xa = Math.max(xa, Math.abs(e.clientX - x0)); vt = v0 + (e.clientX - x0) / pxBuoc();
    if (now > tv) van = tron(van, dx / pxBuoc() / ((now - tv) / 1000), .5); tx = e.clientX; tv = now;
  });
  const tha = e => { if (!keo) return; keo = false; cv.classList.remove("keo"); cho = 0; if (xa < 6) { van = 0; const s = trung(e); if (s) s.i === hien ? s.a.click() : den_(s.i); else dich = Math.round(vt) } else if (Math.abs(van) < 1.2) { van = 0; dich = Math.round(vt) } else van = kep(van, -14, 14) };
  cv.addEventListener("pointerup", tha); cv.addEventListener("pointercancel", () => { if (keo) { keo = false; cv.classList.remove("keo"); van = 0; dich = Math.round(vt) } });
  cv.addEventListener("pointerenter", () => { tren = true }); cv.addEventListener("pointerleave", () => { tren = false; tnx = tny = 0 });
  mt.children[0].onclick = () => buoc(1); mt.children[1].onclick = () => buoc(-1);
  tl.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { e.preventDefault(); buoc(1) } else if (e.key === "ArrowRight") { e.preventDefault(); buoc(-1) } });
  ten.addEventListener("focusin", () => { dung = true }); ten.addEventListener("focusout", () => { dung = false });
  M.ve = (dt, t) => {
    if (!keo) {
      if (dich != null) { const d = dich - vt; vt += d * Math.min(1, dt * 6.5); if (Math.abs(d) < .002) { vt = dich; dich = null } }
      else if (Math.abs(van) > .05) { vt += van * dt; van *= Math.exp(-2.6 * dt); if (Math.abs(van) < 1.2) { dich = Math.round(vt + van * .16); van = 0 } }
      else if (!dung && !(tren && CHUOT)) { cho += dt; if (cho > 3.4) buoc(-1) }
    }
    const tm = ((Math.round(-vt) % N) + N) % N; if (tm !== hien) doiTen(tm);
    nx += (tnx - nx) * Math.min(1, dt * 6); ny += (tny - ny) * Math.min(1, dt * 6);
    const tam_ = M.W / M.H > 2.4 ? 8.6 : 4.6;                                       // ngoài tầm nhìn thì khỏi vẽ
    for (const s of sach) {
      if (!s.l) continue;
      const u = o_(s.i), au = Math.abs(u); s.g.visible = au < tam_; if (!s.g.visible) continue;
      const sg = Math.sign(u), k = kep(au, 0, 1), e = k * k * (3 - 2 * k), xa_ = Math.max(0, au - 1), giua = s.i === hien && CHUOT && tren && !keo;
      s.g.position.set(sg * (e * 1.17 + xa_ * KE), .04 * Math.sin(t * .9 + s.pha) * (1 - e * .6) + .03 * (1 - e), -e * .95 - xa_ * .06);
      s.g.rotation.y = -sg * e * NGHIENG + (giua ? nx * .55 : 0); s.l.rotation.x = giua ? ny * .24 : 0; s.g.scale.setScalar(1.08 - .1 * e);
    }
  };
  M.khiHu = () => { hang.classList.remove("co3d"); ten.remove(); mt.remove(); if (mt0) mt0.hidden = false };
  /* bảy cuốn quanh chính giữa có bìa rồi mới đổi sang 3D (khỏi thấy dãy trống), các cuốn còn lại nạp dần */
  const thuTu = sach.map(s => s.i).sort((a, b) => Math.min(a, N - a) - Math.min(b, N - b));
  Promise.all(thuTu.slice(0, 7).map(i => nap(sach[i]))).then(() => {
    if (M.hong) return; if (sach.filter(s => s.l).length < 5) { M.hu(); return }
    hang.scrollLeft = 0; hang.classList.add("co3d"); hang.append(cv, ten); if (mt0) { mt0.hidden = true; mt0.after(mt) } M.mo();
    thuTu.slice(7).reduce((p, i) => p.then(() => nap(sach[i])), Promise.resolve());
  });
  return M;
}

/* ================= 3. CUỐN SÁCH CẦM XOAY ĐƯỢC ở trang một cuốn ================= */
export function sachCam(el, o = {}) {
  const img = el.querySelector("img"); if (!img || !el.clientWidth) return null;
  const RONG = 1.9, CAO = 1.34, M = may(el, "s3c", { dpr: 2, rong: RONG, cao: CAO, cham: o.cham, giuNet: true }); if (!M) return null;
  const cv = M.cv, canh = M.canh = new T.Scene(), cam = M.cam = new T.PerspectiveCamera(26, 1, .5, 30), g = new T.Group(), CHUOT = matchMedia("(hover:hover) and (pointer:fine)").matches; canh.add(g);
  const troi = new T.HemisphereLight(0xffffff, 0xeadff0, 2.2), den = new T.DirectionalLight(0xfff3e2, 1.8), vien = new T.DirectionalLight(0xffdfe6, .8); den.position.set(-.7, .9, 1.5); vien.position.set(1.3, .3, -.6); canh.add(troi, den, vien);
  M.khiNen = () => { troi.intensity = toi() ? 1.5 : 2.2; den.intensity = toi() ? 1.4 : 1.8 }; M.khiNen();
  const DAY = .17; let s = null, Hs = 1.46;
  M.khiCo = () => { cam.position.set(0, 0, DAY / 2 + Hs * CAO / (2 * Math.tan(13 * PI / 180))); cam.lookAt(0, 0, 0) };   // bìa trước lúc nhìn thẳng cao đúng bằng ảnh phẳng
  let ry = .46, rx = 0, vy = 0, keo = false, x0 = 0, y0 = 0, r0 = 0, q0 = 0, xa = 0, tx = 0, tv = 0, nghi = 9, tren = false, px = 0, py = 0;
  el.addEventListener("pointerdown", e => { if (e.button) return; keo = true; vy = 0; x0 = tx = e.clientX; y0 = e.clientY; r0 = ry; q0 = rx; xa = 0; tv = performance.now(); try { el.setPointerCapture(e.pointerId) } catch { /* bỏ qua */ } el.classList.add("keo") });
  el.addEventListener("pointermove", e => {
    const r = el.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5; if (!keo) return;
    const now = performance.now(), dx = e.clientX - tx; xa = Math.max(xa, Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0)); ry = r0 + (e.clientX - x0) * .012; rx = kep(q0 + (e.clientY - y0) * .006, -.6, .6);
    if (now > tv) vy = tron(vy, dx * .012 / ((now - tv) / 1000), .5); tx = e.clientX; tv = now;
  });
  const tha = () => { if (!keo) return; keo = false; el.classList.remove("keo"); nghi = 0; if (xa < 6) vy = 9; else vy = kep(vy, -14, 14) };   // bấm không kéo: sách quay một vòng
  el.addEventListener("pointerup", tha); el.addEventListener("pointercancel", () => { keo = false; el.classList.remove("keo"); vy = 0; nghi = 0 });
  el.addEventListener("pointerenter", () => { tren = true }); el.addEventListener("pointerleave", () => { tren = false });
  M.ve = (dt, t) => {
    if (!s) return;
    if (!keo) {
      nghi += dt;
      let dy = .46 + .16 * Math.sin(t * .7), dx = .05 * Math.sin(t * .55); if (tren && CHUOT) { dy = .2 + px * 1.5; dx = py * .55 }
      if (Math.abs(vy) > .05) { ry += vy * dt; vy *= Math.exp(-2.2 * dt); if (Math.abs(vy) > .6) nghi = 0 }
      if (nghi > .5) { const gan = dy + Math.round((ry - dy) / (2 * PI)) * 2 * PI; ry += (gan - ry) * Math.min(1, dt * 3.4); rx += (dx - rx) * Math.min(1, dt * 4) }
    }
    s.rotation.set(rx, ry, 0); g.position.y = .028 * Math.sin(t * 1.1);
  };
  el.addEventListener("dragstart", e => e.preventDefault());
  M.khiHu = () => el.classList.remove("co3d", "keo");
  anh(el.dataset.lon || img.currentSrc || img.src).then(a => {
    if (M.hong) return; const r = el.clientWidth / el.clientHeight; Hs = 1 / r; s = xuong(M)(a, el.dataset.ten || "", { r, day: DAY, sau: true, tg: el.dataset.tg || "" }); g.add(s);
    const [bc, bx] = tam(96, 128); bx.shadowColor = "rgba(40,16,48,.9)"; bx.shadowBlur = 16; bx.shadowOffsetX = 200; bx.fillStyle = "#000"; bx.fillRect(-200 + 22, 24, 52, 80);
    const b = new T.Mesh(new T.PlaneGeometry(1.75, Hs * 1.55), new T.MeshBasicMaterial({ map: M.hv(bc), transparent: true, depthWrite: false, opacity: toi() ? .5 : .34 })); b.position.set(.1, -.1, -.42); canh.add(b);
    el.classList.add("co3d"); el.append(cv); M.mo();
  }).catch(() => M.hu());
  return M;
}

/* ================= 4. MẶT TRĂNG ở Phòng nghe ================= */
export function trangBa(svg, o = {}) {
  /* khung đặt đúng chỗ ảnh trăng phẳng: mượn luôn lớp .mat-trang để ăn luật vị trí, kích cỡ có sẵn (kể cả trên điện thoại) */
  const khung = document.createElement("span"); khung.className = "mat-trang trang3"; khung.setAttribute("aria-hidden", "true"); svg.after(khung);
  const M = khung.clientWidth ? may(khung, "", { dpr: 2, cham: o.cham, giuNet: true }) : null; if (!M) { khung.remove(); return null }
  const canh = M.canh = new T.Scene(), cam = M.cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 10), g = new T.Group(); cam.position.z = 4; canh.add(g);
  /* mặt trăng tự vẽ: nền kem, mảng sẫm loang, hố có vành sáng; một tấm xám đi kèm để mặt cầu gồ ghề thật khi ánh sáng lướt qua */
  const rd = gieo(612), [c, x] = tam(512, 256), [cb, xb] = tam(512, 256);
  x.fillStyle = "#ffe9cf"; x.fillRect(0, 0, 512, 256); xb.fillStyle = "#808080"; xb.fillRect(0, 0, 512, 256);
  const lap = ve => { for (const dx of [-512, 0, 512]) { x.save(); xb.save(); x.translate(dx, 0); xb.translate(dx, 0); ve(); x.restore(); xb.restore() } };
  for (let i = 0; i < 11; i++) { const px = rd() * 512, py = 40 + rd() * 176, r = 26 + rd() * 52; lap(() => { const k = x.createRadialGradient(px, py, r * .15, px, py, r); k.addColorStop(0, "rgba(222,176,134,.62)"); k.addColorStop(1, "rgba(222,176,134,0)"); x.fillStyle = k; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill() }) }
  for (let i = 0; i < 54; i++) {
    const px = rd() * 512, py = 18 + rd() * 220, r = 2.5 + rd() * rd() * 15;
    lap(() => {
      x.fillStyle = "rgba(205,160,120,.5)"; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); x.strokeStyle = "rgba(255,250,240,.75)"; x.lineWidth = Math.max(1, r * .18); x.beginPath(); x.arc(px, py, r, 0, 7); x.stroke();
      const k = xb.createRadialGradient(px, py, 0, px, py, r * 1.25); k.addColorStop(0, "#4a4a4a"); k.addColorStop(.72, "#5c5c5c"); k.addColorStop(.86, "#b4b4b4"); k.addColorStop(1, "rgba(128,128,128,0)"); xb.fillStyle = k; xb.beginPath(); xb.arc(px, py, r * 1.25, 0, 7); xb.fill();
    });
  }
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${rd() < .5 ? "255,255,255" : "190,150,110"},${.05 + rd() * .09})`; x.fillRect(rd() * 512, rd() * 256, 1.5, 1.5) }
  const da = M.hv(c, true), go = new T.CanvasTexture(cb); go.wrapS = T.RepeatWrapping;
  const BK = .37, cau = new T.Mesh(new T.SphereGeometry(BK, 56, 36), new T.MeshStandardMaterial({ map: da, bumpMap: go, bumpScale: 1.7, roughness: 1, metalness: 0, emissive: 0xffe2c0, emissiveMap: da, emissiveIntensity: .1 }));
  cau.rotation.z = .21; g.add(cau);
  const nang = new T.DirectionalLight(0xfff3e0, 3.1), dem_ = new T.AmbientLight(0x8a6aa8, .75); nang.position.set(-1.15, .72, 1.2); canh.add(nang, dem_);
  /* hai đốm sáng bay quanh trăng: lúc khuất sau, lúc vòng ra trước */
  const dom = [0, 1].map(i => { const m = new T.Mesh(new T.SphereGeometry(i ? .016 : .022, 10, 8), new T.MeshBasicMaterial({ color: i ? 0xf4a48e : 0xfff3d6 })); g.add(m); return m });
  let mx = 0, my = 0, phat = false, nhip = 0;
  const chuot = e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 }, batPhat = e => { if (e.target instanceof HTMLMediaElement) phat = !e.target.paused };
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) addEventListener("pointermove", chuot, { passive: true });
  for (const k of ["play", "playing", "pause", "ended"]) document.addEventListener(k, batPhat, true);   // tiếng đang phát thì trăng "thở" theo (không đọc âm thanh, chỉ biết đang phát hay dừng)
  M.ve = (dt, t) => {
    cau.rotation.y = t * .07; cau.rotation.x += (my * .35 - cau.rotation.x) * Math.min(1, dt * 3); g.rotation.y += (mx * .5 - g.rotation.y) * Math.min(1, dt * 3);
    nhip += ((phat ? 1 : 0) - nhip) * Math.min(1, dt * 2); const k = 1 + nhip * .028 * Math.sin(t * 2.4); cau.scale.setScalar(k); g.position.y = .02 * Math.sin(t * .8);
    dom.forEach((m, i) => { const a = t * (i ? -.52 : .38) + i * 2.1, r = i ? .6 : .72, ng = i ? -.5 : .42; m.position.set(Math.cos(a) * r, Math.sin(a) * r * Math.sin(ng) * .55 + Math.sin(a * 2 + i) * .03, Math.sin(a) * r * Math.cos(ng)) });
  };
  M.khiHu = () => { svg.classList.remove("co3d"); removeEventListener("pointermove", chuot); for (const k of ["play", "playing", "pause", "ended"]) document.removeEventListener(k, batPhat, true); khung.remove() };
  svg.classList.add("co3d"); khung.append(M.cv); M.mo();
  return M;
}
