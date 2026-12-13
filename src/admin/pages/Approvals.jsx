import { useState } from "react";
import { Link } from "react-router-dom";
import { useAdmin } from "../AdminAuth.jsx";
import { pendingItems, can, decideTutor, decideClass, decideLeave, decideWithdraw } from "../adminStore.js";
import { money, fmtDate } from "../../parents/bookings.js";

const KINDS = ["Tất cả", "Gia sư", "Lớp mới", "Nghỉ phép", "Rút tiền"];
const NEED = { "Gia sư": "approve", "Lớp mới": "approve", "Nghỉ phép": "approve", "Rút tiền": "finance" };

export default function Approvals() {
  const { admin } = useAdmin();
  const [tab, setTab] = useState("Tất cả");
  const [open, setOpen] = useState(null);
  const [, force] = useState(0);
  const re = () => force((x) => x + 1);
  const items = pendingItems().filter((i) => can(admin, NEED[i.kind]) && (tab === "Tất cả" || i.kind === tab));
  const total = pendingItems().filter((i) => can(admin, NEED[i.kind])).length;
  const why = () => { const r = prompt("Nhập lý do từ chối:"); return r && r.trim() ? r.trim() : null; };
  const rej = (fn) => { const r = why(); if (r) { fn(r); re(); } else alert("Cần nhập lý do từ chối."); };

  return (
    <>
      <header className="pa-header small">
        <h2>Yêu cầu chờ phê duyệt</h2>
        <small>Tổng số cần duyệt: {total}</small>
      </header>
      <div className="pa-body">
        <div className="pa-pills">{KINDS.map((k) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)}>{k}</button>)}</div>
        {items.length === 0 && <p className="pa-empty">Không có yêu cầu nào đang chờ.</p>}
        {items.map((it) => {
          const o = open === it.key;
          return (
            <div className="pa-card" key={it.key}>
              {it.kind === "Gia sư" && <>
                <strong>Hồ sơ Gia sư: {it.p.name}</strong><p>ID {it.acc.id} • {it.acc.phone} • {it.p.school}</p>
                {o && <><p>Vai trò: {it.p.role} • Kinh nghiệm: {it.p.years || 0} năm • Hình thức: {it.p.modes.join(", ")}</p>
                  <p>Môn: {it.p.subjects.map((s) => `${s.subject} ${s.grade} (${s.fee}k)`).join("; ")}</p>
                  <p>Bằng cấp: {it.p.degree || "—"} {it.p.degreeFile && `(${it.p.degreeFile})`} • CCCD: {it.p.cccd}</p><p>Giới thiệu: {it.p.intro || "—"}</p></>}
                <div className="pa-mini">
                  <button className="o" onClick={() => setOpen(o ? null : it.key)}>{o ? "Thu gọn" : "Xem hồ sơ"}</button>
                  <button className="g" onClick={() => { decideTutor(admin, it.acc, true); re(); }}>Đồng ý</button>
                  <button className="r" onClick={() => rej((r) => decideTutor(admin, it.acc, false, r))}>Từ chối</button></div></>}
              {it.kind === "Lớp mới" && <>
                <strong>Yêu cầu Lớp mới: {it.c.subject}, {it.c.grade}</strong><p>Mã {it.c.id} • Học sinh: {it.c.student} • {it.c.mode}</p>
                {o && <><p>{it.c.perWeek} buổi/tuần • {it.c.minutes} phút/buổi • Gia sư chỉ định: {it.c.tutorId || "không"}</p>
                  <p>Mục tiêu: {it.c.goal || "—"}</p><p>Yêu cầu: {it.c.gender} • {it.c.tutorRole} {it.c.detail && `• ${it.c.detail}`}</p></>}
                <div className="pa-mini">
                  <button className="o" onClick={() => setOpen(o ? null : it.key)}>{o ? "Thu gọn" : "Chi tiết"}</button>
                  <button className="g" onClick={() => { decideClass(admin, it.c, true); re(); }}>Đồng ý</button>
                  <button className="r" onClick={() => rej((r) => decideClass(admin, it.c, false, r))}>Từ chối</button></div></>}
              {it.kind === "Nghỉ phép" && <>
                <strong>Đơn {it.l.type.toLowerCase()}: {it.acc?.name}</strong>
                <p>{it.l.type === "Xin nghỉ phép" ? `${fmtDate(it.l.from)} → ${fmtDate(it.l.to)}` : `Lớp ${it.l.classId}`} • {it.l.reason}</p>
                <div className="pa-mini">
                  <button className="g" onClick={() => { decideLeave(admin, it.acc, it.l, true); re(); }}>Đồng ý</button>
                  <button className="r" onClick={() => { decideLeave(admin, it.acc, it.l, false); re(); }}>Từ chối</button></div></>}
              {it.kind === "Rút tiền" && <>
                <strong>Lệnh rút {money(it.w.amount)} • {it.acc?.name}</strong>
                <p>{it.w.bank} • {it.w.acc} • {it.w.holder} • {it.w.status}</p>
                <div className="pa-mini">
                  {it.w.status === "Chờ phê duyệt" ? <>
                    <button className="g" onClick={() => { decideWithdraw(admin, it.acc, it.w, "Đang xử lý"); re(); }}>Đồng ý</button>
                    <button className="r" onClick={() => { decideWithdraw(admin, it.acc, it.w, "Từ chối"); re(); }}>Từ chối</button></> : <>
                    <button className="g" onClick={() => { decideWithdraw(admin, it.acc, it.w, "Thành công"); re(); }}>Đã chuyển tiền</button>
                    <button className="r" onClick={() => { decideWithdraw(admin, it.acc, it.w, "Thất bại"); re(); }}>Chuyển thất bại</button></>}</div></>}
            </div>
          );
        })}
        <Link className="pa-link" to="/admin/disputes">Khiếu nại & phản hồi →</Link>
      </div>
    </>
  );
}
