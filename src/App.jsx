import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import "./App.css";

const roles = [
  {
    icon: "🎓",
    title: "Phụ huynh / Học sinh",
    description: "Tìm kiếm gia sư phù hợp, đặt lịch học và theo dõi quá trình học tập.",
    path: "/parent",
    button: "Truy cập dành cho học sinh",
  },
  {
    icon: "👨‍🏫",
    title: "Gia sư",
    description: "Quản lý hồ sơ, tìm lớp dạy, sắp xếp lịch và theo dõi thu nhập.",
    path: "/tutor",
    button: "Truy cập dành cho gia sư",
  },
  {
    icon: "🛡️",
    title: "Quản trị viên",
    description: "Quản lý người dùng, duyệt hồ sơ gia sư và giám sát hoạt động hệ thống.",
    path: "/admin",
    button: "Truy cập quản trị",
  },
];

function Home() {
  return (
    <div className="home-page">
      <header className="navbar">
        <Link to="/" className="logo">
          <span className="logo-icon">G</span>
          <span>
            GiaSu<span className="logo-highlight">Connect</span>
          </span>
        </Link>

        <div className="nav-links">
          <a href="#features">Giới thiệu</a>
          <a href="#roles">Đối tượng sử dụng</a>
        </div>

        <a href="#roles" className="nav-button">
          Bắt đầu ngay
        </a>
      </header>

      <main>
        <section className="hero">
          <div className="hero-content">
            <span className="hero-label">NỀN TẢNG KẾT NỐI GIA SƯ</span>
            <h1>
              Kết nối tri thức,
              <br />
              <span>Kiến tạo tương lai</span>
            </h1>
            <p>
              Tìm kiếm gia sư chất lượng, quản lý lịch học và kết nối với
              những người đồng hành trong hành trình học tập.
            </p>
            <a href="#roles" className="primary-button">
              Khám phá nền tảng <span>→</span>
            </a>
          </div>

          <div className="hero-illustration">
            <div className="illustration-circle">📚</div>
            <div className="floating-card card-top">
              <span>⭐</span> Học tập hiệu quả
            </div>
            <div className="floating-card card-bottom">
              <span>✓</span> Gia sư phù hợp
            </div>
          </div>
        </section>

        <section className="roles-section" id="roles">
          <div className="section-heading">
            <span>THAM GIA CÙNG CHÚNG TÔI</span>
            <h2>Bạn sử dụng nền tảng với vai trò nào?</h2>
            <p>Chọn nhóm tài khoản phù hợp để tiếp tục.</p>
          </div>

          <div className="role-grid">
            {roles.map((role) => (
              <div className="role-card" key={role.path}>
                <div className="role-icon">{role.icon}</div>
                <h3>{role.title}</h3>
                <p>{role.description}</p>
                <Link to={role.path} className="role-link">
                  {role.button} <span>→</span>
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="features-section" id="features">
          <h2>Một nền tảng, nhiều tiện ích</h2>
          <div className="feature-grid">
            <div>
              🔎 <strong>Tìm kiếm gia sư</strong>
            </div>
            <div>
              📅 <strong>Quản lý lịch học</strong>
            </div>
            <div>
              💳 <strong>Theo dõi thanh toán</strong>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <p>© 2026 GiaSuConnect. Nền tảng kết nối gia sư và người học.</p>
      </footer>
    </div>
  );
}

function RolePage({ title, description }) {
  const navigate = useNavigate();

  return (
    <div className="role-placeholder">
      <div className="placeholder-card">
        <h1>{title}</h1>
        <p>{description}</p>
        <p>Chức năng của khu vực này sẽ được xây dựng ở các bước tiếp theo.</p>
        <button onClick={() => navigate("/")}>← Quay lại trang chủ</button>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route
          path="/parent"
          element={
            <RolePage
              title="Khu vực Phụ huynh / Học sinh"
              description="Chào mừng bạn đến với khu vực dành cho người học."
            />
          }
        />
        <Route
          path="/tutor"
          element={
            <RolePage
              title="Khu vực Gia sư"
              description="Quản lý hồ sơ và hoạt động giảng dạy của bạn."
            />
          }
        />
        <Route
          path="/admin"
          element={
            <RolePage
              title="Khu vực Quản trị viên"
              description="Khu vực quản lý và giám sát hệ thống."
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;