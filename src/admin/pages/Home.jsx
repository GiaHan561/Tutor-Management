import { Link, useNavigate } from "react-router-dom";
import { useAdmin } from "../AdminAuth.jsx";
import { accounts } from "../../tutors/tutorStore.js";
import { allClasses } from "../../tutors/tutorStore.js";
import { pendingItems, parents, financeSummary, disputes, getLog, getPrefs, can } from "../adminStore.js";
import { refresh, money } from "../../parents/bookings.js";

export default function Home() {
  const { admin } = useAdmin();
  const nav = useNavigate();
  refresh(); // tự xác nhận các buổi quá 24h không khiếu nại
  const pending = pendingItems().length, fin = financeSummary(), disp = disputes().length;
  const stats = [["Gia sư", accounts().length], ["Học sinh/Phụ huynh", parents().length], ["Lớp học", allClasses().length], ["Phí dịch vụ đã thu", money(fin.fee)]];
  const quick = [["✅", "Duyệt", "/admin/approvals"], ["⚖️", "Khiếu nại", "/admin/disputes"], ["📊", "Thống kê", "/admin/stats"], ["💳", "Giao dịch", "/admin/transactions"]];

  return (
    <>
      <header className="pa-header">
        <small>Xin chào, {admin.role}</small>
        <h2>{admin.name}</h2>
      </header>
      <div className="pa-body">
        {getPrefs(admin.id).alertPending && pending > 0 && (
          <div className="tu-banner">Có <b>{pending}</b> yêu cầu đang chờ xử lý. <Link className="pa-link" to="/admin/approvals">Xem ngay →</Link></div>
        )}
        <div className="pa-stats">{stats.map(([k, v]) => <div className="pa-card" key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
        <h3>Truy cập nhanh</h3>
        <div className="pa-grid4">
          {quick.map(([i, l, to]) => <button key={l} className="pa-subject" onClick={() => nav(to)}><span>{i}</span>{l}{l === "Khiếu nại" && disp > 0 ? ` (${disp})` : ""}</button>)}
        </div>
        {can(admin, "super") && <>
          <h3>Hoạt động gần đây</h3>
          {getLog().slice(0, 5).map((l) => <div className="pa-card" key={l.id}><strong>{l.admin}</strong><p>{l.text} • {new Date(l.at).toLocaleString("vi-VN")}</p></div>)}
          {getLog().length === 0 && <p className="pa-empty">Chưa có hoạt động nào.</p>}
        </>}
      </div>
    </>
  );
}
