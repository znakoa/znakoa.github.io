import type {Plugin} from '@docusaurus/types';

type BlogContent = {
  blogPosts: Array<{
    metadata: {
      title: string;
      description: string;
      date: Date | string;
      permalink: string;
      unlisted?: boolean;
      frontMatter: {draft?: boolean};
    };
  }>;
};

type DocsContent = {
  loadedVersions?: Array<{
    docs: Array<{
      id: string;
      title: string;
      description: string;
      permalink: string;
      unlisted?: boolean;
      draft?: boolean;
    }>;
  }>;
};

const CURATED_DOC_IDS = [
  'handbooks/chunked-upload',
  'handbooks/javascript-core',
  'handbooks/browser-core',
  'handbooks/http-network',
  'handbooks/ai-engineering',
  'reference/gitorder',
];

/** Reuse normalized blog posts and curated docs metadata from Docusaurus plugins. */
export default function homePosts(): Plugin {
  return {
    name: 'personal-blog-home',
    allContentLoaded({allContent, actions}) {
      const blog = allContent['docusaurus-plugin-content-blog']?.default as BlogContent | undefined;
      const posts = (blog?.blogPosts ?? [])
        .map(({metadata}) => metadata)
        .filter((post) => !post.unlisted && !post.frontMatter.draft)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .map((post) => ({
          title: post.title,
          description: post.description,
          date: new Date(post.date).toISOString().slice(0, 10),
          to: post.permalink,
        }));

      const docsContent = allContent['docusaurus-plugin-content-docs']?.default as DocsContent | undefined;
      const allDocs = (docsContent?.loadedVersions?.[0]?.docs ?? []).filter(
        (doc) => !doc.unlisted && !doc.draft,
      );
      const docById = new Map(allDocs.map((doc) => [doc.id, doc]));
      const notes = CURATED_DOC_IDS
        .map((id) => docById.get(id))
        .filter((doc): doc is NonNullable<typeof doc> => Boolean(doc))
        .map((doc) => ({
          title: doc.title,
          to: doc.permalink,
        }));

      actions.setGlobalData({posts, notes});
    },
  };
}
