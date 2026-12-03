import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { SUBJECTS, GRADES, addClass, getStudents, addStudent } from "../data.js";

export default function CreateRequest() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [students, setStudents] = useState(() => getStudents(user.phone));
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [f, setF] = useState({
    student: "", goal: "", subject: sp.get("subject") || "", grade: "", mode: "",
    perWeek: "", minutes: "", tutorId: sp.get("tutor") || "", gender: "Không yêu cầu", tutorRole: "Không yêu cầu", detail: "",
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const saveStudent = () => {
    if (!newName.trim()) return;
    addStudent(user.phone, newName.trim());
    setStudents(getStudents(user.phone));
    setF({ ...f, student: newName.trim() });
    setNewName(""); setAdding(false);
  };

  const next = () => {
    if (!f.student) return setError("Vui lòng chọn hoặc thêm học sinh.");
    setError(""); setStep(2);
  };

  const submit = () => {
    if (!f.subject || !f.grade || !f.mode) return setError("Vui lòng chọn Môn học, Lớp và Hình thức học.");
    if (!(+f.perWeek > 0) || !(+f.minutes > 0)) return setError("Số buổi/tuần và thời lượng phải lớn hơn 0.");
    addClass(user.phone, f);
    alert("Đã gửi yêu cầu! Quản trị viên sẽ duyệt trước khi đăng công khai.");
    nav("/parent/manage");
  };

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav(-1)} aria-label="Quay lại">←</button>
          <h2>Tạo yêu cầu lớp học</h2><span />
        </div>
      </header>
      <div className="pa-body">
        <div className="pa-steps">
          <span className={step === 1 ? "on" : "done"}>1. Thông tin học sinh</span>
          <span className={step === 2 ? "on" : ""}>2. Thông tin lớp học</span>
        </div>

        {step === 1 ? (
          <>
            <label className="pa-field">Học sinh
              <select value={f.student} onChange={set("student")}>
                <option value="">-- Chọn học sinh --</option>
                {students.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            {adding ? (
              <div className="pa-add">
                <input placeholder="Họ tên học sinh" value={newName} onChange={(e) => setNewName(e.target.value)} />
                <button className="pa-btn sm" onClick={saveStudent}>Lưu</button>
              </div>
            ) : (
              <button className="pa-btn outline" onClick={() => setAdding(true)}>+ Thêm học sinh</button>
            )}
            <label className="pa-field">Mục tiêu và năng lực hiện tại
              <textarea maxLength={3000} rows={5} value={f.goal} onChange={set("goal")} placeholder="Lực học, điểm mạnh/yếu, mong muốn đối với gia sư..." />
              <small>{f.goal.length}/3000</small>
            </label>
            {error && <p className="pa-error">{error}</p>}
            <button className="pa-btn" onClick={next}>Tiếp tục</button>
          </>
        ) : (
          <>
            <label className="pa-field">Môn học (*)
              <select value={f.subject} onChange={set("subject")}>
                <option value="">-- Chọn môn --</option>
                {SUBJECTS.map((s) => <option key={s.key}>{s.key}</option>)}
              </select>
            </label>
            <label className="pa-field">Lớp (*)
              <select value={f.grade} onChange={set("grade")}>
                <option value="">-- Chọn lớp --</option>
                {GRADES.map((g) => <option key={g}>{g}</option>)}
              </select>
            </label>
            <label className="pa-field">Hình thức học (*)
              <select value={f.mode} onChange={set("mode")}>
                <option value="">-- Chọn hình thức --</option>
                <option>Online</option><option>Trực tiếp tại nhà</option>
              </select>
            </label>
            <div className="pa-two">
              <label className="pa-field">Số buổi/tuần<input type="number" min="1" max="7" value={f.perWeek} onChange={set("perWeek")} /></label>
              <label className="pa-field">Phút/buổi<input type="number" min="30" step="15" value={f.minutes} onChange={set("minutes")} /></label>
            </div>
            <label className="pa-field">Gia sư chỉ định (nhập ID)<input value={f.tutorId} onChange={set("tutorId")} placeholder="VD: 1105" /></label>
            <div className="pa-two">
              <label className="pa-field">Giới tính
                <select value={f.gender} onChange={set("gender")}><option>Không yêu cầu</option><option>Nam</option><option>Nữ</option></select>
              </label>
              <label className="pa-field">Vai trò
                <select value={f.tutorRole} onChange={set("tutorRole")}><option>Không yêu cầu</option><option>Giáo viên</option><option>Sinh viên</option></select>
              </label>
            </div>
            <label className="pa-field">Yêu cầu chi tiết
              <textarea maxLength={3000} rows={4} value={f.detail} onChange={set("detail")} placeholder="Phương pháp dạy, khu vực, bằng cấp..." />
            </label>
            {error && <p className="pa-error">{error}</p>}
            <div className="pa-two">
              <button className="pa-btn outline" onClick={() => { setError(""); setStep(1); }}>Quay lại</button>
              <button className="pa-btn" onClick={submit}>Gửi yêu cầu</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}