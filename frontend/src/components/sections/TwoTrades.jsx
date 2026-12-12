import Container from '../ui/Container.jsx'
import Reveal from '../ui/Reveal.jsx'
import TradeCard from './TradeCard.jsx'
import { trades } from '../../data/trades.js'
import { useSiteContent } from '../../hooks/useSiteContent.js'
import styles from './TwoTrades.module.css'

export default function TwoTrades({ titleAs = 'h2'}) {
  const siteTrades = useSiteContent('trades', trades)

  return (
    <section className={styles.section} aria-labelledby="trades-title">
      <Container>
        <Reveal as={titleAs} id="trades-title" className={styles.title}>
          <span>Deux métiers,</span>
          <em>un seul interlocuteur</em>
        </Reveal>
        <Reveal as="p" delay={1} className={styles.intro}>
          Tout ce qu’il faut pour composer, créer et servir de votre cuisine à votre salle.
        </Reveal>

        <div className={styles.grid}>
          {siteTrades.map((trade, i) => (
            <TradeCard key={trade.id} trade={trade} variant={i === 0 ? 'left' : 'right'} delay={i + 1} />
          ))}
        </div>
      </Container>
    </section>
  )
}