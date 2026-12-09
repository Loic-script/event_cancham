import type { Metadata } from "next";
import { CONTACT, PageLegale } from "@/components/legal/PageLegale";
import styles from "@/components/legal/legal.module.css";
import { event } from "@/lib/evenement";

export const metadata: Metadata = {
  title: { absolute: "À propos · La Traversée" },
  description: "La Traversée, la plateforme du gala des 10 ans de CanCham Madagascar : à quoi elle sert et qui l’a conçue.",
};

const PORTFOLIO = "twinsdev.ucan-mih.com";

const EQUIPE = [
  { nom: "RAZAFIMAMONJY", prenoms: "Faneva Loic" },
  { nom: "RAZAFIMAMONJY", prenoms: "Fahendrena Marco" },
];

export default function AProposPage() {
  return (
    <PageLegale
      titre="À propos"
      intro="La Traversée est la plateforme du gala des 10 ans de la Chambre de Commerce et de Coopération Canada–Madagascar (CanCham Madagascar)."
      miseAJour={false}
    >
      <section>
        <h2>La plateforme</h2>
        <p>
          La Traversée accompagne les participants avant, pendant et après le gala du {event.dateLabel.toLowerCase()}, au {event.venue}, {event.city}. Elle réunit au même endroit l’inscription, le billet et la mise en relation entre les membres du réseau.
        </p>
      </section>

      <section>
        <h2>Ce qu’elle permet</h2>
        <ul>
          <li>
            <strong>S’inscrire et recevoir son billet :</strong> un billet à code QR, contrôlé à l’entrée du gala.
          </li>
          <li>
            <strong>Suivre l’événement :</strong> le programme de la soirée, les annonces de l’équipe et les ressources à consulter.
          </li>
          <li>
            <strong>Rencontrer les participants :</strong> l’annuaire, la messagerie et les demandes de rendez-vous.
          </li>
          <li>
            <strong>Participer aux défis :</strong> le voyage au Canada et le lot de 3 000 000 Ar à gagner.
          </li>
          <li>
            <strong>Garder un souvenir :</strong> les photos et vidéos de la soirée et le livre d’or.
          </li>
        </ul>
      </section>

      <section>
        <h2>L’organisateur</h2>
        <p>
          La Traversée est organisée par <strong>{event.organizer}</strong>. Pour toute question sur le gala ou sur votre compte : <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
        </p>
      </section>

      <section className={styles.credits}>
        <p className={styles.creditsSur}>Conception · Design · Développement</p>
        <h2>TwinsDev</h2>
        <p>La conception, le design et le développement de la plateforme ont été réalisés par TwinsDev.</p>
        <ul className={styles.equipe}>
          {EQUIPE.map((membre) => (
            <li key={membre.prenoms}>
              <small>{membre.nom}</small>
              {membre.prenoms}
            </li>
          ))}
        </ul>
        <a className={styles.portfolio} href={`https://${PORTFOLIO}`} target="_blank" rel="noopener noreferrer">
          <span>Portfolio</span>
          {PORTFOLIO}
        </a>
      </section>
    </PageLegale>
  );
}
