import Link from "next/link";
import { loadArticles } from "@/lib/articles";
import { loadKeywordLog, logDate, readRanking } from "@/lib/keyword-log";
import type { TrendsFile } from "@/lib/trends";

/** 이번 순위를 첫 집계부터 쌓은 기록과 견줘 읽어 주는 칸(/rank). 숫자는 모두 집계 파일에서 온다. */
export function RankReading({ file }: { file: TrendsFile }) {
  const log = loadKeywordLog();
  const reading = readRanking(file, log);
  if (!reading) return null;
  const { top, topRecord, debuts, risers, field, regulars } = reading;
  // 최신순이라 처음 만난 글이 그 말을 다룬 가장 최근 글이다.
  const articles = loadArticles();
  const articleOf = (keyword: string) =>
    articles.find((article) => article.keywords.includes(keyword) || article.tags.includes(keyword));

  return (
    <section className="method rank-reading" aria-labelledby="reading-title">
      <h2 id="reading-title">이번 순위, 숫자로 읽기</h2>
      <ul>
        <li>
          1위는 <strong>{top.keyword}</strong>입니다.
          {top.mentions > 0 ? ` 커뮤니티 ${top.sources.length}곳의 인기 글 ${top.mentions}개 제목에 나왔습니다.` : ""}
          {topRecord && topRecord.runs > 1
            ? ` ${logDate(log.since)}부터 ${log.runs}번 센 동안 ${topRecord.runs}번 순위에 들었고, 1위는 ${topRecord.firsts === 1 ? "이번이 처음" : `${topRecord.firsts}번째`}입니다.`
            : topRecord
              ? " 순위에 든 것 자체가 처음입니다."
              : ""}
        </li>
        {debuts.length > 0 && (
          <li>
            순위에 처음 든 말: <strong>{debuts.join(", ")}</strong>
          </li>
        )}
        {risers.length > 0 && (
          <li>
            지난 집계보다 많이 오른 말:{" "}
            <strong>{risers.map((item) => `${item.keyword}(${item.delta}계단)`).join(", ")}</strong>
          </li>
        )}
        {field && field.count > 1 && (
          <li>
            분야별로는 {field.category} 쪽 말이 {field.total}개 가운데 {field.count}개로 가장 많습니다.
          </li>
        )}
      </ul>

      <h3>
        {logDate(log.since)}부터 가장 자주 오른 말 <small>집계 {log.runs}번</small>
      </h3>
      <ol className="rank-regulars">
        {regulars.map((record) => {
          const article = articleOf(record.keyword);
          return (
            <li key={record.keyword}>
              <strong>{record.keyword}</strong>
              <span>
                {record.runs}번 · 최고 {record.best}위{record.firsts > 0 ? ` · 1위 ${record.firsts}번` : ""}
              </span>
              {article && <Link href={`/magazine/${article.slug}`}>{article.title}</Link>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
