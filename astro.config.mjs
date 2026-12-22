import path from 'node:path';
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
          const contentDir = path.resolve('content');
          server.watcher.add(contentDir);
          server.watcher.on('change', (changed) => {
            const abs = path.resolve(changed);
            if (!abs.startsWith(contentDir)) return;
            const invalidateGraph = (graph) => {
              if (!graph) return;
              const byFile = graph.getModulesByFile?.(abs);
              if (byFile) {
                for (const mod of byFile) graph.invalidateModule(mod);
              }
              if (graph.idToModuleMap) {
                for (const [id, mod] of graph.idToModuleMap) {
                  if (id.includes(abs) || id.includes('astro:content')) {
                    graph.invalidateModule(mod);
                  }
                }
              }
            };
            invalidateGraph(server.moduleGraph);
            if (server.environments) {
              for (const env of Object.values(server.environments)) {
                invalidateGraph(env.moduleGraph);
              }
            }
            server.ws.send({ type: 'full-reload' });
          });
        },
      },
    ],
  },
});
