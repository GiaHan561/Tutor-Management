import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { refresh } from "../bookings.js";
import { getNotifs, markRead, markAllRead, removeNotif, clearNotifs, timeAgo } from "../notifications.js";

export default function Notifications() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [, force] = useState(0);
  const re = () => force((x) => x + 1);
  const [tab, setTab] = useState("Tất cả");
  refresh(user.phone); // sinh nhắc lịch / tự xác nhận trước khi hiển thị
  const all = getNotifs(user.phone);
  const list = tab === "Chưa đọc" ? all.filter((n) => !n.read) : all;

  const open = (n) => { markRead(user.phone, n.id); if (n.link) nav(n.link); else re(); };

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav("/parent")} aria-label="Quay lại">←</button>
          <h2>Thông báo</h2><span />
        </div>
      </header>
      <div className="pa-body">
        <div className="pa-pills">
          {["Tất cả", "Chưa đọc"].map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}
        </div>
        {all.length > 0 && (
          <div className="pa-mini" style={{ marginTop: 0, marginBottom: 12 }}>
            <button className="o" onClick={() => { markAllRead(user.phone); re(); }}>Đánh dấu đã đọc tất cả</button>
            <button className="o" onClick={() => { if (confirm("Xóa toàn bộ thông báo?")) { clearNotifs(user.phone); re(); } }}>Xóa tất cả</button>
          </div>
        )}
        {list.length === 0 && <p className="pa-empty">{tab === "Chưa đọc" ? "Bạn đã đọc hết thông báo." : "Chưa có thông báo nào."}</p>}
        {list.map((n) => (
          <div key={n.id} className={"pa-card pa-notif" + (n.read ? "" : " unread")}>
            <button className="pa-notif-main" onClick={() => open(n)}>
              <strong>{!n.read && <i className="pa-dot-inline" />}{n.title}</strong>
              <p>{n.text}</p>
              <small>{timeAgo(n.at)}</small>
            </button>
            <button className="pa-notif-x" aria-label="Xóa" onClick={() => { removeNotif(user.phone, n.id); re(); }}>✕</button>
          </div>
        ))}
      </div>
    </>
  );
}
