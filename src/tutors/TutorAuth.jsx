import { createContext, useContext, useState } from "react";
import { store } from "../parents/data.js";
import { registerTutor, loginTutor } from "./tutorStore.js";

const Ctx = createContext(null);
export const useTutor = () => useContext(Ctx);

// Xác thực giả lập bằng localStorage. Khi có backend sẽ thay bằng gọi API + JWT.
export function TutorProvider({ children }) {
  const [user, setUser] = useState(() => store.read("gs_tsession", null));
  const login = (email, pw) => {
    const r = loginTutor(email, pw);
    if (r.error) return r.error;
    store.write("gs_tsession", r.user); setUser(r.user); return null;
  };
  const logout = () => { localStorage.removeItem("gs_tsession"); setUser(null); };
  return <Ctx.Provider value={{ user, register: registerTutor, login, logout }}>{children}</Ctx.Provider>;
}
