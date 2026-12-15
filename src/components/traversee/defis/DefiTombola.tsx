"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState, type FormEvent } from "react";
import { ClockIcon, DownloadIcon, EyeIcon, PencilIcon, TrashIcon } from "@/components/app/icons";
import { useProfile } from "@/components/profile/useProfile";
import { PostEmbed } from "@/components/social/PostEmbed";
import { enregistrerPublication, supprimerPublication } from "@/app/(app)/defis/actions";
import type { MaParticipation, Participant } from "@/lib/defis";
import { fullName } from "@/lib/evenement";
import { parseFacebookCompte, parseSocialLink } from "@/lib/social/links";
import { LEGENDE_JY_SERAI, PAGE_FACEBOOK } from "@/lib/traversee/data";
import { ACTUALISATION_TOMBOLA, CLASSEMENT_VISIBLE } from "@/lib/traversee/pitchs";
import { toast } from "@/lib/traversee/store";
import { Confirmer } from "../Confirmer";
import { Modal } from "../Modal";
import { ChoixPhotoProfil } from "../profil/ChoixPhotoProfil";
import { Btn, Card, Champ, Note, Partie, Stat, Sur, ui } from "../ui";
import { Affiche, telechargeCanvas } from "./Affiche";
import { Classement, type EntreeClassement } from "./Classement";
import { GainTombola } from "./Tuiles";
import styles from "./defis.module.css";

const RELEVE = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Indian/Antananarivo" });

type DefiTombolaProps = {
  maPublication: MaParticipation | null;
  classement: Participant[];
  monId: number;
};

export function DefiTombola({ maPublication, classement, monId }: DefiTombolaProps) {
  const me = useProfile();
  const router = useRouter();
  const [changer, setChanger] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [aSupprimer, setASupprimer] = useState(false);
  const [suppression, setSuppression] = useState(false);
  const [erreurSuppression, setErreurSuppression] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const [lien, setLien] = useState("");
  const [apercu, setApercu] = useState<string | null>(null);
  const suivi = useRef<HTMLDivElement | null>(null);

  const nom = fullName(me);
  const ligne = [me.role, me.company].filter(Boolean).join(" · ");
  const onReady = useCallback((cv: HTMLCanvasElement) => {
    canvas.current = cv;
  }, []);

  const lienPub = maPublication?.lien ?? "";
  const moiR = maPublication?.reactions ?? null;
  const statut = !maPublication ? null : maPublication.retire ? "refuse" : maPublication.valideLe ? "valide" : "attente";
  const entrees: EntreeClassement[] = classement
    .filter((c) => !c.retire && c.valideLe !== null)
    .map((c) => {
      const p = parseSocialLink(c.lien);
      const moi = c.userId === monId;
      return {
        id: c.id,
        nom: moi ? `${c.porteur} (vous)` : c.porteur,
        r: c.reactions ?? 0,
        moi,
        photo: c.photo ?? undefined,
        initiales: c.porteur,
        lien: p.ok ? p.url : c.lien,
        reseau: p.ok ? p.network : /facebook\.com/i.test(c.lien) ? "facebook" : null,
      };
    })
    .sort((a, b) => b.r - a.r);
  const parsed = lienPub ? parseSocialLink(lienPub) : null;

  async function enregistrerLien(e: FormEvent) {
    e.preventDefault();
    const u = lien.trim();
    const compte = parseFacebookCompte(u);
    if (!compte.ok) return toast(compte.message);
    setEnvoi(true);
    const { error } = await enregistrerPublication(u);
    setEnvoi(false);
    if (error) return toast(error);
    setLien("");
    setChanger(false);
    toast("Participation soumise : en attente de validation par l’équipe CanCham.");
    router.refresh();
  }

  async function supprimer() {
    setSuppression(true);
    setErreurSuppression(null);
    const { error } = await supprimerPublication();
    setSuppression(false);
    if (error) return setErreurSuppression(error);
    setASupprimer(false);
    setChanger(false);
    setLien("");
    toast("Lien supprimé : votre participation au défi est retirée.");
    router.refresh();
  }

  async function copier() {
    try {
      await navigator.clipboard.writeText(LEGENDE_JY_SERAI);
      toast("Texte copié.");
    } catch {
      toast("Sélectionnez le texte puis copiez-le.");
    }
  }

  return (
    <>
      {apercu ? (
        <Modal onClose={() => setApercu(null)} label="Ma photo J’y serai" size="large" className="!p-0 !overflow-hidden">
          <img src={apercu} alt="Ma photo J’y serai, format carré" className="block w-full h-auto" />
          <div className="flex flex-wrap gap-2 p-4">
            <Btn
              variant="primary"
              onClick={() => {
                if (canvas.current) telechargeCanvas(canvas.current, "la-traversee-jy-serai-carre.png");
              }}
            >
              <DownloadIcon width={16} height={16} />
              Télécharger
            </Btn>
            <Btn onClick={() => setApercu(null)} className="ml-auto">
              Fermer
            </Btn>
          </div>
        </Modal>
      ) : null}
      {aSupprimer ? (
        <Confirmer titre="Supprimer le lien de votre compte ?" action="Supprimer le lien" enCours={suppression} erreur={erreurSuppression} onConfirmer={() => void supprimer()} onClose={() => setASupprimer(false)}>
          <p>Votre participation au défi « Gagnez 3 000 000 Ar » est retirée, avec son dernier relevé de réactions. Vous pourrez soumettre un nouveau lien ensuite ; il devra être validé à nouveau par l’équipe CanCham.</p>
        </Confirmer>
      ) : null}
      <Partie n={1} titre="Ce qu’on gagne">
        <GainTombola />
      </Partie>

      <Partie n={2} titre="Comment participer">
        <ol className={styles.pas}>
          <li className={`${ui.card} ${styles.pasT}`}>
            <span className={styles.pasN}>1</span>
            <div className={styles.pasC}>
              <h3>Téléchargez votre photo « J’y serai »</h3>
              <Affiche nom={nom} ligne={ligne} photo={me.photo} onReady={onReady} />
              <ChoixPhotoProfil small retrait={false} />
              <Btn
                small
                onClick={() => {
                  if (canvas.current) setApercu(canvas.current.toDataURL("image/png"));
                }}
              >
                <EyeIcon width={16} height={16} />
                Voir la photo
              </Btn>
              <Btn
                variant="primary"
                small
                onClick={() => {
                  if (canvas.current) telechargeCanvas(canvas.current, "la-traversee-jy-serai-carre.png");
                }}
              >
                <DownloadIcon width={16} height={16} />
                Télécharger ma photo
              </Btn>
            </div>
          </li>
          <li className={`${ui.card} ${styles.pasT}`}>
            <span className={styles.pasN}>2</span>
            <div className={styles.pasC}>
              <h3>Faites une publication avec ce texte</h3>
              <p className={styles.legende}>{LEGENDE_JY_SERAI}</p>
              <div>
                <Btn small onClick={copier}>
                  Copier le texte
                </Btn>
              </div>
            </div>
          </li>
          <li className={`${ui.card} ${styles.pasT}`}>
            <span className={styles.pasN}>3</span>
            <div className={styles.pasC}>
              <h3>Mettez-la en mode Public et invitez vos amis</h3>
              <p className={styles.court}>Visibilité « Public ». Une publication privée n’est pas comptée.</p>
              <div className={styles.consigne}>
                <strong>Le compte à taguer</strong>
                <span>
                  Chambre de Commerce et de Coopération Canada Madagascar - CanCham
                  <br />
                  <a href={PAGE_FACEBOOK} target="_blank" rel="noreferrer">
                    facebook.com/canchammadagascar
                  </a>
                  <br />
                  Assurez-vous que c’est bien cette page avant de publier.
                </span>
              </div>
            </div>
          </li>
          <li className={`${ui.card} ${styles.pasT}`}>
            <span className={styles.pasN}>4</span>
            <div className={styles.pasC}>
              <h3>Collez ici le lien de votre compte Facebook</h3>
              {lienPub && !changer ? (
                <>
                  <Note tone={statut === "valide" ? "green" : statut === "refuse" ? "red" : "blue"} className="grid gap-1">
                    <b>
                      {statut === "valide"
                        ? "Participation validée par l’équipe CanCham."
                        : statut === "refuse"
                          ? "Participation non validée par l’équipe CanCham. Vérifiez le lien de votre compte et que votre publication est en mode Public, puis soumettez-la à nouveau."
                          : "Participation soumise : en attente de validation par l’équipe CanCham."}
                    </b>
                    <span>
                      Compte :{" "}
                      <a href={lienPub} target="_blank" rel="noopener noreferrer" className="font-bold underline-offset-4 hover:underline" style={{ overflowWrap: "anywhere" }}>
                        {lienPub}
                      </a>
                    </span>
                  </Note>
                  {parsed?.ok ? <PostEmbed link={parsed} height={320} /> : null}
                  <div className={styles.consigne}>
                    <strong>Suivi des réactions</strong>
                    <span>Une fois votre participation validée, l’équipe CanCham retrouve votre publication « J’y serai » sur ce compte et relève ses réactions chaque jour ouvrable, du lundi au vendredi, à 16 h. Vous n’avez rien à connecter : gardez simplement la publication en mode Public.</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Btn
                      small
                      variant={statut === "refuse" ? "primary" : "light"}
                      onClick={() => {
                        setLien(lienPub);
                        setChanger(true);
                      }}
                    >
                      <PencilIcon width={15} height={15} />
                      {statut === "refuse" ? "Modifier et soumettre à nouveau" : "Modifier le lien"}
                    </Btn>
                    <Btn
                      small
                      className="!text-[#c0174d] hover:!border-[#c0174d]"
                      onClick={() => {
                        setErreurSuppression(null);
                        setASupprimer(true);
                      }}
                    >
                      <TrashIcon width={15} height={15} />
                      Supprimer le lien
                    </Btn>
                  </div>
                </>
              ) : (
                <form onSubmit={(e) => void enregistrerLien(e)} className={styles.formLien}>
                  <Champ label="Lien de votre compte Facebook" htmlFor="l-pub" hint="Sur Facebook, ouvrez votre profil, puis copiez l’adresse de la page (ou « … » puis « Copier le lien du profil »).">
                    <input id="l-pub" type="url" inputMode="url" required value={lien} onChange={(e) => setLien(e.target.value)} placeholder="https://www.facebook.com/votre.nom" className={ui.saisie} />
                  </Champ>
                  <div className="flex flex-wrap gap-2">
                    <Btn variant="primary" type="submit" disabled={envoi}>
                      {envoi ? "Envoi…" : changer ? "Soumettre le nouveau lien" : "Soumettre"}
                    </Btn>
                    {changer ? (
                      <Btn
                        onClick={() => {
                          setChanger(false);
                          setLien("");
                        }}
                      >
                        Annuler
                      </Btn>
                    ) : null}
                  </div>
                  {changer ? <p className={styles.court}>Le nouveau lien repasse en attente de validation par l’équipe CanCham, et le dernier relevé de réactions est remis à zéro.</p> : null}
                </form>
              )}
            </div>
          </li>
          <li className={`${ui.card} ${styles.pasT}`}>
            <span className={styles.pasN}>5</span>
            <div className={styles.pasC}>
              <h3>Suivez l’évolution du classement</h3>
              {CLASSEMENT_VISIBLE ? (
                <p className={styles.court}>
                  {!lienPub
                    ? "Votre publication entre dans le classement dès que l’équipe CanCham a validé votre participation. "
                    : statut === "refuse"
                      ? "Votre participation n’a pas été validée par l’équipe CanCham. "
                      : statut === "attente"
                        ? "Votre participation est en attente de validation. "
                        : "Votre publication est dans le classement. "}
                  {ACTUALISATION_TOMBOLA}{" "}
                  <a
                    href="#suivi-tombola"
                    onClick={(e) => {
                      e.preventDefault();
                      suivi.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    Voir le classement
                  </a>
                </p>
              ) : (
                <p className={styles.court}>{statut === "valide"
                    ? "Votre participation est validée : les réactions de votre publication sont relevées chaque jour ouvrable à 16 h."
                    : statut === "attente"
                      ? "Votre participation est en attente de validation par l’équipe CanCham."
                      : statut === "refuse"
                        ? "Votre participation n’a pas été validée : soumettez-la à nouveau."
                        : "Soumettez le lien de votre compte Facebook pour participer."} Le classement des publications sera affiché ici prochainement.</p>
              )}
            </div>
          </li>
        </ol>
      </Partie>

      <div ref={suivi} id="suivi-tombola" className="scroll-mt-20" />
      <Partie n={3} titre="Suivi du défi">
        <Note className="mb-4 flex items-start gap-2">
          <ClockIcon width={18} height={18} className="mt-px flex-none" />
          <span>{ACTUALISATION_TOMBOLA}</span>
        </Note>
        <div className={ui.gLarge}>
          {CLASSEMENT_VISIBLE ? (
            <Card bleed>
              <div className={`${ui.pad} flex flex-wrap items-center justify-between gap-2.5 !pb-2`}>
                <Sur className="!mb-0">Classement des publications</Sur>
                <span className="text-[12px] font-semibold text-graphite-muted">Actualisé chaque jour ouvrable à 16 h</span>
              </div>
              <Classement entrees={entrees} />
            </Card>
          ) : (
            <Card pad bleed className="grid content-start gap-1.5">
              <Sur className="!mb-0">Classement des publications</Sur>
              <strong className="text-graphite">Le classement sera affiché ici prochainement.</strong>
              <p className="text-graphite-muted">En attendant, suivez les réactions de votre publication.</p>
            </Card>
          )}
          <Stat
            label="Ma publication"
            value={lienPub && moiR !== null ? moiR : "—"}
            text={
              !lienPub
                ? "Soumettez le lien de votre compte Facebook pour participer"
                : statut === "attente"
                  ? "En attente de validation par l’équipe CanCham"
                  : statut === "refuse"
                    ? "Participation non validée : soumettez-la à nouveau"
                    : moiR !== null && maPublication?.releveLe
                  ? `réactions · relevé le ${RELEVE.format(new Date(maPublication.releveLe)).replace(":", " h ")}`
                  : "Premier relevé au prochain jour ouvrable, à 16 h."
            }
          />
        </div>
      </Partie>
    </>
  );
}
