/**
 * Brief Q&A extraction.
 *
 * projects.brief_content is a Tiptap jsonb doc whose top-level paragraphs each
 * hold one "Question\nAnswer" text node (see BriefIntake3.buildTiptapDoc in the
 * client app). This reconstructs the ordered Q&A pairs for display. Reading the
 * doc directly avoids any dependency on the project_brief_answers view being
 * migrated on the remote database.
 */
export interface QA { q: string; a: string }

interface TiptapNode {
  type?: string;
  text?: string;
  content?: TiptapNode[];
}

function nodeText(node: TiptapNode | undefined): string {
  if (!node) return '';
  if (node.type === 'text') return node.text ?? '';
  if (node.type === 'bulletList' || node.type === 'orderedList') {
    return (node.content ?? []).map((li, i) => {
      const marker = node.type === 'orderedList' ? `${i + 1}. ` : '• ';
      const inner = (li.content ?? []).map(nodeText).join('\n');
      return marker + inner.replace(/\n/g, '\n  ');
    }).join('\n');
  }
  return (node.content ?? []).map(nodeText).join(node.type === 'paragraph' ? '' : '');
}

export function extractQA(content: unknown): QA[] {
  if (!content || typeof content !== 'object') return [];
  const doc = content as { content?: TiptapNode[] };
  if (!doc.content?.length) return [];

  const out: QA[] = [];
  for (const node of doc.content) {
    const text = nodeText(node).trim();
    const nl = text.indexOf('\n');
    if (nl <= 0) continue;
    const q = text.slice(0, nl).trim();
    const a = text.slice(nl + 1).trim();
    if (q && a) out.push({ q, a });
  }
  return out;
}
