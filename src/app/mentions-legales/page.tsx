import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT, PageLegale } from "@/components/legal/PageLegale";
import styles from "@/components/legal/legal.module.css";
import { event } from "@/lib/evenement";

export const metadata: Metadata = {
  title: { absolute: "Mentions légales · La Traversée" },
  description: "Mentions légales de La Traversée, la plateforme du gala des 10 ans de CanCham Madagascar : éditeur, conception, design et développement par TwinsDev.",
};

const PORTFOLIO = "twinsdev.ucan-mih.com";

const EQUIPE = ["RAZAFIMAMONJY Faneva Loic", "RAZAFIMAMONJY Fahendrena Marco"];

export default function MentionsLegalesPage() {
  return (
    <PageLegale
      titre="Mentions légales"
      intro="Qui édite La Traversée, la plateforme du gala des 10 ans de la Chambre de Commerce et de Coopération Canada–Madagascar (CanCham Madagascar), et qui l’a conçue et développée."
      miseAJour={false}
    >
      <section>
        <h2>Éditeur</h2>
        <p>
          La Traversée est éditée par <strong>{event.organizer}</strong>, la Chambre de Commerce et de Coopération Canada–Madagascar, organisatrice du gala. Pour toute question : <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
        </p>
      </section>

      <section>
        <h2>La plateforme</h2>
        <p>
          La Traversée accompagne les participants avant, pendant et après le gala du {event.dateLabel.toLowerCase()}, au {event.venue}, {event.city}. Elle réunit l’inscription, le billet à code QR, le programme, l’annuaire des participants, la messagerie, les rendez-vous, les défis, les ressources, les photos et le livre d’or.
        </p>
      </section>

      <section className={styles.credits}>
        <h2>Conception et développement</h2>
        <p>
          La conception, le design et le développement de la plateforme ont été réalisés par <strong>TwinsDev</strong> :
        </p>
        <ul className={styles.equipe}>
          {EQUIPE.map((membre) => (
            <li key={membre}>{membre}</li>
          ))}
        </ul>
        <p className={styles.portfolio}>
          Portfolio :{" "}
          <a href={`https://${PORTFOLIO}`} target="_blank" rel="noopener">
            {PORTFOLIO}
          </a>
        </p>
      </section>

      <section>
        <h2>Données personnelles</h2>
        <p>
          La collecte et l’usage de vos données sont décrits dans la <Link href="/confidentialite">politique de confidentialité</Link>. La marche à suivre pour les supprimer figure sur la page <Link href="/suppression-donnees">Suppression des données</Link>.
        </p>
      </section>
    </PageLegale>
  );
}
