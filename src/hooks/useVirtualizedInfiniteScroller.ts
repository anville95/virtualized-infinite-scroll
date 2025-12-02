import useVirtualizedInfiniteFetch from "./useVirtualizedInfiniteFetch";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

type ScrollDirection = "column" | "row";
type FetchDataFunction<T> = (signal: AbortSignal) => Promise<T[]>;
type OnDataFetchedFunction<T> = (data: T[]) => void;
type ReturnType<T> = { isFetchingData: boolean, visibleData: T[], hasPreparedToMeasure: boolean };

/**
 * A custom hook for managing the virtualized infinite scrolling.
 * @template T? - The type of the data whose infinite fetching is virtualized
 * @param containerRef - A ref object to the container for data rendering.
 * @param itemRef - a ref object to a single item prior to measurements being made.
 * @param fetchData - An async function for fetching data array.
 * @param onDataFetched - A function accepting the data array after it has been fetched.
 * @param data - an array of all the available data
 * @param initialFetchEffect? - A function to be called if an initial data fetch is performed.
 * @param threshold? - The percentage of scrolling beyond which data ferching is performed.
 * @param scrollDirection? - The direction of scrolling of the rendered items.
 * @returns an object of type { isFetchingData: boolean, visibleData: T[], hasPreparedToMeasure: boolean }
*/
function useVirtualizedInfiniteScroll<T = unknown>(containerRef: RefObject<HTMLElement | null>, itemRef: RefObject<HTMLElement | null>, fetchData: FetchDataFunction<T>, onDataFetched: OnDataFetchedFunction<T>, data: T[], initialFetchEffect?: Function): ReturnType<T>;
function useVirtualizedInfiniteScroll<T = unknown>(containerRef: RefObject<HTMLElement | null>, itemRef: RefObject<HTMLElement | null>, fetchData: FetchDataFunction<T>, onDataFetched: OnDataFetchedFunction<T>, data: T[], threshold: number, initialFetchEffect?: Function): ReturnType<T>;
function useVirtualizedInfiniteScroll<T = unknown>(containerRef: RefObject<HTMLElement | null>, itemRef: RefObject<HTMLElement | null>, fetchData: FetchDataFunction<T>, onDataFetched: OnDataFetchedFunction<T>, data: T[], scrollDirection: ScrollDirection, initialFetchEffect?: Function): ReturnType<T>;
function useVirtualizedInfiniteScroll<T = unknown>(containerRef: RefObject<HTMLElement | null>, itemRef: RefObject<HTMLElement | null>, fetchData: FetchDataFunction<T>, onDataFetched: OnDataFetchedFunction<T>, data: T[], scrollDirection: ScrollDirection, threshold: number, initialFetchEffect?: Function): ReturnType<T>;
function useVirtualizedInfiniteScroll<T = unknown>(containerRef: RefObject<HTMLElement | null>, itemRef: RefObject<HTMLElement | null>, fetchData: FetchDataFunction<T>, onDataFetched: OnDataFetchedFunction<T>, data: T[], scrollDirection: ScrollDirection, threshold: number, bufferPercentage: number, initialFetchEffect?: Function): ReturnType<T>;
function useVirtualizedInfiniteScroll<T = unknown>(containerRef: RefObject<HTMLElement | null>, itemRef: RefObject<HTMLElement | null>, fetchData: FetchDataFunction<T>, onDataFetched: OnDataFetchedFunction<T>, data: T[], probablyInitialFetchEffectOrThresholdOrScrollDir?: Function | number | ScrollDirection, probablyInitialFetchEffectOrThreshold?: Function | number, probablyInitialFetchEffectOrBufferPercentage?: Function | number, probablyInitialFetchEffect?: Function): ReturnType<T> {
  let scrollDirection: ScrollDirection = "column",
    threshold: number = 0.8,
    bufferPercentage: number = 0,
    initialFetchEffect = ((f: unknown) => f) as Function;
  if (probablyInitialFetchEffectOrThresholdOrScrollDir) {
    if (typeof probablyInitialFetchEffectOrThresholdOrScrollDir === "number") {
      threshold = normalizePercentage(probablyInitialFetchEffectOrThresholdOrScrollDir, 0.8);
    } else if (typeof probablyInitialFetchEffectOrThresholdOrScrollDir === "string") {
      scrollDirection = probablyInitialFetchEffectOrThresholdOrScrollDir;
    }
    if (probablyInitialFetchEffectOrThreshold) {
      if (typeof probablyInitialFetchEffectOrThreshold === "function") {
        initialFetchEffect = probablyInitialFetchEffectOrThreshold;
      } else if (typeof probablyInitialFetchEffectOrThreshold === "number") {
        threshold = normalizePercentage(probablyInitialFetchEffectOrThreshold, 0.8);
      }
      if (probablyInitialFetchEffectOrBufferPercentage) {
        if (typeof probablyInitialFetchEffectOrBufferPercentage === "function") {
          initialFetchEffect = probablyInitialFetchEffectOrBufferPercentage
        } else if (typeof probablyInitialFetchEffectOrBufferPercentage === "number") {
          bufferPercentage = normalizePercentage(probablyInitialFetchEffectOrBufferPercentage, 0);
        }
        initialFetchEffect = probablyInitialFetchEffect ?? initialFetchEffect;
      }
    }
  }
  const [metrics, setMetrics] = useState({ firstItemIndex: 0, itemCount: 0 }),
    [hasPreparedToMeasure, setPreparedToMeasure] = useState(Boolean(data.length)),
    isFetchingData = useVirtualizedInfiniteFetch<T>(
      fetchData,
      onDataFetched,
      metrics.firstItemIndex + metrics.itemCount,
      data,
      threshold,
      () => {
        setPreparedToMeasure(true);
        initialFetchEffect();
      }
    ),
    [visibleData, setVisibleData] = useState<T[]>([]),
    prevTouchData = useRef({ touchId: 0, clientX: 0, clientY: 0 }),
    dataRef = useRef(data);
  dataRef.current = data;

  useLayoutEffect(() => {
    if (containerRef.current && itemRef.current) {
      setMetrics(m => ({
        ...m,
        itemCount: Math.round(
          (1 + bufferPercentage) * (
            scrollDirection === "column" ?
              (containerRef.current as HTMLElement).offsetHeight / (itemRef.current as HTMLElement).clientHeight :
              (containerRef.current as HTMLElement).offsetWidth / (itemRef.current as HTMLElement).clientWidth
          ))
      }));
      setPreparedToMeasure(false);
    }
  }, [itemRef.current]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.addEventListener("touchstart", onTouchStart);
      containerRef.current.addEventListener("touchmove", onTouchMove);
      containerRef.current.addEventListener("wheel", onScrollWheel);
      containerRef.current.addEventListener("keydown", onKeyDown);
      return () => {
        containerRef.current?.removeEventListener("touchstart", onTouchStart);
        containerRef.current?.removeEventListener("touchmove", onTouchMove);
        containerRef.current?.removeEventListener("wheel", onScrollWheel);
        containerRef.current?.removeEventListener("keydown", onKeyDown);
      }
    }
    return;
  }, [containerRef.current]);

  useEffect(() => {
    setVisibleData(data.length > metrics.firstItemIndex + metrics.itemCount ? [...data.slice(metrics.firstItemIndex, metrics.firstItemIndex + metrics.itemCount)] : v => v);
  }, [metrics, data]);

  function onScrollAttempt(scrollToEnd: boolean): void;
  function onScrollAttempt(deltaX: number, deltaY: number): void;
  function onScrollAttempt(deltaXOrScrollToEnd: boolean | number, deltaY?: number) {
    if (typeof deltaXOrScrollToEnd === "boolean") {
      setMetrics(m => ({ ...m, firstItemIndex: deltaXOrScrollToEnd ? dataRef.current.length - m.itemCount : 0 }));
    } else if (deltaY) {
      const delta = scrollDirection === "column" ? deltaY : deltaXOrScrollToEnd;
      setMetrics(m => ({ ...m, firstItemIndex: delta < 0 ? Math.max(m.firstItemIndex - 1, 0) : Math.min(m.firstItemIndex + 1, dataRef.current.length - m.itemCount) }));
    }
  }

  const onTouchStart = (event: TouchEvent) => {
    prevTouchData.current = {
      touchId: event.touches[0].identifier,
      clientX: event.touches[0].clientX,
      clientY: event.touches[0].clientY
    }
  }

  const onTouchMove = (event: TouchEvent) => {
    const touch = Array.from(event.touches).find(t => (t.identifier === prevTouchData.current.touchId));
    if (touch) {
      onScrollAttempt(touch.clientX - prevTouchData.current.clientX, touch.clientY - prevTouchData.current.clientY);
    }
  }

  const onScrollWheel = (event: WheelEvent) => {
    onScrollAttempt(event.deltaX, event.deltaY);
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (["ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "PageUp",
      "PageDown",
      "Home",
      "End"
    ].includes(event.key)) {
      if (scrollDirection === "column") {
        switch (event.key) {
          case "ArrowUp":
            onScrollAttempt(0, -1);
            break;
          case "PageUp":
            onScrollAttempt(0, -1);
            break;
          case "ArrowDown":
            onScrollAttempt(0, 1);
            break;
          case "PageDown":
            onScrollAttempt(0, 1);
            break;
          case "Home":
            onScrollAttempt(false);
            break;
          case "End":
            onScrollAttempt(true);
            break;
        }
      } else {
        switch (event.key) {
          case "ArrowLeft":
            onScrollAttempt(-1, 0);
            break;
          case "ArrowRight":
            onScrollAttempt(1, 0);
            break;
        }
      }
    }
  }

  return { isFetchingData, visibleData, hasPreparedToMeasure };
}

function normalizePercentage(num: number, defaultPercentage: 0.8 | 0) {
  return (1 > num && 0 < num) ? num : defaultPercentage;
}


export default useVirtualizedInfiniteScroll;