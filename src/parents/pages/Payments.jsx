import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { getSessions, getTxns, refresh, money, badgeCls } from "../bookings.js";

export default function Payments() {
  const { user } = useAuth();
  const nav = useNavigate();
  refresh(user.phone);
  const ss = getSessions(user.phone), tx = getTxns(user.phone);
  const sum = (a, f) => a.reduce((x, s) => x + f(s), 0);
  const held = sum(ss.filter((s) => ["Sắp diễn ra", "Chờ xác nhận", "Khiếu nại"].includes(s.status)), (s) => s.held);
  const spent = sum(ss.filter((s) => s.status === "Đã hoàn thành"), (s) => s.amount);
  const refunded = sum(ss.filter((s) => s.status === "Đã hoàn tiền"), (s) => s.held);
  const paid = sum(tx.filter((t) => t.type !== "Hoàn tiền"), (t) => t.amount);
  const stats = [["Đã thanh toán", paid], ["Đang tạm giữ", held], ["Đã chi cho buổi học", spent], ["Đã hoàn tiền", refunded]];

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav("/parent/account")} aria-label="Quay lại">←</button>
          <h2>Thanh toán & Hóa đơn</h2><span />
        </div>
      </header>
      <div className="pa-body">
        <div className="pa-stats">{stats.map(([k, v]) => <div className="pa-card" key={k}><small>{k}</small><strong>{money(v)}</strong></div>)}</div>
        <h3>Lịch sử giao dịch</h3>
        {tx.length === 0 && <p className="pa-empty">Chưa có giao dịch nào.</p>}
        {tx.map((t) => (
          <div className="pa-card" key={t.id}>
            <div className="pa-class-top"><strong>{t.type}</strong><span className={"pa-badge " + badgeCls(t.status)}>{t.status}</span></div>
            <p>{t.type === "Hoàn tiền" ? "+" : "-"}{money(t.amount)} • {t.method}</p>
            <p>Mã GD: {t.id} • Đặt lịch: {t.bookingId} • {new Date(t.at).toLocaleString("vi-VN")}</p>
          </div>
        ))}
      </div>
    </>
  );
}
