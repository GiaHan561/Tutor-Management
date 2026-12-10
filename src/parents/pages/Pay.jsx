import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getBooking, payBooking, money, fmtDate, badgeCls } from "../bookings.js";

const METHODS = [["QR", "📱 Quét mã QR ngân hàng"], ["Ví điện tử", "👛 Ví điện tử (MoMo/ZaloPay)"], ["Thẻ", "💳 Thẻ ngân hàng"]];

export default function Pay() {
  const { bid } = useParams();
  const nav = useNavigate();
  const [b, setB] = useState(() => getBooking(bid));
  const [m, setM] = useState("QR");
  const [err, setErr] = useState("");
  const [, tick] = useState(0);
  useEffect(() => { const i = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(i); }, []);

  if (!b) return <div className="pa-body"><p className="pa-empty">Không tìm thấy yêu cầu đặt lịch.</p></div>;
  const left = Math.max(0, b.holdUntil - Date.now());
  const pending = b.status === "Chờ thanh toán" && left > 0;
  const pay = () => {
    const r = payBooking(b.id, m);
    if (r.error) setErr(r.error);
    setB(r.booking || getBooking(bid));
  };

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav("/parent")} aria-label="Về trang chủ">←</button>
          <h2>Thanh toán</h2><span />
        </div>
      </header>
      <div className="pa-body">
        <div className="pa-card pa-sum">
          <p><strong>{b.tutorName} • {b.subject}</strong><span className={"pa-badge " + badgeCls(b.status)}>{b.status}</span></p>
          <p><span>Mã đặt lịch</span>{b.id}</p>
          <p><span>Lịch</span>{fmtDate(b.date)} • {b.slot} • {b.sessions} buổi ({b.type})</p>
          <p><span>Tổng chi phí</span>{money(b.total)}</p>
          <p className="tot"><span>Cần thanh toán</span>{money(b.deposit)}</p>
        </div>

        {pending && (
          <>
            <p className="pa-error" style={{ background: "#fef3c7", color: "#b45309" }}>
              ⏱ Khung giờ đang được giữ: {String(Math.floor(left / 60000)).padStart(2, "0")}:{String(Math.floor(left / 1000) % 60).padStart(2, "0")}
            </p>
            <h3>Phương thức thanh toán</h3>
            {METHODS.map(([k, label]) => (
              <label key={k} className={"pa-card pa-method" + (m === k ? " on" : "")}>
                <input type="radio" name="m" checked={m === k} onChange={() => setM(k)} />{label}
              </label>
            ))}
            {m === "QR" && <div className="pa-qr">▦▦▦<br />Mã QR demo<br /><small>{b.id} • {money(b.deposit)}</small></div>}
            {err && <p className="pa-error">{err}</p>}
            <button className="pa-btn" onClick={pay}>Thanh toán {money(b.deposit)}</button>
          </>
        )}

        {b.status === "Đã xác nhận" && (
          <div className="pa-card" style={{ textAlign: "center" }}>
            <h3>✅ Thanh toán thành công</h3>
            <p>Lịch học đã được xác nhận và khung giờ đã được khóa cho gia sư. Tiền được tạm giữ đến khi buổi học hoàn thành.</p>
            <Link className="pa-btn" to="/parent/schedule">Xem lịch học</Link>
          </div>
        )}
        {(b.status === "Hết hạn" || b.status === "Đã hủy" || (b.status === "Chờ thanh toán" && left === 0)) && (
          <div className="pa-empty">
            <p>{err || "Yêu cầu đã hết hạn thanh toán, khung giờ đã được giải phóng."}</p>
            <Link className="pa-btn" to={`/parent/book/${b.tutorId}`}>Đặt lại</Link>
          </div>
        )}
      </div>
    </>
  );
}
