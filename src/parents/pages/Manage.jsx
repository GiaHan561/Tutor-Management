import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { getClasses, TUTORS } from "../data.js";
import { patchClass, money, notifyTutor } from "../bookings.js";
import { notify } from "../notifications.js";
import ClassCard from "../components/ClassCard.jsx";

export default function Manage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("Tất cả");
  const [q, setQ] = useState("");
  const [, force] = useState(0);
  const re = () => force((x) => x + 1);
  const p = user.phone;
  const list = getClasses(p).filter((c) => (tab === "Tất cả" || c.status === tab) && `${c.subject} ${c.id} ${c.student}`.toLowerCase().includes(q.toLowerCase()));

  // (Demo) Quản trị viên duyệt bài → sinh danh sách gia sư ứng tuyển
  const approve = (c) => patchClass(p, c.id, (x) => {
    const pool = TUTORS.filter((t) => t.subject === x.subject);
    x.status = "Đã duyệt";
    notify(p, "Yêu cầu tìm gia sư đã được duyệt", `Lớp ${x.id} (${x.subject} - ${x.grade}) đã được đăng công khai, gia sư có thể ứng tuyển.`, "/parent/manage");
    x.applicants = (pool.length ? pool : TUTORS.slice(0, 2)).map((t) => ({ tutorId: t.id, fee: t.fee, status: "Chờ xử lý" }));
  });
  const decide = (c, tid, ok) => patchClass(p, c.id, (x) => {
    x.applicants = x.applicants.map((a) => (a.tutorId === tid ? { ...a, status: ok ? "Đã chấp nhận" : "Từ chối" } : a));
    notifyTutor(tid, ok ? "Phụ huynh đã chấp nhận bạn" : "Đơn ứng tuyển bị từ chối", `Lớp ${x.id} - ${x.subject} ${x.grade}`, "/tutor/manage");
    if (ok) { x.status = "Đã đóng"; x.tutorId = tid; notify(p, "Đã chọn gia sư", `Bạn đã chấp nhận gia sư ID ${tid} cho lớp ${x.id}. Hãy đặt lịch học ngay.`, `/parent/book/${tid}`); }
  });
  const edit = (c) => { const v = prompt("Cập nhật yêu cầu chi tiết", c.detail || ""); if (v !== null) { patchClass(p, c.id, (x) => { x.detail = v; }); re(); } };
  const close = (c) => { if (confirm("Hủy/đóng bài đăng này?")) { patchClass(p, c.id, (x) => { x.status = "Đã đóng"; }); re(); } };
  const act = (fn) => () => { fn(); re(); };

  return (
    <>
      <header className="pa-header small">
        <h2>Quản lý yêu cầu</h2>
        <input className="pa-search" placeholder="Tìm theo môn, mã lớp, học sinh..." value={q} onChange={(e) => setQ(e.target.value)} />
      </header>
      <div className="pa-body">
        <div className="pa-pills">
          {["Tất cả", "Chờ duyệt", "Đã duyệt", "Đã đóng"].map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}
        </div>
        {list.length === 0 ? (
          <div className="pa-empty">
            <p>Danh sách lớp trống - hiện tại bạn chưa có yêu cầu nào.</p>
            <Link to="/parent/create" className="pa-btn">Tạo yêu cầu mới</Link>
          </div>
        ) : list.map((c) => (
          <ClassCard key={c.id} c={c}>
            {c.detail && <p>Yêu cầu: {c.detail}</p>}
            {c.status === "Chờ duyệt" && (
              <div className="pa-mini">
                <button className="o" onClick={() => edit(c)}>Chỉnh sửa</button>
                <button className="r" onClick={() => close(c)}>Hủy bài</button>
                <button className="d" onClick={act(() => approve(c))}>(Demo) QTV duyệt</button>
              </div>
            )}
            {c.status === "Đã duyệt" && (
              <>
                <h3>Gia sư ứng tuyển ({c.applicants?.length || 0})</h3>
                {c.applicants?.map((a) => {
                  const t = TUTORS.find((x) => x.id === a.tutorId);
                  return (
                    <div key={a.tutorId} className="pa-card" style={{ background: "#f8fafc", boxShadow: "none" }}>
                      <Link className="pa-link" to={`/parent/tutor/${a.tutorId}`}>{t?.name} (ID {a.tutorId})</Link>
                      <p>Đề xuất {money(a.fee)}/buổi • {a.status}</p>
                      {a.status === "Chờ xử lý" && (
                        <div className="pa-mini">
                          <button className="g" onClick={act(() => decide(c, a.tutorId, true))}>Chấp nhận</button>
                          <button className="r" onClick={act(() => decide(c, a.tutorId, false))}>Từ chối</button>
                        </div>
                      )}
                    </div>
                  );
                })}
                <div className="pa-mini"><button className="r" onClick={() => close(c)}>Đóng bài đăng</button></div>
              </>
            )}
            {c.status === "Đã đóng" && c.tutorId && (
              <div className="pa-mini"><Link className="pa-btn sm" to={`/parent/book/${c.tutorId}`}>Đặt lịch với gia sư ID {c.tutorId}</Link></div>
            )}
          </ClassCard>
        ))}
      </div>
    </>
  );
}
