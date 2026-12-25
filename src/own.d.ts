// 이 PC에만 두는 이름표. 없거나 배포본이면 null이다(vite.config.js의 ownLore).
declare module 'virtual:own-lore' {
  const own: Readonly<Record<import('./core/tongue').Tongue, import('./lore').Lore>> | null;
  export default own;
}

/** 제목의 글자를 그린 글꼴의 주소. */
declare module 'virtual:title-face' {
  const url: string;
  export default url;
}
