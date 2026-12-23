import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Article } from "./articles";
import { dateKey } from "./kst";
import { mainChart, type TrendCategory, type TrendKeyword, type TrendsFile } from "./trends";

/**
 * 키워드 순위의 누적 기록(data/keyword-log.json).
 * trends-history.json 은 최근 48회만 두므로, 첫 집계부터의 횟수·최고 순위는 여기에 쌓는다.
 * scripts/trends/run.ts 가 집계 때마다 addRun 으로 더하고, 사이트는 읽기만 한다. 전부 코드가 센 숫자다.
 */

export interface KeywordRecord {
  keyword: string;
  /** 기본 순위(민감 키워드를 뺀 순위)에 든 집계 횟수 */
  runs: number;
  /** 민감(정치·사건사고 등)으로 걸려 기본 순위에서 빠진 집계 횟수 */
  flagged: number;
  /** 가장 높았던 순위. 기본 순위에 든 적이 없으면 0 */
  best: number;
  /** 1위를 한 횟수 */
  firsts: number;
  /** 마지막으로 기본 순위에 든 집계 시각 ISO */
  lastAt: string;
}

export interface KeywordLog {
  /** 첫 집계·마지막 집계 시각 ISO */
  since: string;
  until: string;
  /** 더한 집계 횟수 */
  runs: number;
  keywords: KeywordRecord[];
}

export interface LogRun {
  generatedAt: string;
  /** rank 순서 */
  keywords: Array<{ keyword: string; sensitive?: boolean }>;
}

export const EMPTY_LOG: KeywordLog = { since: "", until: "", runs: 0, keywords: [] };

/** 집계 한 번을 더한 새 기록. 이미 더한 시각이면 그대로 돌려준다. */
export function addRun(log: KeywordLog, run: LogRun): KeywordLog {
  if (log.until && run.generatedAt <= log.until) return log;
  const records = new Map(log.keywords.map((record) => [record.keyword, record]));
  let rank = 0;
  for (const { keyword, sensitive } of run.keywords) {
    const old = records.get(keyword) ?? { keyword, runs: 0, flagged: 0, best: 0, firsts: 0, lastAt: "" };
    if (sensitive) {
      records.set(keyword, { ...old, flagged: old.flagged + 1 });
      continue;
    }
    rank += 1;
    records.set(keyword, {
      ...old,
      runs: old.runs + 1,
      best: old.best === 0 ? rank : Math.min(old.best, rank),
      firsts: old.firsts + (rank === 1 ? 1 : 0),
      lastAt: run.generatedAt,
    });
  }
  return {
    since: log.since || run.generatedAt,
    until: run.generatedAt,
    runs: log.runs + 1,
    keywords: [...records.values()].sort(
      (a, b) => b.runs - a.runs || a.best - b.best || a.keyword.localeCompare(b.keyword),
    ),
  };
}

/** 화면에 실을 수 있는 말: 기본 순위에 든 적이 있고, 민감으로 걸린 때가 더 많지 않은 것 */
function visible(record: KeywordRecord): boolean {
  return record.runs > 0 && record.flagged < record.runs;
}

export function loadKeywordLog(): KeywordLog {
  try {
    const parsed = JSON.parse(readFileSync(join(process.cwd(), "data", "keyword-log.json"), "utf-8")) as KeywordLog;
    return Array.isArray(parsed.keywords) ? parsed : EMPTY_LOG;
  } catch {
    return EMPTY_LOG;
  }
}

/** ISO → "12월 22일"(한국 시간) */
export function logDate(iso: string): string {
  const [, month, day] = dateKey(new Date(iso)).split("-");
  return `${Number(month)}월 ${Number(day)}일`;
}

/** 이보다 적게 오른 말은 우연에 가까워 글에 붙이지 않는다. */
const MIN_ARTICLE_RUNS = 3;

/** 글이 다룬 말(키워드 먼저, 그다음 태그) 가운데 순위 기록이 있는 것. */
export function recordsForArticle(article: Pick<Article, "keywords" | "tags">, log: KeywordLog, limit = 3): KeywordRecord[] {
  const byName = new Map(log.keywords.map((record) => [record.keyword, record]));
  const names = new Set([...article.keywords, ...article.tags].map((name) => name.trim()));
  return [...names]
    .flatMap((name) => byName.get(name) ?? [])
    .filter((record) => visible(record) && record.runs >= MIN_ARTICLE_RUNS)
    .slice(0, limit);
}

export interface RankReading {
  top: TrendKeyword;
  topRecord: KeywordRecord | undefined;
  /** 순위에 처음 든 말(누적 기록 기준) */
  debuts: string[];
  /** 지난 집계보다 가장 많이 오른 말 */
  risers: TrendKeyword[];
  /** 기본 순위에서 말이 가장 많은 분야("기타" 제외) */
  field: { category: TrendCategory; count: number; total: number } | undefined;
  /** 첫 집계부터 가장 자주 순위에 든 말 */
  regulars: KeywordRecord[];
}

/** 이번 순위를 누적 기록과 견줘 읽는다. 순위가 비었으면 null. */
export function readRanking(file: TrendsFile, log: KeywordLog): RankReading | null {
  const chart = mainChart(file, file.keywords.length);
  const top = chart[0];
  if (!top || log.runs === 0) return null;
  const records = new Map(log.keywords.map((record) => [record.keyword, record]));
  const counts = new Map<TrendCategory, number>();
  for (const item of chart) {
    if (item.category !== "기타") counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  }
  const [field] = [...counts].sort((a, b) => b[1] - a[1]);
  return {
    top,
    topRecord: records.get(top.keyword),
    debuts: chart
      .filter((item) => records.get(item.keyword)?.runs === 1 && records.get(item.keyword)?.flagged === 0)
      .slice(0, 5)
      .map((item) => item.keyword),
    risers: chart
      .filter((item) => (item.delta ?? 0) > 0)
      .sort((a, b) => (b.delta ?? 0) - (a.delta ?? 0))
      .slice(0, 3),
    field: field && { category: field[0], count: field[1], total: chart.length },
    regulars: log.keywords.filter(visible).slice(0, 10),
  };
}
