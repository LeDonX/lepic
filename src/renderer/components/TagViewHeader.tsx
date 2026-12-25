import type { TagType } from '@shared/models';
import type { ReactElement } from 'react';
import { useState } from 'react';

import { TAG_TYPE_LABELS } from './TagList';
import styles from './TagViewHeader.module.css';
import { Button } from './ui/Button';
import { Icon } from './ui/Icon';

export interface TagViewHeaderProps {
  tag: string;
  tagType: TagType | null;
  backLabel: string;
  followed: boolean;
  followPending: boolean;
  followDisabled: boolean;
  followDisabledReason?: string;
  followNotice: string | null;
  followError: string | null;
  onBack(): void;
  onToggleFollow(): void;
}

/**
 * 标签视图页眉：单行紧凑左对齐排布，直接贴合开放玻璃画布，与全局胶囊控件风格统一。
 * 顺序：返回胶囊 → 当前标签（名称 + 分类）→ 关注胶囊 → 操作反馈提示。
 */
export function TagViewHeader({
  tag,
  tagType,
  backLabel,
  followed,
  followPending,
  followDisabled,
  followDisabledReason,
  followNotice,
  followError,
  onBack,
  onToggleFollow
}: TagViewHeaderProps): ReactElement {
  const [pulseSeq, setPulseSeq] = useState(0);

  const followTitle = followDisabled
    ? (followDisabledReason ?? '无法关注该标签')
    : followed
      ? '取消关注'
      : '关注该标签，新作品会出现在关注动态';

  const handleFollowClick = (): void => {
    setPulseSeq((prev) => prev + 1);
    onToggleFollow();
  };

  return (
    <header className={styles.root} aria-label="标签视图">
      <Button
        size="md"
        variant="secondary"
        type="button"
        className={styles.backButton}
        aria-label={`返回${backLabel}`}
        title={`返回「${backLabel}」`}
        onClick={onBack}
      >
        <span className={styles.backIcon} aria-hidden="true">
          <Icon name="back" />
        </span>
        <span>返回</span>
      </Button>

      <div className={styles.identity}>
        <h1 className={styles.title} title={tag}>
          <span className={styles.hash} data-type={tagType ?? undefined} aria-hidden="true">
            #
          </span>
          <span className={styles.titleText}>{tag}</span>
        </h1>
        {tagType !== null ? (
          <span className={styles.typePill} data-type={tagType}>
            {TAG_TYPE_LABELS[tagType]}
          </span>
        ) : null}
      </div>

      <span className={styles.followWrap}>
        {pulseSeq > 0 ? (
          <span
            key={pulseSeq}
            className={styles.followRing}
            data-followed={followed ? 'true' : undefined}
            aria-hidden="true"
          />
        ) : null}
        <Button
          size="sm"
          variant="secondary"
          type="button"
          className={styles.followButton}
          data-followed={followed ? 'true' : undefined}
          loading={followPending}
          disabled={followDisabled}
          title={followTitle}
          onClick={handleFollowClick}
        >
          {!followPending ? (
            <span
              key={followed ? 'followed' : 'idle'}
              className={styles.followIcon}
              data-followed={followed ? 'true' : undefined}
              aria-hidden="true"
            >
              <Icon name={followed ? 'check' : 'plus'} />
            </span>
          ) : null}
          <span>{followed ? '已关注' : '关注'}</span>
        </Button>
      </span>

      {followError !== null ? (
        <p key={`err:${followError}`} className={styles.noticeError} role="alert" title={followError}>
          {followError}
        </p>
      ) : followNotice !== null ? (
        <p key={`ok:${followNotice}`} className={styles.notice} role="status" title={followNotice}>
          {followNotice}
        </p>
      ) : null}
    </header>
  );
}
