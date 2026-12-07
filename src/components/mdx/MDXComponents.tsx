import Link from 'next/link';

/**
 * Article elements. The look lives on .article-body in site.css; these only
 * route links (internal through next/link, external in a new tab).
 */
export const MDXComponents = {
  a: ({ href, children, ...props }: any) => {
    const isInternal = href && (href.startsWith('/') || href.startsWith('#'));
    if (isInternal) {
      return (
        <Link href={href} {...props}>
          {children}
        </Link>
      );
    }
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    );
  },
  img: (props: any) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={props.alt || ''} loading="lazy" />
  ),
};
