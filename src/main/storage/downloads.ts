import type { SqlDatabase } from '@main/storage/db';
import type { AnySiteId } from '@shared/constants';
import { isAnySiteId } from '@shared/constants';
import type { DownloadStatus, DownloadTask, DownloadTaskPostMeta } from '@shared/downloads';
import { type Post, type PostTag, type Rating, RATINGS } from '@shared/models';
import { z } from 'zod';

/** 02 §7.2 / 03 §6.1：`download_tasks` 的读写，队列只通过本模块改状态 */
export interface DownloadsStore {
  create(input: CreateDownloadTask): DownloadTask;
  get(id: string): DownloadTask | null;
  /** 按创建时间升序，供队列按 FIFO 取任务 */
  list(): DownloadTask[];
  updateProgress(id: string, bytesDone: number, bytesTotal: number, now: number): void;
  setStatus(
    id: string,
    status: DownloadStatus,
    error: string | null,
    bytes: { done: number; total: number } | null,
    now: number
  ): void;
  delete(id: string): void;
  /** DR-062：下载目录变更后，把已完成任务迁到新目录并重新排队 */
  relocate(id: string, input: RelocateDownloadTask, now: number): void;
  /** 启动时把上次进程中断的 downloading/verifying 重置为 queued，返回条数 */
  resetInterrupted(now: number): number;
  /** 02 §7.4：该站点是否已成功下过同一 md5（DR-037） */
  findCompletedMd5(site: AnySiteId, md5: string): boolean;
  /** 缓存 Post 快照到既有 `posts` 表，供下载页在未落盘前展示缩略图（失败不影响入队） */
  cachePostPreviews?(posts: readonly Post[]): void;
}

export interface CreateDownloadTask {
  id: string;
  site: AnySiteId;
  postId: number;
  url: string;
  md5: string | null;
  destPath: string;
  bytesTotal: number;
  now: number;
}

export interface RelocateDownloadTask {
  url: string;
  md5: string | null;
  destPath: string;
  bytesTotal: number;
}

interface TaskRow {
  id: string;
  site: string;
  post_id: number;
  url: string;
  md5: string | null;
  dest_path: string;
  status: string;
  bytes_done: number | null;
  bytes_total: number | null;
  retries: number | null;
  error: string | null;
  created_at: number | null;
  updated_at: number | null;
  preview_url?: string | null;
  sample_url?: string | null;
  file_url?: string | null;
  width?: number | null;
  height?: number | null;
  file_size?: number | null;
  rating?: string | null;
  score?: number | null;
  tags_json?: string | null;
  post_created_at?: number | null;
  source?: string | null;
}

const TagsSchema = z.array(z.object({ name: z.string(), type: z.string() }));

function isRating(value: string | null | undefined): value is Rating {
  return value !== null && value !== undefined && (RATINGS as readonly string[]).includes(value);
}

function parseTags(raw: string | null | undefined): PostTag[] {
  if (raw === null || raw === undefined || raw === '') return [];
  try {
    const parsed = TagsSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

function toPostMeta(row: TaskRow): DownloadTaskPostMeta | undefined {
  const hasJoinedRow =
    row.sample_url !== undefined ||
    row.file_url !== undefined ||
    row.width !== undefined ||
    row.height !== undefined ||
    row.tags_json !== undefined;
  if (!hasJoinedRow) return undefined;
  if (
    row.sample_url === null &&
    row.file_url === null &&
    row.width === null &&
    row.height === null &&
    row.tags_json === null
  ) {
    return undefined;
  }
  const source = typeof row.source === 'string' && row.source.trim() !== '' ? row.source.trim() : undefined;
  return {
    sampleUrl: row.sample_url ?? '',
    fileUrl: row.file_url ?? '',
    width: row.width ?? 0,
    height: row.height ?? 0,
    fileSize: row.file_size ?? 0,
    rating: isRating(row.rating) ? row.rating : 'safe',
    score: row.score ?? 0,
    tags: parseTags(row.tags_json),
    createdAt: row.post_created_at ?? row.created_at ?? 0,
    ...(source !== undefined ? { source } : {})
  };
}

const STATUSES: readonly string[] = [
  'queued',
  'downloading',
  'paused',
  'verifying',
  'done',
  'failed'
];

function isStatus(value: string): value is DownloadStatus {
  return STATUSES.includes(value);
}

/** 数据库里的站点由入队时校验过的站点标识写入；异常值按 yande 读回，避免整表不可用 */
function toSite(value: string): AnySiteId {
  return isAnySiteId(value) ? value : 'yande';
}

function toTask(row: TaskRow): DownloadTask {
  const previewUrl =
    typeof row.preview_url === 'string' && row.preview_url.trim() !== ''
      ? row.preview_url.trim()
      : undefined;
  const postMeta = toPostMeta(row);
  return {
    id: row.id,
    site: toSite(row.site),
    postId: row.post_id,
    url: row.url,
    md5: row.md5,
    destPath: row.dest_path,
    status: isStatus(row.status) ? row.status : 'failed',
    bytesDone: row.bytes_done ?? 0,
    bytesTotal: row.bytes_total ?? 0,
    retries: row.retries ?? 0,
    error: row.error,
    createdAt: row.created_at ?? 0,
    updatedAt: row.updated_at ?? 0,
    ...(previewUrl !== undefined ? { previewUrl } : {}),
    ...(postMeta !== undefined ? { postMeta } : {})
  };
}

const SELECT_COLUMNS = `
  d.id, d.site, d.post_id, d.url, d.md5, d.dest_path, d.status,
  d.bytes_done, d.bytes_total, d.retries, d.error, d.created_at, d.updated_at,
  p.preview_url AS preview_url,
  p.sample_url AS sample_url,
  p.file_url AS file_url,
  p.width AS width,
  p.height AS height,
  p.file_size AS file_size,
  p.rating AS rating,
  p.score AS score,
  p.tags_json AS tags_json,
  p.created_at AS post_created_at,
  p.source AS source
`;

const UPSERT_PREVIEW_SQL = `
INSERT INTO posts (
  site, post_id, md5, preview_url, sample_url, file_url,
  width, height, file_size, rating, score, tags_json, created_at, source, cached_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
ON CONFLICT(site, post_id) DO UPDATE SET
  preview_url = CASE
    WHEN excluded.preview_url <> '' THEN excluded.preview_url
    ELSE posts.preview_url
  END,
  cached_at = excluded.cached_at
`;

export function createDownloadsStore(database: SqlDatabase): DownloadsStore {
  const insert = database.prepare(
    `INSERT INTO download_tasks (
      id, site, post_id, url, md5, dest_path, status,
      bytes_done, bytes_total, retries, error, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'queued', 0, ?, 0, NULL, ?, ?)`
  );
  const selectOne = database.prepare(
    `SELECT ${SELECT_COLUMNS}
      FROM download_tasks d
      LEFT JOIN posts p ON p.site = d.site AND p.post_id = d.post_id
      WHERE d.id = ?`
  );
  const selectAll = database.prepare(
    `SELECT ${SELECT_COLUMNS}
      FROM download_tasks d
      LEFT JOIN posts p ON p.site = d.site AND p.post_id = d.post_id
      ORDER BY d.created_at ASC, d.id ASC`
  );
  const upsertPreviewStmt = database.prepare(UPSERT_PREVIEW_SQL);
  const updateProgressStmt = database.prepare(
    `UPDATE download_tasks SET bytes_done = ?, bytes_total = ?, updated_at = ? WHERE id = ?`
  );
  const updateStatusStmt = database.prepare(
    `UPDATE download_tasks SET status = ?, error = ?, bytes_done = COALESCE(?, bytes_done),
      bytes_total = COALESCE(?, bytes_total), updated_at = ? WHERE id = ?`
  );
  const deleteStmt = database.prepare('DELETE FROM download_tasks WHERE id = ?');
  const relocateStmt = database.prepare(
    `UPDATE download_tasks SET url = ?, md5 = ?, dest_path = ?, bytes_total = ?,
      status = 'queued', bytes_done = 0, error = NULL, updated_at = ? WHERE id = ?`
  );
  const completedMd5Stmt = database.prepare(
    `SELECT 1 AS found FROM download_tasks
      WHERE site = ? AND md5 = ? AND status = 'done' LIMIT 1`
  );
  const resetStmt = database.prepare(
    `UPDATE download_tasks SET status = 'queued', bytes_done = 0, error = NULL, updated_at = ?
      WHERE status IN ('downloading', 'verifying')`
  );

  return {
    create(input) {
      insert.run(
        input.id,
        input.site,
        input.postId,
        input.url,
        input.md5,
        input.destPath,
        input.bytesTotal,
        input.now,
        input.now
      );
      const row = selectOne.get(input.id) as TaskRow | undefined;
      if (row === undefined) throw new Error('下载任务写入后读取失败');
      return toTask(row);
    },
    get(id) {
      const row = selectOne.get(id) as TaskRow | undefined;
      return row === undefined ? null : toTask(row);
    },
    list() {
      return (selectAll.all() as TaskRow[]).map(toTask);
    },
    updateProgress(id, bytesDone, bytesTotal, now) {
      updateProgressStmt.run(bytesDone, bytesTotal, now, id);
    },
    setStatus(id, status, error, bytes, now) {
      updateStatusStmt.run(
        status,
        error,
        bytes === null ? null : bytes.done,
        bytes === null ? null : bytes.total,
        now,
        id
      );
    },
    delete(id) {
      deleteStmt.run(id);
    },
    relocate(id, input, now) {
      relocateStmt.run(input.url, input.md5, input.destPath, input.bytesTotal, now, id);
    },
    resetInterrupted(now) {
      const result = resetStmt.run(now) as { changes?: number };
      return result.changes ?? 0;
    },
    findCompletedMd5(site, md5) {
      return completedMd5Stmt.get(site, md5) !== undefined;
    },
    cachePostPreviews(posts) {
      const now = Date.now();
      for (const post of posts) {
        if (!post.previewUrl.trim().startsWith('https://')) continue;
        upsertPreviewStmt.run(
          post.site,
          post.id,
          post.md5,
          post.previewUrl,
          post.sampleUrl,
          post.fileUrl,
          post.width,
          post.height,
          post.fileSize,
          post.rating,
          post.score,
          JSON.stringify(post.tags),
          post.createdAt,
          post.source ?? '',
          now
        );
      }
    }
  };
}
