import SectionHeader from '@/components/SectionHeader';
import { engineeringSections as sections } from '@/data/engineering/sections';

export default function EngAwards() {
  return (
    <section id="awards" className="content-section" aria-labelledby="eng-awards-title">
      <SectionHeader
        eyebrow={sections.awards.eyebrow}
        title={sections.awards.title}
        titleId="eng-awards-title"
      />
      <div className="about-summary about-summary--no-image" data-reveal>
        <ul className="profile-list">
          {/* 오래된 순 정렬. 날짜가 같으면 적힌 순서를 그대로 둡니다. */}
          {[...sections.awards.items].sort((a, b) => a.date.localeCompare(b.date)).map((award) => (
            <li key={award.title} className="award-item">
              <div className="award-heading">
                <span>
                  {award.title} <strong>{award.prize}</strong>
                </span>
                <time className="award-date" dateTime={award.date}>
                  {award.date.replace('-', '.')}
                </time>
              </div>
              {award.description ? <p className="award-description">| {award.description}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
