import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // './' — пути к файлам считаются от папки страницы, а не от корня сайта.
  // Без этого на GitHub Pages страница будет пустой
  base: './',
  // Собранная версия кладётся в папку docs, которая отправляется на GitHub
  build: {
    outDir: 'docs',
  },
});