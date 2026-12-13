import Container from '../components/ui/Container.jsx'
import Button from '../components/ui/Button.jsx'
import Seo from '../components/ui/Seo.jsx'
import styles from './NotFound.module.css'

export default function NotFound() {
  return (
    <main className={styles.page}>
      <Seo title="Page introuvable | SMIE Madagascar" description="Cette page n’existe pas." />
      <Container className={styles.content}>
        <p className={styles.code}>Erreur 404</p>
        <h1>Cette page est introuvable.</h1>
        <p>Le lien a peut-être changé. Retrouvez nos produits ou contactez notre équipe.</p>
        <div className={styles.actions}>
          <Button to="/" variant="dark">Retour à l’accueil</Button>
          <Button to="/contact" variant="green">Nous contacter</Button>
        </div>
      </Container>
    </main>
  )
}
