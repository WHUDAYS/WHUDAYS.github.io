import { defineDocs } from 'fumadocs-mdx/macro';
import { applyMdxPreset } from 'fumadocs-mdx/config';
import { loader } from 'fumadocs-core/source';
import { pageSchema } from 'fumadocs-core/source/schema';
import { gitChangelogSchema } from 'fumadocs-page-history/schema';
import { z } from 'zod';
import { mdxOptions } from './mdx-options';

const docs = defineDocs({
  dir: 'docs',
  meta: { files: ['**/meta.json'] },
  docs: {
    files: ['**/*.mdx'],
    async: false,
    lastModified: true,
    mdxOptions: applyMdxPreset(mdxOptions),
    postprocess: {
      includeProcessedMarkdown: {
        output: 'function',
        filterElement(node) {
          if (node.data && 'searchExcluded' in node.data && node.data.searchExcluded) return false;
          if (node.type === 'mdxFlowExpression' || node.type === 'mdxTextExpression') return false;
          if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
            if (['History', 'GitContributors', 'link', 'style', 'script'].includes(node.name ?? '')) return false;
            if (['div', 'span', 'center', 'p'].includes(node.name ?? '')) return 'children-only';
          }
          return true;
        },
      },
    },
    schema: pageSchema.extend({
      // Fumadocs MDX 16 makes `title` optional; this site requires it in frontmatter.
      title: z.string().min(1),
      description: z.string().min(10),
      layout: z.string().optional(),
      sidebar: z.boolean().optional(),
      outline: z.union([z.boolean(), z.number(), z.array(z.number()), z.string()]).optional(),
      hero: z.any().optional(),
      features: z.array(z.any()).optional(),
    }).extend(gitChangelogSchema.shape).passthrough(),
  },
});

export const source = loader({
  baseUrl: '/',
  source: docs.toFumadocsSource(),
});

export function getCanonicalPath(path: string) {
  return '/' + path.replace(/index\.mdx?$/, '').replace(/\.mdx?$/, '');
}

export function getMarkdownPath(path: string) {
  return `/markdown${getCanonicalPath(path).replace(/\/$/, '') || '/index'}.txt`;
}

export function getOGImagePath(path: string) {
  return `/og${getCanonicalPath(path).replace(/\/$/, '') || '/index'}.png`;
}
