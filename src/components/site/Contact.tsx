// 연락: 편지 점묘 + 메일 주소 + 복사 버튼, 맨 아래 줄에 저작권·한국 시각·맨 위로.
// 복사·시계·맨 위로는 SiteRuntime이 붙입니다.
import { MAIL } from '@/data/site';

export default function Contact() {
  return (
    <footer className="contact" id="contact">
      <div className="wrap">
        <a className="letter-link" href={`mailto:${MAIL}`} aria-label="메일 쓰기">
          <canvas className="art art-lg" data-art="letter" data-dark="1" aria-hidden="true" />
        </a>
        <div className="label mono">Contact</div>
        <div className="mail-line">
          <a className="mail head" href={`mailto:${MAIL}`}>{MAIL}</a>
          <span className="mail-caret" aria-hidden="true" />
        </div>
        <div className="mail-tools mono">
          <button type="button" className="copy" id="copyMail" data-mail={MAIL}>copy</button>
          <span className="sep sm-only" aria-hidden="true">·</span>
          <a className="write sm-only" href={`mailto:${MAIL}`}>메일 쓰기 →</a>
          <span className="copy-msg" id="copyMsg" aria-live="polite" />
        </div>
        <div className="foot mono">
          <span>© {new Date().getFullYear()} 유창민</span>
          <span className="built" id="clock" suppressHydrationWarning>--.-- --- · --:--</span>
          <a className="to-top" href="#">↑ Top</a>
        </div>
      </div>
    </footer>
  );
}
