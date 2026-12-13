// Dữ liệu & nghiệp vụ luồng Quản trị viên (giả lập bằng localStorage). Khi có backend: thay từng hàm bằng gọi API.
import { store, TUTORS } from "../parents/data.js";
import { notify } from "../parents/notifications.js";
import { patchClass } from "../parents/bookings.js";
import { accounts, getProfile, saveProfile, publish, adminLeave, adminWithdraw, allClasses, tn, registerTutor } from "../tutors/tutorStore.js";

const rd = (k, d = []) => store.read(k, d);
const wr = store.write;
const uid = (p) => p + Date.now().toString().slice(-6) + Math.floor(Math.random() * 90 + 10);
const sum = (a, f) => a.reduce((x, s) => x + f(s), 0);

/* ---------- Tài khoản & phân quyền ---------- */
export const ROLES = { "Super Admin": ["approve", "manage", "finance", "super"], "Kiểm duyệt": ["approve", "manage"], "Kế toán": ["finance"] };
export const can = (a, perm) => !!ROLES[a?.role]?.includes(perm);
const DEF = { id: 1, name: "Quản trị viên", email: "admin@giasuconnect.vn", phone: "0900000000", password: "admin123", role: "Super Admin" };
export const admins = () => { const l = rd("gs_admins"); if (!l.length) { wr("gs_admins", [DEF]); return [DEF]; } return l; };
export const loginAdmin = (email, pw) => { const a = admins().find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === pw); return a ? { admin: a } : { error: "Email hoặc mật khẩu không đúng." }; };
export const logAct = (a, text) => wr("gs_adminlog", [{ id: uid("LG"), admin: a.name, text, at: Date.now() }, ...rd("gs_adminlog")].slice(0, 300));
export const getLog = () => rd("gs_adminlog");
export const getPrefs = (id) => ({ alertPending: true, ...rd(`gs_aprefs_${id}`, {}) });
export const savePrefs = (id, p) => wr(`gs_aprefs_${id}`, p);
export function updateAdmin(id, patch) { wr("gs_admins", admins().map((a) => (a.id === id ? { ...a, ...patch } : a))); }
export function addAdmin(a, d) {
  if (!d.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || d.password.length < 6) return "Nhập đủ họ tên, email hợp lệ và mật khẩu tối thiểu 6 ký tự.";
  if (admins().some((x) => x.email.toLowerCase() === d.email.toLowerCase())) return "Email này đã tồn tại.";
  wr("gs_admins", [...admins(), { id: (Math.max(...admins().map((x) => x.id)) || 0) + 1, name: d.name.trim(), email: d.email.trim(), phone: "", password: d.password, role: d.role }]);
  logAct(a, `Tạo tài khoản quản trị ${d.email} (${d.role})`); return null;
}
export function setAdminRole(a, id, role) {
  const list = admins();
  if (list.find((x) => x.id === id).role === "Super Admin" && role !== "Super Admin" && list.filter((x) => x.role === "Super Admin").length < 2) return "Phải còn ít nhất một Super Admin.";
  updateAdmin(id, { role }); logAct(a, `Đổi quyền tài khoản #${id} thành ${role}`); return null;
}
export function removeAdmin(a, id) {
  const t = admins().find((x) => x.id === id);
  if (id === a.id) return "Không thể tự xóa tài khoản đang đăng nhập.";
  if (t.role === "Super Admin" && admins().filter((x) => x.role === "Super Admin").length < 2) return "Phải còn ít nhất một Super Admin.";
  wr("gs_admins", admins().filter((x) => x.id !== id)); logAct(a, `Xóa tài khoản quản trị ${t.email}`); return null;
}

/* ---------- Người dùng ---------- */
export const parents = () => rd("gs_users");
export const isLocked = (kind, key) => rd("gs_locked").includes(kind + ":" + key);
function unpublish(id) {
  wr("gs_tutors_pub", rd("gs_tutors_pub").filter((t) => t.id !== id));
  for (let i = TUTORS.length - 1; i >= 0; i--) if (TUTORS[i].id === id) TUTORS.splice(i, 1);
}
export function setLock(a, kind, key, on, label) {
  const l = rd("gs_locked").filter((x) => x !== kind + ":" + key);
  wr("gs_locked", on ? [...l, kind + ":" + key] : l);
  if (kind === "t") {
    const acc = accounts().find((x) => x.id === +key);
    if (on) unpublish(+key); else { const p = getProfile(acc); if (p.status === "Đã duyệt") publish(acc, p); }
  }
  logAct(a, `${on ? "Khóa" : "Mở khóa"} tài khoản ${label}`);
}
export function createUser(a, kind, d) {
  if (!d.name.trim()) return "Vui lòng nhập họ tên.";
  if (!/^\d{10}$/.test(d.phone)) return "Số điện thoại phải gồm đúng 10 chữ số.";
  if ((d.password || "").length < 6) return "Mật khẩu tối thiểu 6 ký tự.";
  if (kind === "tutor") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) return "Email không đúng định dạng.";
    const e = registerTutor({ name: d.name.trim(), email: d.email.trim(), phone: d.phone, password: d.password }); if (e) return e;
  } else {
    const u = parents();
    if (u.some((x) => x.phone === d.phone)) return "Số điện thoại này đã được đăng ký.";
    wr("gs_users", [...u, { name: d.name.trim(), phone: d.phone, password: d.password, role: d.role || "Phụ huynh", at: Date.now() }]);
  }
  logAct(a, `Tạo tài khoản ${kind === "tutor" ? "gia sư" : "phụ huynh/học sinh"} ${d.name}`); return null;
}
export const tutorRows = () => accounts().map((acc) => {
  const p = getProfile(acc), lk = isLocked("t", acc.id);
  return { id: acc.id, acc, p, name: p.name, phone: acc.phone, email: acc.email, state: lk ? "Đã khóa" : p.status === "Đã duyệt" ? "Hoạt động" : p.status === "Chờ duyệt" ? "Chờ duyệt" : "Chưa duyệt",
    sub: p.subjects.filter((s) => s.subject).map((s) => s.subject).join(", ") || "Chưa khai báo môn" };
});
export const parentRows = () => parents().map((u) => ({ id: u.phone, u, name: u.name, phone: u.phone, email: "", state: isLocked("p", u.phone) ? "Đã khóa" : "Hoạt động",
  sub: `${u.role} • ${allClasses().filter((c) => c.phone === u.phone).length} yêu cầu • ${rd("gs_bookings").filter((b) => b.phone === u.phone).length} đặt lịch` }));

/* ---------- Phê duyệt ---------- */
export function pendingItems() {
  const accs = accounts();
  return [
    ...accs.filter((a) => getProfile(a).status === "Chờ duyệt").map((a) => ({ kind: "Gia sư", key: "t" + a.id, acc: a, p: getProfile(a) })),
    ...allClasses().filter((c) => c.status === "Chờ duyệt").map((c) => ({ kind: "Lớp mới", key: "c" + c.phone + c.id, c })),
    ...rd("gs_leaves").filter((l) => l.status === "Chờ duyệt").map((l) => ({ kind: "Nghỉ phép", key: "l" + l.id, l, acc: accs.find((a) => a.id === l.tutorId) })),
    ...rd("gs_withdrawals").filter((w) => ["Chờ phê duyệt", "Đang xử lý"].includes(w.status)).map((w) => ({ kind: "Rút tiền", key: "w" + w.id, w, acc: accs.find((a) => a.id === w.tutorId) })),
  ];
}
export function decideTutor(a, acc, ok, reason) {
  const p = getProfile(acc); p.status = ok ? "Đã duyệt" : "Từ chối"; p.rejectReason = ok ? "" : reason; saveProfile(acc, p);
  tn(acc.phone, ok ? "Hồ sơ đã được duyệt" : "Hồ sơ bị từ chối", ok ? "Bạn có thể ứng tuyển lớp và nhận lịch học." : `Lý do: ${reason}. Vui lòng bổ sung và gửi lại.`, "/tutor/profile");
  logAct(a, `${ok ? "Duyệt" : "Từ chối"} hồ sơ gia sư ${p.name} (ID ${acc.id})`);
}
export function decideClass(a, c, ok, reason) {
  patchClass(c.phone, c.id, (x) => { x.status = ok ? "Đã duyệt" : "Từ chối"; if (!ok) x.rejectReason = reason; });
  notify(c.phone, ok ? "Yêu cầu tìm gia sư đã được duyệt" : "Yêu cầu tìm gia sư bị từ chối", ok ? `Lớp ${c.id} (${c.subject} - ${c.grade}) đã được đăng công khai, gia sư có thể ứng tuyển.` : `Lớp ${c.id}: ${reason}`, "/parent/manage");
  if (ok) accounts().forEach((t) => { const p = getProfile(t); if (p.status === "Đã duyệt" && !isLocked("t", t.id) && p.subjects.some((s) => s.subject === c.subject)) tn(t.phone, "Có lớp mới phù hợp", `${c.subject} - ${c.grade} (${c.mode})`, "/tutor/jobs"); });
  logAct(a, `${ok ? "Duyệt" : "Từ chối"} yêu cầu tìm gia sư ${c.id}`);
}
export function decideLeave(a, acc, l, ok) { adminLeave(acc, l, ok); logAct(a, `${ok ? "Duyệt" : "Từ chối"} đơn ${l.type.toLowerCase()} ${l.id} của gia sư ID ${acc.id}`); }
export function decideWithdraw(a, acc, w, status) { adminWithdraw(acc, w.id, status); logAct(a, `Lệnh rút tiền ${w.id}: ${status}`); }

/* ---------- Kết nối & mời dạy ---------- */
export function stageOf(c) {
  if (c.status === "Từ chối") return "Từ chối";
  if (c.status === "Chờ duyệt") return "Chờ duyệt";
  if (c.tutorId && rd("gs_bookings").some((b) => b.phone === c.phone && b.tutorId === c.tutorId && b.status === "Đã xác nhận")) return "Đã có lịch học";
  if (c.status === "Đã đóng" && c.tutorId) return "Đã có gia sư";
  return c.tutorId ? "Đã mời gia sư" : "Đang tuyển";
}
export function assignTutor(a, c, tid) {
  patchClass(c.phone, c.id, (x) => { x.tutorId = tid; });
  notify(c.phone, "Quản trị viên đã mời gia sư cho lớp của bạn", `Lớp ${c.id}: gia sư ID ${tid} được mời dạy, chờ gia sư phản hồi.`, "/parent/manage");
  const t = accounts().find((x) => x.id === tid); if (t) tn(t.phone, "Bạn có lời mời dạy", `Lớp ${c.id} - ${c.subject} ${c.grade}`, "/tutor/manage");
  logAct(a, `Gán gia sư ID ${tid} cho lớp ${c.id}`);
}

/* ---------- Khiếu nại & phản hồi ---------- */
export const disputes = () => rd("gs_sessions").filter((s) => s.status === "Khiếu nại");
export const flaggedReviews = () => rd("gs_flag_reviews").map((key) => { const [tid, user, ...rest] = key.split("|"); return { key, tid: +tid, user, text: rest.join("|") }; });
export const dismissFlag = (k) => wr("gs_flag_reviews", rd("gs_flag_reviews").filter((x) => x !== k));
export function removeReview(a, f) {
  wr(`gs_reviews_${f.tid}`, rd(`gs_reviews_${f.tid}`).filter((r) => !(r.user === f.user && r.text === f.text)));
  dismissFlag(f.key); logAct(a, `Xóa đánh giá vi phạm của "${f.user}" trên hồ sơ gia sư ${f.tid}`);
}

/* ---------- Tài chính & thống kê ---------- */
export function financeSummary() {
  const tx = rd("gs_txns"), ss = rd("gs_sessions"), ws = rd("gs_withdrawals"), done = ss.filter((s) => s.status === "Đã hoàn thành");
  return { collected: sum(tx.filter((t) => t.type !== "Hoàn tiền"), (t) => t.amount), refunded: sum(tx.filter((t) => t.type === "Hoàn tiền"), (t) => t.amount),
    fee: sum(done, (s) => s.fee || 0), gmv: sum(done, (s) => s.amount), held: sum(ss.filter((s) => ["Sắp diễn ra", "Chờ xác nhận", "Khiếu nại"].includes(s.status)), (s) => s.held),
    paidOut: sum(ws.filter((w) => w.status === "Thành công"), (w) => w.amount), pendingOut: sum(ws.filter((w) => ["Chờ phê duyệt", "Đang xử lý"].includes(w.status)), (w) => w.amount) };
}
export const allTxns = () => rd("gs_txns").sort((a, b) => b.at - a.at);
export const setFee = (a, pct) => { if (!(pct >= 0 && pct <= 50)) return "Phí dịch vụ phải từ 0% đến 50%."; wr("gs_config", { ...rd("gs_config", {}), fee: pct / 100 }); logAct(a, `Đặt phí dịch vụ nền tảng = ${pct}%`); return null; };
const classTime = (c) => { const [d, m, y] = (c.createdAt || "").split("/").map(Number); return y ? +new Date(y, m - 1, d) : 0; };
export function series(period) {
  const n = { day: 7, week: 4, month: 6, year: 3 }[period], now = new Date(), out = [];
  const sess = rd("gs_sessions").filter((s) => s.status === "Đã hoàn thành");
  const people = [...accounts(), ...parents()].filter((x) => x.at);
  const classes = allClasses(), books = rd("gs_bookings").filter((b) => b.status === "Đã xác nhận");
  for (let i = n - 1; i >= 0; i--) {
    let from, to, label;
    if (period === "day") { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i); from = +d; to = from + 864e5; label = `${d.getDate()}/${d.getMonth() + 1}`; }
    else if (period === "week") { to = +new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 - i * 7); from = to - 7 * 864e5; label = i === 0 ? "7 ngày qua" : `${i} tuần trước`; }
    else if (period === "month") { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); from = +d; to = +new Date(d.getFullYear(), d.getMonth() + 1, 1); label = `${d.getMonth() + 1}/${d.getFullYear()}`; }
    else { const y = now.getFullYear() - i; from = +new Date(y, 0, 1); to = +new Date(y + 1, 0, 1); label = String(y); }
    const inR = (t) => t >= from && t < to, ss = sess.filter((s) => inR(+new Date(s.date + "T00:00")));
    out.push({ label, fee: sum(ss, (s) => s.fee || 0), gmv: sum(ss, (s) => s.amount), sessions: ss.length, users: people.filter((x) => inR(x.at)).length,
      requests: classes.filter((c) => inR(classTime(c))).length, connections: books.filter((b) => inR(b.createdAt)).length });
  }
  return out;
}
export function downloadCSV(name, rows) { // mở được bằng Excel
  const csv = "\ufeff" + rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = name; a.click(); URL.revokeObjectURL(a.href);
}
