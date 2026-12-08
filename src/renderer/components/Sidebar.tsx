import type { CSSProperties, MouseEvent, ReactElement } from 'react';
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import { type PageId, VISIBLE_NAV_ITEMS } from '../navigation';
import styles from './Sidebar.module.css';

interface SidebarProps {
  activePage: PageId;
  collapsed: boolean;
  onNavigate: (page: PageId) => void;
  onToggleSidebar: () => void;
}

interface RippleState {
  id: number;
  x: number;
  y: number;
}

/** 07 DR-140：图标列常驻，展开后显示菜单标签；扁平磨砂滑块 + 2D 双色矢量交互微动效。 */
export function Sidebar({
  activePage,
  collapsed,
  onNavigate,
  onToggleSidebar
}: SidebarProps): ReactElement {
  const toggleLabel = collapsed ? '展开侧栏' : '收起侧栏';
  const rootRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const indicatorRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Partial<Record<PageId, HTMLButtonElement | null>>>({});
  const hasMeasuredRef = useRef(false);
  const prevCollapsedRef = useRef(collapsed);
  const collapseTimerRef = useRef<number | null>(null);
  const pulseRafRef = useRef<number | null>(null);
  const rippleCounterRef = useRef(0);

  const [pulsedItem, setPulsedItem] = useState<PageId | 'collapse' | null>(null);
  const [ripples, setRipples] = useState<Partial<Record<PageId | 'collapse', RippleState>>>({});

  const syncIndicator = useCallback(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    const activeButton = itemRefs.current[activePage];
    if (!nav || !indicator || !activeButton) return;

    indicator.style.setProperty('--indicator-y', `${activeButton.offsetTop}px`);
    indicator.style.setProperty('--indicator-h', `${activeButton.offsetHeight}px`);

    if (!hasMeasuredRef.current) {
      hasMeasuredRef.current = true;
      nav.dataset.indicatorReady = 'true';
    }
  }, [activePage]);

  useLayoutEffect(() => {
    syncIndicator();
  }, [syncIndicator, collapsed]);

  useLayoutEffect(() => {
    if (prevCollapsedRef.current === collapsed) return;
    prevCollapsedRef.current = collapsed;

    const root = rootRef.current;
    if (!root) return;
    root.dataset.transition = collapsed ? 'collapsing' : 'expanding';
    if (collapseTimerRef.current !== null) {
      window.clearTimeout(collapseTimerRef.current);
    }
    collapseTimerRef.current = window.setTimeout(() => {
      if (rootRef.current) {
        delete rootRef.current.dataset.transition;
      }
      collapseTimerRef.current = null;
    }, 480);
  }, [collapsed]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      syncIndicator();
    });
    observer.observe(nav);
    return () => {
      observer.disconnect();
      if (collapseTimerRef.current !== null) {
        window.clearTimeout(collapseTimerRef.current);
      }
      if (pulseRafRef.current !== null) {
        window.cancelAnimationFrame(pulseRafRef.current);
      }
    };
  }, [syncIndicator]);

  const spawnFeedback = (key: PageId | 'collapse', event: MouseEvent<HTMLButtonElement>): void => {
    const rect = event.currentTarget.getBoundingClientRect();
    const hasPointerPos = event.clientX !== 0 || event.clientY !== 0;
    const x = hasPointerPos ? event.clientX - rect.left : rect.width / 2;
    const y = hasPointerPos ? event.clientY - rect.top : rect.height / 2;
    const id = ++rippleCounterRef.current;

    setRipples((prev) => ({ ...prev, [key]: { id, x, y } }));
    setPulsedItem(null);
    if (pulseRafRef.current !== null) {
      window.cancelAnimationFrame(pulseRafRef.current);
    }
    pulseRafRef.current = window.requestAnimationFrame(() => {
      pulseRafRef.current = null;
      setPulsedItem(key);
    });
  };

  return (
    <aside ref={rootRef} className={styles.root} data-collapsed={collapsed}>
      <nav ref={navRef} className={styles.items} aria-label="主导航">
        <div ref={indicatorRef} className={styles.activeIndicator} aria-hidden="true" />

        {VISIBLE_NAV_ITEMS.map((item, index) => (
          <Fragment key={item.id}>
            {item.id === 'settings' && (
              <button
                type="button"
                className={`${styles.item} ${styles.collapse}`}
                style={{ '--item-index': index } as CSSProperties}
                aria-label={toggleLabel}
                aria-expanded={!collapsed}
                title={toggleLabel}
                data-pulsing={pulsedItem === 'collapse' ? 'true' : undefined}
                onClick={(event) => {
                  spawnFeedback('collapse', event);
                  onToggleSidebar();
                }}
                onAnimationEnd={(event) => {
                  if (event.target === event.currentTarget && pulsedItem === 'collapse') {
                    setPulsedItem(null);
                  }
                }}
              >
                <RippleLayer
                  ripple={ripples.collapse}
                  onDone={() =>
                    setRipples((prev) => {
                      const next = { ...prev };
                      delete next.collapse;
                      return next;
                    })
                  }
                />
                <span className={styles.icon} aria-hidden="true">
                  <CollapseIcon />
                </span>
              </button>
            )}
            <button
              ref={(node) => {
                itemRefs.current[item.id] = node;
              }}
              type="button"
              className={styles.item}
              style={
                { '--item-index': item.id === 'settings' ? index + 1 : index } as CSSProperties
              }
              data-nav-id={item.id}
              aria-label={item.label}
              title={collapsed ? item.label : undefined}
              aria-current={activePage === item.id ? 'page' : undefined}
              data-pulsing={pulsedItem === item.id ? 'true' : undefined}
              onClick={(event) => {
                spawnFeedback(item.id, event);
                onNavigate(item.id);
              }}
              onAnimationEnd={(event) => {
                if (event.target === event.currentTarget && pulsedItem === item.id) {
                  setPulsedItem(null);
                }
              }}
            >
              <RippleLayer
                ripple={ripples[item.id]}
                onDone={() =>
                  setRipples((prev) => {
                    const next = { ...prev };
                    delete next[item.id];
                    return next;
                  })
                }
              />
              <span className={styles.icon} aria-hidden="true">
                <NavIcon id={item.id} />
              </span>
              <span className={styles.label}>{item.label}</span>
            </button>
          </Fragment>
        ))}
      </nav>
    </aside>
  );
}

function RippleLayer({
  ripple,
  onDone
}: {
  ripple: RippleState | undefined;
  onDone: () => void;
}): ReactElement | null {
  if (!ripple) return null;
  return (
    <span
      key={ripple.id}
      className={styles.ripple}
      style={{ left: `${ripple.x}px`, top: `${ripple.y}px` }}
      aria-hidden="true"
      onAnimationEnd={onDone}
    />
  );
}

function CollapseIcon(): ReactElement {
  return (
    <svg {...iconProps} width="20" height="20" className={styles.collapseSvg}>
      <path d="M4.5 5.5v13" className={styles.collapseRail} />
      <path d="m8.5 7 5 5-5 5" className={styles.chevronTrail} />
      <path d="m14 7 5 5-5 5" className={styles.chevronLead} />
    </svg>
  );
}

/** 24px 网格精绘双色扁平矢量图标，支持悬停、激活与点击的多段微动效 */
function NavIcon({ id }: { id: PageId }): ReactElement {
  switch (id) {
    case 'home':
      return (
        <svg {...iconProps} className={styles.svgHome}>
          <circle cx="17" cy="2" r="1.05" className={`${styles.homePuff} ${styles.puffOne}`} />
          <circle cx="18.6" cy="0.4" r="0.75" className={`${styles.homePuff} ${styles.puffTwo}`} />
          <path
            d="M15.5 6.2V4.3a.8.8 0 0 1 .8-.8h1.1a.8.8 0 0 1 .8.8v4.1"
            className={styles.homeChimney}
          />
          <path
            d="M5 10.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8.5L12 4.2Z"
            className={styles.homeFill}
          />
          <path d="M5 10.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8.5" className={styles.homeWalls} />
          <path d="M9.6 21v-5.1a2.4 2.4 0 0 1 4.8 0V21" className={styles.homeDoor} />
          <path d="M2.8 11.4 11.3 3.7a1.05 1.05 0 0 1 1.4 0l8.5 7.7" className={styles.homeRoof} />
        </svg>
      );
    case 'daily':
      return (
        <svg {...iconProps} className={styles.svgDaily}>
          <g className={styles.calSheet}>
            <path d="M3 7.8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3V9.6H3Z" className={styles.calHeader} />
            <rect x="3" y="4.8" width="18" height="16.2" rx="3" className={styles.calFrame} />
            <path d="M3 9.6h18" className={styles.calDivider} />
          </g>
          <g className={styles.calRings}>
            <path d="M8.5 2.5v3.4M15.5 2.5v3.4" />
          </g>
          <path
            d="M10.4 12.1l.72 2.08 2.08.72-2.08.72-.72 2.08-.72-2.08-2.08-.72 2.08-.72Z"
            className={styles.calStar}
          />
          <circle cx="16.4" cy="13.2" r="1.1" className={styles.calDot} />
        </svg>
      );
    case 'favorites':
      return (
        <svg {...iconProps} className={styles.svgFavorites}>
          <path
            d="M4.2 1.8l.45 1.15 1.15.45-1.15.45L4.2 5l-.45-1.15-1.15-.45 1.15-.45Z"
            className={`${styles.heartSpark} ${styles.sparkA}`}
          />
          <circle cx="19.8" cy="4.2" r="1.15" className={`${styles.heartSpark} ${styles.sparkB}`} />
          <circle
            cx="20.1"
            cy="14.8"
            r="0.95"
            className={`${styles.heartSpark} ${styles.sparkC}`}
          />
          <g className={styles.heartGroup}>
            <path
              d="M12 20.4s-7.4-4.65-9.15-9.05C1.75 8.5 3.15 4.5 6.8 3.9c2.1-.35 4.05.6 5.2 2.15 1.15-1.55 3.1-2.5 5.2-2.15 3.65.6 5.05 4.6 3.95 7.45C19.4 15.75 12 20.4 12 20.4Z"
              className={styles.heartMain}
            />
            <path d="M6.4 7.7c.42-1.1 1.28-1.78 2.25-1.92" className={styles.heartGloss} />
          </g>
        </svg>
      );
    case 'downloads':
      return (
        <svg {...iconProps} className={styles.svgDownloads}>
          <path
            d="M4.2 16.4h15.6v1.6a2.4 2.4 0 0 1-2.4 2.4H6.6a2.4 2.4 0 0 1-2.4-2.4Z"
            className={styles.dlBed}
          />
          <path
            d="M3.5 15v2.9A3.1 3.1 0 0 0 6.6 21h10.8a3.1 3.1 0 0 0 3.1-3.1V15"
            className={styles.dlTray}
          />
          <path d="M8.2 18.2h7.6" className={styles.dlBeam} />
          <circle cx="12" cy="2.6" r="1.05" className={styles.dlDropOne} />
          <path d="M12 5.4v1.7" className={styles.dlDropTwo} />
          <g className={styles.dlArrow}>
            <path d="M12 9.1v6.4M8 11.7l4 4 4-4" />
          </g>
        </svg>
      );
    case 'settings':
      return (
        <svg {...iconProps} className={styles.svgSettings}>
          <path
            d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2Z"
            className={styles.gearOuter}
          />
          <g className={styles.gearCore}>
            <circle cx="12" cy="12" r="3.6" className={styles.gearRing} />
            <path d="M12 8.4v1.4M9 13.7l1.2-.7M15 13.7l-1.2-.7" className={styles.gearSpokes} />
          </g>
          <circle cx="12" cy="12" r="1.25" className={styles.gearJewel} />
        </svg>
      );
  }
}

const iconProps = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round',
  strokeLinejoin: 'round'
} as const;
