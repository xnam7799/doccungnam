/* Trang "Đọc cùng Nam": phần điều khiển dùng chung cho mọi trang (26/12/2026). */
(() => {
"use strict";
const DCN = window.DCN || {}, TRANG = document.body.dataset.trang || "";
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fold = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const ic = (t, d) => `<svg class="ic${d ? " dac" : ""}" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${t}"/></svg>`;
const kho = { lay(k, m) { try { const v = localStorage.getItem(k); return v == null ? m : JSON.parse(v) } catch { return m } }, ghi(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* máy chặn lưu */ } } };
const phut = s => `${Math.max(1, Math.round(s / 60))} phút`;
const mmss = t => isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}` : "0:00";
const dem = (ten, tieude) => { try { window.goatcounter?.count?.({ path: ten, title: tieude || ten, event: true }) } catch { /* bỏ qua */ } };
const cookie = k => (document.cookie.match(new RegExp("(?:^|; )" + k + "=([^;]*)")) || [])[1];
const hoiVien = () => { const h = cookie("dcn_hv"); return h ? decodeURIComponent(h) : "" };

/* ---- thông báo nhỏ + chép ---- */
let hen;
function bao(m) { let n = $(".nhac"); if (!n) { n = document.createElement("div"); n.className = "nhac"; n.setAttribute("role", "status"); document.body.append(n) } n.textContent = m; requestAnimationFrame(() => n.classList.add("len")); clearTimeout(hen); hen = setTimeout(() => n.classList.remove("len"), 2600) }
async function chep(s, m) { try { await navigator.clipboard.writeText(s); bao(m) } catch { bao(s) } }

/* ---- nền sáng / tối ---- */
$$("[data-nen-toi]").forEach(b => b.onclick = () => { const toi = document.documentElement.dataset.nen !== "toi"; document.documentElement.dataset.nen = toi ? "toi" : ""; try { localStorage.setItem("dcnNen", toi ? "toi" : "") } catch { /* bỏ qua */ } bao(toi ? "Đã bật nền tối" : "Đã bật nền sáng") });

/* ---- thanh trên cùng ---- */
const dau = $(".dau"), nutMenu = $(".nut-menu");
function menu(mo) { dau.classList.toggle("mo", mo); nutMenu.setAttribute("aria-expanded", mo); nutMenu.innerHTML = ic(mo ? "dong" : "menu") }
if (nutMenu) {
  nutMenu.onclick = () => menu(!dau.classList.contains("mo"));
  document.addEventListener("click", e => { if (dau.classList.contains("mo") && !e.composedPath().includes(dau)) menu(false) });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && dau.classList.contains("mo")) { menu(false); nutMenu.focus() } });
}
if (hoiVien()) $$("[data-hv]").forEach(a => { a.textContent = "Phòng nghe" });

/* ---- dữ liệu sách (chỉ tải khi cần) ---- */
let hua;
const sach = () => hua || (hua = fetch(`/s/sach.json?v=${DCN.v}`).then(r => r.json()).then(d => { for (const b of d.sach) b.x = " " + fold(`${b.t} ${b.a}`).replace(/[^a-z0-9]+/g, " ") + " "; for (const b of d.cho) b.x = " " + fold(`${b.t} ${b.a}`).replace(/[^a-z0-9]+/g, " ") + " "; return d }).catch(e => { hua = null; throw e }));
const khop = (b, q) => q.split(" ").every(w => b.x.includes(w));
const chuan = s => fold(s).replace(/[^a-z0-9]+/g, " ").trim();
const anhNho = b => b.b ? `/bia/nho/${b.n}.webp` : "";
const theBia = (b, tai = "lazy") => b.b ? `<img src="${anhNho(b)}" alt="" loading="${tai}" decoding="async">` : `<span class="bia-chu" style="--c:${esc(b.c || "#5a4396")}">${esc(b.t)}</span>`;
const chuaCo = b => b.o ? "Có trên TikTok" : "Sắp lên video";
const hangDuoi = b => b.v ? `<span class="hd">${b.d ? `<span class="sao" style="--s:${b.d}" aria-label="${String(b.d).replace(".", ",")} trên 5 sao"></span>` : ""}${phut(b.l)}</span>` : `<span class="hd"><span class="sap">${chuaCo(b)}</span></span>`;
const the = b => `<a class="sa" href="/sach/${b.s}"><span class="bia">${theBia(b)}</span><b>${esc(b.t)}</b><small>${esc(b.a) || "&nbsp;"}</small>${hangDuoi(b)}</a>`;

/* ---- chuyển trang mượt: bìa vừa bấm bay sang trang sách ---- */
document.addEventListener("click", e => { const a = e.target.closest('a[href^="/sach/"]'); if (!a || e.metaKey || e.ctrlKey) return; $$("[style*=view-transition-name]").forEach(x => x.style.viewTransitionName = ""); const i = $("img", a); if (i) i.style.viewTransitionName = "sach" });
addEventListener("pageshow", () => $$('a img[style*="view-transition-name"]').forEach(x => x.style.viewTransitionName = ""));

/* ---- tìm nhanh (mở từ mọi trang; phím /) ---- */
const hopTim = $("#tim");
if (hopTim) {
  const o = $("input", hopTim), kq = $(".tim-kq", hopTim); let chon = -1;
  const goiY = kq.innerHTML;
  async function ve() {
    const q = chuan(o.value); chon = -1;
    if (!q) { kq.innerHTML = goiY; return }
    let d; const cham = setTimeout(() => { kq.innerHTML = `<div class="goi"><p>Đang mở tủ sách…</p></div>` }, 250);
    try { d = await sach() } catch { kq.innerHTML = `<div class="goi"><b>Mạng đang chập chờn</b><p>Bạn gõ lại giúp Nam sau vài giây nhé.</p></div>`; return } finally { clearTimeout(cham) }
    if (chuan(o.value) !== q) return;
    const diem = b => (b.x.startsWith(" " + q) ? 0 : b.x.includes(" " + q) ? 1 : 2) + (b.v ? 0 : .5);
    const co = d.sach.filter(b => khop(b, q)).sort((a, b) => diem(a) - diem(b)), cho = d.cho.filter(b => khop(b, q));
    const moi = co.slice(0, 7).map(b => `<a href="/sach/${b.s}">${b.b ? `<img src="${anhNho(b)}" alt="">` : '<span class="khong"></span>'}<span><b>${esc(b.t)}</b><small>${esc(b.a)}</small></span><em>${b.v ? phut(b.l) : chuaCo(b)}</em></a>`).join("");
    const sau = cho.slice(0, 3).map(b => `<div class="mot"><span class="khong"></span><span><b>${esc(b.t)}</b><small>${esc(b.a)}</small></span><em>Đang chờ kể</em></div>`).join("");
    kq.innerHTML = moi + sau + (co.length > 7 ? `<a class="het" href="/tu-sach?q=${encodeURIComponent(o.value.trim())}">Xem cả ${co.length} cuốn</a>` : "") ||
      `<div class="goi"><b>Chưa có cuốn này trên kệ</b><p>Bạn gửi tên sách, Nam sẽ xem và kể khi tới lượt.</p><a class="nut" style="display:inline-flex;min-height:46px" href="${esc(DCN.form)}" target="_blank" rel="noopener">Yêu cầu cuốn này</a></div>`;
  }
  const mo = e => { e?.preventDefault(); if (!hopTim.open) hopTim.showModal(); document.body.classList.add("khoa"); o.focus(); sach(); if (dau.classList.contains("mo")) menu(false) };
  $$("[data-tim]").forEach(b => b.addEventListener("click", mo));
  o.addEventListener("input", ve);
  hopTim.addEventListener("close", () => { document.body.classList.remove("khoa"); o.value = ""; kq.innerHTML = goiY });
  hopTim.addEventListener("click", e => { if (e.target === hopTim || e.target.closest("[data-dong]")) hopTim.close() });
  $("form", hopTim).addEventListener("submit", e => { e.preventDefault(); const c = $("a.chon-d", kq); if (c) location.href = c.href; else if (chuan(o.value)) location.href = "/tu-sach?q=" + encodeURIComponent(o.value.trim()) });
  o.addEventListener("keydown", e => { if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return; const a = $$("a", kq); if (!a.length) return; e.preventDefault(); chon = (chon + (e.key === "ArrowDown" ? 1 : -1) + a.length) % a.length; a.forEach((x, i) => x.classList.toggle("chon-d", i === chon)); a[chon].scrollIntoView({ block: "nearest" }) });
  document.addEventListener("keydown", e => { if (e.key === "/" && !e.target.closest("input,textarea,select") && !e.metaKey && !e.ctrlKey) mo(e) });
}

/* ---- hàng cuộn ngang: nút mũi tên ---- */
$$("[data-hang]").forEach(m => {
  const h = $("#" + m.dataset.hang), [t, s] = $$("button", m); if (!h) return;
  const xem = () => { t.disabled = h.scrollLeft < 8; s.disabled = h.scrollLeft > h.scrollWidth - h.clientWidth - 8 };
  t.onclick = () => h.scrollBy({ left: -h.clientWidth * .8, behavior: "smooth" }); s.onclick = () => h.scrollBy({ left: h.clientWidth * .8, behavior: "smooth" });
  h.addEventListener("scroll", xem, { passive: true }); addEventListener("resize", xem); xem();
});

/* ---- chọn giúp một cuốn ---- */
$$("[data-ngau]").forEach(b => b.onclick = async () => { b.disabled = true; const d = (await sach()).sach.filter(x => x.v); location.href = "/sach/" + d[Math.floor(Math.random() * d.length)].s });

/* ---- hộp mời cà phê (mã QR chỉ hiện khi bấm) ---- */
const hopMoi = (html, nhan) => { const d = document.createElement("dialog"); d.setAttribute("aria-label", nhan); d.innerHTML = `<div class="hop"><button class="tat" type="button" aria-label="Đóng" data-dong>${ic("dong")}</button>${html}</div>`; d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-dong]")) d.close() }); d.addEventListener("close", () => { d.remove(); document.body.classList.remove("khoa") }); document.body.append(d); d.showModal(); document.body.classList.add("khoa"); return d };
const maQR = () => DCN.qr ? `<img class="qr" src="${esc(DCN.qr)}" alt="Mã QR chuyển khoản cho Nam" width="687" height="704">` : `<p>Mã QR đang được cập nhật. Bạn viết thư tới ${esc(DCN.mail)} nhé.</p>`;
$$("[data-ca-phe]").forEach(b => b.onclick = () => { dem("mo-qr-ca-phe", "Mở mã QR mời cà phê"); hopMoi(`<h2>Mời Nam một ly cà phê</h2><p>Quét mã bằng ứng dụng ngân hàng hoặc ví điện tử. Mọi sự ủng hộ đều giúp Nam kể thêm được nhiều cuốn nữa.</p>${maQR()}<p>Nội dung chuyển khoản gợi ý: <code>${esc(DCN.ck)}</code></p>`, "Mời Nam một ly cà phê") });
$$("[data-chep-thu]").forEach(b => b.onclick = () => chep(DCN.mail, "Đã chép địa chỉ thư"));

/* ---- quảng cáo ----
   Ô .gg (Google) chỉ có khi đã điền mã AdSense. Ô [data-qc] là lời giới thiệu của chính kênh, tắt được ngay bằng một lần bấm. */
const HV = !!hoiVien();
if (HV) $$(".gg,[data-qc]").forEach(x => x.remove());
else {
  $$(".gg ins").forEach(() => { try { (window.adsbygoogle = window.adsbygoogle || []).push({}) } catch { /* chưa tải được */ } });
  const tat = kho.lay("dcnTatQC", {}), nay = Date.now(), DS = (DCN.qc || []).filter(q => !(tat[q.m] > nay) && q.m !== "sach-" + document.body.dataset.so && q.u !== location.pathname);
  let k = Math.floor(Math.random() * Math.max(1, DS.length));
  const noi = q => /^https?:/.test(q.u) ? ' target="_blank" rel="noopener sponsored"' : "";
  const veQC = (o, q) => {
    o.innerHTML = `<div class="qc-the">${q.i ? `<img src="${esc(q.i)}" alt="" loading="lazy">` : `<span style="color:var(--son)"><svg class="ic" style="width:44px;height:44px" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${esc(q.g || "sach")}"/></svg></span>`}<div><span class="nhan">Giới thiệu từ Đọc cùng Nam</span><b>${esc(q.t)}</b><p>${esc(q.p)}</p></div><a class="nut nho" href="${esc(q.u)}"${noi(q)}>${esc(q.b)}</a><button class="tat" type="button" aria-label="Tắt quảng cáo này">${ic("dong")}</button></div>`;
    $("a", o).addEventListener("click", () => dem("qc-" + q.m, "Bấm giới thiệu: " + q.t));
    $(".tat", o).onclick = () => { tat[q.m] = nay + 3 * 864e5; kho.ghi("dcnTatQC", tat); o.remove() };
  };
  $$("[data-qc]").forEach(o => { if (!DS.length) return o.remove(); if (o.dataset.qc !== "duoi") return veQC(o, DS[k++ % DS.length]);
    try { if (sessionStorage.getItem("dcnDuoi")) return o.remove() } catch { /* bỏ qua */ }
    setTimeout(() => { if (document.querySelector("dialog[open]")) return; o.hidden = false; veQC(o, DS[k++ % DS.length]); try { sessionStorage.setItem("dcnDuoi", "1") } catch { /* bỏ qua */ } }, 1800) });
  window.dcnQC = o => { if (DS.length) veQC(o, DS[k++ % DS.length]); else o.remove() };
}

/* ---- dải nghe thử ở trang chủ: cột sóng sáng dần theo lời đọc ---- */
$$("[data-song]").forEach(b => { let au; const cot = $$("#song rect"), chu = $("span", b); b.onclick = () => {
  if (!au) {
    au = new Audio(`/thu/${b.dataset.song}.m4a`); const nut = () => { $("svg", b).outerHTML = ic(au.paused ? "phat" : "dung", 1); chu.textContent = au.ended ? "Nghe lại" : au.paused ? "Nghe tiếp" : "Tạm dừng" };
    au.onplay = au.onpause = au.onended = nut; au.ontimeupdate = () => { const p = au.duration ? au.currentTime / au.duration * cot.length : 0; cot.forEach((c, i) => c.classList.toggle("qua", i < p)) };
    au.onerror = () => bao("Chưa tải được bản nghe thử"); dem("nghe-thu-trang-chu", "Nghe thử ở trang chủ");
  }
  au.paused ? au.play().catch(() => { /* người xem chưa bấm */ }) : au.pause();
} });

/* ---- sách đã lưu ---- */
const luu = () => kho.lay("dcnLuu", []);
const doiLuu = s => { const d = luu(), co = d.includes(s); kho.ghi("dcnLuu", co ? d.filter(x => x !== s) : [s, ...d]); return !co };

/* ================= TỦ SÁCH ================= */
if (TRANG === "tu-sach") (async () => {
  const loc = $("#loc"), luoi = $("#luoi"), them = $("#them"), so = $("#so"), go = $("#q"), xep = $("#xep"), mc = $(".man-che"), MOI = 24;
  const f = { ke: "", tt: "", q: "", xep: "moi", video: false, luu: false }; let hien = MOI;
  const ten = n => { const i = $(`input[name=${n}]:checked`, loc); return i && i.value ? i.dataset.t : "" };
  const doc = () => { const p = new URLSearchParams(location.search); f.ke = p.get("ke") || ""; f.tt = p.get("tt") || ""; f.q = p.get("q") || ""; f.xep = p.get("xep") || "moi"; f.video = p.has("video"); f.luu = p.has("luu") };
  const dat = () => { for (const n of ["ke", "tt"]) ($(`input[name=${n}][value="${CSS.escape(f[n])}"]`, loc) || $(`input[name=${n}][value=""]`, loc)).checked = true; $("[name=video]", loc).checked = f.video; $("[name=luu]", loc).checked = f.luu; go.value = f.q; xep.value = f.xep; if (!xep.value) xep.value = f.xep = "moi" };
  const url = () => { const p = new URLSearchParams(); if (f.q) p.set("q", f.q); if (f.ke) p.set("ke", f.ke); if (f.tt) p.set("tt", f.tt); if (f.xep !== "moi") p.set("xep", f.xep); if (f.video) p.set("video", "1"); if (f.luu) p.set("luu", "1"); const s = p.toString(); history.replaceState(null, "", "/tu-sach" + (s ? "?" + s : "")) };
  const D = await sach(), thu = new Map(D.sach.map((b, i) => [b.s, i]));
  const XEP = { moi: (a, b) => thu.get(a.s) - thu.get(b.s), sao: (a, b) => (b.d || 0) - (a.d || 0) || thu.get(a.s) - thu.get(b.s), ten: (a, b) => a.t.localeCompare(b.t, "vi"), ngan: (a, b) => (b.v - a.v) || a.l - b.l };
  function kq(bo = {}) { const g = { ...f, ...bo }, q = chuan(g.q), l = g.luu ? luu() : null; return D.sach.filter(b => (!g.ke || b.k.includes(g.ke)) && (!g.tt || b.m.includes(g.tt)) && (!g.video || b.v) && (!l || l.includes(b.s)) && (!q || khop(b, q))) }
  function ve(giu) {
    if (!giu) hien = MOI;
    const R = kq().sort(XEP[f.xep] || XEP.moi), cho = f.q ? D.cho.filter(b => khop(b, chuan(f.q))) : [];
    let h = R.slice(0, hien).map((b, i) => the(b) + ((i + 1) % MOI === 0 && i + 1 < R.length ? `<aside class="qc" data-o="${i + 1}" aria-label="Quảng cáo"></aside>` : "")).join("");
    if (!R.length) h = `<div class="trong-kq"><h3>${f.luu && !f.q ? "Bạn chưa lưu cuốn nào" : cho.length ? "Cuốn này đang chờ Nam kể" : "Không có cuốn nào khớp"}</h3><p>${f.luu && !f.q ? "Mở một cuốn rồi bấm “Lưu lại”, cuốn đó sẽ nằm ở đây." : cho.length ? cho.slice(0, 3).map(b => esc(b.t) + (b.a ? " – " + esc(b.a) : "")).join("; ") + ". Video đang tới lượt làm." : "Bạn thử bỏ bớt lựa chọn, hoặc gửi tên sách để Nam kể khi tới lượt."}</p><div class="day-nut" style="justify-content:center"><button class="nut phu" type="button" data-xoa>Xóa hết lựa chọn</button>${f.luu || cho.length ? "" : `<a class="nut" href="${esc(DCN.form)}" target="_blank" rel="noopener">Yêu cầu cuốn này</a>`}</div></div>`;
    luoi.innerHTML = h;
    $$(".qc", luoi).forEach(o => { if (HV) return o.remove(); const m = $("#gg-mau"); if (m) { o.className = "qc gg"; o.innerHTML = m.innerHTML; try { (window.adsbygoogle = window.adsbygoogle || []).push({}) } catch { /* bỏ qua */ } } else window.dcnQC?.(o) });
    them.hidden = R.length <= hien; them.textContent = `Xem thêm ${Math.min(MOI, R.length - hien)} cuốn`;
    const bo = (n, t) => `<button class="bo" type="button" data-bo="${n}" aria-label="Bỏ lựa chọn ${esc(t)}">${esc(t)}${ic("dong")}</button>`;
    so.innerHTML = `<strong>${R.length} cuốn</strong>` + (f.q ? bo("q", `“${f.q}”`) : "") + (f.ke ? bo("ke", ten("ke")) : "") + (f.tt ? bo("tt", ten("tt")) : "") + (f.video ? bo("video", "Đã có video") : "") + (f.luu ? bo("luu", "Đã lưu") : "");
    $(".xong", loc).textContent = `Xem ${R.length} cuốn`;
    const n = !!f.ke + !!f.tt + f.video + f.luu; $("#n-loc").textContent = n ? ` (${n})` : "";
    for (const g of ["ke", "tt"]) $$(`input[name=${g}]`, loc).forEach(i => { $("i", i.parentNode).textContent = kq({ [g]: i.value }).length });
    $("#n-luu").textContent = luu().length; url();
  }
  const cuon = () => { const y = $(".thanh").getBoundingClientRect().top + scrollY - 90; if (scrollY > y) scrollTo({ top: y, behavior: "instant" }) };
  loc.addEventListener("change", e => { const i = e.target; if (i.type === "radio") f[i.name] = i.value; else f[i.name] = i.checked; ve(); cuon() });
  let ch; go.addEventListener("input", () => { clearTimeout(ch); ch = setTimeout(() => { f.q = go.value.trim(); ve() }, 120) });
  xep.addEventListener("change", () => { f.xep = xep.value; ve() });
  them.onclick = () => { const cu = hien; hien += MOI; ve(true); $$(".sa", luoi)[cu]?.focus({ preventScroll: true }) };
  const xoa = () => { Object.assign(f, { ke: "", tt: "", q: "", video: false, luu: false }); dat(); ve() };
  document.addEventListener("click", e => { const b = e.target.closest("[data-bo]"); if (b) { const n = b.dataset.bo; f[n] = typeof f[n] === "boolean" ? false : ""; dat(); ve() } if (e.target.closest("[data-xoa]")) xoa() });
  const tam = m => { loc.classList.toggle("mo", m); mc.classList.toggle("mo", m); document.body.classList.toggle("khoa", m); if (m) $("[data-dong]", loc).focus(); else $(".nut-loc").focus({ preventScroll: true }) };
  $(".nut-loc").onclick = () => tam(true); mc.onclick = () => tam(false); $$("[data-dong]", loc).forEach(b => b.onclick = () => tam(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && loc.classList.contains("mo")) tam(false) });
  doc(); dat(); ve(); if (location.hash === "#cho") { const c = $("#cho"); c.open = true; c.scrollIntoView() }
})();

/* ================= TRANG MỘT CUỐN ================= */
if (TRANG === "sach") {
  const S = document.body.dataset;
  const man = $("button.man");
  if (man) {
    const phat = () => { const d = document.createElement("div"); d.className = "man"; d.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${esc(S.yt)}?autoplay=1&playsinline=1&rel=0" title="Video: ${esc(S.ten)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; man.replaceWith(d); tieng?.pause(); dem("xem-" + S.slug, "Xem video: " + S.ten) };
    man.onclick = phat;
    $$("[data-xem]").forEach(b => b.onclick = () => { $(".phim").scrollIntoView({ block: "center" }); if (man.isConnected) phat() });
  }
  const nl = $("[data-luu]");
  if (nl) { const ve = co => { nl.setAttribute("aria-pressed", co); nl.innerHTML = ic("tim2", co) + (co ? "Đã lưu" : "Lưu lại") }; ve(luu().includes(S.slug)); nl.onclick = () => { const co = doiLuu(S.slug); ve(co); bao(co ? "Đã lưu vào tủ sách của bạn" : "Đã bỏ lưu") } }
  $$("[data-chia]").forEach(b => b.onclick = async () => { const u = location.origin + "/sach/" + S.slug; if (navigator.share && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ title: S.ten, url: u }) } catch { /* người xem đóng hộp */ } } else chep(u, "Đã chép link cuốn này") });
  const mb = $(".mo", document.querySelector(".bai") || document);
  if (mb) mb.onclick = () => { $(".bai .noi").classList.remove("gap"); mb.remove() };
  /* nghe: hội viên nghe trọn, khách nghe thử một phút */
  const k = $(".tai"); var tieng = null;
  if (k) {
    const n = $(".phat2", k), tt = $("progress", k), gh = $("small", k), tron = !!hoiVien();
    if (tron) gh.innerHTML = `Bản đầy đủ, ${phut(+S.dai)}. Tắt màn hình vẫn nghe được.`;
    n.onclick = () => {
      if (!tieng) {
        tieng = new Audio(`/${tron ? "hv" : "thu"}/${S.so}.m4a`);
        const nut = () => { n.innerHTML = ic(tieng.paused ? "phat" : "dung", 1); n.setAttribute("aria-label", tieng.paused ? "Nghe tiếp" : "Tạm dừng") };
        tieng.onplay = tieng.onpause = nut; tieng.ontimeupdate = () => { tt.value = tieng.duration ? tieng.currentTime / tieng.duration : 0 };
        tieng.onended = () => { nut(); if (!tron) gh.innerHTML = `Hết một phút nghe thử. <a href="/nghe">Thành hội viên</a> để nghe trọn ${phut(+S.dai)}.` };
        tieng.onerror = () => { gh.textContent = tron ? "Mã hội viên trên máy này có thể đã hết hạn. Bạn vào Phòng nghe nhập lại giúp Nam nhé." : "Chưa tải được bản nghe thử, bạn thử lại sau nhé." };
        manHinhKhoa(tieng, { t: S.ten, a: S.tg, n: S.so }); dem((tron ? "nghe-" : "nghe-thu-") + S.slug, "Nghe: " + S.ten);
      }
      tieng.paused ? tieng.play().catch(() => { /* người xem chưa bấm */ }) : tieng.pause();
    };
  }
}

/* ---- điều khiển từ màn hình khóa ---- */
function manHinhKhoa(au, b, truoc, sau) {
  if (!("mediaSession" in navigator)) return; const m = navigator.mediaSession;
  try {
    m.metadata = new MediaMetadata({ title: b.t, artist: b.a || "Đọc cùng Nam", album: "Đọc cùng Nam", artwork: [{ src: `${location.origin}/bia/${b.n}.jpg`, sizes: "420x620", type: "image/jpeg" }] });
    m.setActionHandler("play", () => au.play()); m.setActionHandler("pause", () => au.pause());
    m.setActionHandler("seekbackward", () => { au.currentTime = Math.max(0, au.currentTime - 15) }); m.setActionHandler("seekforward", () => { au.currentTime = Math.min(au.duration || 0, au.currentTime + 15) });
    m.setActionHandler("previoustrack", truoc || null); m.setActionHandler("nexttrack", sau || null);
  } catch { /* trình duyệt cũ */ }
}
const tron = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[r[i], r[j]] = [r[j], r[i]] } return r };
const dongDS = (b, i, cu, phai) => `<li><button class="d" type="button" data-i="${i}"${i === cu ? ' aria-current="true"' : ""}>${b.b ? `<img src="${anhNho(b)}" alt="" loading="lazy">` : "<span></span>"}<span><b>${esc(b.t)}</b><small>${esc(b.a)}</small></span><em>${phai || phut(b.l)}</em></button></li>`;

/* ================= XEM LIỀN MẠCH ================= */
if (TRANG === "xem") (async () => {
  const D = (await sach()).sach.filter(b => b.v), man = $("#man"), ds = $("#ds"), ke = $("#ke"), nd = $("#dang"), tu = $("#tu"), nt = $("#tron"); if (!D.length) return;
  let Q = D, i = 0, yt = null, san = false, api, tuChuyen = true, xao = false;
  const p = new URLSearchParams(location.search), dauTien = D.findIndex(b => b.s === p.get("sach")); if (dauTien > 0) i = dauTien;
  const napAPI = () => api || (api = new Promise(r => { window.onYouTubeIframeAPIReady = r; const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.append(s) }));
  function ve() {
    ds.innerHTML = Q.map((b, j) => dongDS(b, j, i)).join(""); const b = Q[i];
    nd.innerHTML = `<div><b>${esc(b.t)}</b><small>${esc(b.a)}${b.a ? " · " : ""}${i + 1}/${Q.length}</small></div><a class="lk" href="/sach/${b.s}">Đọc giới thiệu${ic("phai")}</a>`;
    const a = $("[aria-current=true]", ds), h = $(".cuon-ds"); if (a && h.scrollHeight > h.clientHeight + 4) h.scrollTop = a.offsetTop - h.offsetTop - h.clientHeight / 2 + 34;
    if (!yt) { man.innerHTML = `<img src="/poster/${b.n}.webp" alt=""><span class="phat">${ic("phat", 1)}</span>`; man.setAttribute("aria-label", "Phát " + b.t) }
  }
  async function phat(j) {
    i = (j + Q.length) % Q.length; const b = Q[i];
    if (yt) { ve(); if (san) yt.loadVideoById(b.y); return }
    yt = {}; ve(); const d = document.createElement("div"); d.className = "man"; d.innerHTML = '<div id="yt"></div>'; man.replaceWith(d); await napAPI();
    yt = new YT.Player("yt", { host: "https://www.youtube-nocookie.com", videoId: Q[i].y, playerVars: { autoplay: 1, playsinline: 1, rel: 0 }, events: { onReady: e => { san = true; e.target.playVideo() }, onStateChange: e => { if (e.data === 0 && tuChuyen) phat(i + 1) }, onError: () => setTimeout(() => phat(i + 1), 1500) } });
  }
  man.onclick = () => phat(i); ds.onclick = e => { const b = e.target.closest("[data-i]"); if (b) { phat(+b.dataset.i); if (innerWidth < 981) scrollTo({ top: 0, behavior: "smooth" }) } };
  const lap = () => { const cu = Q[i]; Q = D.filter(b => !ke.value || b.k.includes(ke.value)); if (xao) Q = tron(Q); i = yt ? Math.max(0, Q.indexOf(cu)) : 0; if (yt && !Q.includes(cu)) return phat(0); ve() };
  ke.onchange = lap; nt.onclick = () => { xao = !xao; nt.setAttribute("aria-pressed", xao); lap() }; tu.onclick = () => { tuChuyen = !tuChuyen; tu.setAttribute("aria-pressed", tuChuyen) };
  $("#truoc").onclick = () => phat(i - 1); $("#sau").onclick = () => phat(i + 1); ve();
})();

/* ================= PHÒNG NGHE ================= */
if (TRANG === "nghe") (async () => {
  const D = (await sach()).sach.filter(b => b.u), ds = $("#ds"), ke = $("#ke"), hop = $("#hv"), may = $("#may"), au = new Audio(); let HVN = hoiVien(), Q = D, i = -1, xao = false, henTat = 0; au.preload = "auto";
  const ngay = s => s === "mai" ? "không giới hạn" : s.split("-").reverse().map(Number).join("/");
  const veDS = () => { ds.innerHTML = Q.map((b, j) => dongDS(b, j, i, HVN ? mmss(b.l) : `${ic("khoa")}Nghe thử`)).join("") };
  function veHV() {
    document.body.classList.toggle("la-hv", !!HVN);
    if (HVN) { hop.innerHTML = `<h2>Chào bạn, hội viên</h2><p>${HVN === "mai" ? "Mã của bạn dùng không giới hạn." : `Mã của bạn dùng tới ngày ${ngay(HVN)}.`} Bấm một cuốn bên dưới để nghe trọn.</p><div class="day-nut"><button class="nut" type="button" id="phat-het">${ic("phat", 1)}Phát tất cả</button><button class="nut phu" type="button" id="ra">Thoát khỏi máy này</button></div>`; $("#phat-het").onclick = () => phat(0); $("#ra").onclick = async () => { await fetch("/api/ra", { method: "POST" }); location.reload() } }
  }
  async function vao(e) {
    e.preventDefault(); const f = e.target, o = $("input", f), b = $(".bao", hop), n = $("button", f), ma = o.value.trim(); if (!ma) { b.textContent = "Bạn gõ mã hội viên vào ô này nhé."; return o.focus() }
    n.disabled = true; b.textContent = "Đang kiểm tra mã…";
    try { const r = await fetch("/api/vao", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ma }) }), k = await r.json(); if (r.ok) { dem("hoi-vien-vao", "Hội viên nhập mã đúng"); location.reload(); return } b.textContent = k.loi || "Mã chưa đúng, bạn kiểm tra lại giúp Nam nhé." }
    catch { b.textContent = "Chưa kiểm tra được mã. Bạn xem lại mạng rồi thử lần nữa nhé." }
    n.disabled = false;
  }
  $("form", hop)?.addEventListener("submit", vao);
  const dangKy = () => { dem("mo-dang-ky-hv", "Mở hướng dẫn thành hội viên"); hopMoi(`<h2>Thành hội viên</h2><p>${esc(DCN.gia)}. Hai bước:</p><ol><li>Quét mã, chuyển khoản với nội dung <code>HOI VIEN + tên bạn</code>.${maQR()}</li><li>Gửi thư tới <a href="mailto:${esc(DCN.mail)}?subject=${encodeURIComponent("Hội viên Đọc cùng Nam")}&body=${encodeURIComponent("Tên người chuyển khoản:\nGiờ chuyển khoản:\n")}">${esc(DCN.mail)}</a>, ghi tên người chuyển và giờ chuyển. Nam gửi lại mã hội viên cho bạn.</li></ol><p>Có mã rồi, bạn nhập một lần trên mỗi máy là nghe được.</p>`, "Thành hội viên") };
  document.addEventListener("click", e => { if (e.target.closest("[data-dang-ky]")) dangKy() });
  const thanh = $("#keo"), gio = $("#gio"), dai = $("#dai"), pp = $("#pp");
  function phat(j) {
    i = (j + Q.length) % Q.length; const b = Q[i]; may.hidden = false; veDS();
    $("#m-bia").src = b.b ? anhNho(b) : "/s/logo.webp"; $("#m-ten").textContent = b.t; $("#m-tg").textContent = HVN ? b.a : "Nghe thử một phút"; $("#m-link").href = "/sach/" + b.s;
    au.src = `/${HVN ? "hv" : "thu"}/${b.n}.m4a`; au.playbackRate = +$("#toc").value; au.play().catch(() => { /* người nghe chưa bấm */ }); manHinhKhoa(au, b, () => phat(i - 1), () => phat(i + 1)); dem((HVN ? "nghe-" : "nghe-thu-") + b.s, "Nghe: " + b.t);
  }
  const nutPP = () => { pp.innerHTML = ic(au.paused ? "phat" : "dung", 1); pp.setAttribute("aria-label", au.paused ? "Nghe tiếp" : "Tạm dừng") };
  au.onplay = () => { au.playbackRate = +$("#toc").value; nutPP() }; au.onpause = nutPP;
  au.ontimeupdate = () => { const p = au.duration ? au.currentTime / au.duration : 0; if (!thanh.matches(":active")) thanh.value = p * 1000; thanh.style.setProperty("--p", p * 100 + "%"); gio.textContent = mmss(au.currentTime); dai.textContent = mmss(au.duration); if (henTat > 1 && Date.now() > henTat) { au.pause(); henTat = 0; $("#hen").value = "0"; bao("Đã tới giờ hẹn, Nam dừng kể nhé") } };
  au.onended = () => { if (!HVN) { nutPP(); return bao("Hết một phút nghe thử. Thành hội viên để nghe trọn nhé") } if (henTat === 1) { henTat = 0; $("#hen").value = "0"; return nutPP() } phat(i + 1) };
  au.onerror = () => { if (au.getAttribute("src")) bao(HVN ? "Chưa tải được bài này. Nếu mã đã hết hạn, bạn nhập mã mới nhé" : "Chưa tải được bản nghe thử") };
  pp.onclick = () => au.paused ? au.play() : au.pause(); $("#lui").onclick = () => { au.currentTime = Math.max(0, au.currentTime - 15) }; $("#toi").onclick = () => { au.currentTime = Math.min(au.duration || 0, au.currentTime + 15) };
  $("#truoc").onclick = () => phat(i - 1); $("#sau").onclick = () => phat(i + 1); thanh.oninput = () => { if (au.duration) au.currentTime = thanh.value / 1000 * au.duration };
  $("#toc").onchange = e => { au.playbackRate = +e.target.value; kho.ghi("dcnToc", e.target.value) }; $("#toc").value = kho.lay("dcnToc", "1");
  $("#hen").onchange = e => { const v = +e.target.value; henTat = v === 0 ? 0 : v === 1 ? 1 : Date.now() + v * 6e4; bao(v === 0 ? "Đã bỏ hẹn giờ" : v === 1 ? "Sẽ dừng khi hết bài này" : `Sẽ dừng sau ${v} phút`) };
  ds.onclick = e => { const b = e.target.closest("[data-i]"); if (!b) return; const j = +b.dataset.i; if (j === i && au.src) return au.paused ? au.play() : au.pause(); phat(j) };
  const lap = () => { const cu = Q[i]; Q = D.filter(b => !ke.value || b.k.includes(ke.value)); if (xao) Q = tron(Q); i = Q.indexOf(cu); veDS() };
  ke.onchange = lap; $("#tron").onclick = e => { xao = !xao; e.currentTarget.setAttribute("aria-pressed", xao); lap() };
  veHV(); veDS();
  /* mã bị thu hồi hoặc hết hạn thì máy chủ mới biết: hỏi lại một lần khi mở trang */
  if (HVN) fetch("/api/toi").then(r => r.json()).then(k => { if (!k.hv) location.reload() }).catch(() => { /* mất mạng */ });
})();
})();
