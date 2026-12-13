// Danh mục do Quản trị viên cấu hình (môn học, lớp, khu vực, trình độ, khung học phí)
import { store, SUBJECTS, GRADES } from "./data.js";

const DEF = { areas: ["TP HCM", "Hà Nội", "Đà Nẵng", "Khánh Hòa", "Cần Thơ", "Hải Phòng", "Khác"], levels: ["Sinh viên", "Giáo viên", "Chuyên gia"], feeMin: 50, feeMax: 1000 };
export const getCatalog = () => ({ ...DEF, ...store.read("gs_cat_extra", {}) });
export const saveExtra = (patch) => store.write("gs_cat_extra", { ...store.read("gs_cat_extra", {}), ...patch });
export function applyCore() { // áp dụng trực tiếp vào mảng SUBJECTS/GRADES mà cả hai luồng đang dùng
  const c = store.read("gs_cat", null);
  if (c) { SUBJECTS.splice(0, SUBJECTS.length, ...c.subjects); GRADES.splice(0, GRADES.length, ...c.grades); }
}
export function saveCore(subjects, grades) { store.write("gs_cat", { subjects, grades }); applyCore(); }
applyCore();
