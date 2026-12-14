// 머리줄: 메인에서는 첫 화면 위에 투명하게 떠 있다가 본문으로 내려오면 종이 바탕이 점묘로 차오릅니다.
// 다른 페이지(프로젝트 상세)에서는 처음부터 종이 바탕(solid)이고, 메뉴는 메인의 해당 갈래로 이동합니다.
import Link from 'next/link';

function MailIcon() {
  return (
    <svg className="sm" viewBox="0 0 9 7" width="18" height="14" aria-label="Contact" shapeRendering="crispEdges">
      <path fill="currentColor" d="M0 0h9v7H0zM1 1v5h7V1zM1 1h1v1H1zM2 2h1v1H2zM3 3h3v1H3zM6 2h1v1H6zM7 1h1v1H7z" />
    </svg>
  );
}

export default function TopBar({ home = false }: { home?: boolean }) {
  if (home) {
    return (
      <header className="topbar" id="topbar">
        <canvas className="bar-bg" id="barBg" aria-hidden="true" />
        <div className="wrap">
          <a className="brand head" href="#">유창민</a>
          <nav className="bar-nav mono" aria-label="주요 메뉴">
            <a href="#work" className="bar-tab" data-go="eng" aria-current="true"><span className="lg">Engineering</span><span className="sm">Eng</span></a>
            <a href="#work" className="bar-tab" data-go="lit"><span className="lg">Literature</span><span className="sm">Lit</span></a>
          </nav>
          <button type="button" className="bar-term mono" id="barTerm" aria-haspopup="dialog" aria-expanded="false" aria-controls="console" aria-label="터미널 열기" title="터미널 (`)">&gt;_</button>
          <a className="bar-contact mono" href="#contact"><span className="lg">Contact →</span><MailIcon /></a>
        </div>
      </header>
    );
  }

  return (
    <header className="topbar solid" id="topbar">
      <div className="wrap">
        <Link className="brand head" href="/">유창민</Link>
        <nav className="bar-nav mono" aria-label="주요 메뉴">
          <Link href="/#engineering" className="bar-tab" aria-current="true"><span className="lg">Engineering</span><span className="sm">Eng</span></Link>
          <Link href="/#literature" className="bar-tab"><span className="lg">Literature</span><span className="sm">Lit</span></Link>
        </nav>
        <a className="bar-contact mono" href="#contact"><span className="lg">Contact →</span><MailIcon /></a>
      </div>
    </header>
  );
}
