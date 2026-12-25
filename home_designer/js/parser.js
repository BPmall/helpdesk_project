/* parser.js — อ่านโจทย์ภาษาไทยแล้วแปลงเป็นสเปก */
const DEF = { type: 'house', style: 'modern', floors: 2, bed: 3, bath: 2, park: 1, W: 0, D: 0, land: 0, lw: 0, ld: 0, extras: [], budget: 0, grade: 'std', soil: 'mid', roof: '', fh: 3.2, units: 0 };
const TNUM = { 'หนึ่ง': 1, 'เดียว': 1, 'สอง': 2, 'สาม': 3, 'สี่': 4, 'ห้า': 5, 'หก': 6, 'เจ็ด': 7, 'แปด': 8, 'เก้า': 9, 'สิบ': 10 };
const EXTRA = { pray: ['ห้องพระ', 'หิ้งพระ'], work: ['ห้องทำงาน', 'ห้องหนังสือ', 'work from home', 'wfh'], closet: ['ห้องแต่งตัว', 'walk-in', 'walk in', 'วอล์คอิน', 'วอล์กอิน'], laundry: ['ซักล้าง', 'ห้องซัก', 'ซักรีด'], store: ['ห้องเก็บของ', 'ห้องเก็บสต๊อก', 'สต็อก', 'ห้องสโตร์'], media: ['ดูหนัง', 'โฮมเธียเตอร์', 'คาราโอเกะ'], gym: ['ฟิตเนส', 'ออกกำลัง', 'ยิม'], pool: ['สระว่ายน้ำ', 'สระน้ำ', 'pool'], multi: ['อเนกประสงค์', 'เอนกประสงค์'], elder: ['ผู้สูงอายุ', 'คนแก่', 'พ่อแม่', 'คุณยาย', 'คุณตา', 'รถเข็น', 'wheelchair'], solar: ['โซลาร์', 'โซล่า', 'solar'], garden: ['สวน', 'ต้นไม้'], balcony: ['ระเบียง'], fence: ['รั้ว'], island: ['ไอแลนด์', 'island'], meet: ['ห้องประชุม'] };
const EXN = { pray: 'ห้องพระ', work: 'ห้องทำงาน', closet: 'ห้องแต่งตัว', laundry: 'ห้องซักล้าง', store: 'ห้องเก็บของ', media: 'ห้องดูหนัง', gym: 'ห้องออกกำลังกาย', pool: 'สระว่ายน้ำ', multi: 'ห้องอเนกประสงค์', elder: 'ห้องผู้สูงอายุชั้นล่าง', solar: 'โซลาร์รูฟ', garden: 'สวน', balcony: 'ระเบียง', fence: 'รั้วรอบบ้าน', island: 'ไอแลนด์ครัว', meet: 'ห้องประชุม' };

const normTh = t => { t = String(t || '').toLowerCase().replace(/[๐-๙]/g, c => '๐๑๒๓๔๕๖๗๘๙'.indexOf(c)).replace(/(\d),(?=\d{3})/g, '$1'); return t.replace(/(หนึ่ง|เดียว|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า|สิบ)(?=\s*(ชั้น|ห้อง|คัน|คูหา|นอน|น้ำ|ล้าน|ที่นั่ง|เมตร|ประตู|บาน|ฟุต))/g, (m, a) => TNUM[a]).replace(/(ชั้น|คัน|ห้อง)เดียว/g, '1 $1'); };
/* อ่านขนาดหน่วยใดก็ได้ → มม. */
const toMM = (v, u) => { v = +v; if (/มม|mm|มิล/.test(u)) return v; if (/ซม|cm|เซน/.test(u)) return v * 10; if (/ฟุต|ft/.test(u)) return v * 304.8; if (/นิ้ว|"/.test(u)) return v * 25.4; if (/ม|m/.test(u)) return v * 1000; return v < 12 ? v * 1000 : v < 400 ? v * 10 : v; };
const UN = '(มม\\.?|มิลลิเมตร|มิล|mm|ซม\\.?|เซนติเมตร|เซน|cm|เมตร|ม\\.|ฟุต|ft|นิ้ว|m)?';
function readDims(t) {
  const g = k => { const m = t.match(new RegExp('(?:' + k + ')\\s*(?:ประมาณ|=|:)?\\s*(\\d+(?:\\.\\d+)?)\\s*' + UN)); return m ? Math.round(toMM(m[1], m[2] || '')) : 0; };
  const r = { w: g('กว้าง|หน้ากว้าง|ยาว'), h: g('สูง'), d: g('ลึก') }; if (/กว้าง/.test(t) && /ยาว/.test(t)) { const a = g('กว้าง'), b = g('ยาว'); r.w = Math.max(a, b); r.d ||= Math.min(a, b); }
  const m = t.match(new RegExp('(\\d+(?:\\.\\d+)?)\\s*[x×*]\\s*(\\d+(?:\\.\\d+)?)(?:\\s*[x×*]\\s*(\\d+(?:\\.\\d+)?))?\\s*' + UN)); if (m) { r.w ||= Math.round(toMM(m[1], m[4] || '')); r.d2 = Math.round(toMM(m[2], m[4] || '')); if (m[3]) { r.d ||= r.d2; r.h ||= Math.round(toMM(m[3], m[4] || '')); } }
  return r;
}
/* ผู้ใช้ขอชิ้นงานเดี่ยวหรือไม่ (เช่น "ตู้เสื้อผ้าบิวต์อิน กว้าง 2.4 เมตร") */
function findItem(txt) {
  const t = normTh(txt); if (/บ้าน(?!เลขที่)|ทาวน์|อาคาร|หอพัก|อพาร์ท|ออฟฟิศ|สำนักงาน \d|คาเฟ่\s*\d|รีสอร์|โกดัง|\d\s*ห้องนอน|\d\s*ชั้น(?!วาง)/.test(t)) return null;
  let best = null; for (const c of Object.values(CAT)) for (const k of c.kw || []) if (t.includes(k) && (!best || k.length > best.k.length)) best = { c, k };
  if (!best) return null; const c = best.c, r = readDims(t), mn = c.mn || [c.w * .5, c.h * .5, c.d * .5], o = { id: c.id };
  o.w = r.w ? clamp(r.w, mn[0], 9000) : c.w; o.h = r.h ? clamp(r.h, mn[1], 5000) : c.h; o.d = r.d || (r.d2 && c.cat != 'metal' ? r.d2 : 0) ? clamp(r.d || r.d2, mn[2], 9000) : c.d;
  if (c.cat == 'metal' && r.d2 && !r.h) o.h = clamp(r.d2, mn[1], 5000); return o;
}
function parseBrief(txt, base) {
  const t = normTh(txt), s = { ...DEF, extras: [], ...(base || {}) }, got = []; const num = re => { const m = t.match(re); return m ? +m[1] : null; };
  const T = [['dorm', /หอพัก|อพาร์ท|อพาร์ต|ห้องเช่า/], ['ware', /โกดัง|โรงงาน|คลังสินค้า/], ['shop', /ตึกแถว|อาคารพาณิชย์|โฮมออฟฟิศ|ห้องแถว/], ['town', /ทาวน์|บ้านแถว/], ['office', /ออฟฟิศ|สำนักงาน/], ['cafe', /คาเฟ่|ร้านกาแฟ|ร้านอาหาร|cafe/], ['resort', /รีสอร์|บ้านเล็ก|tiny|บ้านพักตากอากาศ|กระท่อม|บ้านสวนเล็ก/], ['house', /บ้าน|วิลล่า|เรือน/]];
  for (const [k, re] of T) if (re.test(t)) { s.type = k; got.push(BT[k]); break; }
  if (!base) Object.assign(s, { town: { park: 1 }, shop: { bed: 2, park: 0, floors: 3, fh: 3.9 }, dorm: { floors: 3, park: 0, units: 18 }, office: { park: 2, bed: 0, fh: 3.4 }, cafe: { floors: 1, bed: 0, park: 0, fh: 3.4 }, resort: { floors: 1, bed: 1, bath: 1, park: 0 }, ware: { floors: 1, bed: 0, park: 0, bath: 1 } }[s.type] || {});
  for (const [k, v] of Object.entries(STY)) if (v.kw.some(w => t.includes(w))) { s.style = k; got.push('สไตล์' + v.n); break; }
  let v; const F = num(/(\d+)\s*ชั้น(?!วาง)/); if (F) { s.floors = clamp(F, 1, 5); got.push(s.floors + ' ชั้น'); }
  if ((v = num(/(\d+)\s*(?:ห้อง)?นอน/) ?? num(/(?:ห้อง)?นอน\s*(\d+)/)) != null) { s.bed = clamp(v, 0, 10); got.push(s.bed + ' ห้องนอน'); }
  if ((v = num(/(\d+)\s*(?:ห้อง)?น้ำ/) ?? num(/ห้องน้ำ\s*(\d+)/)) != null) { s.bath = clamp(v, 1, 10); got.push(s.bath + ' ห้องน้ำ'); } else if (/house|town/.test(s.type) && !base) s.bath = Math.max(1, Math.min(s.bed, s.floors + (s.bed > 3 ? 2 : s.bed > 2 ? 1 : 0)));
  if ((v = num(/จอด(?:รถ)?(?:ได้)?\s*(\d+)/) ?? num(/(\d+)\s*คัน/)) != null) { s.park = clamp(v, 0, 4); got.push('จอดรถ ' + s.park + ' คัน'); } else if (/จอดรถ|โรงรถ/.test(t)) s.park = s.park || 1; if (/ไม่(?:มี|เอา|ต้องมี)(?:ที่)?จอดรถ/.test(t)) s.park = 0;
  if (s.type == 'dorm' && (v = num(/(\d+)\s*(?:ห้อง|ยูนิต|unit)(?!น้ำ|นอน)/))) { s.units = clamp(v, 2, 60); got.push(s.units + ' ห้องพัก'); }
  let m = t.match(/ที่ดิน[^\d]*(\d+(?:\.\d+)?)\s*(?:ม\.?|เมตร)?\s*[x×*คู]+ณ?\s*(\d+(?:\.\d+)?)/); if (m) { s.lw = +m[1]; s.ld = +m[2]; got.push(`ที่ดิน ${s.lw}x${s.ld} ม.`); }
  const rai = num(/(\d+(?:\.\d+)?)\s*ไร่/) || 0, ngan = num(/(\d+(?:\.\d+)?)\s*งาน(?=\s|$|\d)/) || 0, wa = num(/(\d+(?:\.\d+)?)\s*(?:ตร\.?\s?ว|ตารางวา|วา)/) || 0; if (rai + ngan + wa) { s.land = rai * 400 + ngan * 100 + wa; got.push(`ที่ดิน ${fmt(s.land)} ตร.ว.`); }
  const bt = t.replace(/ที่ดิน[^,\n]*?(\d+(?:\.\d+)?)\s*(?:ม\.?|เมตร)?\s*[x×*]\s*(\d+(?:\.\d+)?)/, ' ');
  if ((v = (bt.match(/หน้ากว้าง\s*(\d+(?:\.\d+)?)/) || bt.match(/(?:บ้าน|ตัวบ้าน|อาคาร|ตึก)?กว้าง\s*(\d+(?:\.\d+)?)/) || [])[1])) { s.W = clamp(+v, 3.5, 40); got.push(`กว้าง ${s.W} ม.`); }
  if ((v = (bt.match(/ลึก\s*(\d+(?:\.\d+)?)/) || bt.match(/ยาว\s*(\d+(?:\.\d+)?)/) || [])[1])) { s.D = clamp(+v, 5, 60); got.push(`ลึก ${s.D} ม.`); }
  if (!s.W && (m = bt.match(/(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+(?:\.\d+)?)/))) { s.W = clamp(+m[1], 3.5, 40); s.D = clamp(+m[2], 5, 60); got.push(`ตัวอาคาร ${s.W}x${s.D} ม.`); }
  if (v = t.match(/(\d+(?:\.\d+)?)\s*ล้าน/)) { s.budget = +v[1] * 1e6; got.push(`งบ ${v[1]} ล้านบาท`); } else if (v = t.match(/(\d+)\s*แสน/)) { s.budget = +v[1] * 1e5; got.push(`งบ ${v[1]} แสนบาท`); } else if (v = t.match(/งบ[^\d]*(\d{5,})/)) { s.budget = +v[1]; got.push(`งบ ${fmt(s.budget)} บาท`); }
  const ex = new Set(s.extras); for (const [k, ws] of Object.entries(EXTRA)) for (const w of ws) { const i = t.indexOf(w); if (i >= 0 && !/ไม่(มี|เอา|ต้องการ|ต้องมี)\s*$/.test(t.slice(Math.max(0, i - 12), i))) { if (!ex.has(k)) got.push(EXN[k]); ex.add(k); } } s.extras = [...ex];
  for (const [k, w] of Object.entries({ hip: /ปั้นหยา/, gable: /หน้าจั่ว|หลังคาจั่ว|ทรงจั่ว/, shed: /เพิง|หมาแหงน/, flat: /ดาดฟ้า|หลังคาแบน|หลังคาเรียบ/ })) if (w.test(t)) { s.roof = k; got.push('หลังคา' + ROOFS[k]); }
  if (/ประหยัด|งบน้อย|ถูก/.test(t)) { s.grade = 'eco'; got.push('วัสดุประหยัด'); } if (/พรีเมี|หรู|เกรดดี|ไฮเอนด์/.test(t)) { s.grade = 'pre'; got.push('วัสดุพรีเมียม'); }
  if (/กทม|กรุงเทพ|ดินอ่อน|ปทุม|นนท|สมุทร|ฉะเชิงเทรา|อยุธยา/.test(t)) { s.soil = 'soft'; got.push('ดินอ่อน ใช้เสาเข็ม'); } else if (/ดินแข็ง|ลูกรัง|ภูเขา|เชิงเขา/.test(t)) { s.soil = 'hard'; got.push('ดินแข็ง'); }
  if (v = t.match(/(?:เพดาน|ฝ้า)สูง\s*(\d+(?:\.\d+)?)/)) s.fh = clamp(+v[1] + .4, 2.8, 5);
  return { spec: cleanSpec(s), got };
}
/* กรองค่าที่มาจากภายนอก (ฟอร์ม/ไฟล์/Claude) ให้อยู่ในช่วงใช้งานได้ */
function cleanSpec(x) {
  const n = (v, a, b, d) => { v = +v; return Number.isFinite(v) ? clamp(v, a, b) : d; }, e = (v, o, d) => (Object.prototype.hasOwnProperty.call(o, v) ? v : d); x = x || {};
  const s = { type: e(x.type, BT, 'house'), style: e(x.style, STY, 'modern'), floors: Math.round(n(x.floors, 1, 5, 2)), bed: Math.round(n(x.bed, 0, 10, 3)), bath: Math.round(n(x.bath, 1, 10, 2)), park: Math.round(n(x.park, 0, 4, 1)), W: x.W ? n(x.W, 3.5, 40, 0) : 0, D: x.D ? n(x.D, 5, 60, 0) : 0, land: n(x.land, 0, 40000, 0), lw: n(x.lw, 0, 400, 0), ld: n(x.ld, 0, 400, 0), extras: (Array.isArray(x.extras) ? x.extras : []).filter(k => EXN[k]), budget: n(x.budget, 0, 1e10, 0), grade: e(x.grade, GRADE, 'std'), soil: e(x.soil, SOIL, 'mid'), roof: e(x.roof, ROOFS, ''), fh: n(x.fh, 2.8, 6, 3.2), units: Math.round(n(x.units, 0, 60, 0)) };
  if (s.type == 'ware') { s.floors = 1; s.fh = Math.max(s.fh, 6); } if (s.type == 'cafe' || s.type == 'resort') s.floors = Math.min(s.floors, 2); if (s.type == 'dorm' && !s.units) s.units = 18; if (/house|town|resort/.test(s.type) && s.bed < 1) s.bed = 1; return s;
}
const specText = s => `${BT[s.type]} ${s.floors} ชั้น${s.type == 'dorm' ? ` ${s.units} ห้องพัก` : s.bed ? ` ${s.bed} ห้องนอน ${s.bath} ห้องน้ำ` : ''}${s.park ? ` จอดรถ ${s.park} คัน` : ''} สไตล์${STY[s.style].n}`;
