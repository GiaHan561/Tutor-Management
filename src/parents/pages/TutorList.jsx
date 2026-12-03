import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { TUTORS } from "../data.js";

export default function TutorList() {
  const { subject } = useParams();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const list = TUTORS.filter((t) => t.subject === subject && `${t.name} ${t.school} ${t.area}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav(-1)} aria-label="Quay lại">←</button>
          <h2>Gia sư môn {subject}</h2>
          <span />
        </div>
        <input className="pa-search" placeholder="Tìm theo tên, trường, địa điểm..." value={q} onChange={(e) => setQ(e.target.value)} />
      </header>
      <div className="pa-body">
        {list.length === 0 && <p className="pa-empty">Chưa có gia sư phù hợp cho môn này.</p>}
        {list.map((t) => (
          <Link key={t.id} to={`/parent/tutor/${t.id}`} className="pa-card pa-tutor">
            <div className="pa-avatar">{t.name.split(" ").pop()[0]}</div>
            <div>
              <small>ID: {t.id}</small>
              <strong>{t.name}</strong>
              <p>{t.school}</p>
              <p>Dạy: {t.subject} • {t.area}</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}