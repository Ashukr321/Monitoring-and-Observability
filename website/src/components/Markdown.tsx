import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

export default function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={{
        a: ({ href = "", children, ...rest }) =>
          href.startsWith("/") ? (
            <Link href={href}>{children}</Link>
          ) : (
            <a href={href} {...rest} {...(/^https?:/.test(href) && { target: "_blank", rel: "noopener noreferrer" })}>
              {children}
            </a>
          ),
        // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
        img: ({ node, ...props }) => <img loading="lazy" {...props} />,
        table: ({ node, ...props }) => (
          <div className="overflow-x-auto">
            <table {...props} />
          </div>
        ),
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
