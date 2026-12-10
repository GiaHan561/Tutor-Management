// Dữ liệu mẫu + hàm lưu trữ localStorage (tạm thời, chưa có backend)
export const SUBJECTS = [
  { key: "Toán", icon: "➗" },
  { key: "Ngữ Văn", icon: "📖" },
  { key: "Ngoại Ngữ", icon: "🌐" },
  { key: "Vật Lý", icon: "⚛️" },
  { key: "Hóa Học", icon: "🧪" },
  { key: "Sinh Học", icon: "🌱" },
  { key: "Lịch Sử", icon: "🏛️" },
  { key: "Tin Học", icon: "💻" },
];

export const GRADES = Array.from({ length: 12 }, (_, i) => `Lớp ${i + 1}`);

export const TUTORS = [
  { id: 4, name: "Nguyễn Minh Anh", school: "Học viện PTIT", subject: "Toán", area: "TP HCM", gender: "Nữ", role: "Sinh viên năm 4", modes: "Online, tại nhà", fee: 150, rating: 4.8, intro: "Mình dạy Toán THCS - THPT, ưu tiên giúp học sinh hiểu bản chất thay vì học thuộc công thức." },
  { id: 6, name: "Trần Quốc Bảo", school: "ĐH Thương mại", subject: "Ngoại Ngữ", area: "Hà Nội", gender: "Nam", role: "Giáo viên", modes: "Online", fee: 200, rating: 4.9, intro: "5 năm kinh nghiệm luyện IELTS và tiếng Anh giao tiếp, giáo án được cá nhân hóa theo từng học viên." },
  { id: 1105, name: "Võ Quốc Trung", school: "Học viện PTIT", subject: "Toán", area: "TP HCM", gender: "Nam", role: "Sinh viên năm 3", modes: "Online, tại nhà", fee: 120, rating: 4.6, intro: "Sinh viên năm 3 PTIT, đạt giải Khuyến khích Toán cấp thành phố. Dạy kiên nhẫn, chú trọng rèn tư duy giải bài." },
  { id: 9, name: "Lê Thu Hà", school: "ĐH Sư phạm TP.HCM", subject: "Ngữ Văn", area: "TP HCM", gender: "Nữ", role: "Giáo viên", modes: "Tại nhà", fee: 180, rating: 4.7, intro: "Giáo viên Ngữ Văn THPT, có kinh nghiệm ôn thi vào lớp 10 và thi tốt nghiệp." },
  { id: 12, name: "Phạm Đức Long", school: "ĐH Bách Khoa", subject: "Vật Lý", area: "TP HCM", gender: "Nam", role: "Sinh viên năm 4", modes: "Online, tại nhà", fee: 140, rating: 4.5, intro: "Dạy Vật Lý 10-12, nhiều bài tập ví dụ thực tế giúp học sinh dễ hình dung." },
  { id: 15, name: "Hoàng Thảo Vy", school: "ĐH Khoa học Tự nhiên", subject: "Hóa Học", area: "Hà Nội", gender: "Nữ", role: "Sinh viên năm 3", modes: "Online", fee: 130, rating: 4.4, intro: "Chuyên Hóa 8-12, có sẵn bộ đề tự soạn bám sát chương trình mới." },
];

export const REVIEWS = [
  { user: "Phụ huynh bé Minh", stars: 5, text: "Thầy dạy dễ hiểu, con tiến bộ rõ sau một tháng." },
  { user: "Học sinh lớp 11", stars: 5, text: "Giải thích chi tiết, luôn đến đúng giờ." },
  { user: "Phụ huynh bé An", stars: 4, text: "Nhiệt tình, mong có thêm bài tập về nhà." },
];

const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export const store = { read, write };
export const getClasses = (phone) => read(`gs_classes_${phone}`, []);
export const addClass = (phone, cls) => {
  const list = getClasses(phone);
  const item = { ...cls, id: `LH${Date.now().toString().slice(-6)}`, createdAt: new Date().toLocaleDateString("vi-VN"), status: "Chờ duyệt" };
  write(`gs_classes_${phone}`, [item, ...list]);
  return item;
};
export const getStudents = (phone) => read(`gs_students_${phone}`, []);
export const addStudent = (phone, name) => {
  const list = getStudents(phone);
  if (!list.includes(name)) write(`gs_students_${phone}`, [...list, name]);
};

// Gia sư đăng ký & được duyệt từ luồng Gia sư
read("gs_tutors_pub", []).forEach((t) => TUTORS.push(t));