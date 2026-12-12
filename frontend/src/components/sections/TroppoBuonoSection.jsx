import { LuMail, LuArrowRight } from 'react-icons/lu'
import Container from '../ui/Container.jsx'
import Reveal from '../ui/Reveal.jsx'
import Button from '../ui/Button.jsx'
import logo from '../../assets/troppo/troppo-buono-logo.webp'
import tray from '../../assets/troppo/tray-bolognese.webp'
import styles from './TroppoBuonoSection.module.css'

export default function TroppoBuonoSection() {
  return (
    <section className={styles.section} aria-labelledby="troppo-title">
      {/* Barquette décorative : parallaxe (wrapper) > glissement (Reveal) > flottement (img) */}
      <div className={styles.tray} aria-hidden="true">
        <div className={styles.trayRotation}>
          <Reveal variant="left" className={styles.trayReveal}>
            <img src={tray} alt="" width="900" height="900" loading="lazy" decoding="async" />
          </Reveal>
        </div>
      </div>

      <Container className={styles.inner}>
        <Reveal variant="pop" className={styles.logo}>
          <img
            src={logo}
            alt="Troppo Buono, la bonne cuisine italienne"
            width="1430" height="1080"
            loading="lazy" decoding="async"
          />
        </Reveal>

        <div className={styles.text}>
          <Reveal as="p" variant="right" className={styles.eyebrow}>
            <span className={styles.flag} aria-hidden="true" />
            Troppo Buono
          </Reveal>

          <Reveal as="h2" id="troppo-title" variant="right" delay={1} className={styles.title}>
            <span>La gamme</span>
            <em>Troppo Buono.</em>
          </Reveal>

          <Reveal as="p" variant="right" delay={2} className={styles.desc}>
            Pâtes fraîches, sauces, fromages frais et bases glace liquides : toute la gamme
            Troppo Buono est en stock à Antananarivo et livrée dans tout Madagascar, pour les
            restaurants, les hôtels, les glaciers et la grande distribution.
          </Reveal>

          <Reveal delay={3} className={styles.actions}>
            <Button to="/contact" variant="green" icon={<LuMail aria-hidden="true" />}>
              Contactez-nous
            </Button>
            <Button to="/troppo-buono" variant="dark">
              Tous les produits Troppo Buono, avec filtre <LuArrowRight aria-hidden="true" />
            </Button>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
