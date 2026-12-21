/// <reference types="vite/client" />
declare module '*?worker&inline' { const W: new () => Worker; export default W; }
declare const __APP_VERSION__: string;
