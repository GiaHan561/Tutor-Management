import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTutor } from "../TutorAuth.jsx";
import { income, requestWithdraw, adminWithdraw, parentName, tBadge } from "../tutorStore.js";
import { getFee, refresh, money, fmtDate } from "../../parents/bookings.js";

export default function Income() {
  const { user } = useTutor();
  const nav = useNavigate();
  const [, force] = useState(0);
  const re = () => force((x) => x + 1);
  const [tab, setTab] = useState("Doanh thu");
  const [w, setW] = useState({ amount: "", bank: "", acc: "", holder: "" });
  const [err, setErr] = useState("");
  refresh();
  const inc = income(user);
  const stats = [["Số dư có thể rút", inc.available], ["Đang tạm giữ (dự kiến)", inc.expected], ["Đã nhận", inc.earned], ["Đã rút / đang rút", inc.withdrawn]];
  const rows = [...inc.done, ...inc.pend].sort((a, b) => (b.date + b.slot).localeCompare(a.date + a.slot));
  const set = (k) => (e) => setW({ ...w, [k]: k === "acc" || k === "amount" ? e.target.value.replace(/\D/g, "") : e.target.value });

  const submit = () => {
    const e = requestWithdraw(user, w.amount, w.bank, w.acc, w.holder);
    if (e) return setErr(e);
    setErr(""); setW({ amount: "", bank: "", acc: "", holder: "" }); re();
  };

  return (
    <>
      <header className="pa-header small">
        <div className="pa-header-row">
          <button className="pa-back light" onClick={() => nav("/tutor/account")} aria-label="Quay lại">←</button>
          <h2>Thu nhập & Ví</h2><span />
        </div>
      </header>
      <div className="pa-body">
        <div className="pa-stats">{stats.map(([k, v]) => <div className="pa-card" key={k}><small>{k}</small><strong>{money(v)}</strong></div>)}</div>
        <div className="pa-pills" style={{ marginTop: 14 }}>
          {["Doanh thu", "Ví & rút tiền"].map((t) => <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}
        </div>

        {tab === "Doanh thu" ? (
          <>
            <p className="tu-note" style={{ marginBottom: 10 }}>Thực nhận = học phí buổi trừ {Math.round(getFee() * 100)}% phí dịch vụ, được ghi có sau khi buổi học hoàn thành.</p>
            {rows.length === 0 && <p className="pa-empty">Chưa có doanh thu.</p>}
            {rows.map((s) => (
              <div className="pa-card" key={s.id}>
                <div className="pa-class-top"><strong>{s.subject} • {parentName(s.phone)}</strong><span className={"pa-badge " + tBadge(s.status)}>{s.status}</span></div>
                <p>Buổi {s.idx}/{s.total} • {fmtDate(s.date)} • {s.slot}</p>
                <p>Học phí {money(s.amount)} • {s.status === "Đã hoàn thành" ? `Phí DV ${money(s.fee)} • Thực nhận ${money(s.net)}` : `Dự kiến thực nhận ${money(inc.net(s))}`}</p>
              </div>
            ))}
          </>
        ) : (
          <>
            <div className="pa-card">
              <strong>Tạo lệnh rút tiền</strong>
              <label className="pa-field" style={{ marginTop: 10 }}>Số tiền (nghìn đồng)<input inputMode="numeric" value={w.amount} onChange={set("amount")} /></label>
              <label className="pa-field">Ngân hàng<input value={w.bank} onChange={set("bank")} placeholder="VD: Vietcombank" /></label>
              <label className="pa-field">Số tài khoản<input inputMode="numeric" value={w.acc} onChange={set("acc")} /></label>
              <label className="pa-field">Chủ tài khoản<input value={w.holder} onChange={set("holder")} /></label>
              {err && <p className="pa-error">{err}</p>}
              <button className="pa-btn" onClick={submit}>Gửi lệnh rút tiền</button>
            </div>
            <h3>Lịch sử rút tiền</h3>
            {inc.ws.length === 0 && <p className="pa-empty">Chưa có lệnh rút tiền.</p>}
            {inc.ws.map((x) => (
              <div className="pa-card" key={x.id}>
                <div className="pa-class-top"><strong>{money(x.amount)}</strong><span className={"pa-badge " + tBadge(x.status)}>{x.status}</span></div>
                <p>{x.bank} • {x.acc} • {x.holder}</p>
                <p>Mã lệnh: {x.id} • {new Date(x.at).toLocaleString("vi-VN")}</p>
                <div className="pa-mini">
                  {x.status === "Chờ phê duyệt" && <><button className="d" onClick={() => { adminWithdraw(user, x.id, "Đang xử lý"); re(); }}>(Demo QTV) Duyệt</button>
                    <button className="d" onClick={() => { adminWithdraw(user, x.id, "Từ chối"); re(); }}>(Demo QTV) Từ chối</button></>}
                  {x.status === "Đang xử lý" && <><button className="d" onClick={() => { adminWithdraw(user, x.id, "Thành công"); re(); }}>(Demo) Chuyển thành công</button>
                    <button className="d" onClick={() => { adminWithdraw(user, x.id, "Thất bại"); re(); }}>(Demo) Chuyển thất bại</button></>}
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </>
  );
}
