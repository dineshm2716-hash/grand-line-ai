import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy } from 'lucide-react';
import { copyText } from '../utils/format';

function nodeText(node) {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(nodeText).join('');
  return node?.props?.children ? nodeText(node.props.children) : '';
}

function CodeBlock({ children }) {
  const [done, setDone] = useState(false);
  const codeEl = Array.isArray(children) ? children[0] : children;
  const lang = /language-(\w+)/.exec(codeEl?.props?.className || '')?.[1] || 'code';
  const text = nodeText(codeEl?.props?.children).replace(/\n$/, '');

  const copy = async () => {
    if (await copyText(text)) {
      setDone(true);
      setTimeout(() => setDone(false), 1800);
    }
  };

  return (
    <div className="codeblock">
      <div className="codeblock-bar">
        <span>{lang}</span>
        <button className="btn btn-ghost btn-sm" onClick={copy} aria-label="Copy code">
          {done ? <Check size={14} /> : <Copy size={14} />} {done ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre>
        <code>{text}</code>
      </pre>
    </div>
  );
}

/** Raw HTML in the source is NOT rendered (react-markdown default), so AI output cannot inject markup. */
export default function Markdown({ children }) {
  return (
    <div className="md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre: ({ children: c }) => <CodeBlock>{c}</CodeBlock>,
          a: ({ href, children: c }) => (
            <a href={href} target="_blank" rel="noopener noreferrer nofollow">
              {c}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
