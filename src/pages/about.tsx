import type {ReactNode} from 'react';
import {useState} from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import styles from './about.module.css';

type ProjectCategory = 'all' | 'admin' | 'workflow' | 'mobile';

type SkillGroup = {title: string; description: string; skills: string[]};
type Experience = {
  period: string;
  company: string;
  role: string;
  summary: string;
  contributions: string[];
};
type Project = {
  name: string;
  scope: string;
  categories: Exclude<ProjectCategory, 'all'>[];
  featured?: boolean;
  stack: string[];
  description: string;
  contribution: string;
};

const facts = [
  {label: '专注方向', value: '企业信息化 / Web 前端'},
  {label: '从业经验', value: '4 年前端开发经验'},
  {label: '交付形态', value: '管理系统 / 小程序 / 移动端'},
  {label: '工程协作', value: 'Git / Code Review / CI/CD'},
];

const projectFilters: Array<{id: ProjectCategory; label: string}> = [
  {id: 'all', label: '全部项目'},
  {id: 'admin', label: 'Web 后台'},
  {id: 'workflow', label: '流程建模'},
  {id: 'mobile', label: '移动端'},
];

const projects: Project[] = [
  {
    name: '信息化平台',
    scope: '企业信息采集、管理与数据统计',
    categories: ['admin', 'workflow'],
    featured: true,
    stack: ['Vue 3', 'Element Plus', 'BPMN', 'UnoCSS'],
    description: '基于开源后台管理系统进行二次开发，面向持续变化的企业业务场景。',
    contribution:
      '梳理并规划业务流程，使用 BPMN 推动流程自动化；完成定制化界面和稳定的数据交互，并参与系统集成与性能瓶颈攻关。',
  },
  {
    name: 'ERP 管理系统',
    scope: '供应链、采购与库存管理',
    categories: ['admin', 'workflow'],
    featured: true,
    stack: ['Vue 3', 'Element Plus', 'BPMN'],
    description: '服务企业内部资源管理、数据分析与实时业务信息查询。',
    contribution:
      '负责核心模块的需求分析、架构规划与模块设计，处理技术选型、组件集成、性能优化与生产问题定位。',
  },
  {
    name: '智能收发卡管理后台系统',
    scope: '收发卡流程与后台管理',
    categories: ['admin'],
    stack: ['Vue 3', 'Element Plus'],
    description: '基于开源后台管理系统进行二次开发，聚焦高效、可维护的后台能力。',
    contribution:
      '规划架构与模块开发，建立代码规范与质量保障方式，并持续优化关键模块的性能和响应速度。',
  },
  {
    name: '信息化平台 App',
    scope: '移动端信息采集与作业票管理',
    categories: ['mobile'],
    stack: ['uni-app', 'JSBridge'],
    description: '面向登录、信息采集、信息管理及数据统计的移动端应用。',
    contribution: '参与混合开发场景下的功能交付，保障移动端与业务平台的使用衔接。',
  },
];

const experiences: Experience[] = [
  {
    period: '2025.03 - 至今',
    company: '杭州健景科技有限公司',
    role: '前端开发工程师',
    summary: '负责公司医疗业务后台系统与钉钉小程序的日常研发、迭代升级与稳定维护。',
    contributions: [
      '负责钉钉小程序的功能迭代、交互优化与日常线上维护，保障多端业务稳定运行。',
      '负责医疗后台系统的功能更新、页面维护与问题排查，持续提升系统可用性与使用体验。',
    ],
  },
  {
    period: '2023.06 - 2025.03',
    company: '宁波文钥科技有限公司',
    role: '前端开发工程师',
    summary: '负责企业信息化产品的前端架构、技术选型与持续迭代。',
    contributions: [
      '参与前端架构设计与技术选型，保障系统的稳定性和可扩展性。',
      '通过代码评审和规范化协作提升代码质量、可读性与可维护性。',
      '围绕加载速度、资源压缩与缓存策略进行性能优化，改善使用体验。',
    ],
  },
  {
    period: '2022.06 - 2023.06',
    company: '中兴软件技术（南昌）有限公司',
    role: '开发组组员',
    summary: '参与管理平台与微信小程序开发，完成界面、接口和发布闭环。',
    contributions: [
      '根据 UI 设计完成前端页面与交互实现，并通过 Axios 完成数据联调。',
      '处理代码优化、资源压缩和懒加载，提升平台页面加载速度。',
      '参与微信小程序的设计、开发与发布，熟悉端侧开发流程。',
    ],
  },
];

const skillGroups: SkillGroup[] = [
  {
    title: '界面与框架',
    description: '以可维护的组件边界和一致的交互完成业务界面交付。',
    skills: ['HTML5', 'CSS3', 'JavaScript', 'Vue 2 / 3', 'React', 'Element Plus'],
  },
  {
    title: '工程与质量',
    description: '从构建、规范到代码评审，持续处理稳定性和性能问题。',
    skills: ['Vite', 'Webpack', 'Babel', 'SWC', 'ESLint', 'Prettier', 'Git', 'CI/CD'],
  },
  {
    title: '多端与业务',
    description: '面向企业流程、后台系统与移动场景，完成稳定的数据交互。',
    skills: ['uni-app', '微信小程序', '钉钉小程序', 'BPMN', 'Tailwind CSS', 'UnoCSS', 'Node.js'],
  },
  {
    title: 'AI 工程与提效',
    description: '将 Prompt 规范、自定义 Skill 与 MCP 融入组件开发、样式还原、类型对齐与代码重构流程。',
    skills: ['Prompt 工程', 'Agent Skills', 'MCP', 'AG-UI / SSE', 'AI Coding 工作流', 'SpecKit'],
  },
];

const education = [
  {period: '2023.04 - 2025.07', school: '南昌航空大学', major: '软件工程'},
  {period: '2019.09 - 2022.07', school: '江西应用工程职业学院', major: '物联网应用技术'},
];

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

export default function About(): ReactNode {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>('all');

  const visibleProjects =
    activeFilter === 'all'
      ? projects
      : projects.filter((project) => project.categories.includes(activeFilter));

  return (
    <Layout
      title="关于我"
      description="周癸（苏木），前端开发工程师。专注企业信息化产品、业务流程与多端交付。">
      <main className={styles.page}>
        {/* 1. 刊头与事实索引带 */}
        <header className={styles.masthead} aria-labelledby="about-heading">
          <div className={styles.container}>
            <div className={styles.identityRow}>
              <div className={styles.nameBlock}>
                <h1 id="about-heading">
                  周癸<span className={styles.penName}> / 苏木</span>
                </h1>
                <p className={styles.tagline}>
                  前端开发工程师，把复杂企业业务沉淀为稳定、清晰的使用体验。
                </p>
              </div>
              <div className={styles.introNote}>
                <p>
                  平时主要围绕 Vue 生态、业务流程建模与多端交付做工程落地，也在博客里持续记录开源项目拆解、AI 工程实践和日常技术手记。
                </p>
                <a
                  href="https://github.com/znakoa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.inlineAction}>
                  访问 GitHub 主页 <Arrow diagonal />
                </a>
              </div>
            </div>

            <dl className={styles.factsStrip} aria-label="基本信息摘要">
              {facts.map((item) => (
                <div key={item.label} className={styles.factCell}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </header>

        {/* 2. 技术能力：2×2 开放式排版栅格 */}
        <section className={styles.skillsBand} aria-labelledby="skills-title">
          <div className={styles.container}>
            <h2 id="skills-title">技术能力</h2>
            <div className={styles.skillsGrid}>
              {skillGroups.map((group) => (
                <article key={group.title} className={styles.skillCol}>
                  <h3>{group.title}</h3>
                  <p className={styles.skillDesc}>{group.description}</p>
                  <p className={styles.skillItems}>{group.skills.join(' · ')}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. 工作经历：全幅深植物墨绿反白通栏 */}
        <section className={styles.experienceBand} aria-labelledby="experience-title">
          <div className={styles.container}>
            <div className={styles.experienceHeader}>
              <h2 id="experience-title">工作经历</h2>
              <p>从管理平台与小程序交付，到负责企业信息化产品前端架构与性能优化。</p>
            </div>

            <div className={styles.experienceGrid}>
              {experiences.map((exp, idx) => (
                <article
                  key={exp.period}
                  className={idx === 0 ? styles.experienceCurrent : styles.experienceItem}>
                  <div className={styles.experienceTop}>
                    <span className={styles.experiencePeriod}>{exp.period}</span>
                    <span className={styles.experienceRole}>{exp.role}</span>
                  </div>
                  <h3>{exp.company}</h3>
                  <p className={styles.experienceSummary}>{exp.summary}</p>
                  {exp.contributions.length > 0 && (
                    <ul className={styles.experienceList}>
                      {exp.contributions.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. 核心项目：带联动分段筛选的 2 列作品集 */}
        <section className={styles.projectsBand} aria-labelledby="projects-title">
          <div className={styles.container}>
            <div className={styles.bandHeader}>
              <div>
                <h2 id="projects-title">项目经历</h2>
                <p className={styles.bandDesc}>覆盖后台系统、流程引擎与移动混合应用的实际交付。</p>
              </div>

              <div className={styles.segmented} role="tablist" aria-label="按项目类型筛选">
                {projectFilters.map((filter) => {
                  const selected = activeFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      className={selected ? styles.segmentActive : styles.segment}
                      onClick={() => setActiveFilter(filter.id)}>
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={styles.projectGrid}>
              {visibleProjects.map((project) => (
                <article
                  key={project.name}
                  className={project.featured ? styles.projectCardFeatured : styles.projectCard}>
                  <div className={styles.projectTop}>
                    <h3>{project.name}</h3>
                    <span className={styles.projectScope}>{project.scope}</span>
                  </div>
                  <p className={styles.projectText}>{project.description}</p>
                  <p className={styles.projectText}>{project.contribution}</p>
                  <p className={styles.projectStack}>{project.stack.join(' · ')}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. 教育背景与延伸阅读 */}
        <section className={styles.closingBand} aria-labelledby="education-title">
          <div className={styles.container}>
            <div className={styles.closingGrid}>
              <div>
                <h2 id="education-title">教育经历</h2>
                <div className={styles.educationList}>
                  {education.map((item) => (
                    <article key={item.period} className={styles.educationItem}>
                      <div className={styles.educationHead}>
                        <h3>{item.school}</h3>
                        <span>{item.period}</span>
                      </div>
                      <p>{item.major}</p>
                    </article>
                  ))}
                </div>
              </div>

              <div className={styles.continueCard}>
                <h2>继续看看</h2>
                <p>如果想了解我最近的思考和折腾，可以去翻翻日常随记或技术笔记。</p>
                <div className={styles.continueLinks}>
                  <Link to="/blog">
                    日常随记 <Arrow />
                  </Link>
                  <Link to="/docs">
                    技术笔记 <Arrow />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}
