import { MarkdownBody } from './MarkdownBody';
import modelliGif from '../assets/img/info/modelli.gif';
import testoGif from '../assets/img/info/testo.gif';
import videoGif from '../assets/img/info/video.gif';
import codiceGif from '../assets/img/info/codice.gif';
import qrSvg from '../assets/img/info/crespi-qr.svg';
import descStyles from '../styles/Description.module.css';
import styles from '../styles/InfoPage.module.css';

const INFO_SLIDES = [
  {
    title: 'Cura nei dettagli🗽',
    image: modelliGif,
    alt: 'Modelli 3D di Crespi',
    subtitle: '"Sembra così reale"',
  },
  {
    title: "Un po' di storia🏺",
    image: testoGif,
    alt: 'Storia del villaggio di Crespi',
    subtitle: '"Abbiamo parlato con un operaio del 1800"',
  },
  {
    title: 'Video col drone🛸',
    image: videoGif,
    alt: 'Riprese video con drone',
    subtitle: '"Gli UFO esistono"',
  },
  {
    title: 'Internet, mai stato così reale😮',
    image: codiceGif,
    alt: 'Codice open source del progetto',
    subtitle: '"Posso toccarlo!"',
  },
];

export function InfoPage({ language }) {
  const openGitHub = () => {
    window.open('https://github.com/visionn/crespi', '_blank', 'noopener,noreferrer');
  };

  return (
    <div>
      <h1 className={styles.crespiLogo}>crespi</h1>
      <div className={descStyles.padded}>
        {INFO_SLIDES.map(slide => (
          <div key={slide.title} className={styles.slide}>
            <div className={styles.photoBody}>
              <div className={styles.slideTitle}>{slide.title}</div>
              <img
                className={styles.image}
                src={slide.image}
                alt={slide.alt}
                loading="lazy"
              />
              <div className={styles.subtitle}>{slide.subtitle}</div>
            </div>
          </div>
        ))}

        <div className={styles.slide}>
          <div className={styles.photoBody}>
            <div className={styles.slideTitle}>Inquadra il codice🤳 o vai su</div>
            <div className={styles.crespiWorld}>visionn.github.io/crespi</div>
            <div className={styles.qr}>
              <img
                className={styles.qrImage}
                src={qrSvg}
                alt="QR code per https://visionn.github.io/crespi"
                loading="lazy"
              />
            </div>
          </div>
        </div>

        <div className={descStyles.body}>
          <button
            type="button"
            className={styles.viewCode}
            onClick={openGitHub}
          >
            <MarkdownBody filename="code" name="info" language={language} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default InfoPage;
