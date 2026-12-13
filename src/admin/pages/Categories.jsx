import { useState } from "react";
import { useAdmin } from "../AdminAuth.jsx";
import Head from "../Head.jsx";
import { SUBJECTS, GRADES } from "../../parents/data.js";
import { getCatalog, saveCore, saveExtra } from "../../parents/catalog.js";
import { logAct, can } from "../adminStore.js";

function ListEditor({ title, items, label, onAdd, onRemove, ph }) {
  const [v, setV] = useState("");
  return (
    <div className="pa-card">
      <strong>{title}</strong>
      <div className="pa-pills" style={{ flexWrap: "wrap", margin: "10px 0" }}>
        {items.map((it, i) => <button key={i} className="on" onClick={() => onRemove(i)} title="Bấm để xóa">{label(it)} ✕</button>)}
      </div>
      <div className="pa-add"><input value={v} placeholder={ph} onChange={(e) => setV(e.target.value)} /><button className="pa-btn sm" onClick={() => { if (v.trim()) { onAdd(v.trim()); setV(""); } }}>Thêm</button></div>
    </div>
  );
}

export default function Categories() {
  const { admin } = useAdmin();
  const cat = getCatalog();
  const [subjects, setSubjects] = useState(() => SUBJECTS.map((s) => ({ ...s })));
  const [grades, setGrades] = useState(() => [...GRADES]);
  const [areas, setAreas] = useState(cat.areas);
  const [levels, setLevels] = useState(cat.levels);
  const [fee, setFee] = useState({ min: cat.feeMin, max: cat.feeMax });
  const [msg, setMsg] = useState(null);
  const rm = (set) => (i) => set((l) => l.filter((_, j) => j !== i));
  if (!can(admin, "manage")) return <><Head title="Danh mục" /><div className="pa-body"><p className="pa-empty">Bạn không có quyền quản lý danh mục.</p></div></>;

  const save = () => {
    if (!subjects.length || !grades.length || !areas.length || !levels.length) return setMsg({ ok: false, text: "Mỗi danh mục cần có ít nhất 1 mục." });
    if (!(+fee.min > 0 && +fee.max > +fee.min)) return setMsg({ ok: false, text: "Khung học phí không hợp lệ (tối thiểu > 0 và nhỏ hơn tối đa)." });
    saveCore(subjects, grades); saveExtra({ areas, levels, feeMin: +fee.min, feeMax: +fee.max });
    logAct(admin, "Cập nhật danh mục hệ thống"); setMsg({ ok: true, text: "Đã lưu. Áp dụng ngay cho Phụ huynh và Gia sư." });
  };

  return (
    <>
      <Head title="Quản lý danh mục" />
      <div className="pa-body">
        <ListEditor title="Môn học" items={subjects} label={(s) => `${s.icon} ${s.key}`} ph="Tên môn (VD: Địa Lý)" onRemove={rm(setSubjects)} onAdd={(k) => setSubjects((l) => [...l, { key: k, icon: "📘" }])} />
        <ListEditor title="Cấp / Lớp" items={grades} label={(g) => g} ph="VD: Đại học" onRemove={rm(setGrades)} onAdd={(g) => setGrades((l) => [...l, g])} />
        <ListEditor title="Khu vực / Địa điểm" items={areas} label={(a) => a} ph="VD: Bình Dương" onRemove={rm(setAreas)} onAdd={(a) => setAreas((l) => [...l, a])} />
        <ListEditor title="Trình độ gia sư" items={levels} label={(a) => a} ph="VD: Thạc sĩ" onRemove={rm(setLevels)} onAdd={(a) => setLevels((l) => [...l, a])} />
        <div className="pa-card">
          <strong>Mức học phí đề xuất (nghìn đồng/buổi)</strong>
          <div className="pa-two" style={{ marginTop: 8 }}>
            <label className="pa-field">Tối thiểu<input type="number" value={fee.min} onChange={(e) => setFee({ ...fee, min: e.target.value })} /></label>
            <label className="pa-field">Tối đa<input type="number" value={fee.max} onChange={(e) => setFee({ ...fee, max: e.target.value })} /></label>
          </div>
        </div>
        {msg && <p className={msg.ok ? "pa-badge ok" : "pa-error"} style={{ display: "block", marginBottom: 8 }}>{msg.text}</p>}
        <button className="pa-btn" onClick={save}>Lưu danh mục</button>
      </div>
    </>
  );
}
