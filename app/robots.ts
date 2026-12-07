import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/brand";

/**
 * 크롤러가 볼 필요 없는 주소는 막아 새 사이트의 크롤링 몫을 글 본문에 쓰게 한다.
 * - `?_rsc=`: 링크를 미리 불러올 때 Next.js가 받는 화면 데이터. 같은 페이지의 다른 모양일 뿐이다.
 * - 방문 통계(Vercel Web Analytics) 스크립트·신호 주소. 버셀이 정한 기본 경로를 그대로 읽는다.
 * /alerts는 막지 않는다. 페이지 안의 noindex를 구글이 읽어야 검색에서 빠지기 때문이다.
 */
function analyticsPath(): string[] {
  const base = process.env.NEXT_PUBLIC_VERCEL_OBSERVABILITY_BASEPATH?.replace(/\/$/, "");
  return base && base.startsWith("/") ? [`${base}/`] : [];
}

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/*?_rsc=", "/*&_rsc=", ...analyticsPath()],
      },
    ],
    // 전체 사이트맵과, 최근 48시간 글만 담은 뉴스 사이트맵
    sitemap: [absoluteUrl("/sitemap.xml"), absoluteUrl("/news-sitemap.xml")],
  };
}
