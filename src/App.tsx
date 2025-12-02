import { type ReactNode } from "react";
import VirtualizedInfiniteScroller from "./components/VirtualizedInfiniteScroller";

export default function VirtualizedInfiniteScrollDemo(): ReactNode {
  return (
    <VirtualizedInfiniteScroller<string> fetchData={fetchData} />
  )
}

function fetchData(signal: AbortSignal): Promise<string[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const data: string[] = [];
      while (data.length < 10) {
        if (signal.aborted) { return; }
        data.push(`RandomContent-${Math.round(Math.random() * 1000000)}`);
      }
      resolve(data);
    }, 1000)
  })
}