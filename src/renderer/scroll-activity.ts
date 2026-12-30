const SCROLL_IDLE_MS = 900;

/**
 * 监听全局捕获阶段 scroll 事件，为正在滚动的容器短暂标记 `data-scrolling="true"`，
 * 实现停止滚动后自动隐退的微光滚动条交互。
 */
export function installScrollActivityTracker(): () => void {
  const timers = new WeakMap<HTMLElement, number>();

  const onScroll = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    target.dataset.scrolling = 'true';
    const prev = timers.get(target);
    if (prev !== undefined) window.clearTimeout(prev);
    const next = window.setTimeout(() => {
      delete target.dataset.scrolling;
      timers.delete(target);
    }, SCROLL_IDLE_MS);
    timers.set(target, next);
  };

  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
  return () => {
    document.removeEventListener('scroll', onScroll, { capture: true });
  };
}
