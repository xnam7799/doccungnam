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
/* đếm lượt bấm: GoatCounter (không cookie) luôn chạy; Google Analytics chỉ chạy khi người xem đã bấm Đồng ý (phần "xin phép" ở dưới).
   Tên việc trong Analytics: xem_video, xem_het_video, bam_mua_sach… kèm content_id = cuốn nào (có sẵn trong báo cáo, khỏi khai thêm). */
const GA = DCN.ga, VIEC = { "xem-": "xem_video", "het-": "xem_het_video", "doc-het-": "doc_het_bai", "nghe-thu-": "nghe_thu", "nghe-": "nghe_tron", "luu-": "luu_sach", "mua-": "bam_mua_sach", "tiktok-": "bam_tiktok", "youtube-": "bam_youtube", "qc-": "bam_gioi_thieu" };
let gaChay = false;
const gaGui = (viec, them) => { if (gaChay) try { window.gtag("event", viec, them) } catch { /* bỏ qua */ } };
const gaViec = (ten, tieude) => { const d = Object.keys(VIEC).find(k => ten.startsWith(k)); gaGui(d ? VIEC[d] : ten.replace(/-/g, "_"), d ? { content_type: VIEC[d], content_id: ten.slice(d.length), ...(/^(xem|het)-$/.test(d) && { video_title: tieude }) } : {}) };
const dem = (ten, tieude) => { try { window.goatcounter?.count?.({ path: ten, title: tieude || ten, event: true }) } catch { /* bỏ qua */ } gaViec(ten, tieude) };
document.addEventListener("click", e => { const a = e.target.closest?.("[data-goatcounter-click]"); if (a) gaViec(a.dataset.goatcounterClick, a.textContent.trim()) }, true);
const cookie = k => (document.cookie.match(new RegExp("(?:^|; )" + k + "=([^;]*)")) || [])[1];
const hoiVien = () => { const h = cookie("dcn_hv"); return h ? decodeURIComponent(h) : "" };

/* ---- thông báo nhỏ + chép ---- */
let hen;
function bao(m) { let n = $(".nhac"); if (!n) { n = document.createElement("div"); n.className = "nhac"; n.setAttribute("role", "status"); document.body.append(n) } n.textContent = m; requestAnimationFrame(() => n.classList.add("len")); clearTimeout(hen); hen = setTimeout(() => n.classList.remove("len"), 2600) }
async function chep(s, m) { try { await navigator.clipboard.writeText(s); bao(m) } catch { bao(s) } }

/* phần chuyển động (dong.js) dùng chung các hàm này */
window.DCNx = { $, $$, esc, ic, kho, bao, chep, dem, sach: () => sach(), the: b => the(b), anhNho: b => anhNho(b) };

/* ---- nền: sáng, tối, theo hệ thống (dcnNen nằm ngay đầu trang để không nháy màu lúc mở) ---- */
const nen = v => {
  const n = window.dcnNen(v), toi = document.documentElement.dataset.nen === "toi", m = $("meta[name=theme-color]");
  $$("[data-dat-nen]").forEach(b => b.setAttribute("aria-pressed", b.dataset.datNen === n)); if (m && !m.dataset.giu) m.content = toi ? "#17111d" : "#fcfafd";
};
nen(); addEventListener("dcn:nen", () => nen());
$$("[data-dat-nen]").forEach(b => b.onclick = e => { const lam = () => nen(b.dataset.datNen); window.DCNx.doiNen ? window.DCNx.doiNen(lam, e) : lam() });

/* ---- xin phép dùng Google Analytics. Luật Bảo vệ dữ liệu cá nhân 2025: phải hỏi trước, im lặng không phải là đồng ý, đổi ý lúc nào cũng được ---- */
const daChon = () => kho.lay("dcnDem", null);
const gaBat = () => {
  if (gaChay || !GA) return; gaChay = true; window["ga-disable-" + GA] = false; window.dataLayer = window.dataLayer || []; window.gtag = window.gtag || function () { window.dataLayer.push(arguments) };
  window.gtag("js", new Date()); window.gtag("config", GA, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 180 * 86400 });
  const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA; document.head.append(s);
};
const gaTat = () => { gaChay = false; window["ga-disable-" + GA] = true; document.cookie.split("; ").map(c => c.split("=")[0]).filter(k => k.startsWith("_ga")).forEach(k => ["", "; domain=" + location.hostname, "; domain=." + location.hostname].forEach(d => { document.cookie = `${k}=; path=/; max-age=0${d}` })) };
const chonDem = co => { kho.ghi("dcnDem", { co, ngay: new Date().toISOString().slice(0, 10) }); co ? gaBat() : gaTat(); $(".xin-dem")?.remove(); veDem() };
const veDem = () => { const o = $("[data-doi-dem]"), d = daChon(); if (!o) return; $("p", o).textContent = !d ? "Bạn chưa chọn, nên Google Analytics đang tắt." : d.co ? "Bạn đang cho phép. Đổi ý lúc nào cũng được." : "Bạn đã chọn không. Google Analytics đang tắt."; $$("button", o).forEach(b => b.setAttribute("aria-pressed", !!d && d.co === (b.dataset.dem === "1"))) };
if (GA) {
  veDem(); $$("[data-doi-dem] button").forEach(b => b.onclick = () => { chonDem(b.dataset.dem === "1"); bao(b.dataset.dem === "1" ? "Cảm ơn bạn, Nam đã bật đếm lượt xem" : "Đã tắt Google Analytics trên máy này") });
  const d = daChon(); if (d?.co) gaBat();
  else if (!d && !$("[data-doi-dem]")) setTimeout(() => {
    if (daChon()) return; const o = document.createElement("aside"); o.className = "xin-dem"; o.setAttribute("aria-label", "Xin phép đếm lượt xem");
    o.innerHTML = `<p>Cho Nam dùng <b>Google Analytics</b> để biết cuốn nào được xem nhiều nhé? Công cụ này đặt cookie, ghi trang bạn mở, nút bạn bấm, loại máy và vùng. <a href="/chinh-sach#dem">Xem chi tiết</a></p><div><button class="nut phu" type="button">Không</button><button class="nut" type="button">Đồng ý</button></div>`;
    document.body.append(o); const [k, c] = $$("button", o); k.onclick = () => chonDem(false); c.onclick = () => chonDem(true);
  }, 2500);
}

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
const theBia = (b, tai = "lazy") => b.b ? `<span class="q" style="--r:${b.r || .667}"><img src="${anhNho(b)}" alt="" loading="${tai}" decoding="async"></span>` : `<span class="bia-chu" style="--c:${esc(b.c || "#5a4396")}">${esc(b.t)}</span>`;
const chuaCo = b => b.o ? "Có trên TikTok" : "Sắp lên video";
const hangDuoi = b => b.v ? `<span class="hd">${b.d ? `<span class="sao" style="--s:${b.d}" aria-label="${String(b.d).replace(".", ",")} trên 5 sao"></span>` : ""}${phut(b.l)}</span>` : `<span class="hd"><span class="sap">${chuaCo(b)}</span></span>`;
const the = b => `<a class="sa" href="/sach/${b.s}"><span class="bia">${theBia(b)}</span><b>${esc(b.t)}</b><small>${esc(b.a) || "&nbsp;"}</small>${hangDuoi(b)}</a>`;

/* ---- chuyển trang mượt: bìa vừa bấm bay sang trang sách ---- */
const thoiBay = () => { document.documentElement.classList.remove("bay"); $$('a img[style*="view-transition-name"]').forEach(x => x.style.viewTransitionName = "") };
document.addEventListener("click", e => { const a = e.target.closest('a[href^="/sach/"]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return; thoiBay(); const i = $("img", a); if (i) { document.documentElement.classList.add("bay"); i.style.viewTransitionName = "sach"; try { sessionStorage.setItem("dcnVi", $$(`a[href="${a.getAttribute("href")}"] img`).indexOf(i)) } catch { /* bỏ qua: lúc lùi lại bìa chỉ mờ dần */ } } });
addEventListener("pageshow", thoiBay);

/* ---- tìm nhanh (mở từ mọi trang; phím /) ---- */
const hopTim = $("#tim");
if (hopTim) {
  const o = $("input", hopTim), kq = $(".tim-kq", hopTim); let chon = -1, henTim;
  const daTim = viec => gaGui(viec, { search_term: o.value.trim().slice(0, 90) });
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
    clearTimeout(henTim); if (!moi && !sau) henTim = setTimeout(() => { if (chuan(o.value) === q) daTim("tim_khong_thay") }, 1600);
    kq.innerHTML = moi + sau + (co.length > 7 ? `<a class="het" href="/tu-sach?q=${encodeURIComponent(o.value.trim())}">Xem cả ${co.length} cuốn</a>` : "") ||
      `<div class="goi"><b>Chưa có cuốn này trên kệ</b><p>Bạn gửi tên sách, Nam sẽ xem và kể khi tới lượt.</p><a class="nut" style="display:inline-flex;min-height:46px" href="${esc(DCN.form)}" target="_blank" rel="noopener">Yêu cầu cuốn này</a></div>`;
  }
  const mo = e => { e?.preventDefault(); if (!hopTim.open) hopTim.showModal(); document.body.classList.add("khoa"); o.focus(); sach(); if (dau.classList.contains("mo")) menu(false) };
  $$("[data-tim]").forEach(b => b.addEventListener("click", mo));
  o.addEventListener("input", ve);
  hopTim.addEventListener("close", () => { document.body.classList.remove("khoa"); o.value = ""; kq.innerHTML = goiY });
  hopTim.addEventListener("click", e => { if (e.target === hopTim || e.target.closest("[data-dong]")) hopTim.close(); else if (e.target.closest(".tim-kq a") && o.value) daTim("search") });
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
    /* chờ khách cuộn qua màn đầu rồi mới hiện: lần đầu mở trang không bị che */
    const mo = () => { if (scrollY < innerHeight * .9 || $("dialog[open],.xin-dem")) return; removeEventListener("scroll", mo); o.hidden = false; veQC(o, DS[k++ % DS.length]); try { sessionStorage.setItem("dcnDuoi", "1") } catch { /* bỏ qua */ } };
    addEventListener("scroll", mo, { passive: true }); new IntersectionObserver(([e]) => o.classList.toggle("nep", e.isIntersecting)).observe($(".chan")) });
  window.dcnQC = o => { if (DS.length) veQC(o, DS[k++ % DS.length]); else o.remove() };
}

/* ---- dải nghe thử ở trang chủ: cột sóng sáng dần theo lời đọc ---- */
$$("[data-song]").forEach(b => { let au; const cot = $$("#song rect"), chu = $("span", b); b.onclick = () => {
  if (!au) {
    au = new Audio(`/thu/${b.dataset.song}.m4a`); const nut = () => { b.closest("section").classList.toggle("dang-ke", !au.paused); $("svg", b).outerHTML = ic(au.paused ? "phat" : "dung", 1); chu.textContent = au.ended ? "Nghe lại" : au.paused ? "Nghe tiếp" : "Tạm dừng" };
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
  const url = () => { const p = new URLSearchParams(); if (f.q) p.set("q", f.q); if (f.ke) p.set("ke", f.ke); if (f.tt) p.set("tt", f.tt); if (f.xep !== "moi") p.set("xep", f.xep); if (f.video) p.set("video", "1"); if (f.luu) p.set("luu", "1"); const s = p.toString(); History.prototype.replaceState.call(history, null, "", "/tu-sach" + (s ? "?" + s : "")) };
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
    $("#n-luu").textContent = luu().length; url(); document.dispatchEvent(new CustomEvent("dcn:ve", { detail: { g: luoi, tu: giu || 0 } }));
  }
  const veEm = () => window.DCNx.doiLuoi ? window.DCNx.doiLuoi(() => { ve(); cuon() }, luoi) : (ve(), cuon());
  const cuon = () => { const y = $(".thanh").getBoundingClientRect().top + scrollY - 90; if (scrollY > y) scrollTo({ top: y, behavior: "instant" }) };
  loc.addEventListener("change", e => { const i = e.target; if (i.type === "radio") f[i.name] = i.value; else f[i.name] = i.checked; veEm() });
  let ch; go.addEventListener("input", () => { clearTimeout(ch); ch = setTimeout(() => { f.q = go.value.trim(); ve() }, 120) });
  xep.addEventListener("change", () => { f.xep = xep.value; veEm() });
  them.onclick = () => { const cu = hien; hien += MOI; ve(cu); $$(".sa", luoi)[cu]?.focus({ preventScroll: true }) };
  const xoa = () => { Object.assign(f, { ke: "", tt: "", q: "", video: false, luu: false }); dat(); veEm() };
  document.addEventListener("click", e => { const b = e.target.closest("[data-bo]"); if (b) { const n = b.dataset.bo; f[n] = typeof f[n] === "boolean" ? false : ""; dat(); veEm() } if (e.target.closest("[data-xoa]")) xoa() });
  const tam = m => { loc.classList.toggle("mo", m); mc.classList.toggle("mo", m); document.body.classList.toggle("khoa", m); if (m) $("[data-dong]", loc).focus(); else $(".nut-loc").focus({ preventScroll: true }) };
  $(".nut-loc").onclick = () => tam(true); mc.onclick = () => tam(false); $$("[data-dong]", loc).forEach(b => b.onclick = () => tam(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && loc.classList.contains("mo")) tam(false) });
  doc(); dat(); ve(); if (location.hash === "#cho") { const c = $("#cho"); c.open = true; c.scrollIntoView() }
})();

/* trình phát YouTube: chỉ tải sau khi người xem bấm phát */
let huaYT;
const napYT = () => huaYT || (huaYT = new Promise((r, k) => { window.onYouTubeIframeAPIReady = r; const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; s.onerror = k; document.head.append(s) }));

/* ================= TRANG MỘT CUỐN ================= */
if (TRANG === "sach") {
  const S = document.body.dataset;
  const man = $("button.man");
  if (man) {
    const phat = () => { const d = document.createElement("div"); d.className = "man"; d.innerHTML = `<iframe id="yt" src="https://www.youtube-nocookie.com/embed/${esc(S.yt)}?autoplay=1&playsinline=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" title="Video: ${esc(S.ten)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`; man.replaceWith(d); tieng?.pause(); dem("xem-" + S.slug, "Xem video: " + S.ten);
      napYT().then(() => new YT.Player("yt", { events: { onStateChange: e => { if (e.data === 0) document.dispatchEvent(new CustomEvent("dcn:het", { detail: { khung: d, lai: () => e.target.playVideo() } })) } } })).catch(() => { /* không có gợi ý sau video, video vẫn xem bình thường */ }) };
    man.onclick = phat;
    $$("[data-xem]").forEach(b => b.onclick = () => { $(".phim").scrollIntoView({ block: "center" }); if (man.isConnected) phat() });
  }
  const nl = $("[data-luu]");
  if (nl) { const ve = co => { nl.setAttribute("aria-pressed", co); nl.innerHTML = ic("tim2", co) + (co ? "Đã lưu" : "Lưu lại") }; ve(luu().includes(S.slug)); nl.onclick = () => { const co = doiLuu(S.slug); ve(co); bao(co ? "Đã lưu vào tủ sách của bạn" : "Đã bỏ lưu"); if (co) dem("luu-" + S.slug, "Lưu: " + S.ten) } }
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
        const nut = () => { k.classList.toggle("dang-ke", !tieng.paused); n.innerHTML = ic(tieng.paused ? "phat" : "dung", 1); n.setAttribute("aria-label", tieng.paused ? "Nghe tiếp" : "Tạm dừng") };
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
  let Q = D, i = 0, yt = null, san = false, tuChuyen = true, xao = false;
  const p = new URLSearchParams(location.search), dauTien = D.findIndex(b => b.s === p.get("sach")); if (dauTien > 0) i = dauTien;
  function ve() {
    ds.innerHTML = Q.map((b, j) => dongDS(b, j, i)).join(""); const b = Q[i];
    nd.innerHTML = `<div><b>${esc(b.t)}</b><small>${esc(b.a)}${b.a ? " · " : ""}${i + 1}/${Q.length}</small></div><a class="lk" href="/sach/${b.s}">Đọc giới thiệu${ic("phai")}</a>`;
    const a = $("[aria-current=true]", ds), h = $(".cuon-ds"); if (a && h.scrollHeight > h.clientHeight + 4) h.scrollTop = a.offsetTop - h.offsetTop - h.clientHeight / 2 + 34;
    if (!yt) { man.innerHTML = `<img src="/poster/${b.n}.webp" alt=""><span class="phat">${ic("phat", 1)}</span>`; man.setAttribute("aria-label", "Phát " + b.t) }
  }
  async function phat(j) {
    i = (j + Q.length) % Q.length; const b = Q[i];
    if (yt) { ve(); if (san) yt.loadVideoById(b.y); return }
    yt = {}; ve(); const d = document.createElement("div"); d.className = "man"; d.innerHTML = '<div id="yt"></div>'; man.replaceWith(d); await napYT();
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
  const veDS = () => { ds.innerHTML = Q.map((b, j) => dongDS(b, j, i, j === i ? '<span class="nhun"><i></i><i></i><i></i></span>Đang kể' : HVN ? mmss(b.l) : `${ic("khoa")}Nghe thử`)).join("") };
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
  const nutPP = () => { document.body.classList.toggle("dang-ke", !au.paused); pp.innerHTML = ic(au.paused ? "phat" : "dung", 1); pp.setAttribute("aria-label", au.paused ? "Nghe tiếp" : "Tạm dừng") };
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

/* ================= CHUYỂN ĐỘNG + GIỮ CHÂN (26/12/2026) =================
   Nối ngay sau app.js khi dựng trang (build_site.py). Ý chung: lật sách. Ai bật "giảm chuyển động" thì bỏ phần trang trí, giữ phần bấm.
   Mọi thứ ghi nhớ (cuốn đã mở, số ngày ghé, kết quả đoán sách) chỉ nằm trên máy người xem: khớp trang chính sách. */
(() => {
"use strict";
const X = window.DCNx; if (!X) return;
const { $, $$, esc, ic, kho, sach, the, anhNho, bao, chep, dem } = X, TRANG = document.body.dataset.trang || "", GOC = document.documentElement;
const GIAM = matchMedia("(prefers-reduced-motion: reduce)").matches, CHUOT = matchMedia("(hover:hover) and (pointer:fine)").matches, EM = "cubic-bezier(.2,.8,.25,1)";
const ngayVN = l => new Date(Date.now() + 7 * 3600e3 + l * 864e5).toISOString().slice(0, 10), NAY = ngayVN(0);
/* dãy số ngẫu nhiên theo hạt: cùng một ngày thì ai mở trang cũng thấy cùng câu đố */
const gieo = s => { let a = 7; for (const c of s) a = (Math.imul(a, 31) + c.charCodeAt(0)) | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } };
const xao = (a, r = Math.random) => { const k = [...a]; for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[k[i], k[j]] = [k[j], k[i]] } return k };
const doi = ms => new Promise(r => setTimeout(r, GIAM ? 0 : ms));
let huaMoc; const mocSach = () => huaMoc || (huaMoc = fetch(`/s/moc.json?v=${window.DCN?.v}`).then(r => r.json()).catch(e => { huaMoc = null; throw e }));

/* ---- cuốn đã mở + số ngày ghé liền nhau ---- */
const daMo = () => kho.lay("dcnXem", []);
if (TRANG === "sach") { const s = document.body.dataset.slug; kho.ghi("dcnXem", [s, ...daMo().filter(x => x !== s)].slice(0, 400)) }
let ghe = kho.lay("dcnNgay", null); if (!ghe || ghe.d !== NAY) { ghe = { d: NAY, n: ghe && ghe.d === ngayVN(-1) ? ghe.n + 1 : 1 }; kho.ghi("dcnNgay", ghe) }
const danhDau = g => { const co = new Set(daMo()); if (co.size) $$("a.sa", g).forEach(a => { if (co.has(a.getAttribute("href").slice(6)) && !a.classList.contains("da-mo")) { a.classList.add("da-mo"); a.insertAdjacentHTML("beforeend", '<span class="an">Bạn đã mở cuốn này</span>') } }) };

/* ---- hiện dần khi cuộn tới: thẻ sách bật dậy như dựng lên kệ, phần còn lại trồi lên ---- */
const hien = (() => {
  /* bấm quay lại thì khỏi diễn lại từ đầu: đã xem rồi */
  if (GIAM || !("IntersectionObserver" in window) || performance.getEntriesByType("navigation")[0]?.type === "back_forward") return () => { /* không cần */ };
  const KIEU = { sa: [{ opacity: 0, transform: "perspective(900px) rotateY(-38deg) translateX(34px)", transformOrigin: "0 60%" }, { opacity: 1, transform: "perspective(900px) rotateY(0) translateX(0)", transformOrigin: "0 60%" }], po: [{ opacity: 0, transform: "translateY(46px) scale(.93)" }, { opacity: 1, transform: "none" }], khac: [{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "none" }] };
  const ra = new IntersectionObserver(es => { let i = 0; for (const e of es) if (e.isIntersecting) { const t = e.target; ra.unobserve(t); t.classList.remove("cho-hien"); t.animate(KIEU[t.classList[0]] || KIEU.khac, { duration: 680, delay: Math.min(i++, 9) * 62, easing: EM, fill: "backwards" }) } }, { rootMargin: "0px 0px -6% 0px" });
  return ds => { const H = innerHeight; const xa = ds.filter(t => { const r = t.getBoundingClientRect(); return r.top > H * .97 && r.left < innerWidth }); for (const t of xa) { t.classList.add("cho-hien"); ra.observe(t) } };
})();
/* bật chuyển động nền chỉ khi phần đó đang ở trên màn hình (đỡ tốn pin) */
const thay = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("thay", e.isIntersecting))) : null;

/* đổi nền: màu mới loang ra từ nút vừa bấm */
X.doiNen = (lam, e) => {
  if (GIAM || !document.startViewTransition) return lam(); GOC.style.setProperty("--nx", (e.clientX || innerWidth / 2) + "px"); GOC.style.setProperty("--ny", (e.clientY || innerHeight / 2) + "px");
  GOC.classList.add("doi-nen"); document.startViewTransition(lam).finished.finally(() => GOC.classList.remove("doi-nen"));
};

/* ---- giấy vụn tung lên khi đoán đúng, lật sách, lưu sách ---- */
function vun(o, n = 20) {
  if (GIAM) return; const r = o.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, cho = $("dialog[open]") || document.body, M = ["#f4a48e", "#c14a35", "#cdbdf7", "#5a4396", "#e0962a", "#fff6ee"];
  for (let i = 0; i < n; i++) {
    const e = document.createElement("i"), g = Math.random() * 6.28, v = 50 + Math.random() * 130, dx = Math.cos(g) * v, dy = Math.sin(g) * v - 70, q = Math.random() * 720 - 360; e.className = "vun"; e.style.background = M[i % M.length]; cho.append(e);
    e.animate([{ transform: `translate(${x}px,${y}px) scale(.6)`, opacity: 1 }, { transform: `translate(${x + dx}px,${y + dy}px) rotate(${q / 2}deg) rotateY(${q}deg)`, opacity: 1, offset: .42, easing: "ease-in" }, { transform: `translate(${x + dx * 1.3}px,${y + dy + 200}px) rotate(${q}deg) rotateY(${q * 2}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: "cubic-bezier(.15,.8,.4,1)" }).onfinish = () => e.remove();
  }
}

/* ---- thanh trên cùng + vạch đọc tới đâu ---- */
const dau = $(".dau"), bai = $(".bai"); let yCu = scrollY, cho = 0, vach = null, docHet = false;
if (bai) { vach = document.createElement("i"); vach.className = "tien-doc"; dau.append(vach) }
const cuon = () => {
  cho = 0; const y = scrollY; dau.classList.toggle("dam", y > 8);
  if (Math.abs(y - yCu) > 7) { dau.classList.toggle("cat", y > yCu && y > 170 && !dau.classList.contains("mo")); yCu = y }
  if (vach) { const r = bai.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .72 - r.top) / r.height)); vach.style.transform = `scaleX(${p})`; if (p === 1 && !docHet && performance.now() > 25e3) { docHet = true; dem("doc-het-" + document.body.dataset.slug, "Đọc hết bài: " + document.body.dataset.ten) } }
};
addEventListener("scroll", () => { if (!cho) cho = requestAnimationFrame(cuon) }, { passive: true }); dau?.addEventListener("focusin", () => dau.classList.remove("cat")); cuon();

/* ================= TRANG CHỦ ================= */
/* bụi sáng và vài trang giấy bay sau vòng sách */
function buiSang(hero) {
  const c = document.createElement("canvas"), v = c.getContext("2d"); if (!v) return; c.className = "bui"; c.setAttribute("aria-hidden", "true"); hero.prepend(c);
  const dp = Math.min(devicePixelRatio || 1, 1.5); let W = 0, H = 0, chay = false, truoc = 0, lx = 0, mx = 0; const hat = [], NHO = innerWidth < 700;
  /* chỉ rõ ở phía vòng sách: chấm sáng nằm dưới chữ dễ đọc nhầm thành dấu nặng */
  const vung = (x, y) => Math.min(1, Math.max(0, NHO ? (y / H - .5) / .16 : (x / W - .46) / .14));
  const co = () => { W = hero.clientWidth; H = hero.clientHeight; c.width = W * dp; c.height = H * dp };
  const moi = (o, dauTien) => Object.assign(o, o.g ? { x: dauTien ? Math.random() * W : -40, y: H * (.08 + Math.random() * .8), v: 16 + Math.random() * 22, z: .55 + Math.random() * .75, p: Math.random() * 6 } : { x: Math.random() * W, y: dauTien ? Math.random() * H : H + 10, v: 9 + Math.random() * 17, r: .9 + Math.random() * 2.3, z: .3 + Math.random() * .9, p: Math.random() * 6 });
  co(); for (let i = 0; i < (NHO ? 16 : 34); i++) hat.push(moi({}, true)); for (let i = 0; i < (NHO ? 3 : 6); i++) hat.push(moi({ g: 1 }, true));
  const ve = t => {
    if (!chay) return; requestAnimationFrame(ve); const d = Math.min(.05, (t - truoc) / 1000 || .016); truoc = t; lx += (mx - lx) * .05; const toi = GOC.dataset.nen === "toi";
    v.setTransform(dp, 0, 0, dp, 0, 0); v.clearRect(0, 0, W, H);
    for (const o of hat) {
      o.p += d;
      if (o.g) { o.x += o.v * d; const y = o.y + Math.sin(o.p * .9) * 16, g = Math.sin(o.p * .7) * .5, w = Math.cos(o.p * 1.5); if (o.x > W + 40) moi(o); v.save(); v.translate(o.x + lx * 34 * o.z, y); v.rotate(g); v.scale(w * o.z, o.z); v.globalAlpha = (toi ? .3 : .8) * Math.max(.12, vung(o.x, y)); v.fillStyle = toi ? "#f7d9cb" : "#fffdf9"; v.fillRect(-10, -14, 20, 28); v.globalAlpha *= .3; v.fillStyle = "#a4557c"; for (let k = -8; k < 10; k += 4.4) v.fillRect(-6.500, k, 13, 1.200); v.restore() }
      else { o.y -= o.v * d; if (o.y < -10) moi(o); v.globalAlpha = (.35 + .4 * Math.sin(o.p * 1.3 + o.r)) * (toi ? .8 * vung(o.x, o.y) : Math.max(.45, vung(o.x, o.y))); if (v.globalAlpha <= 0) continue; v.fillStyle = toi ? "#ffc9b4" : "#fff"; v.beginPath(); v.arc(o.x + Math.sin(o.p * .6) * 12 + lx * 26 * o.z, o.y, o.r, 0, 7); v.fill() }
    }
    v.globalAlpha = 1;
  };
  new ResizeObserver(co).observe(hero); if (CHUOT) hero.addEventListener("pointermove", e => { mx = e.clientX / W - .5 }, { passive: true });
  new IntersectionObserver(([e]) => { const n = e.isIntersecting; if (n && !chay) { chay = true; truoc = performance.now(); requestAnimationFrame(ve) } else if (!n) chay = false }).observe(hero);
}
if ($(".hero") && !GIAM) buiSang($(".hero"));

/* vòng sách: mỗi 6 giây quay sang cuốn kế, bên dưới là câu mở đầu của cuốn đó */
const V = $(".vong");
if (V) {
  const DS = JSON.parse($("#vong-ds").textContent), BO = [...DS.slice(0, 5), ...xao(DS.slice(5), gieo(NAY))], N = BO.length, quat = $(".quat", V), moc = $(".vong-moc", V), ten = $(".vong-ten", V), mo = $(".vong-mo", V), nutD = $(".vong-dung", V), giay = $(".vong-giay i", V);
  const m = k => ((k % N) + N) % N, la = new Map($$("a", quat).map((a, i) => [i, a])); let g = 2;
  const dat = () => { for (const [k, a] of la) { const i = k - g, z = Math.abs(i); if (z > 3) { a.remove(); la.delete(k); continue } a.style.setProperty("--i", i); a.style.setProperty("--z", z); a.classList.toggle("ngoai", z > 2); a.tabIndex = z > 2 ? -1 : 0 } };
  const bu = () => { for (const k of [g - 3, g + 3]) if (!la.has(k)) { const b = BO[m(k)], a = document.createElement("a"); a.href = "/sach/" + b.s; a.setAttribute("aria-label", b.t); a.className = "ngoai"; a.tabIndex = -1; a.style.cssText = `--i:${k - g};--z:3`; a.innerHTML = `<img src="/bia/${b.n}.jpg" alt="Bìa sách ${esc(b.t)}" width="196" height="286" draggable="false">`; quat.append(a); la.set(k, a) } };
  const loi = () => {
    const b = BO[m(g)]; mo.href = "/sach/" + b.s; ten.innerHTML = `<b>${esc(b.t)}</b>${b.a ? " · " + esc(b.a) : ""}`; moc.innerHTML = `<span>${b.h.split(" ").map(w => `<span style="display:inline-block">${esc(w)}</span>`).join(" ")}</span>`;
    if (!GIAM) { $$("span span", moc).forEach((w, i) => w.animate([{ opacity: 0, transform: "translateY(9px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 120 + i * 36, easing: EM, fill: "backwards" })); ten.animate([{ opacity: 0 }, { opacity: .82 }], { duration: 400, delay: 140, fill: "backwards" }) }
  };
  const lai = () => { giay.style.animation = "none"; void giay.offsetWidth; giay.style.animation = "" };
  const sang = n => { const h = Math.sign(n); for (let i = 0; i < Math.abs(n); i++) { bu(); void quat.offsetWidth; g += h; dat() } bu(); loi(); lai() };
  $$("img", quat).forEach(i => i.draggable = false); bu(); V.classList.add("chay"); giay.addEventListener("animationend", () => sang(1));
  new IntersectionObserver(([e]) => V.classList.toggle("khuat", !e.isIntersecting)).observe(V);
  let x0 = null, keo = false; quat.addEventListener("pointerdown", e => { x0 = e.clientX; keo = false });
  addEventListener("pointerup", e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 30) { keo = true; sang(dx < 0 ? 1 : -1); setTimeout(() => keo = false, 80) } }); addEventListener("pointercancel", () => { x0 = null });
  quat.addEventListener("click", e => { const a = e.target.closest("a"); if (!a) return; const i = +a.style.getPropertyValue("--i"); if (keo) e.preventDefault(); else if (i) { e.preventDefault(); sang(i) } });
  V.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); sang(e.key === "ArrowRight" ? 1 : -1); la.get(g)?.focus({ preventScroll: true }) } });
  $(".vong-sau", V).onclick = () => sang(1); if (GIAM) nutD.hidden = true;
  nutD.onclick = () => { const n = V.classList.toggle("nghi"); nutD.innerHTML = ic(n ? "phat" : "dung", 1); nutD.setAttribute("aria-label", n ? "Cho vòng sách tự quay" : "Dừng vòng sách") };
}

/* hàng "Bạn vừa mở": chỉ người đã từng mở sách mới thấy */
if (TRANG === "" && $("#vua-mo")) (async () => {
  const ds = daMo(), o = $("#vua-mo"); if (!ds.length) return; let D; try { D = (await sach()).sach } catch { return }
  const ma = new Map(D.map(b => [b.s, b])), co = ds.filter(s => ma.has(s)); if (!co.length) return; const n = co.length;
  o.hidden = false; $(".hang", o).innerHTML = co.slice(0, 12).map(s => the(ma.get(s))).join("");
  $(".hanh-trinh", o).innerHTML = `<span class="cay" role="img" aria-label="Đã mở ${n} trong ${D.length} cuốn"><i style="--p:0"></i></span><span>Bạn đã mở ${n}/${D.length} cuốn${ghe.n > 1 ? `, ghé ${ghe.n} ngày liền` : ""}</span>`;
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); requestAnimationFrame(() => $(".cay i", o).style.setProperty("--p", Math.max(.02, n / D.length))) } }).observe(o); danhDau(o);
})();

/* một câu, đoán một cuốn: mỗi ngày năm câu giống nhau cho mọi người */
const doan = $("[data-doan]");
if (doan) {
  const san = doan, SO = 5; let batDau = false;
  const chay = async () => {
    if (batDau) return; batDau = true; let D, M; try { [D, M] = await Promise.all([sach(), mocSach()]) } catch { batDau = false; return }
    const ma = new Map(D.sach.map(b => [b.n, b])), r = gieo("doan" + NAY), dung = xao(M.d.filter(n => ma.has(n)), r).slice(0, SO), CAU = dung.map(n => { const b = ma.get(n), gan = D.sach.filter(x => x.b && x.n !== n && !dung.includes(x.n) && x.a !== b.a && x.k.some(k => b.k.includes(k))), khac = xao(gan.length > 3 ? gan : D.sach.filter(x => x.b && x.n !== n), r).slice(0, 2); return { b, moc: M.m[n], bo: xao([b, ...khac], r) } });
    let kq = kho.lay("dcnDoan", null); if (!kq || kq.d !== NAY) kq = { d: NAY, r: [] };
    const cham = i => `<span class="doan-so" role="img" aria-label="Câu ${Math.min(i + 1, SO)} trên ${SO}">${CAU.map((_, k) => `<i class="${k < kq.r.length ? (kq.r[k] ? "dung" : "sai") : k === i ? "nay" : ""}"></i>`).join("")}</span>`;
    const cau = i => {
      const c = CAU[i]; san.innerHTML = `<div><div class="doan-dau"><h2>Một câu, đoán một cuốn</h2>${cham(i)}</div><p class="doan-cau">${esc(c.moc)}</p><p class="doan-loi" role="status">Theo bạn, đây là cuốn nào?</p><div class="day-nut"></div></div><div class="doan-la">${c.bo.map((b, k) => `<button type="button" class="vao" style="--k:${k}" data-n="${b.n}" aria-label="${esc(b.t)}"><img src="${anhNho(b)}" alt="Bìa sách ${esc(b.t)}" width="300" height="450"></button>`).join("")}</div>`;
      $(".doan-la", san).onclick = e => {
        const n = e.target.closest("button"); if (!n || n.disabled) return; const ok = n.dataset.n === c.b.n; kq.r.push(ok ? 1 : 0); kho.ghi("dcnDoan", kq); if (i === 0) dem("doan-sach", "Chơi đoán sách");
        $$(".doan-la button", san).forEach(x => { x.disabled = true; x.classList.remove("vao"); x.classList.add(x.dataset.n === c.b.n ? "phai-r" : x === n ? "sai-r" : "mo-r") }); $(".doan-so", san).outerHTML = cham(-1); if (ok) vun(n);
        $(".doan-loi", san).innerHTML = `${ok ? "Đúng rồi!" : "Chưa đúng."} Đây là <b>${esc(c.b.t)}</b>${c.b.a ? " của " + esc(c.b.a) : ""}.`;
        $(".day-nut", san).innerHTML = `<button class="nut" type="button" data-ke>${i + 1 < SO ? "Câu tiếp" : "Xem kết quả"}</button><a class="nut phu" href="/sach/${c.b.s}">Mở cuốn này</a>`; const k = $("[data-ke]", san); k.onclick = () => i + 1 < SO ? cau(i + 1) : xong(); k.focus({ preventScroll: true });
      };
    };
    const xong = () => {
      const d = kq.r.reduce((a, b) => a + b, 0); san.innerHTML = `<div><div class="doan-dau"><h2>Bạn đoán đúng ${d}/${SO}</h2>${cham(-1)}</div><p class="doan-cau" style="min-height:0">${d === SO ? "Nam không đố nổi bạn rồi." : d >= 3 ? "Bạn đọc nhiều đấy." : "Toàn cuốn hay đang chờ bạn mở."}</p><p class="doan-loi">Ngày mai có năm câu mới. Hôm nay bạn mở thử một cuốn vừa đoán nhé.</p><div class="day-nut"><button class="nut" type="button" data-khoe>Khoe kết quả</button><button class="nut phu" type="button" data-rut2>Rút một cuốn</button></div></div><div class="doan-xong">${CAU.map((c, k) => `<a href="/sach/${c.b.s}" class="${kq.r[k] ? "dung" : ""}" aria-label="${esc(c.b.t)}, ${kq.r[k] ? "đoán đúng" : "đoán sai"}"><img src="${anhNho(c.b)}" alt=""></a>`).join("")}</div>`;
      $("[data-khoe]", san).onclick = async () => { const s = `Đoán sách cùng Nam: ${kq.r.map(x => x ? "🟩" : "🟥").join("")} ${d}/${SO}`, u = location.origin + "/#doan-sach"; if (navigator.share && !CHUOT) { try { await navigator.share({ text: s, url: u }) } catch { /* người xem đóng hộp */ } } else chep(s + "\n" + u, "Đã chép kết quả, bạn dán cho bạn bè nhé") };
      $("[data-rut2]", san).onclick = rutSach; if (d === SO) vun($("h2", san), 34);
    };
    kq.r.length >= SO ? xong() : cau(kq.r.length);
  };
  new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); chay() } }, { rootMargin: "500px 0px" }).observe(doan);
}

/* ================= RÚT SÁCH ================= */
async function rutSach() {
  let D, M; try { [D, M] = await Promise.all([sach(), mocSach()]) } catch { return bao("Mạng đang chập chờn, bạn thử lại nhé") }
  dem("rut-sach", "Mở bàn rút sách"); const TT = window.DCN.tt || [], d = document.createElement("dialog"); d.className = "rut"; d.setAttribute("aria-label", "Rút một cuốn sách");
  d.innerHTML = `<div class="rut-san"><button class="tat" type="button" aria-label="Đóng" data-dong>${ic("dong")}</button><h2>Để Nam rút giúp bạn một cuốn</h2><p>Chọn tâm trạng, rồi chạm vào một cuốn đang úp.</p><div class="rut-tt" role="group" aria-label="Tâm trạng"><button type="button" data-t="" aria-pressed="true">Sao cũng được</button>${TT.map(([k, t]) => `<button type="button" data-t="${k}" aria-pressed="false">${esc(t)}</button>`).join("")}</div><div class="rut-ban"></div><div class="rut-kq" role="status"></div></div>`;
  const ban = $(".rut-ban", d), kq = $(".rut-kq", d), daRa = new Set(); let tt = "", ds = [], luot = 0;
  const chia = async () => {
    const l = ++luot; let G = D.sach.filter(b => b.b && (b.v || b.o) && M.m[b.n] && (!tt || b.m.includes(tt))); const chua = G.filter(b => !daRa.has(b.n)); if (chua.length >= 7) G = chua; ds = xao(G).slice(0, 7); kq.innerHTML = ""; ban.classList.remove("co");
    const n = ds.length; ban.innerHTML = ds.map((b, i) => `<button class="la" type="button" style="--v:${i - (n - 1) / 2}" data-i="${i}" aria-label="Lật cuốn thứ ${i + 1}"><span class="mat lung">${ic("sach")}</span><span class="mat truoc"><img src="/bia/${b.n}.jpg" alt=""></span></button>`).join("");
    if (GIAM) return; ban.classList.add("xao"); await doi(160);
    for (let k = 0; k < 2; k++) { if (l !== luot) return; xao(ds.map((_, i) => i)).forEach((v, i) => { const x = $$(".la", ban)[i]; if (x) x.animate([{ translate: "0 0" }, { translate: `${(v % 2 ? 1 : -1) * (34 + v * 9)}px ${v % 3 * -9}px` }, { translate: "0 0" }], { duration: 330, delay: i * 16, easing: "ease-in-out" }) }); await doi(380) }
    if (l === luot) ban.classList.remove("xao");
  };
  ban.onclick = async e => {
    const x = e.target.closest(".la"); if (!x || x.disabled || ban.classList.contains("xao")) return; const b = ds[+x.dataset.i]; daRa.add(b.n); $$(".la", ban).forEach(k => k.disabled = true); x.classList.add("lat"); ban.classList.add("co"); await doi(430); if (!d.open) return; vun(x, 26);
    kq.innerHTML = `<b>${esc(b.t)}</b><small>${esc(b.a)}</small><p>${esc(M.m[b.n])}</p><div class="day-nut"><a class="nut" href="/sach/${b.s}">Mở cuốn này</a><button class="nut phu" type="button" data-lai>Rút lại</button></div>`; kq.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: GIAM ? 1 : 420, easing: EM }); $("[data-lai]", kq).onclick = chia; $("a", kq).focus({ preventScroll: true });
  };
  $(".rut-tt", d).onclick = e => { const b = e.target.closest("[data-t]"); if (!b) return; tt = b.dataset.t; $$("[data-t]", d).forEach(x => x.setAttribute("aria-pressed", x === b)); b.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); chia() };
  d.addEventListener("click", e => { if (e.target.closest("[data-dong]")) d.close() }); d.addEventListener("close", () => { luot++; d.remove(); document.body.classList.remove("khoa") }); document.body.append(d); d.showModal(); document.body.classList.add("khoa"); chia();
}
$$("[data-ngau]").forEach(b => b.onclick = rutSach);

/* ================= TRANG MỘT CUỐN ================= */
if (TRANG === "sach") {
  const p = $(".phim"), nl = $("[data-luu]"), moc = $(".moc");
  if (p && CHUOT && !GIAM) { p.classList.add("nghieng"); p.addEventListener("pointermove", e => { if ($("iframe", p)) return; const r = p.getBoundingClientRect(); p.style.setProperty("--rx", ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3)); p.style.setProperty("--ry", ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3)); p.style.setProperty("--sg", 1) }); p.addEventListener("pointerleave", () => { for (const k of ["--rx", "--ry", "--sg"]) p.style.setProperty(k, 0) }) }
  if (moc && !GIAM) { const c = moc.textContent.split(" "); moc.innerHTML = c.map(w => `<span style="display:inline-block">${esc(w)}</span>`).join(" "); $$("span", moc).forEach((w, i) => w.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: 260 + i * 42, easing: EM, fill: "backwards" })) }
  nl?.addEventListener("click", () => { nl.classList.remove("nay"); void nl.offsetWidth; nl.classList.add("nay"); if (nl.getAttribute("aria-pressed") === "true") vun(nl, 14) });
  /* hết video: gợi ý hai cuốn có video ở ngay chỗ khung phim */
  document.addEventListener("dcn:het", async e => {
    const { khung, lai } = e.detail, co = new Set(daMo()); let D; try { D = (await sach()).sach } catch { return } const ma = new Map(D.map(b => [b.s, b])), goi = $$("#goi a.sa, #tg a.sa").map(a => ma.get(a.getAttribute("href").slice(6))).filter(b => b && b.v && b.b); goi.sort((a, b) => co.has(a.s) - co.has(b.s)); if (!goi.length) return;
    const h = document.createElement("div"); h.className = "man het"; h.innerHTML = `<img src="/poster/${esc(document.body.dataset.so)}.webp" alt=""><div class="het-the"><b>Xem tiếp cuốn nào?</b><div class="het-ds">${goi.slice(0, 2).map(b => `<a href="/sach/${b.s}"><img src="${anhNho(b)}" alt="">${esc(b.t)}</a>`).join("")}</div><button class="nut-lai" type="button">Xem lại cuốn này</button></div>`;
    khung.hidden = true; khung.after(h); $(".nut-lai", h).onclick = () => { h.remove(); khung.hidden = false; lai() }; dem("het-" + document.body.dataset.slug, "Xem hết video: " + document.body.dataset.ten);
  });
}

/* ================= TỦ SÁCH: lọc xong từng cuốn trượt về chỗ mới ================= */
let lan = 0;
X.doiLuoi = (lam, luoi) => {
  if (GIAM || !document.startViewTransition || document.hidden) return lam();
  const l = ++lan, ten = () => $$(".sa", luoi).slice(0, 40).forEach(a => { const r = a.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) a.style.viewTransitionName = "b-" + a.getAttribute("href").slice(6) });
  const sach_ = () => $$(".sa", luoi).forEach(a => { a.style.viewTransitionName = "" });
  GOC.classList.add("doi-luoi"); sach_(); ten(); const t = document.startViewTransition(() => { lam(); ten() }); t.finished.finally(() => { if (l === lan) { GOC.classList.remove("doi-luoi"); sach_() } });
};
document.addEventListener("dcn:ve", e => { danhDau(e.detail.g); hien($$(".sa", e.detail.g).slice(e.detail.tu || 0)) });

/* ---- áp cho phần đã có sẵn trong trang ---- */
danhDau(document); hien($$(".hang>.po,.hang>.sa,.muc .dau-muc,.tt>a,.ba>.o,.theo,.doan,.rieng .o-luoi>div,.rieng .lesson,.rieng .mode,.rieng .faq>div,.rieng .note,.bang-dk"));
if (thay) $$(".tt,.dai-nghe,.nghe-bao").forEach(o => thay.observe(o));
$$("#song rect").forEach((c, i) => c.style.setProperty("--k", (i * 7) % 13));
/* số cuốn trên kệ đếm dần lên */
if (!GIAM) $$("[data-dem]").forEach(o => { const n = +o.dataset.dem, t0 = performance.now(), v = t => { const p = Math.min(1, (t - t0) / 950); o.textContent = Math.round(n * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(v) }; requestAnimationFrame(v) });
})();
