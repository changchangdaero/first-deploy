// 메인: 사이트 전체가 이 한 페이지입니다. 첫 화면(공학 × 문학) → Engineering / Literature → 연락.
import Contact from '@/components/site/Contact';
import HomeBody from '@/components/site/HomeBody';
import SiteRuntime from '@/components/site/SiteRuntime';
import TopBar from '@/components/site/TopBar';
import { projects } from '@/data/engineering/projects';
import { GITHUB_REPO } from '@/data/site';

// 터미널 git log: 이 저장소의 최근 커밋 5개. 한 시간마다 새로 받아 옵니다.
export const revalidate = 3600;

async function recentCommits() {
  try {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/commits?per_page=5`, {
      headers: { Accept: 'application/vnd.github+json' },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { sha: string; commit: { message: string } }[];
    return data.map((c) => ({ sha: c.sha.slice(0, 7), message: c.commit.message.split('\n')[0] }));
  } catch {
    return [];
  }
}

const SHOW_DETAIL_LINKS = false;

export default async function Home() {
  const commits = await recentCommits();
  // 상세 페이지를 다듬는 동안 카드와 터미널의 '자세히 보기' 링크를 끕니다. 다시 열 때 true로 바꾸면 됩니다.
  const detailSlugs = SHOW_DETAIL_LINKS ? projects.map((p) => p.slug) : [];

  return (
    <>
      <TopBar home />
      <HomeBody detailSlugs={detailSlugs} />
      <Contact />
      <SiteRuntime page="home" commits={commits} detailSlugs={detailSlugs} />
    </>
  );
}
