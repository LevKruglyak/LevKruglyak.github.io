import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import remarkMath from 'remark-math';
import remarkDirective from 'remark-directive';
import rehypeKatex from 'rehype-katex';
import remarkMathBoxes from './src/plugins/remark-math-boxes.mjs';

export default defineConfig({
  site: 'https://levkruglyak.github.io',
  build: {
    inlineStylesheets: 'always',
  },
  integrations: [mdx()],
  markdown: {
    remarkPlugins: [remarkMath, remarkDirective, remarkMathBoxes],
    rehypePlugins: [
      [
        rehypeKatex,
        {
          macros: {
            '\\R': '\\mathbb{R}',
            '\\C': '\\mathbb{C}',
            '\\N': '\\mathbb{N}',
            '\\Z': '\\mathbb{Z}',
            '\\norm': '\\left\\|#1\\right\\|',
            '\\abs': '\\left|#1\\right|',
          },
        },
      ],
    ],
    shikiConfig: {
      theme: 'github-light',
      wrap: false,
    },
  },
  vite: {
    plugins: [
      {
        name: 'watch-content-dir',
        configureServer(server) {
          server.watcher.add('content');
          server.watcher.on('change', (file) => {
            if (file.includes('/content/')) {
              server.ws.send({ type: 'full-reload' });
            }
          });
        },
      },
    ],
  },
});
