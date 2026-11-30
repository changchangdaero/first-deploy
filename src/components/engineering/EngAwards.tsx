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
          {sections.awards.items.map((award) => (
            <li key={award.title}>
              <div>
                <strong>[{award.prize}]</strong> {award.title}
                <div>
                  {award.organizer} · <time dateTime={award.date}>{award.date.replace('-', '.')}</time>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
