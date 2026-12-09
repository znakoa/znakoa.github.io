import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import type {ArchiveBlogPost, Props} from '@theme/BlogArchivePage';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

type YearGroup = {
  year: string;
  posts: ArchiveBlogPost[];
};

function Arrow({reverse = false}: {reverse?: boolean}) {
  return (
    <svg
      className={reverse ? styles.arrowReverse : styles.arrow}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      {reverse ? (
        <path d="M20 12H4m6-6-6 6 6 6" />
      ) : (
        <path d="M4 12h16m-6-6 6 6-6 6" />
      )}
    </svg>
  );
}

function formatMonthDay(dateStr: string): string {
  const iso = new Date(dateStr).toISOString().slice(5, 10);
  return iso.replace('-', '.');
}

function groupPostsByYear(blogPosts: readonly ArchiveBlogPost[]): YearGroup[] {
  const sorted = [...blogPosts].sort(
    (a, b) => new Date(b.metadata.date).getTime() - new Date(a.metadata.date).getTime(),
  );

  const byYear = new Map<string, ArchiveBlogPost[]>();
  for (const post of sorted) {
    const year = new Date(post.metadata.date).toISOString().slice(0, 4);
    const list = byYear.get(year) ?? [];
    list.push(post);
    byYear.set(year, list);
  }

  return Array.from(byYear, ([year, posts]) => ({year, posts}));
}

export default function BlogArchive({archive}: Props): ReactNode {
  const years = groupPostsByYear(archive.blogPosts);
  const totalPosts = archive.blogPosts.length;
  const latestYear = years[0]?.year;
  const earliestYear = years[years.length - 1]?.year;

  const summaryText =
    totalPosts > 0 && latestYear && earliestYear
      ? latestYear === earliestYear
        ? `按时间记录的所有日常随记与技术短文，共 ${totalPosts} 篇（${latestYear} 年）。`
        : `按时间记录的所有日常随记与技术短文，共 ${totalPosts} 篇，跨越 ${earliestYear} 至 ${latestYear} 年。`
      : '按时间记录的所有日常随记与技术短文。';

  return (
    <Layout title="文章归档" description={summaryText}>
      <main className={styles.page}>
          <div className={styles.container}>
            <header className={styles.masthead} aria-labelledby="archive-title">
              <div className={styles.mastheadMain}>
                <Heading as="h1" id="archive-title">
                  文章归档
                </Heading>
                <p className={styles.summary}>{summaryText}</p>
              </div>

              {years.length > 1 && (
                <nav className={styles.yearJump} aria-label="按年份跳转">
                  {years.map((group) => (
                    <a key={group.year} href={`#year-${group.year}`}>
                      {group.year}
                    </a>
                  ))}
                </nav>
              )}
            </header>

            {years.length > 0 ? (
              <div className={styles.ledger}>
                {years.map((group) => (
                  <section
                    key={group.year}
                    id={`year-${group.year}`}
                    className={styles.yearSection}
                    aria-labelledby={`heading-${group.year}`}>
                    <div className={styles.yearAside}>
                      <Heading as="h2" id={`heading-${group.year}`} className={styles.yearTitle}>
                        {group.year}
                      </Heading>
                      <span className={styles.yearCount}>{group.posts.length} 篇</span>
                    </div>

                    <ul className={styles.postList}>
                      {group.posts.map((post) => (
                        <li key={post.metadata.permalink} className={styles.postItem}>
                          <Link to={post.metadata.permalink} className={styles.postRow}>
                            <time dateTime={post.metadata.date} className={styles.postDate}>
                              {formatMonthDay(post.metadata.date)}
                            </time>
                            <span className={styles.postTitle}>{post.metadata.title}</span>
                            <Arrow />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
            ) : (
              <p className={styles.empty}>暂时还没有归档文章。</p>
            )}

            <div className={styles.footerNav}>
              <Link to="/blog" className={styles.backLink}>
                <Arrow reverse /> 返回日常随记
              </Link>
            </div>
          </div>
      </main>
    </Layout>
  );
}
