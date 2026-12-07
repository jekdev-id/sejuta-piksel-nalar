// QRIS dinamis dari QRIS statis (EMVCo MPM). Modul murni: dipakai di server (Functions) dan tes Node.
// Aturan: 01=11 (statis) → 01=12 (dinamis); sisipkan tag 54 (nominal rupiah bulat) tepat sebelum tag 58;
// buang tag 63 lama; tambahkan "6304" + CRC16-CCITT-FALSE (init 0xFFFF, poly 0x1021) heksadesimal huruf besar.

export function crc16(str) {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function parseTLV(p) {
  const out = [];
  let i = 0;
  while (i < p.length) {
    const tag = p.slice(i, i + 2), lenS = p.slice(i + 2, i + 4);
    if (!/^\d{2}$/.test(tag) || !/^\d{2}$/.test(lenS)) throw new Error("TLV rusak di posisi " + i);
    const len = +lenS, val = p.slice(i + 4, i + 4 + len);
    if (val.length !== len) throw new Error("TLV terpotong di tag " + tag);
    out.push([tag, val]);
    i += 4 + len;
  }
  return out;
}
const tlv = (t, v) => t + String(v.length).padStart(2, "0") + v;

// Cek payload statis/dinamis: struktur TLV, CRC benar, negara ID, mata uang 360, ada merchant account (26–51).
export function checkPayload(p) {
  p = String(p || "").trim();
  if (p.length < 40 || p.length > 512 || /[^\x20-\x7e]/.test(p)) throw new Error("Payload QRIS tidak valid.");
  const items = parseTLV(p);
  const last = items[items.length - 1];
  if (!last || last[0] !== "63" || last[1].length !== 4) throw new Error("Payload tanpa CRC (tag 63).");
  if (crc16(p.slice(0, -4)) !== last[1].toUpperCase()) throw new Error("CRC payload QRIS tidak cocok.");
  const get = t => (items.find(x => x[0] === t) || [])[1];
  if (get("00") !== "01") throw new Error("Bukan payload QRIS (tag 00).");
  if (get("58") !== "ID") throw new Error("QRIS harus negara ID.");
  if (get("53") && get("53") !== "360") throw new Error("Mata uang QRIS harus Rupiah (360).");
  if (!items.some(([t]) => +t >= 26 && +t <= 51)) throw new Error("Payload tanpa data merchant.");
  return { items, isStatic: get("01") === "11", merchant: get("59") || "", city: get("60") || "" };
}

export function dynamicQris(staticPayload, amount) {
  const amt = Math.round(+amount);
  if (!Number.isInteger(amt) || amt < 1 || amt > 10_000_000) throw new Error("Nominal QRIS tidak valid.");
  const { items } = checkPayload(staticPayload);
  const body = [];
  for (const [t, v] of items) {
    if (t === "63" || t === "54") continue;               // CRC lama & nominal lama dibuang
    if (t === "58") body.push(["54", String(amt)]);        // nominal tepat sebelum kode negara
    body.push(t === "01" ? ["01", "12"] : [t, v]);
  }
  if (!body.some(([t]) => t === "54")) throw new Error("Tag 58 tidak ditemukan.");
  const s = body.map(([t, v]) => tlv(t, v)).join("") + "6304";
  return s + crc16(s);
}
