import { createImageStore, type ImageSnapshot, type ImageStore } from '@renderer/image-store';
import { buildImageProtocolUrl, IMAGE_PROTOCOL_SCHEME } from '@shared/image-protocol';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

export type ImageSnapshotState = ImageSnapshot & {
  retry(): void;
  markReady(): void;
  markError(): void;
};

let imageStore: ImageStore | null = null;

function resolveStreamUrl(url: string, requestId: string): string {
  return url.startsWith(`${IMAGE_PROTOCOL_SCHEME}:`) ? url : buildImageProtocolUrl(url, requestId);
}

/** 渲染层单例；延迟创建，避免测试环境在 import 阶段访问 window（05 §2） */
function getImageStore(): ImageStore {
  if (imageStore === null) {
    imageStore = createImageStore({
      api: window.booru,
      buildStreamUrl: resolveStreamUrl
    });
  }
  return imageStore;
}

/** 订阅单张图片的加载状态，并在挂载/切图时触发流式加载（DR-028） */
export function useImageSnapshot(url: string): ImageSnapshotState {
  const store = getImageStore();
  const subscribe = useCallback(
    (listener: () => void) => {
      return store.subscribe(url, listener);
    },
    [store, url]
  );
  const getSnapshot = useCallback(() => store.getSnapshot(url), [store, url]);
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    store.load(url);
  }, [store, url]);

  const retry = useCallback(() => {
    store.load(url);
  }, [store, url]);

  const markReady = useCallback(() => {
    store.markReady(url);
  }, [store, url]);

  const markError = useCallback(() => {
    store.markError(url);
  }, [store, url]);

  return { ...snapshot, retry, markReady, markError };
}
