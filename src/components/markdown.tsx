import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

/** Article typography: Unbounded headings, roomy Onest body. */
export function Markdown({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h2: ({ children }) => <h2 className="ds-h3 mb-5 mt-14 !text-[1.45rem] uppercase first:mt-0">{children}</h2>,
        h3: ({ children }) => <h3 className="ds-h3 mb-4 mt-10 !text-[1.15rem]">{children}</h3>,
        p: ({ children }) => <p className="mb-6 text-[1.075rem] leading-[1.85] text-white/80 last:mb-0">{children}</p>,
        a: ({ children, href }) => (
          <a href={href} className="ds-link !text-[#ffd28a]" target={href?.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
            {children}
          </a>
        ),
        strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
        code: ({ children }) => (
          <code className="rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[0.9em] text-[#ffd28a]">
            {children}
          </code>
        ),
        pre: ({ children }) => (
          <pre className="ds-glass mb-6 overflow-x-auto !rounded-2xl p-5 text-sm leading-relaxed [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-white/85">
            {children}
          </pre>
        ),
        blockquote: ({ children }) => (
          <blockquote className="mb-6 border-l-2 border-[var(--primary)] pl-6 text-lg italic text-white/75">{children}</blockquote>
        ),
        ul: ({ children }) => <ul className="mb-6 list-disc space-y-2 pl-6 text-[1.05rem] text-white/80 marker:text-[var(--primary)]">{children}</ul>,
        ol: ({ children }) => <ol className="mb-6 list-decimal space-y-2 pl-6 text-[1.05rem] text-white/80 marker:text-white/40">{children}</ol>,
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
      }}
    >
      {content}
    </ReactMarkdown>
  )
}
