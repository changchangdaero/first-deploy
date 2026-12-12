// 프로젝트 상세 페이지: "/engineering/projects/[slug]". 메인과 같은 흰 종이·먹 디자인으로 프로젝트 하나를 자세히 보여줍니다.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import ProjectDetail from '@/components/engineering/ProjectDetail';
import Contact from '@/components/site/Contact';
import SiteRuntime from '@/components/site/SiteRuntime';
import TopBar from '@/components/site/TopBar';
import { getProject, projects } from '@/data/engineering/projects';

import 'highlight.js/styles/github.css';

type PageProps = {
  params: Promise<{ slug: string }>;
};

// 데이터에 없는 slug는 404로 보냅니다.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    return {};
  }

  return {
    title: project.title,
    description: project.summary,
    openGraph: { title: `${project.title} · 유창민`, description: project.summary },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    notFound();
  }

  return (
    <>
      <TopBar />
      <main className="detail-page">
        <div className="detail-wrap">
          <ProjectDetail project={project} />
        </div>
      </main>
      <Contact />
      <SiteRuntime page="detail" />
    </>
  );
}
