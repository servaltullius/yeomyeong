/** 소리 파일 목록. vite.config.js의 reels()가 만든다. */
declare module 'virtual:reels' {
  /** from과 to가 있으면 url이 가리키는 묶음에서 그 구간이 이 파일이다. */
  const reels: Readonly<Record<string, { url: string; from?: number; to?: number }>>;
  export default reels;
}
