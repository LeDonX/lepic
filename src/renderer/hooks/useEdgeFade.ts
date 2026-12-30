import { type RefObject, useEffect } from 'react';

const EDGE_THRESHOLD_PX = 2;

/** 根据滚动位置与溢出情况更新上下边缘羽化属性 */
export function syncScrollEdgeFade(element: HTMLElement | null): void {
  if (!element) return;
  const maxScroll = element.scrollHeight - element.clientHeight;
  if (maxScroll <= EDGE_THRESHOLD_PX) {
    delete element.dataset.fadeTop;
    delete element.dataset.fadeBottom;
    return;
  }
  if (element.scrollTop > EDGE_THRESHOLD_PX) {
    element.dataset.fadeTop = 'true';
  } else {
    delete element.dataset.fadeTop;
  }
  if (element.scrollTop < maxScroll - EDGE_THRESHOLD_PX) {
    element.dataset.fadeBottom = 'true';
  } else {
    delete element.dataset.fadeBottom;
  }
}

/** 监听容器滚动与内容/尺寸变化，驱动上下边缘羽化遮罩 */
export function useScrollEdgeFade(
  ref: RefObject<HTMLElement>,
  active: boolean,
  contentVersion: number
): void {
  useEffect(() => {
    if (!active) return;
    const element = ref.current;
    if (!element) return;

    const update = (): void => {
      syncScrollEdgeFade(element);
    };

    update();
    element.addEventListener('scroll', update, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(element);
    return () => {
      element.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [active, contentVersion, ref]);
}
