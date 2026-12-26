// Cloudflare mặc định trả cả tệp (mã 200) khi trình duyệt xin từng đoạn.
// iPhone/Safari cần mã 206 mới phát được tiếng, nên phần /nghe/ đi qua đoạn mã này.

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

export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") return env.ASSETS.fetch(request);
    const tep = await env.ASSETS.fetch(request);
    if (tep.status !== 200) return tep;

    const h = new Headers(tep.headers);
    h.set("Accept-Ranges", "bytes");
    h.set("Cache-Control", "public, max-age=600");

    const xin = request.headers.get("Range");
    const neu = request.headers.get("If-Range");
    const boQua = !xin || request.method === "HEAD" || (neu && neu !== tep.headers.get("ETag"));
    if (boQua) return new Response(tep.body, { status: 200, headers: h });

    const duLieu = await tep.arrayBuffer();
    const co = duLieu.byteLength;
    const doan = docDoan(xin, co);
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
  },
};
