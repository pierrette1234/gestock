import { useState } from 'react'

import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import StatusBadge from '../components/StatusBadge'
import Detail from '../components/Detail'
import Icon from '../components/Icon'
import { genererReference, formaterDate, dateDuJour, nomDe } from '../utils/outils'

export default function Mouvements({
  mouvements, setMouvements, articles, setArticles, entrepots, parametres, ajouterHistorique
}) {
  const [recherche, setRecherche] = useState('')
  const [typeFiltre, setTypeFiltre] = useState('Tous')
  const [modal, setModal] = useState(null) // null | 'creation' | 'consultation'
  const [mouvementSelectionne, setMouvementSelectionne] = useState(null)
  const [formulaire, setFormulaire] = useState({})
  const [message, setMessage] = useState('')

  // Seuls les articles et entrepôts actifs peuvent être utilisés dans un nouveau mouvement
  const articlesActifs = articles.filter(a => a.statut === 'Actif')
  const entrepotsActifs = entrepots.filter(en => en.statut === 'Actif')

  const articleChoisi = articles.find(a => a.id === Number(formulaire.articleId))

  function ouvrirCreation() {
    setFormulaire({
      type: 'Entrée',
      articleId: '',
      quantite: '',
      entrepotId: '',
      entrepotDestinationId: '',
      date: dateDuJour(),
      motif: ''
    })
    setMessage('')
    setModal('creation')
  }

  function ouvrirConsultation(mouvement) {
    setMouvementSelectionne(mouvement)
    setModal('consultation')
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
    const quantite = Number(formulaire.quantite)
    const estTransfert = formulaire.type === 'Transfert'

    if (!formulaire.articleId || !formulaire.entrepotId || !formulaire.date) {
      setMessage('Veuillez renseigner l’article, l’entrepôt et la date.')
      return
    }

    if (!Number.isInteger(quantite) || quantite <= 0) {
      setMessage('La quantité doit être un nombre entier supérieur à zéro.')
      return
    }

    if (estTransfert && !formulaire.entrepotDestinationId) {
      setMessage('Veuillez choisir l’entrepôt de destination.')
      return
    }

    if (estTransfert && formulaire.entrepotDestinationId === formulaire.entrepotId) {
      setMessage('L’entrepôt de destination doit être différent de l’entrepôt d’origine.')
      return
    }

    // Règle métier : on ne peut pas sortir plus que le stock disponible
    if (formulaire.type === 'Sortie' && quantite > articleChoisi.stock) {
      setMessage(`Stock insuffisant : il reste ${articleChoisi.stock} ${articleChoisi.unite} en stock.`)
      return
    }

    const nouveau = {
      id: Date.now(),
      reference: genererReference(mouvements, 'MVT'),
      type: formulaire.type,
      articleId: Number(formulaire.articleId),
      quantite,
      entrepotId: Number(formulaire.entrepotId),
      entrepotDestinationId: estTransfert ? Number(formulaire.entrepotDestinationId) : null,
      date: formulaire.date,
      motif: formulaire.motif.trim(),
      statut: 'Validé',
      utilisateur: 'Administrateur'
    }

    // Le stock de l'article est mis à jour ici, et seulement ici
    if (formulaire.type !== 'Transfert') {
      const variation = formulaire.type === 'Entrée' ? quantite : -quantite
      setArticles(articles.map(a =>
        a.id === nouveau.articleId ? { ...a, stock: a.stock + variation } : a
      ))
    }

    setMouvements([nouveau, ...mouvements])

    const action = formulaire.type === 'Entrée' ? 'Entrée de stock'
      : formulaire.type === 'Sortie' ? 'Sortie de stock' : 'Transfert de stock'
    ajouterHistorique(action, nouveau.reference, `${quantite} × ${articleChoisi.nom}`)

    fermerModal()
  }

  const texte = recherche.toLowerCase()
  const resultats = mouvements.filter(m => {
    const correspondType = typeFiltre === 'Tous' || m.type === typeFiltre
    const correspondRecherche =
      m.reference.toLowerCase().includes(texte) ||
      nomDe(articles, m.articleId).toLowerCase().includes(texte) ||
      nomDe(entrepots, m.entrepotId).toLowerCase().includes(texte) ||
      m.motif.toLowerCase().includes(texte)
    return correspondType && correspondRecherche
  })

  return (
    <section className="page">
      <PageHeader
        titre="Mouvements de stock"
        description="Enregistrez les entrées, sorties et transferts de marchandises."
        icone="movements"
      >
        <button type="button" className="btn btn-primary" onClick={ouvrirCreation}>
          <Icon name="plus" /> Nouveau mouvement
        </button>
      </PageHeader>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>Liste des mouvements</h2>
            <p>{resultats.length} mouvement(s) affiché(s)</p>
          </div>
          <div className="panel-filters">
            <select
              className="form-control"
              value={typeFiltre}
              onChange={e => setTypeFiltre(e.target.value)}
              aria-label="Filtrer par type"
            >
              <option value="Tous">Tous les types</option>
              <option value="Entrée">Entrées</option>
              <option value="Sortie">Sorties</option>
              <option value="Transfert">Transferts</option>
            </select>
            <input
              type="search"
              className="form-control search-input"
              placeholder="Rechercher un mouvement..."
              value={recherche}
              onChange={e => setRecherche(e.target.value)}
              aria-label="Rechercher un mouvement"
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Type</th>
                <th>Article</th>
                <th>Quantité</th>
                <th>Entrepôt</th>
                <th>Date</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {resultats.map(mouvement => (
                <tr
                  key={mouvement.id}
                  className="row-clickable"
                  tabIndex="0"
                  onClick={() => ouvrirConsultation(mouvement)}
                  onKeyDown={e => { if (e.key === 'Enter') ouvrirConsultation(mouvement) }}
                >
                  <td className="cell-reference">{mouvement.reference}</td>
                  <td><StatusBadge statut={mouvement.type} /></td>
                  <td><strong>{nomDe(articles, mouvement.articleId)}</strong></td>
                  <td>{mouvement.quantite}</td>
                  <td>
                    {nomDe(entrepots, mouvement.entrepotId)}
                    {mouvement.type === 'Transfert' && ` → ${nomDe(entrepots, mouvement.entrepotDestinationId)}`}
                  </td>
                  <td>{formaterDate(mouvement.date, parametres.formatDate)}</td>
                  <td><StatusBadge statut={mouvement.statut} /></td>
                </tr>
              ))}
              {resultats.length === 0 && (
                <tr><td colSpan="7" className="empty-state">Aucun mouvement trouvé.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="table-help">
          Un mouvement validé ne se modifie pas et ne se supprime pas. Cliquez sur une ligne pour voir ses détails.
        </p>
      </div>

      {modal === 'creation' && (
        <Modal
          mode="Création"
          titre="Nouveau mouvement de stock"
          sousTitre="Indiquez la nature et les informations de l’opération."
          onFermer={fermerModal}
          onSubmit={enregistrer}
          pied={
            <>
              <button type="button" className="btn btn-secondary" onClick={fermerModal}><Icon name="cancel" /> Annuler</button>
              <button type="submit" className="btn btn-primary"><Icon name="enable" /> Valider le mouvement</button>
            </>
          }
        >
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="mvt-type">Type de mouvement <span className="required-mark">*</span></label>
              <select id="mvt-type" name="type" className="form-control" value={formulaire.type} onChange={modifierChamp}>
                <option value="Entrée">Entrée</option>
                <option value="Sortie">Sortie</option>
                <option value="Transfert">Transfert</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="mvt-date">Date du mouvement <span className="required-mark">*</span></label>
              <input id="mvt-date" type="date" name="date" className="form-control" value={formulaire.date} onChange={modifierChamp} />
            </div>

            <div className="form-group">
              <label htmlFor="mvt-article">Article <span className="required-mark">*</span></label>
              <select id="mvt-article" name="articleId" className="form-control" value={formulaire.articleId} onChange={modifierChamp}>
                <option value="">Sélectionner un article</option>
                {articlesActifs.map(article => (
                  <option key={article.id} value={article.id}>{article.reference} — {article.nom}</option>
                ))}
              </select>
              {articleChoisi && (
                <small className="form-hint">Stock actuel : {articleChoisi.stock} {articleChoisi.unite}</small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="mvt-quantite">Quantité <span className="required-mark">*</span></label>
              <input id="mvt-quantite" type="number" min="1" name="quantite" className="form-control" value={formulaire.quantite} onChange={modifierChamp} placeholder="Quantité" />
            </div>

            <div className="form-group">
              <label htmlFor="mvt-entrepot">
                {formulaire.type === 'Transfert' ? 'Entrepôt d’origine' : 'Entrepôt'} <span className="required-mark">*</span>
              </label>
              <select id="mvt-entrepot" name="entrepotId" className="form-control" value={formulaire.entrepotId} onChange={modifierChamp}>
                <option value="">Sélectionner un entrepôt</option>
                {entrepotsActifs.map(entrepot => (
                  <option key={entrepot.id} value={entrepot.id}>{entrepot.nom}</option>
                ))}
              </select>
            </div>

            {formulaire.type === 'Transfert' && (
              <div className="form-group">
                <label htmlFor="mvt-destination">Entrepôt de destination <span className="required-mark">*</span></label>
                <select id="mvt-destination" name="entrepotDestinationId" className="form-control" value={formulaire.entrepotDestinationId} onChange={modifierChamp}>
                  <option value="">Sélectionner un entrepôt</option>
                  {entrepotsActifs.map(entrepot => (
                    <option key={entrepot.id} value={entrepot.id}>{entrepot.nom}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group full-width">
              <label htmlFor="mvt-motif">Motif</label>
              <input id="mvt-motif" name="motif" className="form-control" value={formulaire.motif} onChange={modifierChamp} placeholder="Ex : approvisionnement, vente..." />
            </div>
          </div>

          <p className="form-hint">
            Une fois validé, le mouvement ne peut plus être modifié. En cas d’erreur, enregistrez un mouvement inverse.
          </p>

          {message && <div className="alert alert-error" role="alert">{message}</div>}
        </Modal>
      )}

      {modal === 'consultation' && mouvementSelectionne && (
        <Modal
          mode="Consultation"
          titre={`Mouvement ${mouvementSelectionne.reference}`}
          sousTitre="Détails de l’opération (lecture seule)"
          onFermer={fermerModal}
          fermerAuClicDehors
          pied={<button type="button" className="btn btn-primary" onClick={fermerModal}><Icon name="close" /> Fermer</button>}
        >
          <Detail
            champs={[
              ['Référence', mouvementSelectionne.reference],
              ['Type', <StatusBadge key="t" statut={mouvementSelectionne.type} />],
              ['Article', nomDe(articles, mouvementSelectionne.articleId)],
              ['Quantité', mouvementSelectionne.quantite],
              [mouvementSelectionne.type === 'Transfert' ? 'Entrepôt d’origine' : 'Entrepôt', nomDe(entrepots, mouvementSelectionne.entrepotId)],
              ...(mouvementSelectionne.type === 'Transfert'
                ? [['Entrepôt de destination', nomDe(entrepots, mouvementSelectionne.entrepotDestinationId)]]
                : []),
              ['Date', formaterDate(mouvementSelectionne.date, parametres.formatDate)],
              ['Statut', <StatusBadge key="s" statut={mouvementSelectionne.statut} />],
              ['Enregistré par', mouvementSelectionne.utilisateur],
              ['Motif', mouvementSelectionne.motif, true]
            ]}
          />
        </Modal>
      )}
    </section>
  )
}
