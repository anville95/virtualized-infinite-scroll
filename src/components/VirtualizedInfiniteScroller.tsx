import { useEffect, useRef, useState, type CSSProperties, type PropsWithChildren, type ReactNode, type RefObject } from "react";
import useVirtualizedInfiniteScroll from "../hooks/useVirtualizedInfiniteScroller";
import useVirtualizedInfiniteScrollStyle from "../hooks/useVirtualizedInfiniteScrollStyle";

/**
 * A Component for infinitely scrolling and virtualising
 * @template T? - The data type to be infinitely fetched and virtualized
 * @param Item? - The Component for rendering a single item
 * @param initialValue? - The initial array of data to be rendered
 * @param fetchData - An async function for fetching data array.
 * @param fallback? - A JSX component to be rendered at the bottom while data is being fetched.
 * @param style? - A CSSProperties object for styling the container
*/
export default function VirtualizedInfiniteScroller<T = unknown>({ Item = DefaultItem, initialValue, fetchData, fallback = (<div>Please wait...</div>), style }: PropsWithChildren<{ Item?: ({ data, ref }: PropsWithChildren<{ data: T, ref?: RefObject<HTMLElement | null> }>) => ReactNode | Promise<ReactNode>, initialValue?: T[], fetchData: (signal: AbortSignal) => Promise<T[]>, fallback?: ReactNode, style?: CSSProperties }>): ReactNode | Promise<ReactNode> {
  const [data, setData] = useState<T[]>(initialValue ?? []),
    containerRef = useRef<HTMLDivElement | null>(null),
    itemRef = useRef<HTMLElement | null>(null),
    { visibleData, isFetchingData, hasPreparedToMeasure } = useVirtualizedInfiniteScroll<T>(containerRef, itemRef, fetchData, (newData) => setData(oldData => [...oldData, ...newData]), data);
  useVirtualizedInfiniteScrollStyle();
  useEffect(() => {
    if (hasPreparedToMeasure) {
      setData(d => [...d]);
    }
  }, [hasPreparedToMeasure]);
  return (
    <div id="anville-virtualized-infinite-scroller">
      <div style={{ ...style }} tabIndex={0} ref={containerRef} id="anville-virtualized-infinite-scroller-child">
        {(data.length > 0 && visibleData.length === 0) && (<Item ref={itemRef} data={data[0]} />)}
        {visibleData.length > 0 && visibleData.map((data, index) => (<Item key={index} data={data} />))}
        {(isFetchingData || data.length === 0) && fallback}
      </div>
    </div>
  )
}

function DefaultItem<T = unknown>({ data, ref }: PropsWithChildren<{ data: T, ref?: RefObject<HTMLElement | null> }>): ReactNode | Promise<ReactNode> {
  switch (typeof data) {
    case "object":
      return Array.isArray(data) ?
        (<div ref={(ref as RefObject<HTMLDivElement>) ?? undefined} className="anville-default-item">{data.map((d, k) => <DefaultItem data={d} key={k} />)}</div>) :
        data !== null ?
          (
            Object.keys(data).length > 0 ?
              <div ref={(ref as RefObject<HTMLDivElement>) ?? undefined} className="anville-default-item">{Object.keys(data).map((key, k) => (typeof (data as any)[key] === "string" ? (<div key={k} className="anville-default-item">{key}: {(data as any)[key]}</div>) : (<div className="anville-default-item">{key}: <DefaultItem data={(data as any)[key]} /></div>)))}</div> :
              (<div ref={(ref as RefObject<HTMLDivElement>) ?? undefined} className="anville-default-item">{"{}"}</div>)
          ) :
          <div ref={(ref as RefObject<HTMLDivElement>) ?? undefined} className="anville-default-item">{data}</div>
    case "string":
      return (<div ref={(ref as RefObject<HTMLDivElement>) ?? undefined} className="anville-default-item">{data}</div>);
    default:
      return (<div ref={(ref as RefObject<HTMLDivElement>) ?? undefined} className="anville-default-item">{"Oh my God!"}</div>);
  }
}