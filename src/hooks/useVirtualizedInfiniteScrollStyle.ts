import { useInsertionEffect } from "react";

const STYLE_BLOCKS: string[] = [
  `div#anville-virtualized-infinite-scroller {
      display: table;
      padding: 0.2rem;
      border: solid 1px #587;
      border-radius: 0.4rem;
      background-color: #9fa;
  }`,
  `div#anville-virtualized-infinite-scroller-child {
      width: 20rem;
      height: 15rem;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      overflow-y: scroll;
  }`,
  `div#anville-virtualized-infinite-scroller-child:focus {
    outline: none;
  }`,
  `div#anville-virtualized-infinite-scroller-child::-webkit-scrollbar {
    width: 8px;
  }`,
  `div#anville-virtualized-infinite-scroller-child::-webkit-scrollbar-track {
    background-color: #8b9;
    border-radius: 4px;
  }`,
  `div#anville-virtualized-infinite-scroller-child::-webkit-scrollbar-thumb {
    background-color: #243;
    border-radius: 4px;
    border: none;
  }`,
  `div#anville-virtualized-infinite-scroller-child {
    scrollbar-width: 8px;
    scrollbar-color: #8b9;
  }`
]

/**
 * A custom hook for injecting the package's default style.
*/
function useVirtualizedInfiniteScrollStyle() {
  useInsertionEffect(() => {
    let styleElement = document.getElementById("anville-virtualization-style") as HTMLStyleElement;
    if (!styleElement) {
      styleElement = document.createElement("style");
      styleElement.setAttribute("id", "anville-virtualization-style");
      document.head.appendChild(styleElement);
    }
    STYLE_BLOCKS.map(styleBlock => styleElement.sheet?.insertRule(styleBlock));
    return () => { document.head.removeChild(styleElement); };
  }, []);
}

export default useVirtualizedInfiniteScrollStyle;