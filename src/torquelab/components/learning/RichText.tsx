import { useT } from '@/i18n/client';
/** Renders lesson text, turning **term** into bold. */
export function RichText({ text }: { text: string }) {
  const t = useT();
  const parts = t(text).split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('**') && p.endsWith('**') ? (
          <strong key={i} className="font-semibold text-tl-fg">
            {p.slice(2, -2)}
          </strong>
        ) : (
          p
        ),
      )}
    </>
  );
}
