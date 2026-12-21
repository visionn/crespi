import { config } from '../configuration/config';
import { PhotoSphere } from './PhotoSphere';
import { MarkdownBody } from './MarkdownBody';
import styles from '../styles/Description.module.css';

export function MonumentPage({ name, language, title }) {
  const monument = config[name];
  if (!monument) return null;

  return (
    <div>
      {monument.topPhoto && (
        <PhotoSphere name={name} filename={monument.topPhoto} variant="hero" />
      )}
      <h1 className={styles.title}>{`${title} 👇🏼`}</h1>
      <div className={styles.padded}>
        <div className={styles.body}>
          {monument.sections.map((section, idx) =>
            section.type === 'body' ? (
              <MarkdownBody
                key={`body-${section.file}-${idx}`}
                filename={section.file}
                name={name}
                language={language}
              />
            ) : (
              <PhotoSphere
                key={`photo-${section.file}-${idx}`}
                name={name}
                filename={section.file}
              />
            ),
          )}
        </div>
      </div>
    </div>
  );
}
