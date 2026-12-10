import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { TUTORS } from "../data.js";
import { SLOTS, DEPOSIT, TRIAL_DISCOUNT, HOLD_MIN, todayISO, isBusy, createBooking, money } from "../bookings.js";

export default function Booking() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const t = TUTORS.find((x) => x.id === +id);
  const [date, setDate] = useState(todayISO());
  const [slot, setSlot] = useState("");
  const [type, setType] = useState("Học thử");
  const [n, setN] = useState(8);
  const [note, setNote] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  if (!t) return <div className="pa-body"><p className="pa-empty">Gia sư không tồn tại.</p></div>;

  const trial = type === "Học thử";
  const total = trial ? t.fee * TRIAL_DISCOUNT : t.fee * n;
  const deposit = trial ? total : Math.round(total * DEPOSIT);
  const past = (s) => date === todayISO() && +s.slice(0, 2) <= new Date().getHours();

  const submit = () => {
    if (!slot) return setError("Vui lòng chọn khung giờ.");
    if (!agree) return setError("Bạn cần đồng ý với chính sách của nền tảng.");
    const r = createBooking({ phone: user.phone, tutor: t, date, slot, type, sessions: n, note });
    if (r.error) { setError(r.error); setSlot(""); return; }
    nav(`/parent/pay/${r.booking.id}`, { replace: true });
  };

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav(-1)} aria-label="Quay lại">←</button>
          <h2>Đặt lịch học</h2><span />
        </div>
      </header>
      <div className="pa-body">
        <div className="pa-card pa-tutor">
          <div className="pa-avatar">{t.name.split(" ").pop()[0]}</div>
          <div><strong>{t.name}</strong><p>{t.subject} • {money(t.fee)}/buổi</p></div>
        </div>

        <div className="pa-seg">
          {["Học thử", "Dài hạn"].map((x) => <button key={x} className={type === x ? "on" : ""} onClick={() => setType(x)}>{x}</button>)}
        </div>
        <label className="pa-field">Ngày học{trial ? "" : " (buổi đầu tiên, lặp hàng tuần)"}
          <input type="date" min={todayISO()} value={date} onChange={(e) => { setDate(e.target.value); setSlot(""); }} />
        </label>
        <div className="pa-field">Khung giờ rảnh của gia sư</div>
        <div className="pa-slots">
          {SLOTS.map((s) => (
            <button key={s} className={"pa-slot" + (slot === s ? " on" : "")} disabled={past(s) || isBusy(t.id, date, s)} onClick={() => setSlot(s)}>{s}</button>
          ))}
        </div>
        {!trial && (
          <label className="pa-field">Số buổi
            <select value={n} onChange={(e) => setN(+e.target.value)}>{[4, 8, 12, 24].map((v) => <option key={v} value={v}>{v} buổi</option>)}</select>
          </label>
        )}
        <label className="pa-field">Ghi chú yêu cầu riêng
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="VD: cần ôn chương hàm số..." />
        </label>

        <div className="pa-card pa-sum">
          <p><span>Học phí 1 buổi</span>{money(t.fee)}</p>
          <p><span>Số buổi</span>{trial ? 1 : n}</p>
          <p><span>Tổng chi phí{trial ? ` (học thử -${Math.round((1 - TRIAL_DISCOUNT) * 100)}%)` : ""}</span>{money(total)}</p>
          <p className="tot"><span>{trial ? "Thanh toán ngay" : `Tiền cọc (${DEPOSIT * 100}%)`}</span>{money(deposit)}</p>
          <small>Khung giờ được giữ {HOLD_MIN} phút để bạn thanh toán.</small>
        </div>
        <label className="pa-check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          Tôi đồng ý chính sách: tiền được tạm giữ, chỉ giải ngân cho gia sư sau khi buổi học được xác nhận.</label>
        {error && <p className="pa-error">{error}</p>}
        <button className="pa-btn" onClick={submit}>Tiếp tục thanh toán</button>
      </div>
    </>
  );
}
