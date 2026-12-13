import { createContext, useContext, useState } from "react";
import { store } from "../parents/data.js";
import { admins } from "./adminStore.js";

const Ctx = createContext(null);
export const useAdmin = () => useContext(Ctx);

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(() => { const s = store.read("gs_asession", null); return s ? admins().find((a) => a.id === s.id) || null : null; });
  const login = (a) => { store.write("gs_asession", { id: a.id }); setAdmin(a); };
  const logout = () => { localStorage.removeItem("gs_asession"); setAdmin(null); };
  const reload = () => setAdmin(admins().find((a) => a.id === admin?.id) || null);
  return <Ctx.Provider value={{ admin, login, logout, reload }}>{children}</Ctx.Provider>;
}
