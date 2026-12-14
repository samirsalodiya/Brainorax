import type { ReactNode } from "react";
import Image from "next/image";

function inline(text: string, keyPrefix: string): ReactNode[] {
  const pattern = /\[([^\]]+)\]\((https?:\/\/[^)]+|\/[^)]+)\)|\*\*([^*]+)\*\*/g;
  const result: ReactNode[] = [];
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > cursor) result.push(text.slice(cursor, match.index));
    if (match[1] && match[2]) result.push(<a key={`${keyPrefix}-${match.index}`} href={match[2]} className="font-semibold text-indigo-600 underline dark:text-cyan-400">{match[1]}</a>);
    else if (match[3]) result.push(<strong key={`${keyPrefix}-${match.index}`}>{match[3]}</strong>);
    cursor = pattern.lastIndex;
  }
  if (cursor < text.length) result.push(text.slice(cursor));
  return result;
}

export function BlogMarkdown({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const output: ReactNode[] = [];
  let list: string[] = [];
  const consumedTableRows = new Set<number>();
  const flushList = (key: string) => {
    if (!list.length) return;
    output.push(<ul key={key} className="list-disc space-y-2 pl-6">{list.map((item, index) => <li key={index}>{inline(item, `${key}-${index}`)}</li>)}</ul>);
    list = [];
  };
  lines.forEach((raw, index) => {
    if (consumedTableRows.has(index)) return;
    const line = raw.trim();
    if (!line) { flushList(`list-${index}`); return; }
    if (line.startsWith("|")) {
      flushList(`list-${index}`);
      const tableLines = [line];
      while (index + 1 < lines.length && lines[index + 1].trim().startsWith("|")) {
        index += 1;
        consumedTableRows.add(index);
        tableLines.push(lines[index].trim());
      }
      const rows = tableLines
        .filter((tableLine) => !/^\|?\s*:?-{3,}/.test(tableLine))
        .map((tableLine) => tableLine.replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim()));
      const [header, ...body] = rows;
      if (header?.length) output.push(<div key={`table-${index}`} className="overflow-x-auto"><table className="w-full border-collapse text-left text-sm"><thead><tr>{header.map((cell, cellIndex) => <th key={cellIndex} className="border border-slate-300 bg-slate-100 px-3 py-2 font-bold dark:border-slate-700 dark:bg-slate-800">{inline(cell, `th-${index}-${cellIndex}`)}</th>)}</tr></thead><tbody>{body.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex} className="border border-slate-300 px-3 py-2 dark:border-slate-700">{inline(cell, `td-${index}-${rowIndex}-${cellIndex}`)}</td>)}</tr>)}</tbody></table></div>);
      return;
    }
    if (line.startsWith("- ") || line.startsWith("* ")) { list.push(line.slice(2)); return; }
    flushList(`list-${index}`);
    if (line.startsWith("### ")) output.push(<h3 key={index} className="pt-3 text-lg font-extrabold text-slate-900 dark:text-white">{inline(line.slice(4), `h3-${index}`)}</h3>);
    else if (line.startsWith("## ")) output.push(<h2 key={index} className="pt-5 text-xl font-black text-slate-900 dark:text-white">{inline(line.slice(3), `h2-${index}`)}</h2>);
    else if (line.startsWith("> ")) output.push(<blockquote key={index} className="border-l-4 border-indigo-400 pl-4 italic">{inline(line.slice(2), `quote-${index}`)}</blockquote>);
    else {
      const image = line.match(/^!\[([^\]]*)\]\((\/images\/[^)]+)\)$/);
      if (image) output.push(<figure key={index} className="my-5"><Image src={image[2]} alt={image[1]} width={1200} height={800} unoptimized className="w-full rounded-2xl" loading="lazy" /></figure>);
      else output.push(<p key={index}>{inline(line, `p-${index}`)}</p>);
    }
  });
  flushList("list-end");
  return <div className="space-y-4 text-sm leading-7 text-slate-700 dark:text-slate-300 md:text-base">{output}</div>;
}
