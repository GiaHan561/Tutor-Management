import { useState } from "react";
import { useAdmin } from "../AdminAuth.jsx";
import Head from "../Head.jsx";
import { setFee, can } from "../adminStore.js";
import { getFee } from "../../parents/bookings.js";

export default function Settings() {
  const { admin } = useAdmin();
  const [pct, setPct] = useState(Math.round(getFee() * 100));
  const [msg, setMsg] = useState(null);
  if (!can(admin, "finance")) return <><Head title="Phí hoa hồng" /><div className="pa-body"><p className="pa-empty">Bạn không có quyền cấu hình phí.</p></div></>;
  const save = () => { const e = setFee(admin, +pct); setMsg(e ? { ok: false, text: e } : { ok: true, text: "Đã lưu. Áp dụng cho các buổi học được giải ngân từ bây giờ." }); };
  return (
    <>
      <Head title="Phí hoa hồng" />
      <div className="pa-body">
        <div className="pa-card">
          <strong>Phí dịch vụ nền tảng</strong>
          <p>Tỷ lệ trừ vào học phí mỗi buổi khi giải ngân cho gia sư.</p>
          <label className="pa-field" style={{ marginTop: 10 }}>Tỷ lệ (%)<input type="number" min="0" max="50" value={pct} onChange={(e) => setPct(e.target.value)} /></label>
          <p className="tu-note">Ví dụ: học phí 150.000đ, phí {pct || 0}% → gia sư nhận {Math.round(150000 * (1 - (+pct || 0) / 100)).toLocaleString("vi-VN")}đ.</p>
          {msg && <p className={msg.ok ? "pa-badge ok" : "pa-error"} style={{ display: "block", margin: "10px 0" }}>{msg.text}</p>}
          <button className="pa-btn" onClick={save}>Lưu</button>
        </div>
      </div>
    </>
  );
}
