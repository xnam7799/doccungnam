// doccungnam.com chạy trên Cloudflare Workers. Đoạn mã này làm ba việc:
//  1. đưa www và http về đúng https://doccungnam.com
//  2. giữ cửa Phòng nghe: /hv/* chỉ mở cho máy có mã hội viên còn hạn; /api/vao, /api/toi, /api/ra
//  3. trả từng đoạn tiếng (mã 206) để iPhone phát và tua được
// Mã hội viên: người dùng gửi tay cho người mua; tệp hoi-vien.js chỉ giữ mã băm + ngày hết hạn, không đưa ra ngoài.
import { MA } from "./hoi-vien.js";

const NHA = "doccungnam.com";
const NGAY = 86400;

const homNay = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); // giờ Việt Nam
async function bam(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
export const chuanMa = (s) => String(s || "").trim().toUpperCase().replace(/[\s_–—]+/g, "-").replace(/-+/g, "-");

// → {han} nếu mã đúng và còn hạn (han = "" là không giới hạn), ngược lại {loi}
export async function kiemMa(ma, ds = MA, nay = homNay()) {
  const m = chuanMa(ma);
  if (!m || m.length > 60) return { loi: "Mã chưa đúng, bạn kiểm tra lại giúp Nam nhé." };
  const h = await bam(m);
  if (!Object.prototype.hasOwnProperty.call(ds, h)) return { loi: "Mã chưa đúng, bạn kiểm tra lại giúp Nam nhé." };
  if (ds[h] && ds[h] < nay) return { loi: `Mã này đã hết hạn ngày ${ds[h].split("-").reverse().join("/")}. Bạn gia hạn để nghe tiếp nhé.` };
  return { ma: m, han: ds[h] };
}
const layCookie = (req, k) => {
  for (const c of (req.headers.get("Cookie") || "").split(/;\s*/)) if (c.startsWith(k + "=")) { try { return decodeURIComponent(c.slice(k.length + 1)); } catch { return ""; } }
  return "";
};
const json = (o, status = 200, cookies = []) => {
  const h = new Headers({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  for (const c of cookies) h.append("Set-Cookie", c);
  return new Response(JSON.stringify(o), { status, headers: h });
};
const XOA = ["dcn_ma=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax", "dcn_hv=; Path=/; Max-Age=0; Secure; SameSite=Lax"];

async function api(req, duong) {
  if (duong === "/api/toi") {
    const ma = layCookie(req, "dcn_ma");
    if (!ma) return json({ hv: false }, 200, layCookie(req, "dcn_hv") ? XOA : []);
    const k = await kiemMa(ma);
    return k.loi ? json({ hv: false }, 200, XOA) : json({ hv: true, han: k.han });
  }
  if (req.method !== "POST") return json({ loi: "Không có gì ở đây." }, 405);
  const goc = req.headers.get("Origin"); // chỉ nhận từ chính trang này
  if (goc && new URL(goc).host !== new URL(req.url).host) return json({ loi: "Không nhận từ trang khác." }, 403);
  if (duong === "/api/ra") return json({ ok: true }, 200, XOA);
  if (duong === "/api/vao") {
    let ma = "";
    try { ma = (await req.json()).ma; } catch { /* thân trống */ }
    const k = await kiemMa(ma);
    if (k.loi) { await new Promise((r) => setTimeout(r, 400)); return json({ loi: k.loi }, 401); }
    const giay = k.han ? Math.max(NGAY, Math.round((Date.parse(k.han + "T23:59:59+07:00") - Date.now()) / 1000)) : 400 * NGAY;
    return json({ ok: true, han: k.han }, 200, [
      `dcn_ma=${encodeURIComponent(k.ma)}; Path=/; Max-Age=${giay}; HttpOnly; Secure; SameSite=Lax`,
      `dcn_hv=${k.han || "mai"}; Path=/; Max-Age=${giay}; Secure; SameSite=Lax`,
    ]);
  }
  return json({ loi: "Không có gì ở đây." }, 404);
}

export function docDoan(giaTri, co) {
  // "bytes=0-1", "bytes=500-", "bytes=-500" → [đầu, cuối]; null = bỏ qua; false = xin quá cuối tệp
  const m = /^bytes=(\d*)-(\d*)$/.exec((giaTri || "").trim());
  if (!m || (m[1] === "" && m[2] === "")) return null;
  let dau, cuoi;
  if (m[1] === "") {
    const n = Number(m[2]);
    if (n === 0) return false;
    dau = Math.max(0, co - n);
    cuoi = co - 1;
  } else {
    dau = Number(m[1]);
    cuoi = m[2] === "" ? co - 1 : Math.min(Number(m[2]), co - 1);
    if (m[2] !== "" && Number(m[2]) < dau) return null;
  }
  return dau >= co ? false : [dau, cuoi];
}

async function tieng(request, env, rieng) {
  const tep = await env.ASSETS.fetch(request);
  if (tep.status !== 200) return tep;
  const h = new Headers(tep.headers);
  h.set("Accept-Ranges", "bytes");
  h.set("Cache-Control", rieng ? "private, no-store" : "public, max-age=86400");
  if (rieng) { h.delete("ETag"); h.set("X-Robots-Tag", "noindex"); }
  const xin = request.headers.get("Range"), neu = request.headers.get("If-Range");
  if (!xin || request.method === "HEAD" || (neu && neu !== tep.headers.get("ETag"))) return new Response(tep.body, { status: 200, headers: h });
  const duLieu = await tep.arrayBuffer(), co = duLieu.byteLength, doan = docDoan(xin, co);
  if (doan === null) return new Response(duLieu, { status: 200, headers: h });
  if (doan === false) {
    h.delete("Content-Length");
    h.set("Content-Range", `bytes */${co}`);
    return new Response(null, { status: 416, headers: h });
  }
  const [dau, cuoi] = doan;
  h.set("Content-Range", `bytes ${dau}-${cuoi}/${co}`);
  h.set("Content-Length", String(cuoi - dau + 1));
  return new Response(new Uint8Array(duLieu, dau, cuoi - dau + 1), { status: 206, headers: h });
}

export default {
  async fetch(request, env) {
    const u = new URL(request.url);
    if (u.hostname === "www." + NHA || (u.hostname === NHA && u.protocol === "http:")) {
      u.hostname = NHA; u.protocol = "https:"; u.port = "";
      return Response.redirect(u.toString(), 301);
    }
    // giải mã đường dẫn tới khi không đổi nữa rồi mới xét, để /%68v/… hay //hv/… không lách được cửa
    let duong = u.pathname;
    for (let i = 0; i < 4; i++) { let d; try { d = decodeURIComponent(duong); } catch { break; } if (d === duong) break; duong = d; }
    duong = duong.replace(/[\\/]+/g, "/").toLowerCase();
    if (duong.startsWith("/api/")) return api(request, duong);
    if (duong.startsWith("/hv/")) {
      const k = await kiemMa(layCookie(request, "dcn_ma"));
      if (k.loi) return json({ loi: "Phần này dành cho hội viên." }, 401);
      return tieng(request, env, true);
    }
    if (duong.startsWith("/thu/")) return tieng(request, env, false);
    return env.ASSETS.fetch(request);
  },
};
