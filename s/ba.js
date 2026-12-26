/* Sách 3D ở đầu trang chủ — three.js r160 (giấy phép MIT: /s/three-LICENSE.txt), tự lưu trên trang, không gọi máy chủ nào khác.
   Tệp này CHỈ được tải khi máy có WebGL2, khách không bật "giảm chuyển động" và không bật tiết kiệm dữ liệu (xem cuối choi.js).
   Lớp DOM của vòng sách (.quat a) GIỮ NGUYÊN để bấm, vuốt, đi bằng bàn phím và cho máy đọc màn hình. Ở đây chỉ VẼ:
   ảnh bìa phẳng mờ đi, canvas vẽ đúng vào chỗ đó những cuốn sách có gáy, có ruột giấy, biết xoay và hé bìa.
   Hỏng ở đâu (mất WebGL, lỗi vẽ) thì gỡ canvas, vòng sách phẳng hiện lại như cũ. */
import * as T from "./three-r160.min.js";

const PI = Math.PI, kep = (v, a, b) => Math.min(b, Math.max(a, v)), tron = (a, b, t) => a + (b - a) * t;
const eRa = t => 1 - Math.pow(1 - t, 3), eVaoRa = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const W0 = 200, H0 = 292, TB = 2.6, LO = 3, KEM = [246, 239, 223];   // cỡ gốc của một cuốn (đơn vị = px khi bìa rộng 200), bìa cứng dày TB, chờm ra LO
const tam = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")] };
const rgb = (m, k = 1) => `rgb(${m.map(v => Math.round(kep(v * k, 0, 255))).join(",")})`, pha = (a, b, t) => a.map((v, i) => tron(v, b[i], t));
const sang = m => (m[0] * 299 + m[1] * 587 + m[2] * 114) / 1000;

export function vong(V, api) {
  const quat = V.querySelector(".quat"), cv = document.createElement("canvas"); cv.className = "ve3d"; cv.setAttribute("aria-hidden", "true");
  let R;
  /* tự xin ngữ cảnh vẽ trước: máy chỉ vẽ được bằng phần mềm (chậm, tốn pin) thì thôi, giữ vòng sách phẳng, không báo lỗi gì */
  const gl = cv.getContext("webgl2", { alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true, powerPreference: "default", failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  try { R = new T.WebGLRenderer({ canvas: cv, context: gl, alpha: true, antialias: true }) } catch { return null }
  quat.prepend(cv); R.setClearColor(0, 0);
  const ANISO = Math.min(8, R.capabilities.getMaxAnisotropy()), canh = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 100, 5000), nhom = new T.Group();
  canh.add(nhom, new T.HemisphereLight(0xffffff, 0xf0dfe6, 2.05));
  const chinh = new T.DirectionalLight(0xfff6ea, 1.55); chinh.position.set(-.55, .8, 1.5); const vien = new T.DirectionalLight(0xffdfe6, .9); vien.position.set(1.3, .35, -.5); canh.add(chinh, vien);
  const hv = (c, lap) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = ANISO; if (lap) t.wrapS = t.wrapT = T.RepeatWrapping; return t };
  const son = o => new T.MeshStandardMaterial({ roughness: .62, metalness: 0, transparent: true, ...o });   // "transparent" chỉ để sách và bóng đi chung một lượt vẽ, xếp theo thứ tự xa → gần

  /* ---- hoa văn dùng chung ---- */
  const veMep = doc => { const [c, x] = tam(64, 64); x.fillStyle = rgb(KEM); x.fillRect(0, 0, 64, 64); for (let i = 0; i < 64; i += 2) { x.fillStyle = `rgba(120,96,70,${.07 + ((i * 37) % 11) / 90})`; doc ? x.fillRect(i, 0, 1, 64) : x.fillRect(0, i, 64, 1) } return hv(c, true) };
  const mepDoc = veMep(true), mepNgang = veMep(false);
  const bongHV = (() => { const [c, x] = tam(128, 160); x.shadowColor = "rgba(58,22,42,1)"; x.shadowBlur = 22; x.shadowOffsetX = 300; x.fillStyle = "#000"; x.fillRect(-300 + 27, 30, 74, 100); return hv(c) })();
  const phang = new T.PlaneGeometry(1, 1);

  /* ---- hoa văn riêng từng cuốn ---- */
  const mauBia = img => { const [, x] = tam(4, 8); x.drawImage(img, 0, 0, Math.max(1, img.naturalWidth * .1), img.naturalHeight, 0, 0, 4, 8); const d = x.getImageData(0, 0, 4, 8).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2] } return [r / 32, g / 32, b / 32] };
  /* bìa trước: vẽ ảnh bìa qua một canvas (cắt vừa khung như object-fit:cover). KHÔNG đưa thẳng thẻ <img> của trang cho three.js:
     nó đo cỡ ảnh bằng img.width (cỡ hiển thị trên trang, không phải cỡ thật) nên ảnh không lên được card đồ họa, bìa ra trong suốt. */
  const veBia = img => { const nw = img.naturalWidth, nh = img.naturalHeight, w = kep(nw, 256, 512), h = Math.round(w * H0 / W0), [c, x] = tam(w, h), k = Math.max(w / nw, h / nh); x.drawImage(img, (w - nw * k) / 2, (h - nh * k) / 2, nw * k, nh * k); return hv(c) };
  const PHONG = '"Be Vietnam Pro",system-ui,sans-serif', PHONG2 = '"Playfair Display",Georgia,serif';
  function veGay(ten, mau, tiLe) {     // gáy: màu lấy từ bìa, tên sách chạy dọc từ trên xuống
    const h = 640, w = Math.max(40, Math.round(h * tiLe)), [c, x] = tam(w, h), toi = sang(mau) < 150;
    x.fillStyle = rgb(mau, .9); x.fillRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "rgba(0,0,0,.26)"); g.addColorStop(.25, "rgba(255,255,255,.10)"); g.addColorStop(.62, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.22)"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = toi ? "rgba(255,248,234,.55)" : "rgba(40,24,48,.5)"; x.fillRect(0, h * .07, w, 2); x.fillRect(0, h * .93 - 2, w, 2);
    x.save(); x.translate(w / 2, h / 2); x.rotate(PI / 2); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = toi ? "#fff8ea" : "#2a1c30";
    let co = Math.min(w * .5, 30), chu = ten; const dat = () => { x.font = `700 ${co}px ${PHONG}` }, toiDa = h * .78; dat();
    while (x.measureText(chu).width > toiDa && co > 15) { co -= 1; dat() }
    if (x.measureText(chu).width > toiDa) { while (chu.length > 4 && x.measureText(chu + "…").width > toiDa) chu = chu.slice(0, -1).trimEnd(); chu += "…" }
    x.fillText(chu, 0, 1); x.restore(); return hv(c);
  }
  function veSau(mau) {                 // bìa sau: cùng màu gáy, vài dòng lời tựa cách điệu và một ô mã vạch
    const [c, x] = tam(256, 374); x.fillStyle = rgb(mau, .86); x.fillRect(0, 0, 256, 374);
    const g = x.createRadialGradient(128, 170, 30, 128, 187, 260); g.addColorStop(0, "rgba(255,255,255,.10)"); g.addColorStop(1, "rgba(0,0,0,.25)"); x.fillStyle = g; x.fillRect(0, 0, 256, 374);
    x.fillStyle = sang(mau) < 150 ? "rgba(255,248,234,.32)" : "rgba(40,24,48,.28)"; for (let i = 0; i < 5; i++) x.fillRect(34, 70 + i * 17, i === 4 ? 96 : 188, 5);
    x.fillStyle = "#fbf7ee"; x.fillRect(158, 300, 68, 44); x.fillStyle = "#1c1420"; let px = 164; for (const b of [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2]) { x.fillRect(px, 306, b, 32); px += b + 2 }
    return hv(c);
  }
  function veTrangTen(b) {              // trang tên sách, thấy khi bìa hé mở
    const [c, x] = tam(400, 584); x.fillStyle = rgb(KEM); x.fillRect(0, 0, 400, 584);
    const g = x.createLinearGradient(0, 0, 400, 0); g.addColorStop(0, "rgba(90,60,40,.26)"); g.addColorStop(.13, "rgba(90,60,40,0)"); x.fillStyle = g; x.fillRect(0, 0, 400, 584);
    x.textAlign = "center"; x.fillStyle = "#2a1c30"; let co = 42, ds;
    const chia = () => { x.font = `800 ${co}px ${PHONG2}`; const r = []; let d = ""; for (const w of b.t.split(" ")) { const thu = d ? d + " " + w : w; if (x.measureText(thu).width > 300 && d) { r.push(d); d = w } else d = thu } r.push(d); return r };
    ds = chia(); while (ds.length > 4 && co > 24) { co -= 3; ds = chia() }
    const cao = co * 1.24, y0 = 232 - ds.length * cao / 2; ds.forEach((d, i) => x.fillText(d, 206, y0 + i * cao + co * .8));
    const y1 = y0 + ds.length * cao + 18; x.fillStyle = "#c14a35"; x.fillRect(176, y1, 60, 2);
    if (b.a) { x.fillStyle = "#5b4a63"; x.font = `600 18px ${PHONG}`; x.fillText(b.a, 206, y1 + 36) }
    x.fillStyle = "#c14a35"; for (const dx of [-14, 0, 14]) { x.beginPath(); x.arc(206 + dx, 522, 2.2, 0, 2 * PI); x.fill() }
    return hv(c);
  }
  const mepTheo = new Map(), mep = (goc, rd, doc) => { const k = (doc ? "d" : "n") + Math.round(rd); let t = mepTheo.get(k); if (!t) { t = goc.clone(); doc ? t.repeat.set(rd / 40, 1) : t.repeat.set(1, rd / 40); t.needsUpdate = true; mepTheo.set(k, t) } return t };   // vân mép giấy, dùng chung giữa các cuốn cùng độ dày

  function taoSach(b, img) {
    const mau = mauBia(img), day = W0 * (.125 + ((+b.n * 37) % 9) * .009), g = new T.Group(); g.rotation.order = "ZYX";   // dày 25–39 theo mã sách, cho kệ có cuốn dày cuốn mỏng
    const mBia = veBia(img);
    const vCanh = son({ color: new T.Color(rgb(mau, .5)) }), vLot = son({ color: new T.Color(rgb(pha(mau, KEM, .62))), roughness: .9 });
    const vTruoc = son({ map: mBia, roughness: .46 }), vSau = son({ map: veSau(mau), roughness: .5 }), vGay = son({ map: veGay(b.t, mau, day / H0), roughness: .5 }), vTen = son({ map: veTrangTen(b), roughness: .92 });
    /* thứ tự mặt của BoxGeometry: +x, −x, +y, −y, +z, −z */
    const banLe = new T.Group(); banLe.position.set(-W0 / 2 + TB, 0, day / 2 - TB / 2);
    const biaT = new T.Mesh(new T.BoxGeometry(W0 - TB, H0, TB), [vCanh, vCanh, vCanh, vCanh, vTruoc, vLot]); biaT.position.x = (W0 - TB) / 2; banLe.add(biaT);
    const biaS = new T.Mesh(new T.BoxGeometry(W0 - TB, H0, TB), [vCanh, vCanh, vCanh, vCanh, vLot, vSau]); biaS.position.set(TB / 2, 0, -day / 2 + TB / 2);
    const gayM = new T.Mesh(new T.BoxGeometry(TB, H0, day), [vCanh, vGay, vCanh, vCanh, vCanh, vCanh]); gayM.position.x = -W0 / 2 + TB / 2;
    const rw = W0 - TB - LO, rd = day - 2 * TB - .6, vGiay = son({ color: new T.Color(rgb(KEM)), roughness: .92 }), vMepD = son({ map: mep(mepDoc, rd, true), roughness: .9 }), vMepN = son({ map: mep(mepNgang, rd, false), roughness: .9 });
    const ruot = new T.Mesh(new T.BoxGeometry(rw, H0 - 2 * LO, rd), [vMepD, vGiay, vMepN, vMepN, vTen, vGiay]); ruot.position.x = -W0 / 2 + TB + rw / 2;
    g.add(banLe, biaS, gayM, ruot);
    const bong = new T.Mesh(phang, new T.MeshBasicMaterial({ map: bongHV, transparent: true, opacity: .5, depthWrite: false, depthTest: false })); bong.scale.set(W0 * 1.56, H0 * 1.5, 1);
    const vl = [vCanh, vLot, vTruoc, vSau, vGay, vTen, vGiay, vMepD, vMepN];
    return { g, bong, banLe, day, vl, mo: 1, luoi: [biaT, biaS, gayM, ruot], bo() { for (const m of [biaT, biaS, gayM, ruot]) m.geometry.dispose(); for (const v of [vTruoc, vSau, vGay, vTen]) v.map.dispose(); for (const v of vl) v.dispose(); bong.material.dispose() } };
  }

  /* ---- số đo lấy từ chính bố cục DOM, để sách 3D nằm đúng chỗ thẻ bìa ---- */
  const M = {}, hep = matchMedia("(max-width:700px)");
  function do_() {
    const a = [...api.la.values()].find(x => !x.classList.contains("ngoai")) || quat.querySelector("a"); if (!a) return false;
    const aw = a.offsetWidth, ah = a.offsetHeight, oy = parseFloat(getComputedStyle(a).transformOrigin.split(" ")[1]) || ah * 1.5, w = cv.clientWidth, h = cv.clientHeight; if (!aw || !w || !h) return false;
    Object.assign(M, { aw, ah, L: oy - ah / 2, buoc: (hep.matches ? 9.5 : 12) * PI / 180, goc: hep.matches ? 1.06 : 1.05, U: aw / W0, D: h / 2 / Math.tan(12 * PI / 180) });
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, 0, M.D); cam.updateProjectionMatrix(); return true;
  }
  /* chỗ đứng của cuốn ở vị trí i trong quạt (i = 0 là cuốn giữa): x, y, cỡ s tính trên MÀN HÌNH như CSS; z là độ sâu thật */
  const viTri = i => { const z = Math.abs(i), k = z > 2 ? 2 + (z - 2) * .3 : z, a = -Math.sign(i) * k * M.buoc, s = M.goc - Math.min(z, 2) * .05 - (z > 2 ? .1 : 0);   // CSS: rotate(i*12deg) scale(1.05 - z*.05) quanh tâm xoay nằm dưới thẻ
    return { x: -Math.sin(a) * M.L * s, y: (Math.cos(a) * s - 1) * M.L, z: i === 0 ? M.aw * .36 : -M.aw * .24 * (2 * z - (i < 0 ? 1 : 0)), rz: a, ry: i === 0 ? .34 : .13, s, an: z > 2 ? 0 : 1 } };

  /* ---- trạng thái từng cuốn, theo đúng các thẻ <a> của vòng sách ---- */
  const S = new Map(); let luc = 0, san = false, hong = false, thay = true, chay = false, khung = 0, truoc = 0, mo = null, px = 0, py = 0, tx = 0, ty = 0, ban = false, gap = 0, so = 0, no = 0, tSan = 0;
  const KHOA = ["x", "y", "z", "rz", "ry", "s", "an"];
  const hang = [];                      // các cuốn đã có ảnh bìa, chờ dựng hình: mỗi khung hình chỉ dựng MỘT cuốn, để trang không khựng
  function nap(s) {
    const img = s.a.querySelector("img"), xong = () => { if (!hong && S.has(s.k) && !s.vat) { hang.push(s); bat() } };
    if (img.complete && img.naturalWidth) (img.decode ? img.decode().then(xong, xong) : xong()); else img.addEventListener("load", xong, { once: true });
  }
  function dung(s) {
    if (hong || !S.has(s.k) || s.vat) return; try { s.vat = taoSach(api.BO[api.m(s.k)], s.a.querySelector("img")) } catch { return hu() }
    nhom.add(s.vat.bong, s.vat.g); s.a.classList.add("c3"); dat(s, 0);   // c3 = cuốn này đã có hình 3D, ảnh bìa phẳng của nó mới được ẩn
  }
  function doi(s, i) {
    const den = viTri(i);
    if (s.i == null) { s.cur = { ...den }; s.tu = s.den = den; s.t0 = -9; s.nhay = 0; s.lui = false; s.xoay = 0; s.xoayTu = 0; s.xoayT0 = -9; s.nang = 0; s.he = 0 }
    else { s.tu = { ...s.cur }; s.den = den; s.t0 = luc; s.nhay = i === 0 && s.i !== 0 ? Math.sign(s.i) : 0; s.lui = s.i === 0 && i !== 0; if (s.nhay) { s.xoayTu = s.xoay - s.nhay * 2 * PI; s.xoayT0 = luc } gap = luc + 1.5 }
    s.i = i;
  }
  function dongBo() {
    const g = api.g();
    for (const [k, a] of api.la) { let s = S.get(k); if (!s) { s = { k, a, i: null, vat: null }; S.set(k, s); doi(s, k - g); nap(s) } else if (s.i !== k - g) doi(s, k - g) }
    for (const [k, s] of S) if (!api.la.has(k)) { if (s.vat) { nhom.remove(s.vat.g, s.vat.bong); s.vat.bo() } S.delete(k) }
    bat();
  }
  const DAI = .86;
  function dat(s, dt) {                 // tính tư thế lúc này của một cuốn rồi đặt vào cảnh
    if (!s.vat) return; const u = kep((luc - s.t0) / DAI, 0, 1), e = eRa(u), c = s.cur, nay = Math.sin(PI * u);
    const tinh = san ? eVaoRa(kep((luc - tSan - .12) / 1.25, 0, 1)) : 0;   // 0 = nằm phẳng đúng như ảnh bìa trên trang (lúc hoán đổi không ai thấy), 1 = đã "thức dậy" thành sách 3D
    for (const q of KHOA) c[q] = tron(s.tu[q], s.den[q], e);
    if (s.lui) c.z = tron(s.tu.z, s.den.z, Math.min(1, u * 2.4));                       // cuốn rời chỗ giữa lùi nhanh, nhường đường
    if (s.nhay && u < 1) { c.y += M.ah * .15 * nay; c.z += M.aw * .9 * nay; c.s += .07 * nay }   // cuốn bước ra giữa: nhấc lên, ra trước, to hơn một chút
    const ux = kep((luc - s.xoayT0) / 1.02, 0, 1); s.xoay = tron(s.xoayTu, 0, eVaoRa(ux));       // xoay trọn một vòng khi bước ra
    const giua = s.i === 0, re = tinh > .9 && dangRe(s.a);
    s.nang += ((re ? 1 : 0) - s.nang) * Math.min(1, dt * 9);   // rê chuột / đi bằng bàn phím tới: cuốn nhấc lên 20px, y như thẻ bìa của trang (viền tiêu điểm đi theo thẻ) s.he += (((mo === s ? 2.25 : giua && re ? .85 : 0)) - s.he) * Math.min(1, dt * (mo === s ? 7.5 : 6));
    const pha_ = s.k * 1.7, lac = (giua ? Math.sin(luc * .9 + pha_) * .06 : Math.sin(luc * .7 + pha_) * .018) * tinh, nhun = (giua ? 2.6 : 1.2) * Math.sin(luc * 1.25 + pha_) * M.U * tinh;
    const len = s.nang * 20, moRa = mo === s ? eRa(kep((luc - mo.t0m) / .42, 0, 1)) : 0;
    const X = c.x - Math.sin(c.rz) * len + moRa * M.aw * .2, Y = c.y + Math.cos(c.rz) * len + nhun, Z = c.z + moRa * M.aw * .6, f = M.D / (M.D - Z), v = s.vat, sc = c.s * M.U / f * (.84 + .16 * c.an);
    v.g.visible = v.bong.visible = c.an > .02; if (v.mo !== c.an) { v.mo = c.an; for (const m of v.vl) m.opacity = c.an }   // cuốn ra rìa mờ dần rồi mới biến mất
    v.g.position.set(X / f, Y / f, Z - v.day * .5 * sc); v.g.scale.setScalar(sc); v.g.rotation.set(0, tron(c.ry, .1, moRa) * tinh + lac + s.xoay, c.rz); v.banLe.rotation.y = -s.he;   // mặt bìa trước nằm đúng mặt phẳng Z: lúc phẳng thì trùng khít ảnh bìa của trang
    const cao = s.nhay && u < 1 ? nay : 0; s.Z = Z;      // bóng đổ: tấm mờ nằm ngay sau cuốn, không xoay theo cuốn; nhấc lên thì bóng nhạt và tụt xuống
    v.bong.position.set((X + 2) / f, (Y - M.ah * (.065 + .06 * cao) * c.s) / f, Z); v.bong.rotation.z = c.rz; v.bong.scale.set(W0 * 1.56 * c.s * M.U / f, H0 * 1.5 * c.s * M.U / f, 1); v.bong.material.opacity = .4 * c.an * (1 - .45 * cao);
  }
  const coRe = matchMedia("(hover:hover)").matches, dangRe = a => (coRe && a.matches(":hover")) || a.matches(":focus-visible");   // máy cảm ứng giữ ":hover" sau khi chạm nên không tính

  function ve(now) {
    khung = requestAnimationFrame(ve); let dt = Math.min(.05, (now - truoc) / 1000); truoc = now; luc += dt;
    if (ban) { ban = false; dongBo() }
    if (hang.length) { dung(hang.sort((a, b) => Math.abs(a.i) - Math.abs(b.i)).shift()); gap = Math.max(gap, luc + .4) }   // cuốn ở giữa dựng trước
    if (luc > gap && !mo && san && (so++ & 1)) { no = dt; return }      // lúc yên (chỉ đung đưa nhẹ) thì vẽ cách khung, đỡ tốn pin
    dt += no; no = 0;
    px += (tx - px) * Math.min(1, dt * 5); py += (ty - py) * Math.min(1, dt * 5); nhom.rotation.set(-py * .08, px * .17, 0);
    const co_ = []; for (const s of S.values()) { dat(s, dt); if (s.vat) co_.push(s) }
    co_.sort((a, b) => a.Z - b.Z).forEach((s, r) => { s.vat.bong.renderOrder = 2 * r; for (const m of s.vat.luoi) m.renderOrder = 2 * r + 1 });   // xa vẽ trước: bóng của cuốn gần phủ lên cuốn xa (đặt trên từng tấm, vì nhóm con làm three.js xếp lại thứ tự)
    try { R.render(canh, cam) } catch { return hu() }
    if (!san) { if ([...S.values()].every(s => Math.abs(s.i) > 2 || s.vat)) { san = true; tSan = luc; gap = luc + 1.8; V.classList.add("co3d") } else if (luc > 9) hu() }   // 9 giây chưa đủ ảnh bìa (mạng hỏng) thì thôi, giữ vòng sách phẳng
  }
  const bat = () => { if (!chay && thay && !document.hidden && !hong) { chay = true; truoc = performance.now(); khung = requestAnimationFrame(ve) } }, tat = () => { chay = false; cancelAnimationFrame(khung) };
  function hu() { if (hong) return; hong = true; tat(); V.classList.remove("co3d"); api.doi = null; cv.remove(); xem.disconnect(); co.disconnect(); for (const s of S.values()) { s.a.classList.remove("c3"); s.vat && s.vat.bo() } S.clear(); for (const t of [...mepTheo.values(), mepDoc, mepNgang, bongHV]) t.dispose(); phang.dispose(); try { R.dispose() } catch { /* đã mất */ } }

  /* ---- nối với trang ---- */
  const xem = new IntersectionObserver(([e]) => { thay = e.isIntersecting; thay ? bat() : tat() }), co = new ResizeObserver(() => { if (do_()) for (const s of S.values()) { s.den = viTri(s.i); if (luc - s.t0 > DAI) s.tu = s.den } });
  if (!do_()) { cv.remove(); return null }
  xem.observe(V); co.observe(quat); document.addEventListener("visibilitychange", () => document.hidden ? tat() : bat());
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); hu() });
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    V.addEventListener("pointermove", e => { const r = V.getBoundingClientRect(); tx = kep((e.clientX - r.left) / r.width * 2 - 1, -1, 1); ty = kep((e.clientY - r.top) / r.height * 2 - 1, -1, 1); gap = luc + 1.2 });
    V.addEventListener("pointerleave", () => { tx = ty = 0; gap = luc + 1.2 });
  }
  /* bấm cuốn giữa: bìa mở ra một nhịp rồi mới sang trang của cuốn đó (bấm kèm phím, bấm chuột giữa thì để trình duyệt tự lo) */
  quat.addEventListener("click", e => {
    const a = e.target.closest("a"); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !san || hong) return;
    const s = [...S.values()].find(x => x.a === a); if (!s || s.i !== 0 || !s.vat) return;
    e.preventDefault(); if (mo) return; mo = s; s.t0m = luc; setTimeout(() => { location.href = a.href }, 440);
  });
  V.addEventListener("focusin", () => { gap = luc + 1.2 }); V.addEventListener("focusout", () => { gap = luc + 1.2 });
  addEventListener("pageshow", e => { if (e.persisted) { mo = null; gap = luc + 1.2; bat() } });
  /* chữ trên gáy và trang tên sách vẽ bằng phông của trang: chờ phông sẵn (tối đa 1,5 s) rồi mới dựng sách */
  const phong = document.fonts && document.fonts.load ? Promise.all(['700 20px "Be Vietnam Pro"', '800 20px "Playfair Display"'].map(f => document.fonts.load(f))) : Promise.resolve();
  Promise.race([phong, new Promise(r => setTimeout(r, 1500))]).catch(() => { /* không có phông thì dùng phông hệ thống */ }).then(() => { if (hong) return; api.doi = () => { ban = true; bat() }; dongBo() });   // đổi nhiều cuốn trong một nhịp (bấm cuốn ở rìa) thì gộp lại, chỉ tính vị trí cuối
  return { huy: hu };
}
