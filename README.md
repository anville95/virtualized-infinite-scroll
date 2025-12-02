## virtualized-infinite-scroll
A package defining a VirtualizedInfiniteScroller component for virtualizing infinitely fetched data.  
***To test, run `npm run dev`***  
This component has only one mandatory prop; fetchData function.
The VirtualizedInfiniteScroller component is as follows:
```jsx
<VirtualizedInfiniteScroller<T = unknown> Item? = {({ data, ref }: PropsWithChildren<{ data: T, ref?: RefObject<HTMLElement | null> }>) => ReactNode | Promise<ReactNode>} initialValue? = {T[]} fetchData = {(signal: AbortSignal) => Promise<T[]>} fallback? = {ReactNode} style? = {CSSProperties} />
```
initialValue prop is the the initial data to be virtualized. The fetchData prop is a mandatory prop that accepts an abort signal so as to halt fetching if the request gets cancelled i.e. during clean up. The fallback is a ReactNode that gets rendered at the bottom of the container when fetching data. The style is used to style the container.  

This package also includes a hook for arbitrary use in a consumer's low level implementation as follows:
```typescript
function useVirtualizedInfiniteFetch<T>(fetchData: FetchDataFunction<T>, onDataFetched: OnDataFetchedFunction<T>, lastItemIndex: number, data: T[], initialFetchEffect?: Function): boolean;
function useVirtualizedInfiniteFetch<T>(fetchData: FetchDataFunction<T>, onDataFetched: OnDataFetchedFunction<T>, lastItemIndex: number, data: T[], threshold: number, initialFetchEffect?: Function): boolean;
```