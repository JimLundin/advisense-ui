/** What parts do with the text and children an app gives them, besides drawing them. */
import * as React from "react";

/** Keeps a date in the house style (2026 / 10 / 28) on one line, wherever it stands in a text. */
export function keepDates<T>(node: T): T | string {
  return typeof node === "string" ? node.replace(/(\d{2,4}) \/ (\d{2}) \/ (\d{2,4})/g, "$1\u00a0/\u00a0$2\u00a0/\u00a0$3") : node;
}

/** The same for the text a part is given as children: every piece of plain text in it. */
export function datesIn(children: React.ReactNode): React.ReactNode {
  return Array.isArray(children) ? React.Children.map(children, keepDates) : keepDates(children);
}

/** Words given on their own, as an element: a row can only tell elements apart (recipes, looseEnds). */
export const wordsIn = (children: React.ReactNode): React.ReactNode => (typeof children === "string" ? React.createElement("span", null, keepDates(children)) : children);

/** Children one by one, also those inside fragments, each with a stable key. */
export function flatChildren(children: React.ReactNode, path = ""): Array<{ key: string; node: Exclude<React.ReactNode, boolean | null | undefined> }> {
  return React.Children.toArray(children).flatMap((node, i) => {
    const key = `${path}${React.isValidElement(node) && node.key !== null ? node.key : i}`;
    return React.isValidElement<{ children?: React.ReactNode }>(node) && node.type === React.Fragment ? flatChildren(node.props.children, `${key}/`) : [{ key, node }];
  });
}
/**
 * The spacing for a place that holds either blocks or a line of running text (a tab panel, a dialog's body). Blocks are
 * spaced; text with a link or a bold word in it has to stay one paragraph, so with loose text there is no spacing.
 */
export function blocks(children: React.ReactNode, spacing: string): string | undefined {
  return flatChildren(children).some(({ node }) => !React.isValidElement(node)) ? undefined : spacing;
}

/** Which column holds the link to the row's page: the one that is the title of a stacked row, or else the first. */
export const titleColumn = (stacked: (string | undefined)[]) => Math.max(stacked.indexOf("title"), 0);
