import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTutor } from "../TutorAuth.jsx";
import { getAvail, saveAvail, SLOTS } from "../tutorStore.js";

const DAYS = [[1, "T2"], [2, "T3"], [3, "T4"], [4, "T5"], [5, "T6"], [6, "T7"], [0, "CN"]];

export default function Availability() {
  const { user } = useTutor();
  const nav = useNavigate();
  const [av, setAv] = useState(() => getAvail(user.id));
  const [saved, setSaved] = useState(false);
  const toggle = (d, s) => {
    const cur = av[d] || [];
    setAv({ ...av, [d]: cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s] });
    setSaved(false);
  };
  const save = () => { saveAvail(user.id, av); setSaved(true); };

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav("/tutor/account")} aria-label="Quay lại">←</button>
          <h2>Lịch rảnh</h2><span />
        </div>
      </header>
      <div className="pa-body">
        <p className="pa-sub">Chọn các khung giờ bạn có thể nhận lớp mỗi tuần. Phụ huynh chỉ đặt được các khung giờ này (mỗi ô là duy nhất nên không bị trùng).</p>
        <div className="pa-card">
          <table className="tu-avail">
            <thead><tr><th />{SLOTS.map((s) => <th key={s}>{s}</th>)}</tr></thead>
            <tbody>
              {DAYS.map(([d, label]) => (
                <tr key={d}>
                  <th>{label}</th>
                  {SLOTS.map((s) => <td key={s}><button className={(av[d] || []).includes(s) ? "on" : ""} onClick={() => toggle(d, s)}>{(av[d] || []).includes(s) ? "✓" : "·"}</button></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {saved && <p className="pa-badge ok" style={{ display: "block", margin: "10px 0" }}>Đã lưu lịch rảnh.</p>}
        <button className="pa-btn" onClick={save}>Lưu lịch rảnh</button>
      </div>
    </>
  );
}
