import Container from '../ui/Container.jsx'
import Reveal from '../ui/Reveal.jsx'
import { howWeWork } from '../../data/howWeWork.js'
import { useSiteContent } from '../../hooks/useSiteContent.js'
import styles from './HowWeWork.module.css'

export default function HowWeWork() {
  const steps = useSiteContent('howWeWork', howWeWork)

  return (
    <section className={styles.section} aria-labelledby="how-title">
      <Container>
        <Reveal as="h2" id="how-title" className={styles.title}>
          Comment <span>nous travaillons.</span>
        </Reveal>

        <ol className={styles.list}>
          {steps.map((step, i) => (
            <Reveal as="li" key={step.title} delay={i} className={styles.step}>
              <span className={styles.circle} aria-hidden="true">{i + 1}</span>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.text}>{step.text}</p>
            </Reveal>
          ))}
        </ol>
      </Container>
    </section>
  )
}