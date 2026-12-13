import { useState } from "react";
import { useAdmin } from "../AdminAuth.jsx";
import Head from "../Head.jsx";
import { financeSummary, allTxns, downloadCSV, can } from "../adminStore.js";
import { refresh, money, badgeCls } from "../../parents/bookings.js";
import { store } from "../../parents/data.js";

export default function Transactions() {
  const { admin } = useAdmin();
  const [tab, setTab] = useState("Thanh toán");
  refresh();
  const fin = financeSummary(), tx = allTxns(), ws = store.read("gs_withdrawals", []);
  const stats = [["Tổng thu", fin.collected], ["Đang tạm giữ", fin.held], ["Phí dịch vụ", fin.fee], ["Đã hoàn tiền", fin.refunded], ["Đã chi cho gia sư", fin.paidOut], ["Chờ chi", fin.pendingOut]];
  const exp = () => downloadCSV("giao-dich.csv", [["Mã GD", "Loại", "Số tiền (VNĐ)", "Phương thức", "Trạng thái", "Thời gian"], ...tx.map((t) => [t.id, t.type, t.amount * 1000, t.method, t.status, new Date(t.at).toLocaleString("vi-VN")])]);
  if (!can(admin, "finance")) return <><Head title="Giao dịch" /><div className="pa-body"><p className="pa-empty">Bạn không có quyền xem tài chính.</p></div></>;

  return (
    <>
      <Head title="Quản lý giao dịch" />
      <div className="pa-body">
        <div className="pa-stats">{stats.map(([k, v]) => <div className="pa-card" key={k}><small>{k}</small><strong>{money(v)}</strong></div>)}</div>
        <div className="pa-pills" style={{ marginTop: 14 }}>{["Thanh toán", "Rút tiền"].map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}</div>
        {tab === "Thanh toán" ? <>
          <div className="pa-mini" style={{ marginTop: 0, marginBottom: 12 }}><button className="o" onClick={exp}>Xuất Excel</button></div>
          {tx.length === 0 && <p className="pa-empty">Chưa có giao dịch.</p>}
          {tx.slice(0, 50).map((t) => (
            <div className="pa-card" key={t.id}>
              <div className="pa-class-top"><strong>{t.type}</strong><span className={"pa-badge " + badgeCls(t.status)}>{t.status}</span></div>
              <p>{t.type === "Hoàn tiền" ? "-" : "+"}{money(t.amount)} • {t.method} • Đặt lịch {t.bookingId}</p><p>{new Date(t.at).toLocaleString("vi-VN")}</p>
            </div>
          ))}
        </> : <>
          {ws.length === 0 && <p className="pa-empty">Chưa có lệnh rút tiền.</p>}
          {ws.map((w) => (
            <div className="pa-card" key={w.id}>
              <div className="pa-class-top"><strong>{money(w.amount)}</strong><span className={"pa-badge " + (w.status === "Thành công" ? "ok" : ["Từ chối", "Thất bại"].includes(w.status) ? "red" : "")}>{w.status}</span></div>
              <p>Gia sư ID {w.tutorId} • {w.bank} • {w.acc} • {w.holder}</p>
            </div>
          ))}
        </>}
      </div>
    </>
  );
}
