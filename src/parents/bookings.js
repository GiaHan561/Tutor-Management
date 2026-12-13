// Logic đặt lịch / thanh toán theo buổi (giả lập bằng localStorage). Khi có backend: thay từng hàm bằng gọi API.
import { store, REVIEWS } from "./data.js";
import "./catalog.js"; // áp dụng danh mục QTV cấu hình
import { notify } from "./notifications.js";

export const SLOTS = ["08:00", "10:00", "14:00", "16:00", "19:00"];
export const HOLD_MIN = 15;            // giữ chỗ 15 phút chờ thanh toán
export const DEPOSIT = 0.3;            // cọc 30% khóa dài hạn
export const TRIAL_DISCOUNT = 0.7;     // học thử: 1 buổi, thu 70% học phí, thanh toán toàn bộ
export const getFee = () => store.read("gs_config", {}).fee ?? 0.15; // phí dịch vụ nền tảng (QTV cấu hình)
export const CONFIRM_MS = 24 * 3600 * 1000; // cửa sổ xác nhận/khiếu nại 24h

const rd = (k) => store.read(k, []);
const wr = store.write;
const uid = (p) => p + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => iso(new Date());
export const addDays = (s, n) => { const d = new Date(s + "T00:00"); d.setDate(d.getDate() + n); return iso(d); };
export const fmtDate = (s) => new Date(s + "T00:00").toLocaleDateString("vi-VN");
export const money = (k) => Math.round(k * 1000).toLocaleString("vi-VN") + "đ"; // đơn vị lưu: nghìn đồng

export const badgeCls = (s) =>
  ["Đã xác nhận", "Đã hoàn thành", "Đã duyệt", "Đã thanh toán"].includes(s) ? "ok"
  : ["Khiếu nại", "Hết hạn", "Từ chối", "Đã hủy"].includes(s) ? "red"
  : ["Đã đóng", "Đã hoàn tiền"].includes(s) ? "gray" : "";

const txn = (phone, bookingId, sessionId, type, amount, method, status) =>
  ({ id: uid("GD"), phone, bookingId, sessionId, type, amount, method, status, at: Date.now() });

/* ---------- Đặt lịch ---------- */
export const getBookings = (phone) => rd("gs_bookings").filter((b) => b.phone === phone);
export const getBooking = (id) => rd("gs_bookings").find((b) => b.id === id);
export const getSessions = (phone) => rd("gs_sessions").filter((s) => s.phone === phone);
export const getTxns = (phone) => rd("gs_txns").filter((t) => t.phone === phone).sort((a, b) => b.at - a.at);
const seriesDates = (date, type, n) => Array.from({ length: type === "Học thử" ? 1 : n }, (_, i) => addDays(date, i * 7));

// Khung giờ bận = đã có buổi học xác nhận, hoặc đang được giữ chỗ hợp lệ
// Gia sư (luồng Gia sư) có khai báo lịch rảnh thì chỉ nhận các khung giờ đã khai báo
const notAvailable = (tid, date, slot) => {
  const av = store.read(`gs_avail_${tid}`, null);
  return av !== null && !(av[new Date(date + "T00:00").getDay()] || []).includes(slot);
};
export const isBusy = (tid, date, slot, ignoreId) =>
  notAvailable(tid, date, slot) ||
  rd("gs_sessions").some((s) => s.tutorId === tid && s.date === date && s.slot === slot && s.status !== "Đã hoàn tiền") ||
  rd("gs_bookings").some((b) => b.id !== ignoreId && b.tutorId === tid && b.status === "Chờ thanh toán" &&
    b.holdUntil > Date.now() && b.slot === slot && seriesDates(b.date, b.type, b.sessions).includes(date));

export function createBooking({ phone, tutor, date, slot, type, sessions, note }) {
  if (!date || !slot || !(date >= todayISO())) return { error: "Thông tin lịch học không hợp lệ" };
  if (!["Học thử", "Dài hạn"].includes(type)) return { error: "Loại hình đăng ký không hợp lệ" };
  const n = type === "Học thử" ? 1 : +sessions;
  if (!(n >= 4 && n <= 48) && type === "Dài hạn") return { error: "Số buổi đăng ký không hợp lệ" };
  if (seriesDates(date, type, n).some((d) => isBusy(tutor.id, d, slot))) return { error: "Khung giờ đã có người đặt" };
  const total = type === "Học thử" ? tutor.fee * TRIAL_DISCOUNT : tutor.fee * n;
  const deposit = type === "Học thử" ? total : Math.round(total * DEPOSIT);
  const b = { id: uid("DL"), phone, tutorId: tutor.id, tutorName: tutor.name, subject: tutor.subject, date, slot, type,
    sessions: n, note, total, deposit, status: "Chờ thanh toán", holdUntil: Date.now() + HOLD_MIN * 60000, createdAt: Date.now() };
  wr("gs_bookings", [b, ...rd("gs_bookings")]);
  return { booking: b };
}

const setBooking = (id, patch) => { const all = rd("gs_bookings"); const b = all.find((x) => x.id === id); Object.assign(b, patch); wr("gs_bookings", all); return b; };

export function payBooking(id, method) {
  const b = getBooking(id);
  if (!b || b.status !== "Chờ thanh toán") return { error: "Yêu cầu đặt lịch không còn ở trạng thái chờ thanh toán." };
  if (b.holdUntil < Date.now()) { setBooking(id, { status: "Hết hạn" }); notify(b.phone, "Đặt lịch hết hạn", `Yêu cầu ${b.id} đã hết thời hạn thanh toán, khung giờ được giải phóng.`, "/parent/payments"); return { error: "Đã hết thời hạn thanh toán, khung giờ được giải phóng." }; }
  if (seriesDates(b.date, b.type, b.sessions).some((d) => isBusy(b.tutorId, d, b.slot, b.id))) {
    setBooking(id, { status: "Đã hủy" }); notify(b.phone, "Đặt lịch bị hủy", `Khung giờ của yêu cầu ${b.id} không còn khả dụng.`, `/parent/book/${b.tutorId}`); return { error: "Khung giờ không còn khả dụng. Vui lòng chọn khung giờ khác." };
  }
  const per = b.total / b.sessions, held = b.deposit / b.sessions;
  const sess = seriesDates(b.date, b.type, b.sessions).map((d, i) => ({ id: uid("BH") + i, bookingId: b.id, phone: b.phone,
    tutorId: b.tutorId, tutorName: b.tutorName, subject: b.subject, idx: i + 1, total: b.sessions, date: d, slot: b.slot,
    amount: per, held, status: "Sắp diễn ra" }));
  wr("gs_sessions", [...rd("gs_sessions"), ...sess]);
  wr("gs_txns", [...rd("gs_txns"), txn(b.phone, b.id, null, b.type === "Học thử" ? "Phí học thử" : "Đặt cọc", b.deposit, method, "Đã thanh toán")]);
  notify(b.phone, "Thanh toán thành công", `Đã thanh toán ${money(b.deposit)} cho ${b.tutorName}. Lịch học ${fmtDate(b.date)} lúc ${b.slot} đã được xác nhận.`, "/parent/schedule");
  notifyTutor(b.tutorId, "Có lịch dạy mới", `${fmtDate(b.date)} lúc ${b.slot} • ${b.sessions} buổi (${b.type}).`, "/tutor/schedule");
  return { booking: setBooking(id, { status: "Đã xác nhận", method }) };
}

/* ---------- Thanh toán theo buổi ---------- */
const upd = (id, fn) => { const all = rd("gs_sessions"); const s = all.find((x) => x.id === id); if (s) { fn(s); wr("gs_sessions", all); } };

function release(s) { // trừ phí dịch vụ, chuyển phần còn lại cho gia sư; thu nốt phần chưa trả của buổi
  s.status = "Đã hoàn thành"; s.fee = +(s.amount * getFee()).toFixed(2); s.net = +(s.amount - s.fee).toFixed(2);
  notifyTutor(s.tutorId, "Doanh thu đã giải ngân", `Buổi ${s.idx}/${s.total}: +${money(s.net)} vào ví của bạn.`, "/tutor/income");
  notify(s.phone, "Buổi học đã hoàn thành", `Buổi ${s.idx}/${s.total} với ${s.tutorName} đã được ghi nhận. Hãy đánh giá gia sư nhé!`, "/parent/schedule");
  const due = s.amount - s.held;
  if (due > 0) wr("gs_txns", [...rd("gs_txns"), txn(s.phone, s.bookingId, s.id, "Thanh toán buổi", due, "Ví/QR", "Đã thanh toán")]);
}
export function refresh(phone) { // tự xác nhận sau 24h không khiếu nại
  const all = rd("gs_sessions"); let ch = false;
  all.forEach((s) => { if ((!phone || s.phone === phone) && s.status === "Chờ xác nhận" && Date.now() - s.doneAt >= CONFIRM_MS) { release(s); ch = true; } });
  all.forEach((s) => { // nhắc buổi học sắp diễn ra trong 24 giờ tới
    const diff = new Date(s.date + "T" + s.slot).getTime() - Date.now();
    if (s.phone === phone && s.status === "Sắp diễn ra" && !s.reminded && diff > 0 && diff <= 24 * 3600000) {
      s.reminded = true; ch = true;
      notify(phone, "Buổi học sắp diễn ra", `Buổi ${s.idx}/${s.total} với ${s.tutorName} lúc ${s.slot} ngày ${fmtDate(s.date)}.`, "/parent/schedule");
    }
  });
  if (ch) wr("gs_sessions", all);
}
export const markDone = (id) => upd(id, (s) => { if (s.status === "Sắp diễn ra") { s.status = "Chờ xác nhận"; s.doneAt = Date.now(); notify(s.phone, "Buổi học chờ bạn xác nhận", `${s.tutorName} đã báo hoàn thành buổi ${s.idx}/${s.total}. Bạn có 24 giờ để xác nhận hoặc khiếu nại.`, "/parent/schedule"); } });
export const confirmSession = (id) => upd(id, (s) => { if (s.status === "Chờ xác nhận") release(s); });
export const complain = (id, reason) => upd(id, (s) => { if (s.status === "Chờ xác nhận") { s.status = "Khiếu nại"; s.reason = reason; notifyTutor(s.tutorId, "Phụ huynh khiếu nại buổi học", `Buổi ${s.idx}/${s.total} bị khiếu nại: ${reason}`, "/tutor/schedule"); notify(s.phone, "Đã tiếp nhận khiếu nại", `Khoản tiền buổi ${s.idx}/${s.total} đang được đóng băng chờ Quản trị viên xử lý.`, "/parent/schedule"); } });
export const resolveDispute = (id, decision) => upd(id, (s) => { // Quản trị viên đối soát
  if (s.status !== "Khiếu nại") return;
  if (decision === "release") return release(s);
  s.status = "Đã hoàn tiền";
  notifyTutor(s.tutorId, "Khiếu nại được chấp nhận", `Buổi ${s.idx}/${s.total} đã hoàn tiền cho phụ huynh.`, "/tutor/schedule");
  notify(s.phone, "Khiếu nại được chấp nhận", `Bạn được hoàn ${money(s.held)} cho buổi ${s.idx}/${s.total}.`, "/parent/payments");
  wr("gs_txns", [...rd("gs_txns"), txn(s.phone, s.bookingId, s.id, "Hoàn tiền", s.held, "Về ví/QR gốc", "Đã hoàn tiền")]);
});

/* ---------- Đánh giá ---------- */
export const getReviews = (tid) => [...rd(`gs_reviews_${tid}`), ...(tid >= 2000 ? [] : REVIEWS)]; // gia sư đăng ký mới (id>=2001) không dùng đánh giá mẫu
export function addReview(sessionId, user, stars, text) {
  upd(sessionId, (s) => {
    if (s.reviewed) return; s.reviewed = true;
    notifyTutor(s.tutorId, "Bạn có đánh giá mới", `${user}: ${"★".repeat(+stars)}`, "/tutor/feedback");
    wr(`gs_reviews_${s.tutorId}`, [{ user, stars: +stars, text: text || "(không có nhận xét)" }, ...rd(`gs_reviews_${s.tutorId}`)]);
  });
}

/* ---------- Bài đăng tìm gia sư ---------- */
export const patchClass = (phone, id, fn) => { const k = `gs_classes_${phone}`; const all = rd(k); const c = all.find((x) => x.id === id); if (c) { fn(c); wr(k, all); } };

/* ---------- Dùng cho luồng Gia sư ---------- */
export const NOTICE_H = 12; // báo trước tối thiểu khi đổi/hủy buổi
export const getTutorSessions = (tid) => rd("gs_sessions").filter((s) => s.tutorId === tid);
export const getReportsFor = (phone) => rd("gs_reports").filter((r) => r.parentPhone === phone).sort((a, b) => b.at - a.at);
export const notifyTutor = (tid, title, text, link = "/tutor") => {
  const a = rd("gs_tutors_acc").find((x) => x.id === tid);
  if (a) notify("t_" + a.phone, title, text, link);
};
const startMs = (s) => new Date(s.date + "T" + s.slot).getTime();
const getS = (id) => rd("gs_sessions").find((x) => x.id === id);

export function tutorStart(id) {
  const s = getS(id);
  if (!s || s.status !== "Sắp diễn ra") return { error: "Buổi học không hợp lệ." };
  if (s.date > todayISO()) return { error: "Chưa đến ngày dạy, chưa thể bắt đầu buổi học." };
  upd(id, (x) => { x.startedAt = Date.now(); });
  notify(s.phone, "Buổi học đã bắt đầu", `${s.tutorName} vừa bắt đầu buổi ${s.idx}/${s.total}.`, "/parent/schedule");
  return {};
}
export function tutorCancelSession(id, reason, force) {
  const s = getS(id);
  if (!s || s.status !== "Sắp diễn ra") return { error: "Buổi học không thể hủy." };
  if (!force && startMs(s) - Date.now() < NOTICE_H * 3600000) return { error: `Phải báo trước tối thiểu ${NOTICE_H} giờ.` };
  upd(id, (x) => {
    x.status = "Đã hoàn tiền"; x.cancelledBy = "Gia sư"; x.cancelReason = reason;
    wr("gs_txns", [...rd("gs_txns"), txn(x.phone, x.bookingId, x.id, "Hoàn tiền", x.held, "Về ví/QR gốc", "Đã hoàn tiền")]);
    notify(x.phone, "Gia sư hủy buổi học", `Buổi ${x.idx}/${x.total} ngày ${fmtDate(x.date)} bị hủy (${reason}). Đã hoàn ${money(x.held)}.`, "/parent/payments");
  });
  return {};
}
export function tutorRescheduleSession(id, date, slot) {
  const s = getS(id);
  if (!s || s.status !== "Sắp diễn ra") return { error: "Buổi học không thể đổi lịch." };
  if (!date || !slot || date < todayISO()) return { error: "Thông tin lịch học không hợp lệ" };
  if (startMs(s) - Date.now() < NOTICE_H * 3600000) return { error: `Phải báo trước tối thiểu ${NOTICE_H} giờ.` };
  if (new Date(date + "T" + slot).getTime() - Date.now() < 0) return { error: "Thời gian mới đã qua." };
  if (isBusy(s.tutorId, date, slot, s.bookingId)) return { error: "Khung giờ đã có người đặt" };
  upd(id, (x) => { x.date = date; x.slot = slot; x.reminded = false; x.startedAt = null; });
  notify(s.phone, "Gia sư đổi lịch buổi học", `Buổi ${s.idx}/${s.total} chuyển sang ${fmtDate(date)} lúc ${slot}.`, "/parent/schedule");
  return {};
}
