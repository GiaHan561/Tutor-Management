// Dữ liệu & nghiệp vụ luồng Gia sư (giả lập bằng localStorage). Khi có backend: thay từng hàm bằng gọi API.
import { store, TUTORS } from "../parents/data.js";
import { notify } from "../parents/notifications.js";
import { getCatalog } from "../parents/catalog.js";
import { getFee, SLOTS, patchClass, getTutorSessions, tutorCancelSession, badgeCls, fmtDate } from "../parents/bookings.js";

const rd = (k, d = []) => store.read(k, d);
const wr = store.write;
const uid = (p) => p + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
const sum = (a, f) => a.reduce((x, s) => x + f(s), 0);
export const tn = (phone, title, text, link = "/tutor") => notify("t_" + phone, title, text, link); // thông báo cho gia sư
export const parentName = (phone) => rd("gs_users").find((u) => u.phone === phone)?.name || phone;
export const tBadge = (s) => badgeCls(s) || (["Thành công", "Đã chấp nhận"].includes(s) ? "ok" : s === "Thất bại" ? "red" : ["Đã rút", "Đã đóng"].includes(s) ? "gray" : "");
export const MAX_APPLY = 5;

/* ---------- Tài khoản ---------- */
export const accounts = () => rd("gs_tutors_acc");
export function registerTutor({ name, email, phone, password }) {
  const a = accounts();
  if (a.some((x) => x.email.toLowerCase() === email.toLowerCase())) return "Email này đã được đăng ký.";
  if (a.some((x) => x.phone === phone)) return "Số điện thoại này đã được đăng ký.";
  const id = (+localStorage.getItem("gs_tutor_seq") || 2000) + 1; // id gia sư mới >= 2001
  localStorage.setItem("gs_tutor_seq", id);
  wr("gs_tutors_acc", [...a, { id, name, email, phone, password, at: Date.now() }]);
  return null;
}
export function loginTutor(email, password) {
  const u = accounts().find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password);
  if (u && rd("gs_locked").includes("t:" + u.id)) return { error: "Tài khoản đã bị khóa. Vui lòng liên hệ hỗ trợ." };
  return u ? { user: { id: u.id, name: u.name, email: u.email, phone: u.phone } } : { error: "Email hoặc mật khẩu không đúng." };
}

/* ---------- Hồ sơ ---------- */
const empty = (u) => ({ name: u.name, phone: u.phone, dob: "", gender: "", address: "", hometown: "", role: "Sinh viên", school: "", years: "",
  subjects: [{ subject: "", grade: "", fee: "" }], degree: "", degreeFile: "", modes: ["Online"], intro: "", achievements: "", cvName: "", videoUrl: "", cccd: "",
  status: "Chưa gửi" });
export const getProfile = (u) => ({ ...empty(u), ...rd(`gs_tprofile_${u.id}`, {}) });
export function saveProfile(u, p) { wr(`gs_tprofile_${u.id}`, p); if (p.status === "Đã duyệt") publish(u, p); }
export function missingProfile(p) {
  const m = [];
  const { feeMin: FEE_MIN, feeMax: FEE_MAX } = getCatalog();
  if (!p.name.trim()) m.push("họ tên");
  if (!/^\d{10}$/.test(p.phone)) m.push("số điện thoại (10 số)");
  if (!p.dob || !p.address || !p.hometown) m.push("ngày sinh/địa chỉ/quê quán");
  if (!p.school.trim()) m.push("trường/đơn vị");
  if (!p.subjects.some((s) => s.subject && s.grade && +s.fee >= FEE_MIN && +s.fee <= FEE_MAX)) m.push("ít nhất 1 môn học kèm lớp và học phí hợp lệ");
  if (!p.degree.trim() && !p.degreeFile) m.push("bằng cấp/chứng chỉ");
  if (!/^\d{12}$/.test(p.cccd)) m.push("số CCCD (12 số)");
  return m;
}
export function publish(u, p) { // đưa hồ sơ đã duyệt vào danh sách gia sư mà phụ huynh tìm thấy
  const entries = p.subjects.filter((s) => s.subject && +s.fee > 0).map((s) => ({
    id: u.id, name: p.name, school: p.school, subject: s.subject, area: p.address, gender: p.gender || "Khác", role: p.role,
    modes: p.modes.join(", ") || "Online", fee: +s.fee, rating: 0, intro: p.intro || "Gia sư mới tham gia GiaSuConnect." }));
  wr("gs_tutors_pub", [...rd("gs_tutors_pub").filter((t) => t.id !== u.id), ...entries]);
  for (let i = TUTORS.length - 1; i >= 0; i--) if (TUTORS[i].id === u.id) TUTORS.splice(i, 1);
  TUTORS.push(...entries);
}
export function adminReview(u, ok) { // (Demo) Quản trị viên duyệt hồ sơ
  const p = getProfile(u); p.status = ok ? "Đã duyệt" : "Từ chối"; saveProfile(u, p);
  tn(u.phone, ok ? "Hồ sơ đã được duyệt" : "Hồ sơ bị từ chối", ok ? "Bạn có thể ứng tuyển lớp và nhận lịch học." : "Vui lòng bổ sung thông tin/giấy tờ và gửi lại.", "/tutor/profile");
}

/* ---------- Lịch rảnh ---------- */
export const getAvail = (id) => rd(`gs_avail_${id}`, null) || {};
export const saveAvail = (id, av) => wr(`gs_avail_${id}`, av);
export { SLOTS };

/* ---------- Yêu cầu tìm gia sư / lớp ---------- */
export const allClasses = () => Object.keys(localStorage).filter((k) => k.startsWith("gs_classes_")).flatMap((k) => {
  const phone = k.slice("gs_classes_".length);
  return rd(k).map((c) => ({ ...c, phone }));
});
export function myStatus(c, u) { // trạng thái của lớp đối với gia sư này (null = không liên quan)
  if (c.tutorId === u.id) return c.status === "Từ chối" ? "Từ chối" : c.status === "Đã đóng" ? "Đã chấp nhận" : c.status === "Đã duyệt" ? "Lời mời" : null;
  const a = (c.applicants || []).find((x) => x.tutorId === u.id);
  if (!a) return null;
  if (a.status === "Từ chối" || a.status === "Đã rút") return a.status;
  return c.status === "Đã đóng" ? "Đã đóng" : "Chờ xử lý";
}
export const hasBooking = (c, u) => rd("gs_bookings").some((b) => b.phone === c.phone && b.tutorId === u.id && ["Đã xác nhận", "Chờ thanh toán"].includes(b.status));
export function applyClass(u, p, c, fee, intro) {
  const { feeMin: FEE_MIN, feeMax: FEE_MAX } = getCatalog();
  if (p.status !== "Đã duyệt") return "Hồ sơ cần được Quản trị viên duyệt trước khi ứng tuyển.";
  if (!(+fee >= FEE_MIN && +fee <= FEE_MAX)) return `Học phí đề xuất phải từ ${FEE_MIN} đến ${FEE_MAX} nghìn đồng.`;
  const cur = allClasses().find((x) => x.id === c.id);
  if (!cur || cur.status !== "Đã duyệt") return "Yêu cầu không còn hiệu lực.";
  if ((cur.applicants || []).some((a) => a.tutorId === u.id)) return "Bạn đã ứng tuyển yêu cầu này.";
  if ((cur.applicants || []).length >= MAX_APPLY) return "Yêu cầu đã đủ số lượng ứng tuyển.";
  patchClass(c.phone, c.id, (x) => { x.applicants = [...(x.applicants || []), { tutorId: u.id, fee: +fee, intro, status: "Chờ xử lý" }]; });
  notify(c.phone, "Có gia sư ứng tuyển", `${p.name} vừa ứng tuyển lớp ${c.id} (${c.subject} - ${c.grade}).`, "/parent/manage");
  return null;
}
export const withdrawApplication = (u, c) => patchClass(c.phone, c.id, (x) => { x.applicants = x.applicants.map((a) => (a.tutorId === u.id ? { ...a, status: "Đã rút" } : a)); });
export function replyInvite(u, c, ok) {
  patchClass(c.phone, c.id, (x) => { x.status = ok ? "Đã đóng" : "Từ chối"; });
  notify(c.phone, ok ? "Gia sư nhận lời mời dạy" : "Gia sư từ chối lời mời", `Lớp ${c.id} (${c.subject} - ${c.grade}) - gia sư ID ${u.id}.`, ok ? `/parent/book/${u.id}` : "/parent/manage");
}

/* ---------- Doanh thu & ví ---------- */
export const withdrawals = (tid) => rd("gs_withdrawals").filter((w) => w.tutorId === tid);
export function income(u) {
  const ss = getTutorSessions(u.id);
  const net = (s) => s.net ?? +(s.amount * (1 - getFee())).toFixed(2);
  const done = ss.filter((s) => s.status === "Đã hoàn thành");
  const pend = ss.filter((s) => ["Sắp diễn ra", "Chờ xác nhận", "Khiếu nại"].includes(s.status));
  const ws = withdrawals(u.id);
  const earned = sum(done, net), expected = sum(pend, net);
  const withdrawn = sum(ws.filter((w) => !["Từ chối", "Thất bại"].includes(w.status)), (w) => w.amount);
  return { ss, done, pend, ws, net, earned, expected, withdrawn, available: Math.max(0, +(earned - withdrawn).toFixed(2)) };
}
export function requestWithdraw(u, amount, bank, acc, holder) {
  if (!(+amount > 0) || +amount > income(u).available || !bank.trim() || !/^\d{8,16}$/.test(acc) || !holder.trim()) return "Số dư không đủ hoặc thông tin rút tiền không hợp lệ";
  wr("gs_withdrawals", [{ id: uid("RT"), tutorId: u.id, amount: +amount, bank, acc, holder, status: "Chờ phê duyệt", at: Date.now() }, ...rd("gs_withdrawals")]);
  return null;
}
export function adminWithdraw(u, id, status) { // (Demo) QTV duyệt / chuyển tiền
  const all = rd("gs_withdrawals"); const w = all.find((x) => x.id === id); if (!w) return;
  w.status = status; wr("gs_withdrawals", all);
  tn(u.phone, "Cập nhật lệnh rút tiền", `Lệnh ${id}: ${status}.`, "/tutor/income");
}

/* ---------- Nghỉ phép / hủy chủ nhiệm ---------- */
export const leaves = (tid) => rd("gs_leaves").filter((l) => l.tutorId === tid);
export const requestLeave = (u, d) => wr("gs_leaves", [{ id: uid("NP"), tutorId: u.id, status: "Chờ duyệt", at: Date.now(), ...d }, ...rd("gs_leaves")]);
export function adminLeave(u, l, ok) { // (Demo) QTV duyệt đơn
  const all = rd("gs_leaves"); const x = all.find((i) => i.id === l.id); x.status = ok ? "Đã duyệt" : "Từ chối"; wr("gs_leaves", all);
  if (ok && l.type === "Xin nghỉ phép")
    getTutorSessions(u.id).filter((s) => s.status === "Sắp diễn ra" && s.date >= l.from && s.date <= l.to).forEach((s) => tutorCancelSession(s.id, "Gia sư nghỉ phép", true));
  if (ok && l.type === "Hủy chủ nhiệm") {
    patchClass(l.classPhone, l.classId, (c) => { c.tutorId = ""; c.status = "Đã duyệt"; c.applicants = (c.applicants || []).map((a) => (a.tutorId === u.id ? { ...a, status: "Đã rút" } : a)); });
    notify(l.classPhone, "Gia sư hủy chủ nhiệm", `Lớp ${l.classId} đã mở lại để bạn chọn gia sư khác.`, "/parent/manage");
  }
  tn(u.phone, ok ? "Đơn đã được duyệt" : "Đơn bị từ chối", `${l.type} (${l.id}).`, "/tutor/leave");
}

/* ---------- Báo cáo học tập ---------- */
export const getReports = (tid) => rd("gs_reports").filter((r) => r.tutorId === tid).sort((a, b) => b.at - a.at);
export const myStudents = (u) => { const m = {}; getTutorSessions(u.id).forEach((s) => { m[s.phone] = { phone: s.phone, name: parentName(s.phone), subject: s.subject }; }); return Object.values(m); };
export function addReport(u, p, d) {
  if (!d.parentPhone || !d.month || !d.content.trim()) return "Vui lòng chọn học viên, tháng và nhập nội dung đã học.";
  wr("gs_reports", [{ id: uid("BC"), tutorId: u.id, tutorName: p.name, at: Date.now(), ...d }, ...rd("gs_reports")]);
  notify(d.parentPhone, "Báo cáo học tập mới", `${p.name} đã gửi báo cáo tháng ${d.month}.`, "/parent/reports");
  return null;
}
export { fmtDate };
