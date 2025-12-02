import { useEffect, useRef } from "react";

type FetchDataFunction<T> = (signal: AbortSignal) => Promise<T[]>;
type OnDataFetchedFunction<T> = (data: T[]) => void;

/**
 * A custom hook for infinitely fetching data when certain conditions are met.
 * @template T - The data whose array is fetched.
 * @param fetchData - An async function for fetching the data array when needed.
 * @param onDataFetched - A listener that accepts the fetched data array.
 * @param lastItemIndex - The index of the last item in the viewport.
 * @param data - An array of all the available data.
 * @param initialFetchEffect? - A function to be ran if an initial data fetch is performed.
 * @param threshold? - The percentage of quotient beyond which fetching is done.
 * @returns a boolean value indicating whether a data fetching operation is underway.
*/
function useVirtualizedInfiniteFetch<T>(fetchData: FetchDataFunction<T>, onDataFetched: OnDataFetchedFunction<T>, lastItemIndex: number, data: T[], initialFetchEffect?: Function): boolean;
function useVirtualizedInfiniteFetch<T>(fetchData: FetchDataFunction<T>, onDataFetched: OnDataFetchedFunction<T>, lastItemIndex: number, data: T[], threshold: number, initialFetchEffect?: Function): boolean;
function useVirtualizedInfiniteFetch<T = unknown>(fetchData: FetchDataFunction<T>, onDataFetched: OnDataFetchedFunction<T>, lastItemIndex: number, data: T[], probablyInitialFetchEffectOrThreshold?: Function | number, probablyInitialFetchEffect?: Function): boolean {
  let threshold: number = 0.8,
    initialFetchEffect = ((f: unknown) => f) as Function;
  if (typeof probablyInitialFetchEffectOrThreshold === "function") {
    initialFetchEffect = probablyInitialFetchEffectOrThreshold;
  } else if (typeof probablyInitialFetchEffectOrThreshold === "number") {
    threshold = Math.max(0, Math.min(1, probablyInitialFetchEffectOrThreshold));
    initialFetchEffect = probablyInitialFetchEffect ?? initialFetchEffect;
  }

  const isFetchingDataRef = useRef<boolean>(false),
    setFetchingData = (value: boolean) => { isFetchingDataRef.current = value };
  useEffect(() => {
    if (data.length === 0) {
      const abortController = new AbortController();
      setFetchingData(true);
      fetchData(abortController.signal)
        .then(newData => {
          onDataFetched(newData);
          initialFetchEffect();
        })
        .catch(console.error)
        .finally(() => setFetchingData(false));
      return () => { if (isFetchingDataRef.current) { setFetchingData(false); abortController.abort("Fetching aborted..."); } };
    }
    return;
  }, []);
  useEffect(() => {
    if (((lastItemIndex + 1) / data.length) >= threshold) {
      if (!isFetchingDataRef.current) {
        const abortController = new AbortController();
        setFetchingData(true);
        fetchData(abortController.signal)
          .then(newData => {
            onDataFetched(newData);
          })
          .catch(console.error)
          .finally(() => setFetchingData(false));
        return () => { if (isFetchingDataRef.current) { setFetchingData(false); abortController.abort("Fetching aborted..."); } }
      }
    }
    return;
  }, [lastItemIndex, data]);
  return isFetchingDataRef.current;
}

export default useVirtualizedInfiniteFetch;