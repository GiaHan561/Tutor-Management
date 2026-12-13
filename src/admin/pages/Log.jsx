import { useAdmin } from "../AdminAuth.jsx";
import Head from "../Head.jsx";
import { getLog, can } from "../adminStore.js";

export default function Log() {
  const { admin } = useAdmin();
  if (!can(admin, "super")) return <><Head title="Nhật ký" to="/admin/account" /><div className="pa-body"><p className="pa-empty">Chỉ Super Admin xem được nhật ký.</p></div></>;
  const list = getLog();
  return (
    <>
      <Head title="Nhật ký hoạt động" to="/admin/account" />
      <div className="pa-body">
        {list.length === 0 && <p className="pa-empty">Chưa có hoạt động nào.</p>}
        {list.map((l) => <div className="pa-card" key={l.id}><strong>{l.admin}</strong><p>{l.text}</p><small style={{ color: "#94a3b8" }}>{new Date(l.at).toLocaleString("vi-VN")}</small></div>)}
      </div>
    </>
  );
}
