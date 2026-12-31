import type { DownloadAction, DownloadTask } from '@shared/downloads';
import type { ReactElement } from 'react';

import styles from './TaskList.module.css';
import { TaskRow } from './TaskRow';

export interface TaskListProps {
  tasks: DownloadTask[];
  busyId: string | null;
  missingIds: ReadonlySet<string>;
  onAction(task: DownloadTask, action: DownloadAction): void;
  onOpen(task: DownloadTask, source?: HTMLButtonElement): void;
  onReveal(task: DownloadTask): void;
  onDelete(task: DownloadTask): void;
}

/** 02 §14.1 / T-26：下载任务卡片网格容器，只负责滚动与渲染，进度由事件推送 */
export function TaskList({
  tasks,
  busyId,
  missingIds,
  onAction,
  onOpen,
  onReveal,
  onDelete
}: TaskListProps): ReactElement {
  return (
    <div className={styles.grid}>
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          busy={busyId === task.id}
          fileMissing={missingIds.has(task.id)}
          onAction={onAction}
          onOpen={onOpen}
          onReveal={onReveal}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
