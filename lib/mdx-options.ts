import type { DefaultMDXOptions } from 'fumadocs-mdx/config';
import remarkGfm from 'remark-gfm';
import path from 'node:path';
import { remarkGitChangelog, type GitChangelogOptions } from 'fumadocs-page-history/remark';
import { buildAuthorMappings } from './people.js';
import { remarkSearchAnchors } from './remark-search-anchors.mjs';
import { remarkImageZoom } from './remark-image-zoom.mjs';
import { remarkLLMMedia } from './remark-llm-media.mjs';

export const historyOptions = {
  repository: { url: 'https://github.com/WHUDAYS/WHUDAYS.github.io' },
  authorMappings: buildAuthorMappings(),
  // Vue → React rewrites can fall below Git's default rename threshold.
  getHistoryPaths: (sourcePath) => sourcePath.startsWith('docs/') && sourcePath.endsWith('.mdx')
    ? [sourcePath.replace(/\.mdx$/, '.md')]
    : [],
  filter: (filePath) => filePath !== path.resolve('docs/index.mdx'),
  display: {
    locale: 'zh-CN',
    displayAuthorsInsideCommitLine: true,
  },
} satisfies GitChangelogOptions;

// Collection options in lib/source.ts, not the global config: the MDX loader only
// recompiles pages for changes to files imported from the collection's module.
export const mdxOptions = {
  remarkPlugins: (plugins) => {
    const configured = [...plugins];
    const index = configured.findIndex((plugin) => plugin === remarkGfm);
    if (index >= 0) configured[index] = [remarkGfm, { singleTilde: false }];
    // Assign card/content targets and exclude hidden lists before indexing.
    return [remarkSearchAnchors, remarkImageZoom, remarkLLMMedia, ...configured, [remarkGitChangelog, historyOptions]];
  },
  // Keep archive URLs stable; no runtime image service or remote build fetches.
  remarkImageOptions: false,
  rehypeCodeOptions: { themes: { light: 'github-light', dark: 'github-dark' } },
} satisfies DefaultMDXOptions;
