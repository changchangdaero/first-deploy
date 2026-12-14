// 메인 한 페이지의 본문: 첫 화면(3D) → 점묘 경계 → 갈래 탭 → Engineering / Literature → 터미널.
// 움직임(3D, 카드 넘기기, 타이핑, 점묘 그림, 터미널 등)은 SiteRuntime이 이 마크업 위에 붙입니다.
import Image from 'next/image';
import Link from 'next/link';

import { ACTIVITIES, AWARDS, BOOKS, ENG, LINKS, LIT, PROJECTS, STACK } from '@/data/site';

const pad2 = (n: number) => String(n).padStart(2, '0');

function Hero() {
  return (
    <section className="hero" aria-label="소개">
      <canvas id="tri" aria-hidden="true" />
      <button className="skip mono" id="skip" type="button">건너뛰기 ›</button>
      <div className="hero-copy pre" id="heroCopy">
        <div className="wrap">
          <p className="kicker mono" lang="en">Changmin.dev</p>
          <h1 className="head">유창민</h1>
          <p className="lead">공학 × 문학</p>
          <div className="branches">
            <a className="branch" href="#work" data-go="eng"><span className="k">Engineering</span><span className="s mono">DevOps · AI</span></a>
            <a className="branch" href="#work" data-go="lit"><span className="k">Literature</span><span className="s mono">Prose · Poetry</span></a>
          </div>
        </div>
      </div>
      <div className="hero-meta mono" id="heroMeta"><span id="metaText">drag to move</span></div>
    </section>
  );
}

function EngPanel({ detailSlugs }: { detailSlugs: Set<string> }) {
  return (
    <div className="panel" id="panel-eng" role="tabpanel" aria-labelledby="tab-eng">
      <div className="wrap">
        <section className="row">
          <div className="label mono"><b>01</b>소개</div>
          <div>
            <p className="statement" data-type="eng">{ENG.statement}</p>
            <ul className="facts">
              {ENG.facts.map((f) => (
                <li key={f.text}>
                  <span>{f.text}{f.keep && <span className="nw">{f.keep}</span>}</span>
                </li>
              ))}
            </ul>
            <div className="links mono"><a href={LINKS.github} target="_blank" rel="noopener">GitHub ↗</a></div>
          </div>
        </section>

        <section className="row">
          <div className="label mono"><b>02</b>프로젝트<canvas className="art" data-art="board" aria-hidden="true" /></div>
          <div className="carousel" role="region" aria-roledescription="carousel" aria-label="프로젝트">
            <div className="cr-top">
              <span className="cr-count mono"><b id="crNow">01</b> / <span id="crTotal">{pad2(PROJECTS.length)}</span></span>
              <div className="cr-nav">
                <button type="button" id="crPrev" aria-label="이전 프로젝트">◀</button>
                <button type="button" id="crNext" aria-label="다음 프로젝트">▶</button>
              </div>
            </div>
            <ol className="cr-stage" id="projects" tabIndex={0} aria-label="프로젝트 카드. 좌우 화살표 키나 끌어서 넘기기">
              {PROJECTS.map((p, i) => (
                <li className="card" key={p.slug} aria-roledescription="slide" aria-label={`${i + 1} / ${PROJECTS.length}: ${p.title}`}>
                  <div className="shot">
                    <span className={`pv-img${p.fit === 'contain' ? ' contain' : ''}`}>
                      <Image src={p.image} alt={`${p.title} ${p.preview}`} fill sizes="(max-width: 720px) 80vw, 340px" draggable={false} unoptimized={p.image.endsWith('.svg')} priority={i === 0} />
                    </span>
                  </div>
                  <div className="body">
                    <div className="meta mono">
                      <span>{p.category} · {p.preview}</span>
                      {p.wip ? <span className="wip">진행 중</span> : <span>{p.status}</span>}
                    </div>
                    <h3>{p.title}</h3>
                    <p>{p.summary}</p>
                    <span className="stk mono">{p.stack}</span>
                    {detailSlugs.has(p.slug) && (
                      <Link className="more mono" href={`/engineering/projects/${p.slug}`}>자세히 보기 →</Link>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <div className="cr-index mono" id="crIndex" aria-label="프로젝트 바로가기">
              {PROJECTS.map((p, i) => (
                <button type="button" data-i={i} key={p.slug}>{p.short}</button>
              ))}
            </div>
          </div>
        </section>

        <section className="row">
          <div className="label mono"><b>03</b>기술</div>
          <dl className="stack" id="stack">
            {STACK.map(([group, items]) => [
              <dt className="mono" key={`${group}-t`}>{group}</dt>,
              <dd key={`${group}-d`}>
                {items.map(([key, name, brand, fg]) => (
                  <span
                    className="badge"
                    data-ic={key}
                    key={key}
                    style={{ '--brand': brand, ...(fg ? { '--brand-fg': fg } : {}) } as React.CSSProperties}
                  >
                    <i aria-hidden="true" />{name}
                  </span>
                ))}
              </dd>,
            ])}
          </dl>
        </section>

        <section className="row">
          <div className="label mono"><b>04</b>수상<canvas className="art" data-art="medal" aria-hidden="true" /></div>
          <ol className="awards">
            {AWARDS.map((a) => (
              <li className="award" key={a.title}>
                <span className="d mono">{a.date}</span>
                <span className="t">{a.title}</span>
                <span className="p mono">{a.prize}</span>
                <span className="x">{a.desc}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="row">
          <div className="label mono"><b>05</b>GitHub</div>
          <div className="gh">
            <div className="gh-top mono">
              <a href={LINKS.github} target="_blank" rel="noopener">@changchangdaero</a>
              <span id="ghTotal">기록을 불러오는 중</span>
            </div>
            <div className="gh-scroll" id="ghScroll">
              <div className="gh-months mono" id="ghMonths" />
              <canvas id="ghGrid" aria-label="최근 1년 GitHub 기여 기록" role="img" />
            </div>
            <div className="gh-foot mono">
              <span id="ghTip">칸에 마우스를 올리면 날짜와 기여 수가 보입니다.</span>
              <span className="gh-legend">적음 <canvas id="ghLegend" aria-hidden="true" /> 많음</span>
            </div>
          </div>
        </section>

        <section className="row">
          <div className="label mono"><b>06</b>운영 중<canvas className="art" data-art="monitor" aria-hidden="true" /></div>
          <div>
            <div className="status">
              <div className="stat"><div className="k mono"><span className="dot" />현재 접속</div><div className="v" id="sNow">-</div></div>
              <div className="stat"><div className="k mono">오늘 / 총 방문</div><div className="v"><span id="sToday">-</span> <small>/ <span id="sTotal">-</span></small></div></div>
              <div className="stat"><div className="k mono">응답 시간</div><div className="v"><span id="sLat">-</span><small> ms</small></div></div>
              <div className="stat">
                <div className="k mono">마지막 배포</div>
                <div className="v v-deploy"><span id="sDeploy">-</span><br /><small id="sCommit" /></div>
              </div>
              <div className="chart">
                <canvas id="spark" aria-label="최근 24시간 방문 그래프" />
                <div className="axis mono"><span>24시간 전</span><span>지금</span></div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function LitPanel() {
  // 틀은 EngPanel과 같음: 왼쪽 작은 이름표(+점묘 그림) / 오른쪽 본문
  return (
    <div className="panel lit" id="panel-lit" role="tabpanel" aria-labelledby="tab-lit" hidden>
      <div className="wrap">
        <section className="row">
          <div className="label mono"><b>01</b>소개<canvas className="art" data-art="lamp" aria-hidden="true" /></div>
          <div>
            <p className="statement" data-type="lit">{LIT.statement}</p>
            <ul className="facts">
              {LIT.facts.map((f, i) => (
                <li key={i}>
                  <span>{f.text}{f.keep && <span className="nw">{f.keep}</span>}</span>
                </li>
              ))}
            </ul>
            <div className="links mono">
              <a href={LINKS.brunch} target="_blank" rel="noopener">Brunch ↗</a>
              <a href={LINKS.instagram} target="_blank" rel="noopener">Instagram ↗</a>
            </div>
          </div>
        </section>

        <section className="row">
          <div className="label mono"><b>02</b>책</div>
          <div className="books">
            {BOOKS.map((b) => (
              <a className={`book${b.own ? ' own' : ''}`} href={b.href} target="_blank" rel="noopener" key={b.title}>
                <div className="cover"><Image src={b.cover} alt={`${b.title} 표지`} fill sizes="(max-width: 760px) 30vw, 260px" /></div>
                <div className="t">{b.title}</div>
                <div className="m"><span className="m-full">{b.meta}</span><span className="m-short">{b.short}</span></div>
                <span className="r mono">교보문고 ↗</span>
              </a>
            ))}
          </div>
        </section>

        <section className="row">
          <div className="label mono"><b>03</b>활동<canvas className="art" data-art="book" aria-hidden="true" /></div>
          <ol className="awards">
            {ACTIVITIES.map((a, i) => (
              <li className="award act" key={a.text}>
                <button className="act-btn" type="button" aria-expanded="false" aria-controls={`act-poster-${i}`}>
                  <span className="d mono">{a.year}</span>
                  <span className="t">{a.text}</span>
                  <span className="k mono">포스터</span>
                </button>
                <div className="act-poster" id={`act-poster-${i}`}>
                  <Image src={a.poster.src} alt={`${a.text} 포스터`} width={a.poster.w} height={a.poster.h} sizes="(max-width: 760px) 320px, 220px" />
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

function Console() {
  return (
    <div className="console" id="console" role="dialog" aria-modal="false" aria-label="터미널" hidden>
      <div className="term">
        <div className="term-bar mono">
          <span><span className="pu">guest@changmin.dev</span>: <span className="pp">~</span> <span className="hint">명령어를 누르거나 직접 입력하세요</span></span>
          <button type="button" className="term-x" id="termClose" aria-label="터미널 닫기"><span className="esc-k">esc </span>✕</button>
        </div>
        <div className="chips" id="chips" />
        <div className="term-out" id="termOut" aria-live="polite" />
        <form className="term-in" id="termForm">
          <span><span className="pu">guest@changmin.dev</span>:<span className="pp">~</span>$</span>
          <input id="termIn" autoComplete="off" spellCheck={false} aria-label="명령어 입력" placeholder="help" />
        </form>
      </div>
    </div>
  );
}

export default function HomeBody({ detailSlugs }: { detailSlugs: string[] }) {
  const slugs = new Set(detailSlugs);
  return (
    <>
      <Hero />
      <div id="fade" aria-hidden="true" />
      <main id="work">
        <div className="tabs">
          <div className="wrap" role="tablist" aria-label="갈래">
            <button className="tab" role="tab" id="tab-eng" aria-controls="panel-eng" aria-selected="true" data-go="eng" aria-label="Engineering" title="Engineering">
              <canvas className="ico" data-ico="laptop" aria-hidden="true" />
            </button>
            <button className="tab" role="tab" id="tab-lit" aria-controls="panel-lit" aria-selected="false" data-go="lit" aria-label="Literature" title="Literature">
              <canvas className="ico" data-ico="book" aria-hidden="true" />
            </button>
            <span className="tab-ink" id="tabInk" aria-hidden="true" />
          </div>
        </div>
        <EngPanel detailSlugs={slugs} />
        <LitPanel />
      </main>
      <Console />
    </>
  );
}
