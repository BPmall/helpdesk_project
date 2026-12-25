/* core.js — ค่าคงที่ วัสดุ สไตล์ และฟังก์ชันช่วยที่ทุกไฟล์ใช้ร่วมกัน
   หน่วย: ตัวบ้านใช้เมตร / ชิ้นงานใช้มิลลิเมตร */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rnd = (v, s = 0.05) => +(Math.round(v / s) * s).toFixed(3);
const fmt = (v, d = 0) => Number(v || 0).toLocaleString('th-TH', { minimumFractionDigits: d, maximumFractionDigits: d });
const m2 = v => (+v).toFixed(2);
const sum = (a, f = x => x) => a.reduce((t, x, i) => t + f(x, i), 0);
const groupBy = (a, f) => a.reduce((o, x) => ((o[f(x)] ||= []).push(x), o), {});

/* วัสดุ: n ชื่อ, c สี, k ชนิด (board แผ่น, solid ไม้จริง, metal เหล็ก, pipe ท่อ, other), t ลาย */
const MAT = {
  carc: { n: 'ไม้อัด/HMR 18 มม. ปิดเมลามีนขาว', c: '#f1efe9', k: 'board', sheet: 980 },
  front: { n: 'ไม้อัด 18 มม. ปิดลามิเนตหน้าบาน', c: '#c89f6c', k: 'board', sheet: 1850, t: 'wood' },
  back: { n: 'ไม้อัด 6 มม. (แผ่นหลัง/พื้นลิ้นชัก)', c: '#e4d9c4', k: 'board', sheet: 420 },
  oak: { n: 'ไม้จริง (สัก/แดง/ยางพาราประสาน)', c: '#b98550', k: 'solid', m3: 42000, t: 'wood' },
  dark: { n: 'ไม้จริงสีเข้ม', c: '#6b4630', k: 'solid', m3: 48000, t: 'wood' },
  wpc: { n: 'ไม้เทียม WPC', c: '#95714f', k: 'solid', m3: 38000, t: 'wood' },
  steel: { n: 'เหล็กรูปพรรณ ทาสีกันสนิม', c: '#3a3f45', k: 'metal', kg: 34, metal: .5 },
  steelw: { n: 'เหล็กทาสีขาว', c: '#e6e8ea', k: 'metal', kg: 34, metal: .3 },
  sus: { n: 'สเตนเลส 304', c: '#c3c8cc', k: 'metal', kg: 145, metal: .8 },
  galv: { n: 'เหล็กชุบกัลวาไนซ์', c: '#a7aeb3', k: 'metal', kg: 40, metal: .6 },
  sheet: { n: 'แผ่นเมทัลชีต/แผ่นเหล็ก', c: '#59646e', k: 'plate', m2: 260, metal: .4 },
  poly: { n: 'แผ่นโปร่งแสงโพลีคาร์บอเนต', c: '#bfe0ee', k: 'plate', m2: 420, o: .45 },
  stone: { n: 'หินสังเคราะห์/แกรนิต', c: '#55585c', k: 'plate', m2: 3200 },
  white: { n: 'เซรามิก/อะคริลิกขาว', c: '#fbfbfa', k: 'other' },
  glass: { n: 'กระจกนิรภัย', c: '#a9d2df', k: 'plate', m2: 1300, o: .35 },
  mirror: { n: 'กระจกเงา', c: '#cfe0e6', k: 'plate', m2: 850, metal: .9 },
  fabric: { n: 'ผ้าบุ', c: '#8a94a3', k: 'other' },
  fabric2: { n: 'ผ้า/หมอนอิง', c: '#d9b25f', k: 'other' },
  linen: { n: 'ผ้าปู', c: '#f2efe8', k: 'other' },
  foam: { n: 'ฟองน้ำ/ที่นอน', c: '#fafafa', k: 'other' },
  black: { n: 'พลาสติก/โลหะดำ', c: '#1f2226', k: 'other' },
  pvcb: { n: 'ท่อ PVC สีฟ้า (น้ำดี)', c: '#2f7fd6', k: 'pipe' },
  pvcg: { n: 'ท่อ PVC สีเทา (น้ำทิ้ง/โสโครก)', c: '#8b9096', k: 'pipe' },
  ppr: { n: 'ท่อ PPR สีเขียว (น้ำร้อน)', c: '#3c9d55', k: 'pipe' },
  pvcy: { n: 'ท่อร้อยสายสีเหลือง', c: '#f0bd1d', k: 'pipe' },
  conc: { n: 'คอนกรีต', c: '#b9b8b3', k: 'other', t: 'conc' },
  tank: { n: 'โพลีเอทิลีน/สเตนเลส', c: '#4c77a8', k: 'other' },
  leaf: { n: 'ใบไม้', c: '#4f8a45', k: 'other' },
  leaf2: { n: 'ใบไม้อ่อน', c: '#74a857', k: 'other' },
  gold: { n: 'ทอง', c: '#d8a93a', k: 'other', metal: .8 },
  red: { n: 'สีแดง', c: '#c23a2b', k: 'other' },
  light: { n: 'โคมไฟ', c: '#fff1c4', k: 'other', e: 1 },
  solar: { n: 'แผงโซลาร์', c: '#1c2c55', k: 'other', metal: .5 },
  carp: { n: 'สีรถ', c: '#c9ced3', k: 'other', metal: .5 }
};
const FRONTS = { oak: ['ลายไม้โอ๊ก', '#c89f6c', 'wood'], walnut: ['ลายไม้วอลนัต', '#7d5537', 'wood'], white: ['ขาวด้าน', '#f3f2ee'], grey: ['เทาอบอุ่น', '#8d8c88'], sage: ['เขียวเสจ', '#94a68d'], navy: ['น้ำเงินกรมท่า', '#33415c'], black: ['ดำด้าน', '#2c2d2f'] };

const STY = {
  modern: { n: 'โมเดิร์น', wall: '#f3f2ef', acc: '#5b5f64', roof: 'flat', rc: '#8b8e90', sl: 3, frame: '#24272a', floor: 'spc', front: 'oak', kw: ['โมเดิร์น', 'modern', 'ทันสมัย', 'กล่อง'] },
  minimal: { n: 'มินิมอล', wall: '#faf8f4', acc: '#d8c4a4', roof: 'gable', rc: '#d9d6cf', sl: 25, frame: '#c4a479', floor: 'spc', front: 'white', kw: ['มินิมอล', 'minimal', 'มูจิ', 'muji', 'ญี่ปุ่น', 'เรียบง่าย', 'เรียบ ๆ'] },
  nordic: { n: 'นอร์ดิก', wall: '#ffffff', acc: '#a77a4d', roof: 'gable', rc: '#33373b', sl: 42, frame: '#1f2225', floor: 'spc', front: 'oak', kw: ['นอร์ดิก', 'nordic', 'สแกนดิ', 'บาร์น', 'barn'] },
  thai: { n: 'ไทยประยุกต์', wall: '#efe3cc', acc: '#7a4a2b', roof: 'gable', rc: '#a5432b', sl: 40, frame: '#5e3a22', floor: 'wood', front: 'walnut', kw: ['ไทยประยุกต์', 'ทรงไทย', 'เรือนไทย', 'ล้านนา', 'สไตล์ไทย'] },
  tropical: { n: 'ทรอปิคอล', wall: '#f4efe4', acc: '#8b6a47', roof: 'hip', rc: '#6c5443', sl: 28, frame: '#4d3a2b', floor: 'wood', front: 'walnut', kw: ['ทรอปิ', 'tropical', 'บาหลี', 'รีสอร์ท', 'รีสอร์ต'] },
  classic: { n: 'คลาสสิก/คอนเทมโพรารี', wall: '#f6efdf', acc: '#cdb98f', roof: 'hip', rc: '#4f5a63', sl: 32, frame: '#ffffff', floor: 'tile', front: 'white', kw: ['คลาสสิก', 'classic', 'หรู', 'ยุโรป', 'คอนเทม', 'หลุยส์'] },
  loft: { n: 'ลอฟต์', wall: '#b5b2ac', acc: '#9c5338', roof: 'shed', rc: '#4c4f52', sl: 8, frame: '#17191b', floor: 'conc', front: 'black', kw: ['ลอฟ', 'loft', 'อินดัสเทรียล', 'ปูนเปลือย', 'industrial'] },
  steel: { n: 'โครงเหล็ก/น็อกดาวน์', wall: '#e4e9ea', acc: '#c8772e', roof: 'shed', rc: '#5c6e78', sl: 10, frame: '#2b2f33', floor: 'spc', front: 'grey', kw: ['น็อคดาวน์', 'น็อกดาวน์', 'โครงเหล็ก', 'คอนเทนเนอร์', 'สำเร็จรูป'] }
};
const ROOFS = { gable: 'จั่ว', hip: 'ปั้นหยา', shed: 'เพิงหมาแหงน', flat: 'ดาดฟ้า/หลังคาแบน' };
const BT = { house: 'บ้านเดี่ยว', town: 'ทาวน์โฮม', shop: 'อาคารพาณิชย์', dorm: 'หอพัก/อพาร์ตเมนต์', office: 'สำนักงาน', cafe: 'คาเฟ่/ร้านอาหาร', resort: 'รีสอร์ต/บ้านเล็ก', ware: 'โกดัง/โรงงาน' };
const GRADE = { eco: ['ประหยัด', .84], std: ['มาตรฐาน', 1], pre: ['พรีเมียม', 1.45] };
const SOIL = { hard: ['ดินแข็ง/ดินลูกรัง (รับ 15 ตัน/ตร.ม.)', 15, 0], mid: ['ดินปานกลาง (รับ 8 ตัน/ตร.ม.)', 8, 0], soft: ['ดินอ่อน กทม./ปริมณฑล (ใช้เสาเข็ม)', 0, 1] };

/* ชนิดห้อง: a พื้นที่เป้าหมาย, w กว้างน้อยสุด, open ผังเปิดต่อกัน, wet เปียก, lux ความสว่าง */
const RT = {
  living: { n: 'ห้องนั่งเล่น', a: 20, w: 3.5, open: 1, lux: 150, c: '#f6e6c8' },
  dining: { n: 'รับประทานอาหาร', a: 11, w: 2.7, open: 1, lux: 200, c: '#f8edd5' },
  hall: { n: 'โถงทางเดิน', a: 4, w: 1.1, open: 1, lux: 100, c: '#f3f1ec' },
  kitchen: { n: 'ห้องครัว', a: 9, w: 2.4, tile: 1, lux: 300, c: '#dcebdc' },
  master: { n: 'ห้องนอนใหญ่', a: 17, w: 3.5, bed: 1, lux: 100, c: '#dbe5f6' },
  bed: { n: 'ห้องนอน', a: 12, w: 3, bed: 1, lux: 100, c: '#e4ecf8' },
  bath: { n: 'ห้องน้ำ', a: 4, w: 1.6, fix: 1.8, wet: 1, tile: 1, lux: 150, c: '#cfe9ee' },
  stair: { n: 'บันได', a: 7, w: 2.2, fix: 2.2, lux: 100, c: '#e9e3da' },
  laundry: { n: 'ซักล้าง', a: 5, w: 1.6, fix: 1.8, wet: 1, tile: 1, lux: 150, c: '#d8ecec' },
  store: { n: 'ห้องเก็บของ', a: 4, w: 1.4, fix: 1.6, lux: 100, c: '#e8e4dc' },
  work: { n: 'ห้องทำงาน', a: 10, w: 2.6, lux: 400, c: '#e9e2f3' },
  pray: { n: 'ห้องพระ', a: 6, w: 2, fix: 2.2, lux: 150, c: '#f7e3b5' },
  closet: { n: 'ห้องแต่งตัว', a: 6, w: 1.8, fix: 2.2, lux: 200, c: '#f1dfe6' },
  media: { n: 'ห้องดูหนัง/คาราโอเกะ', a: 16, w: 3.4, lux: 100, c: '#ded8ea' },
  gym: { n: 'ห้องออกกำลังกาย', a: 14, w: 3, lux: 200, c: '#e2eadb' },
  family: { n: 'โถงพักผ่อน', a: 10, w: 2.4, open: 1, lux: 150, c: '#f6ead2' },
  multi: { n: 'ห้องอเนกประสงค์', a: 11, w: 2.6, lux: 200, c: '#ece8df' },
  shop: { n: 'พื้นที่ร้านค้า', a: 30, w: 3.5, open: 1, tile: 1, lux: 400, c: '#f8e2c5' },
  lobby: { n: 'โถงต้อนรับ', a: 22, w: 3.5, open: 1, tile: 1, lux: 250, c: '#f6e6c8' },
  meet: { n: 'ห้องประชุม', a: 18, w: 3.4, lux: 400, c: '#dfe6f3' },
  open: { n: 'สำนักงานเปิด', a: 40, w: 5, open: 1, lux: 450, c: '#e8ecf2' },
  pantry: { n: 'แพนทรี', a: 7, w: 2, fix: 2.4, tile: 1, lux: 250, c: '#dcebdc' },
  cafe: { n: 'พื้นที่นั่งลูกค้า', a: 40, w: 5, open: 1, tile: 1, lux: 250, c: '#f7e3c6' },
  bar: { n: 'เคาน์เตอร์บาร์', a: 12, w: 3.2, open: 1, tile: 1, lux: 300, c: '#efd6b4' },
  studio: { n: 'ห้องพัก', a: 16, w: 3.3, bed: 1, lux: 150, c: '#e4ecf8' },
  ware: { n: 'พื้นที่จัดเก็บ/ผลิต', a: 200, w: 8, tile: 1, lux: 200, c: '#e6e6e2' },
  carport: { n: 'ที่จอดรถ', out: 1, a: 15, w: 2.7, lux: 50, c: '#dedcd6' },
  terrace: { n: 'ระเบียง/เฉลียง', out: 1, a: 6, w: 1.5, lux: 50, c: '#e9d8bd' },
  balcony: { n: 'ระเบียง', out: 1, a: 4, w: 1.2, lux: 50, c: '#e9d8bd' }
};
const SIDES = { S: 'ด้านหน้า', N: 'ด้านหลัง', W: 'ด้านซ้าย', E: 'ด้านขวา' };
if (typeof module !== 'undefined') module.exports = {};
