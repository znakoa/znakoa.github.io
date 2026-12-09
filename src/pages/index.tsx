import type {ReactNode} from 'react';
import {useEffect, useState} from 'react';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import Layout from '@theme/Layout';
import styles from './index.module.css';

type Post = {title: string; description: string; date: string; to: string};
type Note = {title: string; to: string};

function Arrow({diagonal = false}: {diagonal?: boolean}) {
  return (
    <svg
      className={styles.arrow}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true">
      {diagonal ? <path d="M5 19 19 5M5 5h14v14" /> : <path d="M4 12h16m-6-6 6 6-6 6" />}
    </svg>
  );
}

function PostDate({date}: {date: string}) {
  return <time dateTime={date}>{date.replaceAll('-', '.')}</time>;
}

function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 560);
    window.addEventListener('scroll', onScroll, {passive: true});
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      className={styles.scrollTop}
      hidden={!visible}
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
            ? 'instant'
            : 'smooth',
        })
      }
      aria-label="回到顶部"
      title="回到顶部">
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true">
        <path d="M12 20V4m-7 7 7-7 7 7" />
      </svg>
    </button>
  );
}

export default function Home(): ReactNode {
  const {posts, notes} = usePluginData('personal-blog-home') as {
    posts: Post[];
    notes: Note[];
  };

  const leadPost = posts[0];
  const recentPosts = posts.slice(1, 5);

  return (
    <Layout
      title="苏木的个人博客"
      description="你好，我是苏木，一名前端开发者。平时在这里记录开源项目拆解、AI 工程实践，也整理工作里沉淀的技术笔记。">
      <main className={styles.page}>
        <div className={styles.container}>
          <header className={styles.masthead} aria-labelledby="home-title">
            <h1 id="home-title">
              写代码，也记日常<span className={styles.fullStop}>。</span>
            </h1>
            <div className={styles.mastheadMeta}>
              <p>
                你好，我是<Link to="/about" className={styles.authorInline}>苏木</Link>，一名前端开发者。平时在这里记录开源项目拆解、AI 工程实践，也整理工作里沉淀的技术笔记。
              </p>
            </div>
          </header>

          <div className={styles.readingLayout}>
            <section className={styles.writing} id="writing" aria-labelledby="writing-title">
              <div className={styles.sectionHead}>
                <h2 id="writing-title" className={styles.serifHeading}>最近写下</h2>
                <Link to="/blog" className={styles.quietLink}>
                  所有文章 <Arrow />
                </Link>
              </div>

              {leadPost && (
                <article className={styles.leadPost} aria-labelledby="lead-post-title">
                  <div className={styles.postMeta}>
                    <PostDate date={leadPost.date} />
                    <span>最新一篇</span>
                  </div>
                  <h3 id="lead-post-title">
                    <Link to={leadPost.to}>{leadPost.title}</Link>
                  </h3>
                  <p>{leadPost.description}</p>
                  <Link
                    to={leadPost.to}
                    className={styles.readLink}
                    aria-label={`阅读全文：${leadPost.title}`}>
                    阅读全文 <Arrow />
                  </Link>
                </article>
              )}

              {recentPosts.length > 0 ? (
                <div className={styles.postList}>
                  {recentPosts.map((post) => (
                    <article className={styles.post} key={post.to}>
                      <div className={styles.postMeta}>
                        <PostDate date={post.date} />
                      </div>
                      <h3>
                        <Link to={post.to}>{post.title}</Link>
                      </h3>
                      <p>{post.description}</p>
                      <Link
                        to={post.to}
                        className={styles.readLink}
                        aria-label={`继续阅读：${post.title}`}>
                        继续阅读 <Arrow />
                      </Link>
                    </article>
                  ))}
                </div>
              ) : (
                !leadPost && <p className={styles.empty}>新的文字还在酝酿，可以先翻翻旁边的技术笔记。</p>
              )}

              <Link to="/blog/archive" className={styles.archiveLink}>
                沿着时间，翻翻过去的文章 <Arrow />
              </Link>
            </section>

            <aside className={styles.sidebar} aria-label="技术笔记与关于">
              <section className={styles.notes} aria-labelledby="notes-title">
                <div className={styles.sidebarHead}>
                  <h2 id="notes-title">技术笔记</h2>
                  <Link to="/docs" className={styles.quietLink}>
                    全部 <Arrow />
                  </Link>
                </div>
                <p className={styles.sidebarIntro}>
                  前端核心原理、面试复盘与实战方案，按主题收在一起，写代码时随时回来翻。
                </p>
                {notes.length > 0 && (
                  <ul className={styles.noteList}>
                    {notes.map((note) => (
                      <li key={note.to}>
                        <Link to={note.to}>
                          <span>{note.title}</span>
                          <Arrow />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className={styles.colophon} aria-labelledby="colophon-title">
                <h2 id="colophon-title">关于这里</h2>
                <p className={styles.sidebarIntro}>
                  这里既是个人博客，也是长期维护的技术手记。遇到好用的开源工具、踩过的工程坑，都会趁热写下来留作参考。
                </p>
                <div className={styles.colophonLinks}>
                  <Link to="/about" className={styles.quietLink}>
                    认识作者 <Arrow diagonal />
                  </Link>
                  <Link to="/blog/archive" className={styles.quietLink}>
                    时间归档 <Arrow />
                  </Link>
                </div>
              </section>
            </aside>
          </div>

          <div className={styles.signoff}>
            <p className={styles.serifHeading}>谢谢你读到这里。</p>
            <span>下次见，苏木</span>
          </div>
        </div>
        <ScrollToTop />
      </main>
    </Layout>
  );
}
