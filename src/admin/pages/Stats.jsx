import { useState } from "react";
import Head from "../Head.jsx";
import { series, downloadCSV } from "../adminStore.js";
import { refresh, money } from "../../parents/bookings.js";

const P = [["day", "Ngày"], ["week", "Tuần"], ["month", "Tháng"], ["year", "Năm"]];

export default function Stats() {
  const [p, setP] = useState("month");
  refresh();
  const rows = series(p);
  const tot = (k) => rows.reduce((a, r) => a + r[k], 0);
  const max = Math.max(1, ...rows.map((r) => r.fee));
  const cards = [["Phí dịch vụ", money(tot("fee"))], ["Doanh thu buổi học", money(tot("gmv"))], ["Người dùng mới", tot("users")], ["Yêu cầu đăng tuyển", tot("requests")], ["Kết nối thành công", tot("connections")], ["Buổi đã hoàn thành", tot("sessions")]];
  const exp = () => downloadCSV(`thong-ke-${p}.csv`, [["Kỳ", "Phí dịch vụ (VNĐ)", "Doanh thu (VNĐ)", "Số buổi", "Người dùng mới", "Yêu cầu", "Kết nối"], ...rows.map((r) => [r.label, r.fee * 1000, r.gmv * 1000, r.sessions, r.users, r.requests, r.connections])]);

  return (
    <>
      <Head title="Báo cáo & thống kê" />
      <div className="pa-body">
        <div className="pa-seg">{P.map(([k, l]) => <button key={k} className={p === k ? "on" : ""} onClick={() => setP(k)}>{l}</button>)}</div>
        <div className="pa-stats">{cards.map(([k, v]) => <div className="pa-card" key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
        <h3>Phí dịch vụ theo {P.find((x) => x[0] === p)[1].toLowerCase()}</h3>
        <div className="pa-card">
          {rows.map((r) => (
            <div key={r.label} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}><span>{r.label}</span><strong>{money(r.fee)}</strong></div>
              <div style={{ height: 8, borderRadius: 4, background: "#e2e8f0" }}><div style={{ height: 8, borderRadius: 4, background: "#2563eb", width: `${(r.fee / max) * 100}%` }} /></div>
              <small style={{ color: "#94a3b8" }}>{r.sessions} buổi • {r.users} người dùng mới • {r.requests} yêu cầu • {r.connections} kết nối</small>
            </div>
          ))}
        </div>
        <button className="pa-btn outline" onClick={exp}>Xuất báo cáo (Excel)</button>
      </div>
    </>
  );
}
