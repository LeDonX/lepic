import { BatchDownloadBar } from '@renderer/components/BatchDownloadBar';
import { ConfirmDialog } from '@renderer/components/ConfirmDialog';
import { ContextMenu } from '@renderer/components/ContextMenu';
import { DetailOverlay } from '@renderer/components/DetailOverlay';
import { EmptyState } from '@renderer/components/EmptyState';
import { ErrorState } from '@renderer/components/ErrorState';
import { HomeToolbar } from '@renderer/components/HomeToolbar';
import { LoadingState } from '@renderer/components/LoadingState';
import { MasonryGrid } from '@renderer/components/MasonryGrid';
import { SearchBar } from '@renderer/components/SearchBar';
import { TagViewHeader } from '@renderer/components/TagViewHeader';
import { type AnySiteId, isProviderSiteId, isSiteId } from '@shared/constants';
import {
  describeBatchSummary,
  enqueueDownloadBatch,
  estimateBatchSize,
  formatBatchSize,
  shouldConfirmBatch
} from '@shared/download-batch';
import type { AppError, Result } from '@shared/errors';
import type { HistoryDirection } from '@shared/ipc-contract';
import type { Post, PostPage, TagType } from '@shared/models';
import { mergePosts } from '@shared/posts';
import { hasProviderKey, type ProvidersConfig } from '@shared/providers';
import {
  defaultRankingPeriod,
  formatRankingPeriodLabel,
  RANKING_LABELS,
  type RankingKind,
  type RankingPeriod,
  rankingSupportsPaging,
  sameRankingPeriod
} from '@shared/rankings';
import { postSelectionKey, selectKeyRange, toggleSelectionKey } from '@shared/selection';
import { homeFeedFor, SITE_LABELS, siteSupports, sitesWithCapability } from '@shared/sites';
import { normalizeFollowTag } from '@shared/subscriptions';
import type { ReactElement } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import styles from './SearchPage.module.css';

interface PagePayload {
  result: Result<PostPage>;
  viewedIds: number[];
}

/** DR-085：首页（空查询）与关键词搜索共用同一套分页与渲染状态 */
type FeedMode = 'search' | 'home';

/** 标签跳转前的页面快照，供「返回」无请求恢复 */
interface FeedSnapshot {
  site: AnySiteId;
  mode: FeedMode;
  query: string;
  period: RankingPeriod;
  posts: Post[];
  loadedPage: number;
  hasMore: boolean;
  blacklistFiltered: number;
  viewedIds: ReadonlySet<number>;
  favoriteIds: ReadonlySet<number>;
  tagView: string | null;
  tagType: TagType | null;
}

function snapshotBackLabel(snapshot: FeedSnapshot | undefined): string {
  if (snapshot === undefined) return '首页';
  if (snapshot.tagView !== null) return snapshot.tagView;
  if (snapshot.mode === 'search' && snapshot.query !== '') return '搜索结果';
  return '首页';
}

/** 只追加已看 id，避免无新 id 时改引用触发多余渲染 */
function withViewedIds(previous: ReadonlySet<number>, ids: readonly number[]): ReadonlySet<number> {
  if (ids.length === 0) return previous;
  const next = new Set(previous);
  for (const id of ids) next.add(id);
  return next;
}

/** T-53：站点入口由能力表驱动，无搜索能力的站点（如 bing）不出现在这里 */
const SEARCH_SITE_TABS = sitesWithCapability('search');

/** DR-096：最小分辨率入口暂不进入工具栏，能力与查询拼接保留（后续由设置页或右键菜单承载） */
const HIDDEN_MIN_RESOLUTION = 0;

/** T-53：把最小分辨率转成原站可识别的宽度下界；不支持该能力的站点忽略 */
function queryWithResolution(query: string, targetSite: AnySiteId, minWidth: number): string {
  if (minWidth <= 0 || !siteSupports(targetSite, 'resolutionFilter')) return query;
  return `${query} width:>=${minWidth}`.trim();
}

/** T-53：需要密钥的站点在未配置时不可选，读取失败同样按未配置处理 */
function siteKeyReady(providers: ProvidersConfig | null, targetSite: AnySiteId): boolean {
  if (!siteSupports(targetSite, 'needsKey')) return true;
  if (providers === null || !isProviderSiteId(targetSite)) return false;
  return hasProviderKey(providers, targetSite);
}

export function SearchPage(): ReactElement {
  // 07 DR-057：站点切换只影响请求的站点与本地状态分组
  const [site, setSite] = useState<AnySiteId>('yande');
  // DR-085：空查询加载站点首页，非空查询走关键词搜索
  const [feedMode, setFeedMode] = useState<FeedMode>('home');
  // T-40 / DR-096：榜单类型与时间合成一个期参数，默认热门；切站重置为热门
  const [period, setPeriod] = useState<RankingPeriod>(() => defaultRankingPeriod('popular'));
  const periodRef = useRef<RankingPeriod>(period);
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadedPage, setLoadedPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  // DR-056：本次查询因黑名单追加的 -tag 数量，0 时不展示提示
  const [blacklistFiltered, setBlacklistFiltered] = useState(0);
  // 查看器索引为 null 时表示关闭；索引基于当前 posts 数组
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [viewerSource, setViewerSource] = useState<HTMLButtonElement>();
  // 已看集合：加载新页时从 post_views 批量恢复，点击时乐观加入（02 §6）
  const [viewedIds, setViewedIds] = useState<ReadonlySet<number>>(() => new Set());
  const [viewError, setViewError] = useState<string | null>(null);
  // T-21：收藏集合与已看独立，进入搜索时从本地 favorites 读取
  const [favoriteIds, setFavoriteIds] = useState<ReadonlySet<number>>(() => new Set());
  const [favoriteError, setFavoriteError] = useState<string | null>(null);
  // T-50 / T-53：第三方站点需要 API key，未配置或读取失败时入口置灰
  const [providers, setProviders] = useState<ProvidersConfig | null>(null);
  // DR-055：搜索历史在挂载时读取；记录/删除/清空都由主进程返回最新列表
  const [history, setHistory] = useState<string[]>([]);
  const [historyError, setHistoryError] = useState<string | null>(null);
  // T-27：选中键为 `site:id`，与虚拟网格行回收解耦（DR-038）
  const [selectedKeys, setSelectedKeys] = useState<ReadonlySet<string>>(() => new Set());
  const [selectionAnchor, setSelectionAnchor] = useState<string | null>(null);
  // DR-039 / DR-046：多选默认关闭，通过卡片右键菜单开启后才渲染勾选框
  const [selectMode, setSelectMode] = useState(false);
  // DR-046：右键卡片菜单坐标；不占结果页布局
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);
  const [batchNotice, setBatchNotice] = useState<string | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);
  // 非空时表示待确认的批量目标（>50 张才进入，DR-038）
  const [pendingBatch, setPendingBatch] = useState<Post[] | null>(null);
  // 点击详情标签后进入的标签视图：展示标签名、关注按钮与返回入口
  const [tagView, setTagView] = useState<string | null>(null);
  const [tagType, setTagType] = useState<TagType | null>(null);
  const [backTargetLabel, setBackTargetLabel] = useState('首页');
  const [followedTags, setFollowedTags] = useState<ReadonlySet<string>>(() => new Set());
  const [followPending, setFollowPending] = useState(false);
  const [followError, setFollowError] = useState<string | null>(null);
  const [followNotice, setFollowNotice] = useState<string | null>(null);
  const historyRef = useRef<{ back: FeedSnapshot[]; forward: FeedSnapshot[] }>({
    back: [],
    forward: []
  });
  const lastHistoryNavRef = useRef<{ direction: HistoryDirection; at: number } | null>(null);
  const dispatchHistoryNavRef = useRef<(direction: HistoryDirection) => void>(() => undefined);

  // 请求序号用于丢弃过期响应；loadingRef 保证触底事件不会并发起重复请求
  const requestSeq = useRef(0);
  const loadingRef = useRef(false);
  // DR-090：追页失败后暂停触底自动重试，避免滚动时反复请求、错误条反复出现导致页面抖动
  const pagingErrorRef = useRef(false);
  // 同步镜像已加载列表，供追页判断本页是否新增条目，避免与 React 提交时序竞争
  const postsRef = useRef<Post[]>([]);
  // 同步镜像已看集合，供 IPC 回调判断是否需要回滚
  const viewedRef = useRef<ReadonlySet<number>>(new Set());
  // 同步镜像收藏集合，供乐观更新判断原状态
  const favoriteRef = useRef<ReadonlySet<number>>(new Set());

  const updateViewed = useCallback(
    (updater: (previous: ReadonlySet<number>) => ReadonlySet<number>): void => {
      const next = updater(viewedRef.current);
      viewedRef.current = next;
      setViewedIds(next);
    },
    []
  );

  const updateFavorites = useCallback(
    (updater: (previous: ReadonlySet<number>) => ReadonlySet<number>): void => {
      const next = updater(favoriteRef.current);
      favoriteRef.current = next;
      setFavoriteIds(next);
    },
    []
  );

  const selectedPosts = posts.filter((post) => selectedKeys.has(postSelectionKey(post)));

  /** DR-087 / DR-088：moebooru 24 小时热门只有单页，首页选中热门时禁用翻页；期榜与 toplist 仍可翻页 */
  const homePagingAllowed = (targetSite: AnySiteId, mode: FeedMode): boolean =>
    mode !== 'home' ||
    homeFeedFor(targetSite) !== 'ranking' ||
    rankingSupportsPaging(periodRef.current.kind);

  // 02 §7.1 / DR-038：点击切换单项；Shift 从锚点连续并入当前可见项
  const handleToggleSelect = useCallback(
    (post: Post, shiftKey: boolean): void => {
      const key = postSelectionKey(post);
      if (shiftKey && selectionAnchor !== null) {
        const orderedKeys = posts.map(postSelectionKey);
        setSelectedKeys((current) => selectKeyRange(current, orderedKeys, selectionAnchor, key));
        return;
      }
      setSelectedKeys((current) => toggleSelectionKey(current, key));
      setSelectionAnchor(key);
    },
    [selectionAnchor, posts]
  );

  const clearSelection = useCallback((): void => {
    setSelectedKeys(new Set());
    setSelectionAnchor(null);
  }, []);

  // DR-039：退出多选时一并清空选中，避免隐藏的勾选残留
  const handleToggleSelectMode = (): void => {
    if (selectMode) {
      setSelectMode(false);
      clearSelection();
      return;
    }
    setSelectMode(true);
  };

  // DR-046：右键卡片进入"多选"；多选已开启时不再弹菜单
  const handleCardContextMenu = (x: number, y: number): void => {
    if (selectMode) return;
    setContextMenu({ x, y });
  };

  /**
   * 02 §7.5 / DR-038：按 ≤100 分片提交并汇总；失败分片不阻断其余分片，
   * 有失败时保留选中，便于用户直接重试。
   */
  const runBatch = useCallback(
    async (targets: Post[]): Promise<void> => {
      if (targets.length === 0) return;
      setPendingBatch(null);
      setBatchBusy(true);
      setBatchNotice(null);
      setBatchError(null);
      try {
        const summary = await enqueueDownloadBatch(targets, site, (input) =>
          window.booru.enqueueDownloads(input)
        );
        setBatchNotice(describeBatchSummary(summary));
        if (summary.failed > 0) {
          setBatchError(`有 ${summary.failed} 张加入失败，可稍后重试`);
        } else {
          setSelectedKeys(new Set());
          setSelectionAnchor(null);
        }
      } finally {
        setBatchBusy(false);
      }
    },
    [site]
  );

  const requestBatch = useCallback(
    (targets: Post[]): void => {
      if (batchBusy || targets.length === 0) return;
      if (shouldConfirmBatch(targets.length)) {
        setPendingBatch(targets);
        return;
      }
      void runBatch(targets);
    },
    [batchBusy, runBatch]
  );

  // 05 §6 / DR-033：设置页清除记录后同步已看与收藏集合，隐藏已看模式立即恢复完整列表
  useEffect(() => {
    return window.booru.onViewsUpdated((event) => {
      if (event.site !== null && event.site !== site) return;
      updateViewed(() => new Set());
      updateFavorites(() => new Set());
      setViewError(null);
      setFavoriteError(null);
    });
  }, [site, updateFavorites, updateViewed]);

  // T-50：读取图库密钥状态；失败按未配置处理，不影响其他站点
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const result = await window.booru.getSettings();
        if (active && result.ok) setProviders(result.data.settings.providers);
      } catch {
        // 未配置或读取失败时第三方站点入口保持置灰
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // DR-055：启动时读取历史；失败只提示，不影响搜索
  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const result = await window.booru.listSearchHistory();
        if (!active) return;
        if (result.ok) setHistory(result.data);
        else setHistoryError(result.error.message);
      } catch {
        if (active) setHistoryError('搜索历史读取失败');
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // 只在首页搜索成功后记录；主进程返回截断后的最新列表
  const recordHistory = useCallback((query: string): void => {
    void (async () => {
      try {
        const result = await window.booru.recordSearchHistory({ query });
        if (result.ok) {
          setHistory(result.data);
          setHistoryError(null);
        } else {
          setHistoryError(result.error.message);
        }
      } catch {
        setHistoryError('搜索历史写入失败');
      }
    })();
  }, []);

  const handleDeleteHistory = useCallback((query: string): void => {
    void (async () => {
      try {
        const result = await window.booru.deleteSearchHistory({ query });
        if (result.ok) {
          setHistory(result.data);
          setHistoryError(null);
        } else {
          setHistoryError(result.error.message);
        }
      } catch {
        setHistoryError('搜索历史删除失败');
      }
    })();
  }, []);

  const handleClearHistory = useCallback((): void => {
    void (async () => {
      try {
        const result = await window.booru.clearSearchHistory();
        if (result.ok) {
          setHistory([]);
          setHistoryError(null);
        } else {
          setHistoryError(result.error.message);
        }
      } catch {
        setHistoryError('搜索历史清空失败');
      }
    })();
  }, []);

  // T-21：收藏/取消收藏乐观更新，失败回滚并提示（05 §6）
  const toggleFavorite = useCallback(
    async (post: Post): Promise<boolean> => {
      const wasFavorited = favoriteRef.current.has(post.id);
      updateFavorites((previous) => {
        const next = new Set(previous);
        if (wasFavorited) next.delete(post.id);
        else next.add(post.id);
        return next;
      });
      setFavoriteError(null);

      try {
        const result = await window.booru.toggleFavorite({ site: post.site, post });
        if (result.ok) return result.data.favorited;
        setFavoriteError(result.error.message);
      } catch {
        setFavoriteError('收藏操作失败');
      }
      updateFavorites((previous) => {
        const next = new Set(previous);
        if (wasFavorited) next.add(post.id);
        else next.delete(post.id);
        return next;
      });
      return false;
    },
    [updateFavorites]
  );

  // 02 §6.1：点击缩略图与查看器切图都标记；失败回滚并提示（05 §6）
  const markViewed = useCallback(
    (post: Post): void => {
      const wasViewed = viewedRef.current.has(post.id);
      if (!wasViewed) {
        updateViewed((previous) => {
          const next = new Set(previous);
          next.add(post.id);
          return next;
        });
      }

      void (async () => {
        try {
          const result = await window.booru.markViews({
            site: post.site,
            postIds: [post.id]
          });
          if (result.ok) return;
          setViewError(result.error.message);
        } catch {
          setViewError('已看记录写入失败');
        }
        // 写入失败：仅回滚本次乐观加入的 id，重启前已看过的保持不变
        if (!wasViewed) {
          updateViewed((previous) => {
            const next = new Set(previous);
            next.delete(post.id);
            return next;
          });
        }
      })();
    },
    [updateViewed]
  );

  /**
   * 拉取单页并在追加前恢复该页的已看状态。
   * 隐藏已看时若先渲染再异步变暗，已看项会闪现后被移除，因此这里等 `views:list` 返回。
   */
  const requestPage = useCallback(
    async (
      searchQuery: string,
      page: number,
      seq: number,
      targetSite: AnySiteId,
      mode: FeedMode
    ): Promise<PagePayload> => {
      // DR-085 / DR-087 / DR-088 / DR-096：yande / konachan 首页按当前期参数请求；
      // 默认热门走 popular_recent period=1d（konachan 当日榜在当天结束前几乎为空）
      const result =
        mode === 'home' && homeFeedFor(targetSite) === 'ranking'
          ? await window.booru.listRankings({
              site: targetSite,
              period: periodRef.current,
              deferTagTypes: targetSite === 'konachan' && periodRef.current.kind === 'popular',
              page
            })
          : await window.booru.searchPosts({
              // 首页按站点自身热门排序，拼入宽度筛选会把空查询变成关键词查询（wallhaven 会退回 relevance）
              site: targetSite,
              query:
                mode === 'home'
                  ? ''
                  : queryWithResolution(searchQuery, targetSite, HIDDEN_MIN_RESOLUTION),
              page
            });
      if (requestSeq.current !== seq || !result.ok || result.data.posts.length === 0) {
        return { result, viewedIds: [] };
      }

      try {
        const views = await window.booru.listViews({
          site: targetSite,
          postIds: result.data.posts.map((item) => item.id)
        });
        if (requestSeq.current !== seq) return { result, viewedIds: [] };
        if (!views.ok) {
          setViewError(views.error.message);
          return { result, viewedIds: [] };
        }
        return { result, viewedIds: views.data };
      } catch {
        if (requestSeq.current === seq) setViewError('已看记录读取失败');
        return { result, viewedIds: [] };
      }
    },
    []
  );

  const runSearch = useCallback(
    async (
      searchQuery: string,
      targetSite: AnySiteId,
      mode: FeedMode = 'search'
    ): Promise<void> => {
      requestSeq.current += 1;
      const seq = requestSeq.current;
      pagingErrorRef.current = false;
      loadingRef.current = true;
      setFeedMode(mode);
      setLoading(true);
      setError(null);
      postsRef.current = [];
      setPosts([]);
      setLoadedPage(0);
      setHasMore(true);
      setHasSearched(true);
      setBlacklistFiltered(0);
      setViewerIndex(null);
      setViewError(null);
      setFavoriteError(null);
      setBatchNotice(null);
      setBatchError(null);
      setPendingBatch(null);
      setSelectMode(false);
      setContextMenu(null);
      clearSelection();
      updateViewed(() => new Set());
      updateFavorites(() => new Set());

      // 收藏状态与搜索并行读取；收藏只读本地，不请求站点（T-21）
      const favoritesPromise = window.booru.listFavorites({ site: targetSite }).catch(() => null);
      const payload = await requestPage(searchQuery, 1, seq, targetSite, mode);
      if (requestSeq.current !== seq) return;

      loadingRef.current = false;
      setLoading(false);
      if (!payload.result.ok) {
        setError(payload.result.error);
        return;
      }

      const favorites = await favoritesPromise;
      // 等待收藏期间也可能切站或切期，不能再写回旧列表。
      if (requestSeq.current !== seq) return;
      if (favorites === null) setFavoriteError('收藏状态读取失败');
      else if (favorites.ok) {
        updateFavorites(() => new Set(favorites.data.posts.map((post) => post.id)));
      } else setFavoriteError(favorites.error.message);

      const pagePosts = payload.result.data.posts;
      updateViewed((previous) => withViewedIds(previous, payload.viewedIds));
      postsRef.current = pagePosts;
      setPosts(pagePosts);
      setLoadedPage(1);
      setHasMore(homePagingAllowed(targetSite, mode) && pagePosts.length > 0);
      setBlacklistFiltered(payload.result.data.blacklistFiltered ?? 0);
      if (payload.result.data.tagTypesPending && pagePosts.length > 0) {
        // 只补齐当前列表的标签，避免切期后回写或将过滤掉的条目重新插入。
        void window.booru
          .listRankings({ site: targetSite, period: { kind: 'popular' }, page: 1 })
          .then((full) => {
            if (requestSeq.current !== seq || !full.ok || postsRef.current !== pagePosts) return;
            const tags = new Map(full.data.posts.map((post) => [post.id, post.tags]));
            const enriched = pagePosts.map((post) => ({
              ...post,
              tags: tags.get(post.id) ?? post.tags
            }));
            postsRef.current = enriched;
            setPosts(enriched);
          })
          .catch(() => undefined);
      }
      // DR-085：首页（24 小时热门）不写入搜索历史
      if (mode === 'search' && searchQuery.trim() !== '') recordHistory(searchQuery);
    },
    [recordHistory, requestPage, updateFavorites, updateViewed, clearSelection]
  );

  // DR-085：应用打开后先展示默认站点首页（yande 热门），不再停留在空状态
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void runSearch('', site, 'home');
    }, 0);
    return () => {
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMore = useCallback(async (): Promise<void> => {
    if (loadingRef.current || !hasMore) return;
    // DR-085：首页模式允许空查询翻页；关键词模式仍需有效查询
    if (submittedQuery === '' && feedMode !== 'home') return;
    // DR-087 / DR-088：首页热门固定单页，选中热门时不再请求后续页
    if (!homePagingAllowed(site, feedMode)) return;

    const seq = requestSeq.current;
    const nextPage = loadedPage + 1;
    loadingRef.current = true;
    setLoading(true);
    setError(null);

    const payload = await requestPage(submittedQuery, nextPage, seq, site, feedMode);
    if (requestSeq.current !== seq) return;

    loadingRef.current = false;
    setLoading(false);
    if (!payload.result.ok) {
      setError(payload.result.error);
      // DR-090：失败后保留错误条与重试按钮，不再随滚动自动重试
      pagingErrorRef.current = true;
      return;
    }
    pagingErrorRef.current = false;

    const pagePosts = payload.result.data.posts;
    updateViewed((previous) => withViewedIds(previous, payload.viewedIds));
    // DR-090：站点深翻可能返回重复页；本页没有新增条目即视为到底，避免触底无限请求
    const previousPosts = postsRef.current;
    const merged = mergePosts(previousPosts, pagePosts);
    postsRef.current = merged;
    setPosts(merged);
    setLoadedPage(nextPage);
    setHasMore(
      homePagingAllowed(site, feedMode) &&
        pagePosts.length > 0 &&
        merged.length > previousPosts.length
    );
  }, [feedMode, hasMore, loadedPage, requestPage, site, submittedQuery, updateViewed]);

  const handleSubmit = (query: string): void => {
    const trimmed = query.trim();
    if (loadingRef.current) return;
    // DR-085：空查询返回站点首页（日榜 / 热门），其余站点保持原行为
    if (trimmed === '' && homeFeedFor(site) === null) return;
    clearTagNavigation();
    setSubmittedQuery(trimmed);
    void runSearch(trimmed, site, trimmed === '' ? 'home' : 'search');
  };

  // DR-086：切站即切换站点视图，不保留上一站点的结果；页面回到该站点首页，不自动重搜旧关键词
  // DR-079：runSearch 会递增序号，旧站点在途响应自动作废
  // DR-096：切站同时丢弃榜单类型与时间，重置为热门 + 当天
  const handleSiteChange = (next: AnySiteId): void => {
    if (next === site) return;
    setSite(next);
    const resetPeriod = defaultRankingPeriod('popular');
    periodRef.current = resetPeriod;
    setPeriod(resetPeriod);
    // 清空已提交查询，避免随后的翻页/筛选把旧关键词带到新站点
    setSubmittedQuery('');
    clearTagNavigation();
    setViewerIndex(null);
    setSelectMode(false);
    setContextMenu(null);
    clearSelection();
    void runSearch('', next, 'home');
  };

  const rankingPeriodLabel =
    feedMode === 'home' && siteSupports(site, 'rankings') && period.kind !== 'popular'
      ? ` · ${formatRankingPeriodLabel(period)}`
      : '';

  // DR-096：点击榜单类型回到该榜单视图，并重置为该类的默认期（当天 / 本周 / 当月）
  // 已提交关键词时同样切回榜单视图；搜索框文本保留，回车才重新搜索
  const applyPeriod = (next: RankingPeriod): void => {
    if (sameRankingPeriod(next, periodRef.current)) return;
    periodRef.current = next;
    setPeriod(next);
    setSubmittedQuery('');
    clearTagNavigation();
    void runSearch('', site, 'home');
  };

  const handleRankingKindChange = (next: RankingKind): void => {
    if (next === periodRef.current.kind) return;
    applyPeriod(defaultRankingPeriod(next));
  };

  const handleRetry = (): void => {
    if (loadingRef.current) return;
    // DR-090：手动重试解除追页失败后的自动重试暂停
    pagingErrorRef.current = false;
    if (loadedPage === 0) {
      void runSearch(submittedQuery, site, feedMode);
      return;
    }
    void loadMore();
  };

  const handleOpenPost = (post: Post, source: HTMLButtonElement): void => {
    const target = posts.findIndex((item) => item.site === post.site && item.id === post.id);
    if (target < 0) return;
    setViewerSource(source);
    setViewerIndex(target);
    markViewed(post);
  };

  // 02 §5.3：查看器内 ←/→ 切图逐张标记
  const handleViewerIndexChange = (nextIndex: number): void => {
    setViewerIndex(nextIndex);
    const nextPost = posts[nextIndex];
    if (nextPost !== undefined) markViewed(nextPost);
  };

  // 关注只支持 booru 站点；标签需符合关注标签归一化规则
  const followSite = isSiteId(site) ? site : undefined;
  const followTarget = tagView === null ? null : normalizeFollowTag(tagView);
  const followFollowed = followTarget !== null && followedTags.has(followTarget);

  // 进入标签视图或切站时读取已关注集合，并随关注变更事件同步
  useEffect(() => {
    if (tagView === null || followSite === undefined) return;
    let active = true;
    const loadFollows = async (): Promise<void> => {
      try {
        const result = await window.booru.listFollows({ site: followSite });
        if (!active || !result.ok) return;
        setFollowedTags(new Set(result.data.map((item) => item.tag)));
      } catch {
        // 关注状态读取失败只影响按钮文案，不阻断标签结果
      }
    };
    void loadFollows();
    const unsubscribe = window.booru.onFollowsUpdated((event) => {
      if (event.site === followSite) void loadFollows();
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [followSite, tagView]);

  const captureViewSnapshot = (): FeedSnapshot => ({
    site,
    mode: feedMode,
    query: submittedQuery,
    period: periodRef.current,
    posts: postsRef.current,
    loadedPage,
    hasMore,
    blacklistFiltered,
    viewedIds: viewedRef.current,
    favoriteIds: favoriteRef.current,
    tagView,
    tagType
  });

  const restoreViewSnapshot = (snapshot: FeedSnapshot): void => {
    requestSeq.current += 1;
    pagingErrorRef.current = false;
    loadingRef.current = false;
    setLoading(false);
    setError(null);
    setSite(snapshot.site);
    setFeedMode(snapshot.mode);
    setSubmittedQuery(snapshot.query);
    periodRef.current = snapshot.period;
    setPeriod(snapshot.period);
    postsRef.current = snapshot.posts;
    setPosts(snapshot.posts);
    setLoadedPage(snapshot.loadedPage);
    setHasMore(snapshot.hasMore);
    setBlacklistFiltered(snapshot.blacklistFiltered);
    updateViewed(() => snapshot.viewedIds);
    updateFavorites(() => snapshot.favoriteIds);
    setTagView(snapshot.tagView);
    setTagType(snapshot.tagType);
    setBackTargetLabel(
      snapshotBackLabel(historyRef.current.back[historyRef.current.back.length - 1])
    );
    setViewerIndex(null);
    setSelectMode(false);
    setContextMenu(null);
    clearSelection();
    setBatchNotice(null);
    setBatchError(null);
    setPendingBatch(null);
    setFollowError(null);
    setFollowNotice(null);
  };

  const clearTagNavigation = (): void => {
    historyRef.current = { back: [], forward: [] };
    setTagView(null);
    setTagType(null);
    setBackTargetLabel('首页');
    setFollowError(null);
    setFollowNotice(null);
  };

  const handleTagSearch = (name: string, nextType?: TagType): void => {
    setViewerIndex(null);
    const trimmed = name.trim();
    if (trimmed === '') return;
    const previousSnapshot = captureViewSnapshot();
    historyRef.current.back.push(previousSnapshot);
    // 新跳转后旧的前进记录失效，与浏览器前进后退语义一致
    historyRef.current.forward = [];
    setBackTargetLabel(snapshotBackLabel(previousSnapshot));
    setTagView(trimmed);
    setTagType(nextType ?? null);
    setFollowError(null);
    setFollowNotice(null);
    // 从查看器发起新查询时无条件重置列表，同时作废旧的在途翻页请求
    setSubmittedQuery(trimmed);
    void runSearch(trimmed, site, 'search');
  };

  const handleTagBack = (): void => {
    const snapshot = historyRef.current.back.pop();
    if (snapshot === undefined) return;
    historyRef.current.forward.push(captureViewSnapshot());
    restoreViewSnapshot(snapshot);
  };

  const handleTagForward = (): void => {
    const snapshot = historyRef.current.forward.pop();
    if (snapshot === undefined) return;
    historyRef.current.back.push(captureViewSnapshot());
    restoreViewSnapshot(snapshot);
  };

  // 每次提交后刷新稳定分发器，供全局鼠标监听调用最新前进/后退逻辑
  useEffect(() => {
    dispatchHistoryNavRef.current = (direction: HistoryDirection): void => {
      const now = Date.now();
      const last = lastHistoryNavRef.current;
      // 主进程 app-command 与渲染层 mouseup 可能同时命中同一次侧键，短时间内去重
      if (last !== null && last.direction === direction && now - last.at < 100) return;
      lastHistoryNavRef.current = { direction, at: now };
      if (direction === 'back') handleTagBack();
      else handleTagForward();
    };
  });

  // 鼠标侧键前进 / 后退：Windows 经主进程 app-command 转发，其余平台兜底监听 mouseup
  useEffect(() => {
    const handleMouseUp = (event: globalThis.MouseEvent): void => {
      if (event.button === 3) {
        event.preventDefault();
        dispatchHistoryNavRef.current('back');
      } else if (event.button === 4) {
        event.preventDefault();
        dispatchHistoryNavRef.current('forward');
      }
    };
    window.addEventListener('mouseup', handleMouseUp);
    const unsubscribe = window.booru.onHistoryNavigate((direction) => {
      dispatchHistoryNavRef.current(direction);
    });
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      unsubscribe();
    };
  }, []);

  const handleToggleFollow = (): void => {
    if (followSite === undefined || followTarget === null || followPending) return;
    const targetSite = followSite;
    const tag = followTarget;
    const followed = followFollowed;
    setFollowPending(true);
    setFollowError(null);
    setFollowNotice(null);
    void (async () => {
      try {
        if (followed) {
          const result = await window.booru.removeFollow({ site: targetSite, tag });
          if (!result.ok) {
            setFollowError(result.error.message);
            return;
          }
          setFollowedTags((current) => {
            const next = new Set(current);
            next.delete(tag);
            return next;
          });
          setFollowNotice(`已取消关注 ${tag}`);
          return;
        }
        const result = await window.booru.addFollow({ site: targetSite, tag });
        if (!result.ok) {
          setFollowError(result.error.message);
          return;
        }
        setFollowedTags((current) => {
          const next = new Set(current);
          next.add(result.data.subscription.tag);
          return next;
        });
        setFollowNotice(
          result.data.warning !== null
            ? result.data.warning
            : `已关注 ${result.data.subscription.tag}，拉取 ${result.data.newPosts} 张`
        );
      } catch {
        setFollowError(followed ? '取消关注失败' : '添加关注失败');
      } finally {
        setFollowPending(false);
      }
    })();
  };

  // T-40 / DR-096：无榜单能力的站点（wallhaven）四项常显但禁用
  const rankingsEnabled = siteSupports(site, 'rankings');
  const showEmptyResult = hasSearched && !loading && error === null && posts.length === 0;
  const selectedEstimateLabel = formatBatchSize(estimateBatchSize(selectedPosts));
  const pendingEstimateLabel =
    pendingBatch === null ? '' : formatBatchSize(estimateBatchSize(pendingBatch));
  // 02 §2.2：结果条数统计移到瀑布末尾展示
  const countLabel = hasSearched
    ? `已显示 ${posts.length} 条 · ${SITE_LABELS[site]}${feedMode === 'home' && rankingsEnabled ? ` · ${RANKING_LABELS[period.kind]}${rankingPeriodLabel}` : ''}`
    : SITE_LABELS[site];
  // 无提示时不渲染空容器，避免多出一段网格间距
  const hasHints =
    blacklistFiltered > 0 ||
    viewError !== null ||
    favoriteError !== null ||
    historyError !== null;

  return (
    <main className="search-page">
      {tagView !== null ? (
        <TagViewHeader
          tag={tagView}
          tagType={tagType}
          backLabel={backTargetLabel}
          followed={followFollowed}
          followPending={followPending}
          followDisabled={followSite === undefined || followTarget === null}
          followDisabledReason={
            followSite === undefined
              ? '仅 booru 站点支持关注标签'
              : followTarget === null
                ? '该标签无法关注'
                : undefined
          }
          followNotice={followNotice}
          followError={followError}
          onBack={handleTagBack}
          onToggleFollow={handleToggleFollow}
        />
      ) : (
        /* 02 §2.1 / DR-096：工具栏固定四项顺序，单行不换行；时间控件常显 */
        <HomeToolbar
          site={site}
          sites={SEARCH_SITE_TABS}
          isSiteDisabled={(id) => !siteKeyReady(providers, id)}
          siteDisabledReason="未配置 API key，请在设置 → 图库服务中填写"
          onSiteChange={handleSiteChange}
          search={
            <SearchBar
              site={site}
              disabled={loading}
              suggestEnabled={siteSupports(site, 'suggest')}
              history={history}
              onSubmit={handleSubmit}
              onSelectHistory={handleSubmit}
              onDeleteHistory={handleDeleteHistory}
              onClearHistory={handleClearHistory}
            />
          }
          rankingKind={period.kind}
          rankingsEnabled={rankingsEnabled}
          onRankingKindChange={handleRankingKindChange}
          period={period}
          onPeriodChange={applyPeriod}
        />
      )}

      {hasHints ? (
        <div className={styles.hints}>
          {blacklistFiltered > 0 ? (
            <p className="search-page__filter-hint" role="status">
              已按标签黑名单排除 {blacklistFiltered} 个标签
            </p>
          ) : null}
          {viewError !== null ? (
            <p className="search-page__view-error" role="alert">
              {viewError}
            </p>
          ) : null}
          {favoriteError !== null ? (
            <p className="search-page__view-error" role="alert">
              {favoriteError}
            </p>
          ) : null}
          {historyError !== null ? (
            <p className="search-page__view-error" role="alert">
              {historyError}
            </p>
          ) : null}
        </div>
      ) : null}

      {batchNotice !== null ? (
        <p className="search-page__batch-notice" role="status">
          {batchNotice}
        </p>
      ) : null}
      {batchError !== null ? (
        <p className="search-page__view-error" role="alert">
          {batchError}
        </p>
      ) : null}

      {selectMode ? (
        <BatchDownloadBar
          selectedCount={selectedPosts.length}
          estimateLabel={selectedEstimateLabel}
          busy={batchBusy}
          onDownloadSelected={() => requestBatch(selectedPosts)}
          onClearSelection={clearSelection}
          onExitSelectMode={handleToggleSelectMode}
        />
      ) : null}

      <section className="search-page__content">
        {error !== null && posts.length === 0 ? (
          <ErrorState error={error} onRetry={handleRetry} />
        ) : posts.length > 0 ? (
          <MasonryGrid
            posts={posts}
            viewedIds={viewedIds}
            favoritedIds={favoriteIds}
            selectedKeys={selectedKeys}
            loading={loading}
            onNearEnd={() => {
              // DR-090：追页失败后不再随滚动自动重试，等用户点错误条上的重试
              if (pagingErrorRef.current) return;
              void loadMore();
            }}
            footer={countLabel}
            onToggleFavorite={toggleFavorite}
            onToggleSelect={selectMode ? handleToggleSelect : undefined}
            onContextMenu={handleCardContextMenu}
            onOpen={handleOpenPost}
          />
        ) : loading ? (
          <LoadingState
            illustration={site === 'konachan' ? 'loading-verify' : 'loading-gallery'}
            title={
              tagView !== null
                ? `正在加载「${tagView}」`
                : feedMode === 'home'
                  ? '正在加载首页'
                  : '正在搜索'
            }
            description={
              tagView !== null
                ? '正在整理该标签下的精选作品'
                : feedMode === 'home'
                  ? '正在为你拉取最新画作与榜单'
                  : '正在检索匹配的标签与作品'
            }
            hint={
              site === 'konachan'
                ? '首次访问可能需要 Cloudflare 验证，加载时间取决于网络状况。'
                : undefined
            }
          />
        ) : showEmptyResult ? (
          feedMode === 'home' ? (
            <EmptyState
              title="该榜单暂时没有结果"
              description="试试换一个日期或榜单类型"
              illustration="empty-calendar"
            />
          ) : tagView !== null ? (
            <EmptyState
              title={`标签「${tagView}」暂无图片`}
              description="试试返回或浏览其他标签"
              illustration="empty-results"
            />
          ) : (
            <EmptyState
              title="没有匹配的图片"
              description="试试减少标签或换用更宽泛的查询"
              illustration="empty-results"
            />
          )
        ) : (
          <EmptyState
            title="输入标签开始搜索"
            description="支持 rating:s、score:>=100、order:score 等原站语法"
            illustration="search-idle"
          />
        )}
      </section>

      {error !== null && posts.length > 0 ? (
        <div className="search-page__footer-error">
          <ErrorState error={error} onRetry={handleRetry} compact />
        </div>
      ) : null}

      {contextMenu !== null ? (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={[
            {
              id: 'select',
              label: '多选',
              onSelect: () => setSelectMode(true)
            }
          ]}
          onClose={() => setContextMenu(null)}
        />
      ) : null}

      {pendingBatch !== null ? (
        <ConfirmDialog
          title="批量下载确认"
          confirmLabel={`下载 ${pendingBatch.length} 张`}
          busy={batchBusy}
          onConfirm={() => {
            void runBatch(pendingBatch);
          }}
          onCancel={() => {
            if (!batchBusy) setPendingBatch(null);
          }}
        >
          <p>
            共 {pendingBatch.length} 张，预估体积 {pendingEstimateLabel}。
          </p>
          <p>将按每次最多 100 张分批加入队列，沿用当前命名模板与去重规则。</p>
        </ConfirmDialog>
      ) : null}

      {viewerIndex !== null && posts[viewerIndex] !== undefined ? (
        <DetailOverlay
          source={viewerSource}
          posts={posts}
          index={viewerIndex}
          favorited={favoriteIds.has(posts[viewerIndex].id)}
          onToggleFavorite={toggleFavorite}
          onIndexChange={handleViewerIndexChange}
          onClose={() => {
            setViewerIndex(null);
          }}
          onTagSearch={handleTagSearch}
        />
      ) : null}
    </main>
  );
}
