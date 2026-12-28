import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins:[react()], base:'/fichavet/', server:{proxy:{'/fichavet/api':{target:'http://127.0.0.1:4020',changeOrigin:true}}} });
