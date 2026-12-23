import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "소개와 편집 원칙",
  description: `${BRAND.name}(${BRAND.domain})가 무엇을 싣고, 글과 순위를 어떻게 만드는지 적었습니다.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <main id="main" className="page doc">
      <header className="page-head">
        <p className="eyebrow">ABOUT</p>
        <h1>소개와 편집 원칙</h1>
      </header>

      <h2>무엇을 하는 곳인가</h2>
      <p>
        {BRAND.name}({BRAND.domain})는 세 가지를 한곳에 모읍니다. 남자 커뮤니티에서 지금 가장 많이 나오는 말의 순위, 앞으로
        30일 동안 열리는 경기·출시·발표 일정, 그리고 근거를 밝힌 매거진입니다.
      </p>

      <h2>키워드 순위는 어떻게 만드나</h2>
      <p>
        공개된 커뮤니티 인기 글 목록에서 제목과 조회·추천 수만 읽어, 어떤 말이 얼마나 자주 나오는지 셉니다. 글
        본문과 댓글은 가져오지 않습니다. 순위에 보이는 대표 글은 제목과 원문 링크뿐이고, 글의 내용과 권리는 원
        작성자와 해당 커뮤니티에 있습니다. 정치·사건사고 키워드는 기본 순위에서 빼고 이름과 숫자만 따로 둡니다.
        자세한 방법은 <Link href="/rank">순위 페이지</Link> 아래에 있습니다.
      </p>

      <h2>일정은 어디서 오나</h2>
      <p>
        리그와 주최 단체, 제조사가 공개한 일정을 모읍니다. 시각은 모두 한국 시간입니다. 주최 측 사정으로 일정이
        바뀔 수 있으니 예매나 시청 전에는 공식 공지를 한 번 더 확인해 주세요.
      </p>

      <h2>매거진 글은 어떤 기준으로 싣나</h2>
      <p>
        글마다 아래에 근거로 쓴 자료를 모두 적습니다. 발행 전에 자동 검사로 분량, 근거 개수와 출처, 금지 주제, 문장
        규칙을 확인하고, 검사에서 떨어진 글은 싣지 않습니다. 글에 나온 말이 키워드 순위에 오른 적이 있으면 직접 센
        기록을 글 끝에 붙입니다.
      </p>
      <ul>
        <li>숫자·날짜·인용은 주최 단체, 제조사, 통계 기관, 통신사 같은 출처에서 확인한 것만 씁니다.</li>
        <li>확인되지 않은 소문은 사실처럼 쓰지 않습니다.</li>
        <li>도박을 권하는 내용, 성인물, 특정 집단을 깎아내리는 글, 투자 권유와 의료 조언은 싣지 않습니다.</li>
        <li>정당이나 정치인을 편드는 글은 쓰지 않습니다.</li>
      </ul>

      <h2>틀린 곳을 찾았다면</h2>
      {BRAND.contactEmail ? (
        <p>
          <a href={`mailto:${BRAND.contactEmail}`}>{BRAND.contactEmail}</a>로 글 주소와 틀린 부분을 보내 주세요.
          확인되면 글을 고치고, 고친 날짜와 내용을 글 끝에 적습니다. 순위에 걸린 대표 글의 삭제 요청, 사진의 권리
          문의도 같은 주소로 받습니다.
        </p>
      ) : (
        <p>문의 주소를 준비하고 있습니다. 주소가 정해지면 이 자리에 적겠습니다.</p>
      )}

      <h2>광고</h2>
      <p>
        이 사이트는 광고 수익으로 운영합니다. 광고는 ‘광고’라고 표시된 자리에만 나오고, 글의 내용과 순위에는
        영향을 주지 않습니다. 광고와 쿠키에 관한 내용은 <Link href="/privacy">개인정보 처리방침</Link>에 있습니다.
      </p>
    </main>
  );
}
