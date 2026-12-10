import { badgeCls } from "../bookings.js";

export default function ClassCard({ c, children }) {
  return (
    <div className="pa-card pa-class">
      <div className="pa-class-top">
        <strong>{c.subject} - {c.grade}</strong>
        <span className={"pa-badge " + badgeCls(c.status)}>{c.status}</span>
      </div>
      <p>Mã lớp: {c.id} • Ngày tạo: {c.createdAt}</p>
      <p>Học sinh: {c.student}</p>
      <p>{c.perWeek} buổi/tuần • {c.minutes} phút/buổi • {c.mode}</p>
      {c.tutorId && <p>Gia sư chỉ định: ID {c.tutorId}</p>}
      {children}
    </div>
  );
}
