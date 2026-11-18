import { useState } from 'react'

import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import StatusBadge from '../components/StatusBadge'
import Detail from '../components/Detail'
import Icon from '../components/Icon'
import { genererReference, formaterDate, dateDuJour, nomDe } from '../utils/outils'

// 3 -> « +3 », -2 -> « -2 », 0 -> « 0 »
function formaterEcart(ecart) {
  return ecart > 0 ? `+${ecart}` : String(ecart)
}

export default function Inventaires({
  inventaires, setInventaires, articles, entrepots, parametres, ajouterHistorique
}) {
  const [recherche, setRecherche] = useState('')
  const [modal, setModal] = useState(null) // null | 'creation' | 'consultation' | 'modification'
  const [inventaireSelectionne, setInventaireSelectionne] = useState(null)
  const [confirmation, setConfirmation] = useState(null) // inventaire à clôturer
  const [formulaire, setFormulaire] = useState({})
  const [message, setMessage] = useState('')

  const articlesActifs = articles.filter(a => a.statut === 'Actif')
  const entrepotsActifs = entrepots.filter(en => en.statut === 'Actif')

  // Le stock théorique vient de la fiche article : il n'est pas saisi à la main
  const articleChoisi = articles.find(a => a.id === Number(formulaire.articleId))
  const theoriqueAffiche = modal === 'modification'
    ? inventaireSelectionne.theorique
    : articleChoisi ? articleChoisi.stock : ''
  const ecartAffiche = formulaire.physique === '' || theoriqueAffiche === ''
    ? ''
    : Number(formulaire.physique) - Number(theoriqueAffiche)

  function ouvrirCreation() {
    setInventaireSelectionne(null)
    setFormulaire({ articleId: '', entrepotId: '', physique: '', date: dateDuJour(), observations: '' })
    setMessage('')
    setModal('creation')
  }

  function ouvrirConsultation(inventaire) {
    setInventaireSelectionne(inventaire)
    setModal('consultation')
  }

  function ouvrirModification(inventaire) {
    setInventaireSelectionne(inventaire)
    setFormulaire({
      articleId: String(inventaire.articleId),
      entrepotId: String(inventaire.entrepotId),
      physique: String(inventaire.physique),
      date: inventaire.date,
      observations: inventaire.observations
    })
    setMessage('')
    setModal('modification')
  }

  function fermerModal() {
    setModal(null)
    setMessage('')
  }

  function modifierChamp(e) {
    setFormulaire({ ...formulaire, [e.target.name]: e.target.value })
    setMessage('')
  }

  function enregistrer(e) {
    e.preventDefault()

    if (!formulaire.articleId || !formulaire.entrepotId || !formulaire.date) {
      setMessage('Veuillez renseigner l’article, l’entrepôt et la date.')
      return
    }

    const physique = Number(formulaire.physique)
    if (formulaire.physique === '' || !Number.isInteger(physique) || physique < 0) {
      setMessage('Le stock physique doit être un nombre entier positif ou nul.')
      return
    }

    if (modal === 'modification') {
      setInventaires(inventaires.map(i =>
        i.id === inventaireSelectionne.id
          ? { ...i, physique, date: formulaire.date, observations: formulaire.observations.trim() }
          : i
      ))
      ajouterHistorique('Modification', inventaireSelectionne.reference, 'Modification du comptage d’inventaire')
    } else {
      const reference = genererReference(inventaires, 'INV')
      setInventaires([{
        id: Date.now(),
        reference,
        articleId: Number(formulaire.articleId),
        entrepotId: Number(formulaire.entrepotId),
        theorique: articleChoisi.stock,
        physique,
        date: formulaire.date,
        observations: formulaire.observations.trim(),
        statut: 'En cours'
      }, ...inventaires])
      ajouterHistorique('Inventaire', reference, `Comptage de ${articleChoisi.nom}`)
    }
    fermerModal()
  }

  function confirmerCloture() {
    setInventaires(inventaires.map(i =>
      i.id === confirmation.id ? { ...i, statut: 'Clôturé' } : i
    ))
    ajouterHistorique('Inventaire', confirmation.reference, 'Clôture de l’inventaire')
    setConfirmation(null)
  }

  const texte = recherche.toLowerCase()
  const resultats = inventaires.filter(i =>
    i.reference.toLowerCase().includes(texte) ||
    nomDe(articles, i.articleId).toLowerCase().includes(texte) ||
    nomDe(entrepots, i.entrepotId).toLowerCase().includes(texte) ||
    i.statut.toLowerCase().includes(texte)
  )

  const inventaireCourant = inventaireSelectionne
    ? inventaires.find(i => i.id === inventaireSelectionne.id)
    : null

  return (
    <section className="page">
      <PageHeader
        titre="Inventaires"
        description="Comparez le stock théorique au stock physique réellement constaté."
        icone="inventory"
      >
        <button type="button" className="btn btn-primary" onClick={ouvrirCreation}>
          <Icon name="plus" /> Nouvel inventaire
        </button>
      </PageHeader>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>Liste des inventaires</h2>
            <p>{resultats.length} inventaire(s) affiché(s)</p>
          </div>
          <input
            type="search"
            className="form-control search-input"
            placeholder="Rechercher un inventaire..."
            value={recherche}
            onChange={e => setRecherche(e.target.value)}
            aria-label="Rechercher un inventaire"
          />
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Article</th>
                <th>Entrepôt</th>
                <th>Théorique</th>
                <th>Physique</th>
                <th>Écart</th>
                <th>Date</th>
                <th>Statut</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {resultats.map(inventaire => {
                const ecart = inventaire.physique - inventaire.theorique
                return (
                  <tr
                    key={inventaire.id}
                    className="row-clickable"
                    tabIndex="0"
                    onClick={() => ouvrirConsultation(inventaire)}
                    onKeyDown={e => { if (e.key === 'Enter') ouvrirConsultation(inventaire) }}
                  >
                    <td className="cell-reference">{inventaire.reference}</td>
                    <td><strong>{nomDe(articles, inventaire.articleId)}</strong></td>
                    <td>{nomDe(entrepots, inventaire.entrepotId)}</td>
                    <td>{inventaire.theorique}</td>
                    <td>{inventaire.physique}</td>
                    <td><span className={ecart === 0 ? 'stock-ok' : 'stock-low'}>{formaterEcart(ecart)}</span></td>
                    <td>{formaterDate(inventaire.date, parametres.formatDate)}</td>
                    <td><StatusBadge statut={inventaire.statut} /></td>
                    <td>
                      <div className="table-actions">
                        {inventaire.statut === 'En cours' ? (
                          <>
                            <button type="button" className="btn btn-secondary btn-sm"
                              onClick={e => { e.stopPropagation(); ouvrirModification(inventaire) }}>
                              <Icon name="edit" /> Modifier
                            </button>
                            <button type="button" className="btn btn-primary btn-sm"
                              onClick={e => { e.stopPropagation(); setConfirmation(inventaire) }}>
                              <Icon name="enable" /> Clôturer
                            </button>
                          </>
                        ) : (
                          <span className="muted-text">Verrouillé</span>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {resultats.length === 0 && (
                <tr><td colSpan="9" className="empty-state">Aucun inventaire trouvé.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="table-help">
          Un inventaire « En cours » peut être modifié ; une fois clôturé, il devient une trace en lecture seule.
        </p>
      </div>

      {(modal === 'creation' || modal === 'modification') && (
        <Modal
          mode={modal === 'creation' ? 'Création' : 'Modification'}
          titre={modal === 'creation' ? 'Nouvel inventaire' : `Modifier ${inventaireSelectionne.reference}`}
          sousTitre="Comparez le stock théorique au stock physique compté."
          onFermer={fermerModal}
          onSubmit={enregistrer}
          pied={
            <>
              <button type="button" className="btn btn-secondary" onClick={fermerModal}><Icon name="cancel" /> Annuler</button>
              <button type="submit" className="btn btn-primary">
                <Icon name="save" />
                {modal === 'creation' ? 'Enregistrer le comptage' : 'Enregistrer les modifications'}
              </button>
            </>
          }
        >
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="inv-article">Article <span className="required-mark">*</span></label>
              <select id="inv-article" name="articleId" className="form-control" value={formulaire.articleId} onChange={modifierChamp} disabled={modal === 'modification'}>
                <option value="">Sélectionner un article</option>
                {(modal === 'modification' ? articles : articlesActifs).map(article => (
                  <option key={article.id} value={article.id}>{article.reference} — {article.nom}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="inv-entrepot">Entrepôt <span className="required-mark">*</span></label>
              <select id="inv-entrepot" name="entrepotId" className="form-control" value={formulaire.entrepotId} onChange={modifierChamp} disabled={modal === 'modification'}>
                <option value="">Sélectionner un entrepôt</option>
                {(modal === 'modification' ? entrepots : entrepotsActifs).map(entrepot => (
                  <option key={entrepot.id} value={entrepot.id}>{entrepot.nom}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="inv-theorique">Stock théorique</label>
              <input id="inv-theorique" className="form-control" value={theoriqueAffiche} placeholder="Choisir un article" disabled />
              <small className="form-hint">Repris du stock enregistré de l’article.</small>
            </div>

            <div className="form-group">
              <label htmlFor="inv-physique">Stock physique compté <span className="required-mark">*</span></label>
              <input id="inv-physique" type="number" min="0" name="physique" className="form-control" value={formulaire.physique} onChange={modifierChamp} placeholder="Quantité comptée" />
            </div>

            <div className="form-group">
              <label htmlFor="inv-ecart">Écart</label>
              <input
                id="inv-ecart"
                className="form-control"
                value={ecartAffiche === '' ? '' : formaterEcart(ecartAffiche)}
                placeholder="Calculé automatiquement"
                disabled
              />
            </div>

            <div className="form-group">
              <label htmlFor="inv-date">Date du comptage <span className="required-mark">*</span></label>
              <input id="inv-date" type="date" name="date" className="form-control" value={formulaire.date} onChange={modifierChamp} />
            </div>

            <div className="form-group full-width">
              <label htmlFor="inv-observations">Observations</label>
              <textarea id="inv-observations" name="observations" className="form-control" rows="3" value={formulaire.observations} onChange={modifierChamp} placeholder="Ex : un article manquant, carton endommagé..." />
            </div>
          </div>

          {message && <div className="alert alert-error" role="alert">{message}</div>}
        </Modal>
      )}

      {modal === 'consultation' && inventaireCourant && (
        <Modal
          mode="Consultation"
          titre={`Inventaire ${inventaireCourant.reference}`}
          sousTitre="Détails du comptage"
          onFermer={fermerModal}
          fermerAuClicDehors
          pied={
            <>
              <button type="button" className="btn btn-secondary" onClick={fermerModal}><Icon name="close" /> Fermer</button>
              {inventaireCourant.statut === 'En cours' && (
                <button type="button" className="btn btn-primary" onClick={() => ouvrirModification(inventaireCourant)}><Icon name="edit" /> Modifier</button>
              )}
            </>
          }
        >
          <Detail
            champs={[
              ['Référence', inventaireCourant.reference],
              ['Statut', <StatusBadge key="s" statut={inventaireCourant.statut} />],
              ['Article', nomDe(articles, inventaireCourant.articleId)],
              ['Entrepôt', nomDe(entrepots, inventaireCourant.entrepotId)],
              ['Stock théorique', inventaireCourant.theorique],
              ['Stock physique', inventaireCourant.physique],
              ['Écart', formaterEcart(inventaireCourant.physique - inventaireCourant.theorique)],
              ['Date', formaterDate(inventaireCourant.date, parametres.formatDate)],
              ['Observations', inventaireCourant.observations, true]
            ]}
          />
          {inventaireCourant.physique !== inventaireCourant.theorique && (
            <div className="alert alert-warning">
              Un écart a été constaté. Le stock de l’article n’est pas modifié par l’inventaire :
              régularisez-le avec un mouvement de stock.
            </div>
          )}
        </Modal>
      )}

      {confirmation && (
        <ConfirmModal
          titre="Clôturer cet inventaire ?"
          texteConfirmer="Clôturer"
          onConfirmer={confirmerCloture}
          onAnnuler={() => setConfirmation(null)}
        >
          <p>
            Voulez-vous clôturer l’inventaire <strong>{confirmation.reference}</strong> ? Une fois
            clôturé, il ne pourra plus être modifié.
          </p>
        </ConfirmModal>
      )}
    </section>
  )
}
