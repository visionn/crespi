import { Fragment, useEffect, useState } from 'react';

const markdownModules = import.meta.glob('../assets/text/**/*.md', {
  query: '?raw',
  import: 'default',
});

function renderInlineBold(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

export function MarkdownBody({ language, name, filename }) {
  const [content, setContent] = useState('');

  useEffect(() => {
    let cancelled = false;
    const key = `../assets/text/${language}/${name}/${filename}.md`;
    const loadText = markdownModules[key];

    if (!loadText) {
      setContent('');
      return undefined;
    }

    loadText().then(raw => {
      if (!cancelled) {
        setContent(raw);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [language, name, filename]);

  if (!content) return null;

  const paragraphs = content
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .map(p => p.replace(/\r?\n/g, ' ').trim())
    .filter(Boolean);

  return (
    <>
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{renderInlineBold(paragraph)}</p>
      ))}
    </>
  );
}
