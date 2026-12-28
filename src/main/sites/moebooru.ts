import type { HttpClient } from '@main/network/http';
import type { ParsedQuery } from '@main/sites/query';
import type { SiteId } from '@shared/constants';
import { AppErrorException, createAppError } from '@shared/errors';
import {
  isTagType,
  type Post,
  type PostPage,
  type Rating,
  type SearchCursor,
  type TagSuggestion,
  type TagType,
  tagTypeFromCode
} from '@shared/models';
import { buildRankingPath, type RankingPeriod, rankingSupportsPaging } from '@shared/rankings';
import { siteBaseUrl } from '@shared/sites';
import { z } from 'zod';

/** 06 §2：limit 最大 100 */
export const MOEBOORU_PAGE_LIMIT = 100;

/** 02 §3 / 03 §5.1：联想每次最多 10 条 */
export const MOEBOORU_TAG_LIMIT = 10;

const RATING_MAP: Record<string, Rating> = {
  s: 'safe',
  q: 'questionable',
  e: 'explicit'
};

/** 只声明适配器真正消费的字段，其余响应字段由 zod 忽略 */
const RawPostSchema = z.object({
  id: z.number(),
  md5: z.string(),
  rating: z.string(),
  score: z.number(),
  tags: z.string(),
  file_url: z.string(),
  jpeg_url: z.string().nullish(),
  jpeg_file_size: z.number().nullish(),
  sample_url: z.string(),
  preview_url: z.string(),
  width: z.number(),
  height: z.number(),
  file_size: z.number(),
  created_at: z.number(),
  status: z.string(),
  source: z.string().nullish(),
  /** 07 DR-144：上传者用户名，站点可能返回 null */
  author: z.string().nullish()
});

type RawPost = z.infer<typeof RawPostSchema>;

const PostsSchema = z.array(RawPostSchema);

/** 07 DR-144：`api_version=2&include_tags=1` 时响应为 { posts, tags }，tags 是本页标签名→类型 */
const PostsEnvelopeSchema = z.object({
  posts: PostsSchema,
  tags: z.record(z.string()).nullish()
});

interface ParsedPosts {
  posts: RawPost[];
  tagTypes: Map<string, TagType>;
  /** 响应是否为新版包裹结构；false 表示站点不支持 api_version=2 */
  version2: boolean;
}

/** 06 §4：只声明联想展示需要的字段，`type` 为整数 */
const RawTagSchema = z.object({
  id: z.number(),
  name: z.string(),
  count: z.number(),
  type: z.number()
});

const TagsSchema = z.array(RawTagSchema);

const parseError = (detail: string): AppErrorException =>
  new AppErrorException(createAppError('PARSE', '站点返回数据结构异常', { detail }));

function parseJson(body: string): unknown {
  try {
    return JSON.parse(body);
  } catch (error) {
    throw parseError(error instanceof Error ? error.message : String(error));
  }
}

/** 07 DR-144：把响应里的标签类型表转为 Map，未知类型按 general 处理（06 §4） */
function toTagTypeMap(raw: Record<string, string> | null | undefined): Map<string, TagType> {
  const map = new Map<string, TagType>();
  if (raw === null || raw === undefined) return map;
  for (const [name, type] of Object.entries(raw)) {
    map.set(name, isTagType(type) ? type : 'general');
  }
  return map;
}

const parseBody = (body: string): ParsedPosts => {
  const json = parseJson(body);
  const envelope = PostsEnvelopeSchema.safeParse(json);
  if (envelope.success) {
    return {
      posts: envelope.data.posts,
      tagTypes: toTagTypeMap(envelope.data.tags),
      version2: true
    };
  }

  const list = PostsSchema.safeParse(json);
  if (list.success) return { posts: list.data, tagTypes: new Map(), version2: false };

  throw parseError(list.error.issues.map((issue) => issue.message).join('; '));
};

const parseTagBody = (body: string): z.infer<typeof RawTagSchema>[] => {
  const parsed = TagsSchema.safeParse(parseJson(body));
  if (!parsed.success) {
    throw parseError(parsed.error.issues.map((issue) => issue.message).join('; '));
  }
  return parsed.data;
};

const normalizePost = (
  raw: RawPost,
  site: SiteId,
  tagTypes: ReadonlyMap<string, TagType>
): Post => {
  // 06 §3 归一化规则 1：rating 单字符映射为全称
  const rating = RATING_MAP[raw.rating];
  if (rating === undefined) throw parseError(`post ${raw.id} 的 rating 未知：${raw.rating}`);

  const post: Post = {
    site,
    id: raw.id,
    md5: raw.md5,
    previewUrl: raw.preview_url,
    sampleUrl: raw.sample_url,
    fileUrl: raw.file_url,
    jpegUrl: raw.jpeg_url ?? '',
    jpegFileSize: raw.jpeg_file_size ?? 0,
    width: raw.width,
    height: raw.height,
    fileSize: raw.file_size,
    rating,
    score: raw.score,
    // 07 DR-144：api_version=2 的 tags 表提供类型；旧通道没有类型时按 general 处理（03 §5.2）
    tags: raw.tags
      .split(/\s+/)
      .filter((name) => name !== '')
      .map((name) => ({ name, type: tagTypes.get(name) ?? 'general' })),
    // 06 §3 归一化规则 2：created_at 为 epoch 秒，×1000 得到毫秒
    createdAt: raw.created_at * 1000
  };
  if (typeof raw.source === 'string') post.source = raw.source;
  // 07 DR-144：author 是上传者用户名，空串与 null 都不写入
  const uploader = raw.author?.trim();
  if (uploader !== undefined && uploader !== '') post.uploader = uploader;
  return post;
};

/**
 * 03 §5.3：用解析结果里的 `raw` 原文拼 tags，避免重排用户查询；
 * id: 游标追加在后，保持服务端“相对上次结果继续取”的语义。
 */
export function buildTags(query: ParsedQuery, cursor?: SearchCursor): string {
  const cursorTag = cursor !== undefined && 'lastId' in cursor ? `id:${cursor.lastId}` : '';
  return [query.raw, cursorTag].filter((part) => part !== '').join(' ');
}

/** 07 DR-144：请求新版响应以附带本页 tag 类型表 */
const TAG_TYPES_QUERY = 'api_version=2&include_tags=1';

// 只缓存成功返回的首页列表，网络连接、验证和超时均沿用站点默认行为。
const RANKING_CACHE_MS = 5 * 60_000;
const RANKING_CACHE_LIMIT = 12;

export function buildSearchPath(
  query: ParsedQuery,
  cursor: SearchCursor | undefined,
  limit: number
): string {
  const params: string[] = [];
  const tags = buildTags(query, cursor);
  if (tags !== '') params.push(`tags=${encodeURIComponent(tags)}`);
  params.push(`limit=${limit}`);
  // id: 游标本身就是第一页的本地游标，不再叠加页码（06 §5）
  if (cursor === undefined || 'page' in cursor) {
    params.push(`page=${cursor === undefined ? 1 : cursor.page}`);
  }
  params.push(TAG_TYPES_QUERY);
  return `/post.json?${params.join('&')}`;
}

export interface MoebooruAdapterOptions {
  site: SiteId;
  client: HttpClient;
  /** 默认取 `siteBaseUrl`，便于本地 mock 或单测替换 */
  baseUrl?: string;
  pageLimit?: number;
}

export interface MoebooruAdapter {
  readonly id: SiteId;
  readonly baseUrl: string;
  search(query: ParsedQuery, cursor?: SearchCursor): Promise<PostPage>;
  /** DR-041 / DR-096：热门固定单页；期榜按日期或区间请求 */
  rankings(period: RankingPeriod, cursor?: SearchCursor, deferTagTypes?: boolean): Promise<PostPage>;
  suggestTags(prefix: string, limit?: number): Promise<TagSuggestion[]>;
}

/** 06 §4：`/tag.json?name=<prefix>*` 前缀通配；limit 默认 10 条 */
export function buildTagSuggestPath(prefix: string, limit: number): string {
  return `/tag.json?name=${encodeURIComponent(`${prefix}*`)}&limit=${limit}`;
}

/** moebooru 公共适配器；konachan 后续复用，仅替换网络通道（T-28） */
export function createMoebooruAdapter(options: MoebooruAdapterOptions): MoebooruAdapter {
  const { site, client } = options;
  const baseUrl = options.baseUrl ?? siteBaseUrl(site);
  const limit = options.pageLimit ?? MOEBOORU_PAGE_LIMIT;
  /** 07 DR-144：站点不支持 api_version=2 时记住结果，避免每次热门都多发一次请求 */
  let tagTypesSupported: boolean | null = null;

  /**
   * 07 DR-144：`popular_recent.json` 不认 api_version=2，用 id 列表再取一次标签类型；
   * 失败时静默降级（上传者仍可用，画师按无类型处理）。
   */
  const loadTagTypesByIds = async (ids: number[]): Promise<Map<string, TagType>> => {
    if (ids.length === 0 || tagTypesSupported === false) return new Map();
    // 07 DR-144：多个 id 必须写成 `id:a,b,c`（只保留一个 id: 前缀）+ 逗号并集；
    // 重复写 `id:a,id:b` 会被解析成 AND，只命中第一条（2026-12-09 实测）
    const tags = `id:${ids.join(',')}`;
    const path = `/post.json?tags=${encodeURIComponent(tags)}&limit=${limit}&page=1&${TAG_TYPES_QUERY}`;
    const result = await client.request(path);
    if (!result.ok) return new Map();

    let parsed: ParsedPosts;
    try {
      parsed = parseBody(result.data.body);
    } catch {
      return new Map();
    }
    tagTypesSupported = parsed.version2;
    return parsed.tagTypes;
  };

  const toPage = (raw: RawPost[], tagTypes: ReadonlyMap<string, TagType>, page: number): PostPage => {
    // 06 §3 归一化规则 3：非 active 条目丢弃
    const posts = raw
      .filter((item) => item.status === 'active')
      .map((item) => normalizePost(item, site, tagTypes));
    return { posts, page, lastId: posts[posts.length - 1]?.id ?? null };
  };

  const loadRanking = async (
    path: string,
    page: number,
    popular: boolean,
    onPreview?: (page: PostPage) => void
  ): Promise<PostPage> => {
    const result = await client.request(
      popular ? path : `${path}&${TAG_TYPES_QUERY}`
    );
    if (!result.ok) throw new AppErrorException(result.error);

    const parsed = parseBody(result.data.body);
    if (popular && !parsed.version2) {
      const ids = parsed.posts.filter((item) => item.status === 'active').map((item) => item.id);
      if (ids.length > 0 && tagTypesSupported !== false) {
        onPreview?.(toPage(parsed.posts, parsed.tagTypes, page));
      }
      const tagTypes = await loadTagTypesByIds(ids);
      return toPage(parsed.posts, tagTypes, page);
    }

    tagTypesSupported = parsed.version2;
    return toPage(parsed.posts, parsed.tagTypes, page);
  };

  // 只复用过滤前的首页数据。IPC 每次仍按当前设置重新过滤分级和黑名单。
  const cache = new Map<string, { expires: number; data: PostPage }>();
  const remember = (path: string, data: PostPage): void => {
    cache.delete(path);
    if (cache.size >= RANKING_CACHE_LIMIT) {
      const oldest = cache.keys().next();
      if (!oldest.done) cache.delete(oldest.value);
    }
    cache.set(path, { data, expires: Date.now() + RANKING_CACHE_MS });
  };
  const pending = new Map<string, { task: Promise<PostPage>; preview: Promise<PostPage> }>();

  return {
    id: site,
    baseUrl,
    async search(query, cursor) {
      const page = cursor !== undefined && 'page' in cursor ? cursor.page : 1;
      const result = await client.request(buildSearchPath(query, cursor, limit));
      if (!result.ok) throw new AppErrorException(result.error);

      const parsed = parseBody(result.data.body);
      tagTypesSupported = parsed.version2;
      return toPage(parsed.posts, parsed.tagTypes, page);
    },
    async rankings(period, cursor, deferTagTypes = false) {
      // DR-041：热门忽略 page，只取第 1 页；期榜按 page 请求
      const requestedPage = cursor !== undefined && 'page' in cursor ? cursor.page : 1;
      const page = rankingSupportsPaging(period.kind) ? requestedPage : 1;
      const path = buildRankingPath(period, page, limit);
      const popular = period.kind === 'popular';
      if (site !== 'konachan') return loadRanking(path, page, popular);

      // 返回同一日期时复用在途请求，不影响站点的共享连接。
      const active = pending.get(path);
      if (active) return deferTagTypes ? active.preview : active.task;
      const hit = cache.get(path);
      if (hit && hit.expires > Date.now()) return hit.data;
      cache.delete(path);

      // 首屏与标签共用一次榜单请求，标签未到也能先展示图片。
      let publish: ((page: PostPage) => void) | undefined;
      const early = new Promise<PostPage>((resolve) => {
        if (popular) publish = (data) => resolve({ ...data, tagTypesPending: true });
      });
      const task = loadRanking(path, page, popular, publish)
        .then((data) => {
          if (page === 1) remember(path, data);
          return data;
        })
        .finally(() => {
          pending.delete(path);
        });
      const preview = popular ? Promise.race([early, task]) : task;
      // 仅等待完整结果时，也要消费预览分支的异常。
      void preview.catch(() => undefined);
      pending.set(path, { task, preview });
      return deferTagTypes ? preview : task;
    },
    async suggestTags(prefix, limit = MOEBOORU_TAG_LIMIT) {
      const result = await client.request(buildTagSuggestPath(prefix, limit));
      if (!result.ok) throw new AppErrorException(result.error);

      // 06 §4：type 为整数，未知值按 general 处理
      return parseTagBody(result.data.body).map((raw) => ({
        name: raw.name,
        type: tagTypeFromCode(raw.type),
        count: raw.count
      }));
    }
  };
}
