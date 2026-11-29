interface ScrollAnchor {
  /** Index of the page block that was at the top of the viewport; -1 = below all blocks (footer). */
  index: number;
  /** That block's distance from the viewport top (px). */
  offset: number;
}

/** The page's own content blocks (the children of the root element inside <main>). */
const pageBlocks = (): HTMLElement[] => {
  const root = document.querySelector("main")?.firstElementChild;
  return root ? (Array.from(root.children) as HTMLElement[]) : [];
};

/** Remember which section the reader is looking at. */
export const captureScrollAnchor = (): ScrollAnchor => {
  const blocks = pageBlocks();
  const index = blocks.findIndex(
    (block) => block.getBoundingClientRect().bottom > 1,
  );
  return {
    index,
    offset: index === -1 ? 0 : blocks[index]!.getBoundingClientRect().top,
  };
};

/** Put the same section back at the same place, with no smooth scrolling. */
export const restoreScrollAnchor = ({ index, offset }: ScrollAnchor): void => {
  const block = index === -1 ? undefined : pageBlocks()[index];
  const top = block
    ? block.getBoundingClientRect().top + window.scrollY - offset
    : document.documentElement.scrollHeight;
  window.scrollTo({ top, behavior: "instant" });
};
