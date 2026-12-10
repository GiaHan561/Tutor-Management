// Thông báo trong ứng dụng (giả lập bằng localStorage). Khi có backend: thay bằng API + WebSocket/Push.
import { store } from "./data.js";

const K = (phone) => `gs_notifs_${phone}`;
export const getNotifs = (phone) => store.read(K(phone), []);
export const unreadCount = (phone) => getNotifs(phone).filter((n) => !n.read).length;

export function notify(phone, title, text, link = "") {
  const n = { id: "TB" + Date.now().toString().slice(-7) + Math.floor(Math.random() * 90 + 10), title, text, link, at: Date.now(), read: false };
  store.write(K(phone), [n, ...getNotifs(phone)].slice(0, 100));
}
export const markRead = (phone, id) => store.write(K(phone), getNotifs(phone).map((n) => (n.id === id ? { ...n, read: true } : n)));
export const markAllRead = (phone) => store.write(K(phone), getNotifs(phone).map((n) => ({ ...n, read: true })));
export const removeNotif = (phone, id) => store.write(K(phone), getNotifs(phone).filter((n) => n.id !== id));
export const clearNotifs = (phone) => store.write(K(phone), []);

export function timeAgo(t) {
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return "Vừa xong";
  if (m < 60) return `${m} phút trước`;
  if (m < 1440) return `${Math.floor(m / 60)} giờ trước`;
  return new Date(t).toLocaleDateString("vi-VN");
}
