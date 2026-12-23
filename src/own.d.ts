// 이 PC에만 두는 이름표. 없거나 배포본이면 null이다(vite.config.js의 ownLore).
declare module 'virtual:own-lore' {
  const own: import('./lore').Lore | null;
  export default own;
}
