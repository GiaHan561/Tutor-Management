import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTutor } from "../TutorAuth.jsx";
import { SUBJECTS, GRADES } from "../../parents/data.js";
import { getProfile, saveProfile, missingProfile, adminReview, tBadge, FEE_MIN, FEE_MAX } from "../tutorStore.js";

const TABS = ["Cá nhân", "Chuyên môn", "Khác"];
const AREAS = ["TP HCM", "Hà Nội", "Đà Nẵng", "Khánh Hòa", "Cần Thơ", "Hải Phòng", "Khác"];

export default function Profile() {
  const { user } = useTutor();
  const nav = useNavigate();
  const [p, setP] = useState(() => getProfile(user));
  const [tab, setTab] = useState(TABS[0]);
  const [msg, setMsg] = useState(null);
  const set = (k) => (e) => setP({ ...p, [k]: k === "cccd" || k === "phone" ? e.target.value.replace(/\D/g, "") : e.target.value });
  const setSub = (i, k, v) => setP({ ...p, subjects: p.subjects.map((s, j) => (j === i ? { ...s, [k]: v } : s)) });
  const toggleMode = (m) => setP({ ...p, modes: p.modes.includes(m) ? p.modes.filter((x) => x !== m) : [...p.modes, m] });
  const file = (k) => (e) => setP({ ...p, [k]: e.target.files[0]?.name || p[k] });
  const bad = (t) => setMsg({ ok: false, text: t });

  const save = () => {
    if (tab === "Cá nhân") {
      if (!p.name.trim() || !/^\d{10}$/.test(p.phone) || !p.dob || !p.address || !p.hometown) return bad("Vui lòng nhập đủ Họ tên, SĐT (10 số), Ngày sinh, Địa chỉ, Quê quán.");
    }
    if (tab === "Chuyên môn") {
      const used = p.subjects.filter((s) => s.subject || s.grade || s.fee);
      if (used.some((s) => !s.subject || !s.grade || !(+s.fee >= FEE_MIN && +s.fee <= FEE_MAX))) return bad(`Mỗi môn cần chọn Môn, Lớp và học phí từ ${FEE_MIN} đến ${FEE_MAX} nghìn đồng/buổi.`);
      if (new Set(used.map((s) => s.subject + s.grade)).size !== used.length) return bad("Môn học và lớp bị trùng nhau.");
    }
    saveProfile(user, p);
    setMsg({ ok: true, text: p.status === "Đã duyệt" ? "Đã lưu và cập nhật lên hệ thống." : "Đã lưu hồ sơ." });
  };
  const verify = () => {
    const m = missingProfile(p);
    if (m.length) return bad("Hồ sơ chưa đầy đủ, còn thiếu: " + m.join(", ") + ".");
    const np = { ...p, status: "Chờ duyệt" };
    saveProfile(user, np); setP(np);
    setMsg({ ok: true, text: "Đã gửi hồ sơ, vui lòng chờ Quản trị viên xác minh." });
  };
  const review = (ok) => { adminReview(user, ok); setP(getProfile(user)); };

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav("/tutor/account")} aria-label="Quay lại">←</button>
          <h2>Hồ sơ gia sư</h2><span className={"pa-badge " + tBadge(p.status)}>{p.status}</span>
        </div>
      </header>
      <div className="pa-body">
        <div className="pa-steps">{TABS.map((t) => <span key={t} className={tab === t ? "on" : ""} style={{ cursor: "pointer" }} onClick={() => { setTab(t); setMsg(null); }}>{t}</span>)}</div>

        {tab === "Cá nhân" && <>
          <label className="pa-field">Họ & tên (*)<input value={p.name} onChange={set("name")} /></label>
          <label className="pa-field">Số điện thoại (*)<input inputMode="numeric" maxLength={10} value={p.phone} onChange={set("phone")} /></label>
          <label className="pa-field">Ngày sinh (*)<input type="date" value={p.dob} onChange={set("dob")} /></label>
          <label className="pa-field">Giới tính
            <select value={p.gender} onChange={set("gender")}><option value="">-- Chọn --</option><option>Nam</option><option>Nữ</option><option>Khác</option></select></label>
          <label className="pa-field">Địa chỉ (*)
            <select value={p.address} onChange={set("address")}><option value="">-- Chọn tỉnh/thành --</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></label>
          <label className="pa-field">Quê quán (*)
            <select value={p.hometown} onChange={set("hometown")}><option value="">-- Chọn tỉnh/thành --</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></label>
        </>}

        {tab === "Chuyên môn" && <>
          <div className="pa-two">
            <label className="pa-field">Vai trò
              <select value={p.role} onChange={set("role")}><option>Sinh viên</option><option>Giáo viên</option><option>Chuyên gia</option></select></label>
            <label className="pa-field">Kinh nghiệm (năm)<input type="number" min="0" value={p.years} onChange={set("years")} /></label>
          </div>
          <label className="pa-field">Trường / Đơn vị (*)<input value={p.school} onChange={set("school")} placeholder="VD: Học viện PTIT" /></label>
          <label className="pa-field">Bằng cấp / chứng chỉ (*)<input value={p.degree} onChange={set("degree")} placeholder="VD: Sinh viên năm 3, IELTS 7.5" /></label>
          <label className="pa-field">Tệp bằng cấp {p.degreeFile && <small>Đã chọn: {p.degreeFile}</small>}<input type="file" onChange={file("degreeFile")} /></label>
          <div className="pa-field">Hình thức dạy</div>
          <div className="pa-pills">{["Online", "Tại nhà"].map((m) => <button key={m} className={p.modes.includes(m) ? "on" : ""} onClick={() => toggleMode(m)}>{m}</button>)}</div>
          <h3>Môn dạy & học phí</h3>
          {p.subjects.map((s, i) => (
            <div className="pa-card tu-block" key={i}>
              <strong>Môn {i + 1}</strong>
              {p.subjects.length > 1 && <button className="tu-del" aria-label="Xóa môn" onClick={() => setP({ ...p, subjects: p.subjects.filter((_, j) => j !== i) })}>🗑️</button>}
              <label className="pa-field" style={{ marginTop: 8 }}>Môn học
                <select value={s.subject} onChange={(e) => setSub(i, "subject", e.target.value)}><option value="">-- Chọn môn --</option>{SUBJECTS.map((x) => <option key={x.key}>{x.key}</option>)}</select></label>
              <label className="pa-field">Lớp (*)
                <select value={s.grade} onChange={(e) => setSub(i, "grade", e.target.value)}><option value="">-- Chọn lớp --</option>{GRADES.map((g) => <option key={g}>{g}</option>)}</select></label>
              <label className="pa-field">Học phí/buổi (*) - nghìn đồng<input type="number" value={s.fee} onChange={(e) => setSub(i, "fee", e.target.value)} /></label>
            </div>
          ))}
          <button className="pa-btn outline" onClick={() => setP({ ...p, subjects: [...p.subjects, { subject: "", grade: "", fee: "" }] })}>+ Thêm môn học</button>
        </>}

        {tab === "Khác" && <>
          <label className="pa-field">Tự giới thiệu<textarea rows={4} value={p.intro} onChange={set("intro")} placeholder="Phương pháp giảng dạy, điểm mạnh..." /></label>
          <label className="pa-field">Thành tích<textarea rows={3} value={p.achievements} onChange={set("achievements")} /></label>
          <label className="pa-field">CV {p.cvName && <small>Đã chọn: {p.cvName}</small>}<input type="file" onChange={file("cvName")} /></label>
          <label className="pa-field">Link video giới thiệu<input value={p.videoUrl} onChange={set("videoUrl")} placeholder="https://..." /></label>
          <label className="pa-field">Số CCCD (xác minh danh tính) (*)<input inputMode="numeric" maxLength={12} value={p.cccd} onChange={set("cccd")} /></label>
          {p.status === "Chờ duyệt" && <div className="tu-banner">Hồ sơ đang chờ duyệt.
            <div className="pa-mini"><button className="d" onClick={() => review(true)}>(Demo QTV) Duyệt</button><button className="d" onClick={() => review(false)}>(Demo QTV) Từ chối</button></div></div>}
          {p.status === "Từ chối" && <div className="tu-banner">Hồ sơ bị từ chối. Hãy bổ sung thông tin rồi gửi lại.</div>}
        </>}

        {msg && <p className={msg.ok ? "pa-badge ok" : "pa-error"} style={{ display: "block", margin: "8px 0" }}>{msg.text}</p>}
        <button className="pa-btn" onClick={save}>Lưu</button>
        {tab === "Khác" && p.status !== "Chờ duyệt" && p.status !== "Đã duyệt" && <button className="pa-btn outline" style={{ marginTop: 10 }} onClick={verify}>Gửi xác minh hồ sơ</button>}
      </div>
    </>
  );
}
