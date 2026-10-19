import {defineConfig} from 'vite';
export default defineConfig({base:'./',server:{watch:{ignored:/[\\/](?:release|verification|dist)(?:[\\/]|$)/}},build:{rollupOptions:{input:{main:'index.html',legacy:'legacy.html'}}}});
