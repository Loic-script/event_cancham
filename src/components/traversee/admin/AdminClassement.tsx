"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { enregistrerReleves, retirerDuClassement, validerParticipation } from "@/app/(app)/defis/actions";
import { TrashIcon } from "@/components/app/icons";
import type { Participant } from "@/lib/defis";
import { parseSocialLink } from "@/lib/social/links";
import { ACTUALISATION_TOMBOLA } from "@/lib/traversee/pitchs";
import { toast } from "@/lib/traversee/store";
import { Confirmer } from "../Confirmer";
import { Classement, LienPublication, type EntreeClassement } from "../defis/Classement";
import cl from "../defis/classement.module.css";
import { AvatarInitiales, Btn, Card, Note, Recherche, Sur, ui } from "../ui";
import styles from "./candidatures.module.css";

const RELEVE = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Indian/Antananarivo" });

/** Classement du Défi 2 à partir des publications enregistrées et de leur dernier relevé de réactions. */
export function AdminClassement({ publications }: { publications: Participant[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [aRetirer, setARetirer] = useState<EntreeClassement | null>(null);
  const [saisie, setSaisie] = useState<Record<string, string> | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const remplis = saisie ? Object.entries(saisie).filter(([, v]) => v.trim() !== "") : [];

  const [traitement, setTraitement] = useState<string | null>(null);

  const entrees: (EntreeClassement & { retire: boolean; valide: boolean; envoi: number; ent: string })[] = publications
    .map((c) => {
      const p = parseSocialLink(c.lien);
      return {
        id: c.id,
        nom: c.porteur,
        sous: [c.ent, c.releveLe ? `relevé le ${RELEVE.format(new Date(c.releveLe)).replace(":", " h ")}` : "réactions pas encore relevées"].filter(Boolean).join(" · "),
        r: c.reactions ?? 0,
        moi: false,
        photo: c.photo ?? undefined,
        lien: p.ok ? p.url : c.lien,
        reseau: p.ok ? p.network : /facebook\.com/i.test(c.lien) ? "facebook" : null,
        retire: c.retire,
        valide: c.valideLe !== null,
        envoi: c.envoi,
        ent: c.ent,
      };
    })
    .sort((a, b) => b.r - a.r);
  const actives = entrees.filter((e) => !e.retire && e.valide);
  const attente = entrees.filter((e) => !e.retire && !e.valide).sort((a, b) => a.envoi - b.envoi);
  const retirees = entrees.filter((e) => e.retire);

  const total = actives.reduce((a, e) => a + e.r, 0);
  const tete = actives[0];
  const ql = q.trim().toLowerCase();
  const recherche = ql ? actives.map((e, i) => ({ e, rang: i + 1 })).filter(({ e }) => `${e.nom} ${e.sous ?? ""}`.toLowerCase().includes(ql)) : [];

  async function changer(e: EntreeClassement & { valide?: boolean }, retire: boolean) {
    const { error } = await retirerDuClassement(e.id, retire);
    setARetirer(null);
    if (error) return toast(error);
    toast(retire ? `Publication de ${e.nom} retirée du classement.` : e.valide ? `Publication de ${e.nom} rétablie dans le classement.` : `Participation de ${e.nom} remise en attente de validation.`);
    router.refresh();
  }

  async function valider(e: EntreeClassement, valide: boolean) {
    if (!e.id) return;
    setTraitement(e.id);
    const { error } = await validerParticipation(e.id, valide);
    setTraitement(null);
    if (error) return toast(error);
    toast(valide ? `Participation de ${e.nom} validée : elle entre dans le classement.` : `Participation de ${e.nom} refusée.`);
    router.refresh();
  }

  async function enregistrerSaisie(ev: FormEvent) {
    ev.preventDefault();
    if (!remplis.length) return toast("Saisissez le nombre de réactions d’au moins une publication.");
    setEnvoi(true);
    const { error, enregistres = 0 } = await enregistrerReleves(remplis.map(([id, v]) => ({ id, reactions: Number(v) })));
    setEnvoi(false);
    if (error) return toast(error);
    toast(`${enregistres} relevé${enregistres > 1 ? "s" : ""} enregistré${enregistres > 1 ? "s" : ""}.`);
    setSaisie(null);
    router.refresh();
  }

  return (
    <>
      <div className={styles.tete}>
        <div>
          <p className={styles.surtitre}>Défi 2 · Gagnez 3 000 000 Ar</p>
          <h1>Classement des participants</h1>
          <p className={styles.chapo}>La publication « J’y serai » qui réunit le plus de réactions d’ici la fin du vote, pendant l’événement, l’emporte. Relevé par l’équipe chaque jour ouvrable à 16 h : ouvrez le compte Facebook de chaque participant, retrouvez sa publication « J’y serai », puis saisissez son nombre de réactions.</p>
        </div>
        <div className={styles.chiffres}>
          <div>
            <b>{actives.length}</b>
            <small>validés</small>
          </div>
          <div>
            <b>{attente.length}</b>
            <small>à valider</small>
          </div>
          <div>
            <b>{total.toLocaleString("fr-FR")}</b>
            <small>réactions</small>
          </div>
          <div>
            <b className={styles.enTete}>{tete ? tete.nom : "—"}</b>
            <small>en tête</small>
          </div>
        </div>
      </div>

      <div className={`${styles.outils} mt-5`}>
        <Recherche value={q} onChange={setQ} placeholder="Retrouver un participant dans le classement…" label="Rechercher un participant" className={styles.recherche} />
        {saisie === null && actives.length ? (
          <Btn variant="primary" onClick={() => setSaisie({})}>
            Saisir le relevé de 16 h
          </Btn>
        ) : null}
      </div>
      {ql ? (
        <div className={`${styles.resultats} mb-4`}>
          {recherche.length ? (
            recherche.map(({ e, rang }) => (
              <a key={e.nom} href={e.lien} target="_blank" rel="noopener noreferrer" className={styles.resultat}>
                <span className={styles.rang}>{rang}</span>
                <span className="min-w-0 flex-1">
                  <strong>{e.nom}</strong>
                  <small>{e.sous}</small>
                </span>
                <b>{e.r.toLocaleString("fr-FR")} réactions</b>
              </a>
            ))
          ) : (
            <p className={styles.aucune}>Aucun participant ne correspond.</p>
          )}
        </div>
      ) : null}

      {attente.length ? (
        <Card bleed className="mb-5">
          <div className={`${ui.pad} !pb-2`}>
            <Sur className="!mb-0">En attente de validation · {attente.length}</Sur>
            <p className="mt-1 text-[13.5px] text-graphite-muted">Ouvrez le compte, vérifiez que la publication « J’y serai » existe, qu’elle est en mode Public et qu’elle tague la page CanCham, puis validez.</p>
          </div>
          <ul className={styles.retirees}>
            {attente.map((e) => (
              <li key={e.id} className={styles.aValider}>
                <AvatarInitiales nom={e.nom} photo={e.photo} size={40} />
                <span className="min-w-0 flex-1">
                  <strong>{e.nom}</strong>
                  <small>{[e.ent, `soumis le ${RELEVE.format(new Date(e.envoi)).replace(":", " h ")}`].filter(Boolean).join(" · ")}</small>
                </span>
                <span className={cl.actions}>
                  <LienPublication e={e} />
                  <Btn small variant="green" disabled={traitement === e.id} onClick={() => void valider(e, true)}>
                    Valider
                  </Btn>
                  <Btn small disabled={traitement === e.id} onClick={() => void valider(e, false)}>
                    Refuser
                  </Btn>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      <form onSubmit={(ev) => void enregistrerSaisie(ev)}>
        {saisie !== null ? (
          <Note className="mb-4">
            Ouvrez chaque compte, retrouvez la publication « J’y serai », puis saisissez son nombre de réactions. Seules les lignes remplies sont enregistrées, avec l’heure du relevé ; les autres gardent leur dernier relevé. Les participants voient : « {ACTUALISATION_TOMBOLA} »
          </Note>
        ) : null}
        <Card bleed>
          <div className={`${ui.pad} flex flex-wrap items-center justify-between gap-2.5 !pb-2`}>
            <Sur className="!mb-0">Classement des publications</Sur>
          </div>
          {actives.length ? (
            <Classement
              entrees={actives}
              avecPodium={false}
              actions={(e) =>
                saisie !== null && e.id ? (
                  <>
                    <LienPublication e={e} />
                    <label className={cl.releve}>
                      <span className="sr-only">Réactions de {e.nom}</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        placeholder={String(e.r)}
                        value={saisie[e.id] ?? ""}
                        onChange={(ev) => {
                          const id = e.id as string;
                          const v = ev.target.value;
                          setSaisie((s) => ({ ...(s ?? {}), [id]: v }));
                        }}
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <LienPublication e={e} />
                    <button type="button" className={cl.retirer} onClick={() => setARetirer(e)} aria-label={`Retirer la publication de ${e.nom}`}>
                      <TrashIcon width={14} height={14} />
                      Retirer
                    </button>
                  </>
                )
              }
            />
          ) : (
            <p className={`${styles.aucune} mx-5 mb-5`}>Aucune publication enregistrée pour l’instant.</p>
          )}
        </Card>
        {saisie !== null ? (
          <div className={styles.barreReleve}>
            <span>
              {remplis.length ? `${remplis.length} publication${remplis.length > 1 ? "s" : ""} à enregistrer` : "Aucune réaction saisie pour l’instant"}
            </span>
            <div className="flex flex-wrap gap-2">
              <Btn type="button" disabled={envoi} onClick={() => setSaisie(null)}>
                Annuler
              </Btn>
              <Btn variant="primary" type="submit" disabled={envoi || !remplis.length}>
                {envoi ? "Enregistrement…" : "Enregistrer le relevé"}
              </Btn>
            </div>
          </div>
        ) : null}
      </form>

      {retirees.length ? (
        <Card bleed className="mt-5">
          <div className={`${ui.pad} !pb-2`}>
            <Sur className="!mb-0">Retirées ou refusées · {retirees.length}</Sur>
          </div>
          <ul className={styles.retirees}>
            {retirees.map((e) => (
              <li key={e.id} className={styles.retiree}>
                <AvatarInitiales nom={e.nom} photo={e.photo} size={40} />
                <span className="min-w-0 flex-1">
                  <strong>{e.nom}</strong>
                  <small>
                    {e.sous} · {e.r.toLocaleString("fr-FR")} réactions
                  </small>
                </span>
                <span className={cl.actions}>
                  <LienPublication e={e} compact />
                  <Btn small onClick={() => void changer(e, false)}>
                    Rétablir
                  </Btn>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {aRetirer ? (
        <Confirmer titre={`Retirer la publication de ${aRetirer.nom} ?`} action="Retirer du classement" onConfirmer={() => void changer(aRetirer, true)} onClose={() => setARetirer(null)}>
          <p>Elle disparaît du classement du Défi 2, ici comme dans l’espace participant. Vous pourrez la rétablir à tout moment.</p>
        </Confirmer>
      ) : null}
    </>
  );
}
