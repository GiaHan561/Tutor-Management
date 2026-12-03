import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { getClasses } from "../data.js";
import ClassCard from "../components/ClassCard.jsx";

export default function Manage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("Tất cả");
  const [q, setQ] = useState("");
  const all = getClasses(user.phone);
  const list = all.filter((c) => (tab === "Tất cả" || c.status === tab) && `${c.subject} ${c.id} ${c.student}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <header className="pa-header small">
        <h2>Quản lý yêu cầu</h2>
        <input className="pa-search" placeholder="Tìm theo môn, mã lớp, học sinh..." value={q} onChange={(e) => setQ(e.target.value)} />
      </header>
      <div className="pa-body">
        <div className="pa-pills">
          {["Tất cả", "Chờ duyệt", "Đã duyệt", "Đã đóng"].map((t) => (
            <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
        {list.length === 0 ? (
          <div className="pa-empty">
            <p>Danh sách lớp trống - hiện tại bạn chưa có yêu cầu nào.</p>
            <Link to="/parent/create" className="pa-btn">Tạo yêu cầu mới</Link>
          </div>
        ) : list.map((c) => <ClassCard key={c.id} c={c} />)}
      </div>
    </>
  );
}