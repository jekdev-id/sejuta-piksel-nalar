// Tes unit QRIS. Jalankan: node --test test/qris.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { crc16, parseTLV, checkPayload, dynamicQris } from "../src/qris.js";

test("CRC16-CCITT-FALSE vektor standar", () => {
  assert.equal(crc16("123456789"), "29B1");          // check value resmi CRC-16/CCITT-FALSE
  assert.equal(crc16(""), "FFFF");
});

// payload sintetis (contoh, bukan merchant asli) supaya tes tidak bergantung file privat
const body = "000201" + "010211" + "2635" + "0012ID.CO.CONTOH" + "0115" + "936000000000001" + "52045812" + "5303360" + "5802ID" + "5911TOKO CONTOH" + "6007JAKARTA" + "6304";
const SYN = body + crc16(body);

test("checkPayload menerima payload statis valid & menolak CRC salah", () => {
  const r = checkPayload(SYN);
  assert.equal(r.isStatic, true);
  assert.equal(r.merchant, "TOKO CONTOH");
  assert.throws(() => checkPayload(SYN.slice(0, -1) + (SYN.endsWith("0") ? "1" : "0")), /CRC/);
  assert.throws(() => checkPayload("bukan qris"), /tidak valid|TLV/);
});

test("dynamicQris: 01=12, tag 54 sebelum 58, CRC baru valid", () => {
  const d = dynamicQris(SYN, 10000);
  const items = parseTLV(d), tags = items.map(x => x[0]);
  assert.equal(items.find(x => x[0] === "01")[1], "12");
  assert.equal(items.find(x => x[0] === "54")[1], "10000");
  assert.equal(tags.indexOf("54") + 1, tags.indexOf("58"));
  assert.equal(tags.at(-1), "63");
  assert.equal(crc16(d.slice(0, -4)), d.slice(-4));
  assert.doesNotThrow(() => checkPayload(d));
  // idempoten: membangun ulang dari payload dinamis dengan nominal lain mengganti tag 54 lama
  const d2 = dynamicQris(d, 25000);
  assert.equal(parseTLV(d2).filter(x => x[0] === "54").length, 1);
  assert.equal(parseTLV(d2).find(x => x[0] === "54")[1], "25000");
});

test("dynamicQris menolak nominal tidak wajar", () => {
  for (const a of [0, -5, 1.5e7, NaN, "abc"]) assert.throws(() => dynamicQris(SYN, a));
  assert.equal(parseTLV(dynamicQris(SYN, 10000.4)).find(x => x[0] === "54")[1], "10000");
});
