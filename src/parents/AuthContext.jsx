import { createContext, useContext, useState } from "react";
import { store } from "./data.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// Xác thực giả lập bằng localStorage. Khi có backend sẽ thay bằng gọi API + JWT.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => store.read("gs_session", null));

  const register = ({ name, phone, password, role }) => {
    const users = store.read("gs_users", []);
    if (users.some((u) => u.phone === phone)) return "Số điện thoại này đã được đăng ký.";
    store.write("gs_users", [...users, { name, phone, password, role, at: Date.now() }]);
    return null;
  };

  const login = (phone, password) => {
    const found = store.read("gs_users", []).find((u) => u.phone === phone && u.password === password);
    if (!found) return "Số điện thoại hoặc mật khẩu không đúng.";
    if (store.read("gs_locked", []).includes("p:" + found.phone)) return "Tài khoản đã bị khóa. Vui lòng liên hệ hỗ trợ.";
    const session = { name: found.name, phone: found.phone, role: found.role };
    store.write("gs_session", session);
    setUser(session);
    return null;
  };

  const logout = () => {
    localStorage.removeItem("gs_session");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, register, login, logout }}>{children}</AuthContext.Provider>;
}
