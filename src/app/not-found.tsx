// 없는 페이지(404): 첫 화면과 같은 밤색 바탕에 짧게.
import Link from 'next/link';

export const metadata = { title: '없는 페이지' };

export default function NotFound() {
  return (
    <main className="nf">
      <div className="nf-box">
        <p className="nf-code mono">404</p>
        <h1 className="head">없는 페이지입니다.</h1>
        <p>주소가 바뀌었거나 지워졌습니다.</p>
        <Link className="branch" href="/"><span className="k">처음으로</span><span className="s mono">Changmin.dev</span></Link>
      </div>
    </main>
  );
}
