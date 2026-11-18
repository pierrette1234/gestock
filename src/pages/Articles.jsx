import { useState } from 'react'

import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import StatusBadge from '../components/StatusBadge'
import Detail from '../components/Detail'
import Icon from '../components/Icon'
import { genererReference, referenceExiste, formaterPrix, nomDe } from '../utils/outils'

export default function Articles({ articles, setArticles, categories, parametres, ajouterHistorique }) {
  const [recherche, setRecherche] = useState('')
  const [modal, setModal] = useState(null) // null | 'creation' | 'consultation' | 'modification'
  const [articleSelectionne, setArticleSelectionne] = useState(null)
  const [confirmation, setConfirmation] = useState(null) // article dont on change le statut
  const [formulaire, setFormulaire] = useState({})
  const [referenceAuto, setReferenceAuto] = useState(true)
  const [message, setMessage] = useState('')

  // Les catégories proposées : les actives, plus celle de l'article en cours de modification
  const categoriesProposees = categories.filter(
    categorie => categorie.statut === 'Actif' || categorie.id === Number(formulaire.categorieId)
  )

  function ouvrirCreation() {
    const automatique = parametres.referenceAutomatique === 'Oui'
    setReferenceAuto(automatique)
    setFormulaire({
      reference: automatique ? genererReference(articles, 'ART') : '',
      nom: '',
      description: '',
      categorieId: '',
      unite: 'Pièce',
      prixAchat: '',
      prixVente: '',
      seuilAlerte: parametres.seuilAlerte,
      statut: 'Actif'
    })
    setArticleSelectionne(null)
    setMessage('')
    setModal('creation')
  }

  function ouvrirConsultation(article) {
    setArticleSelectionne(article)
    setModal('consultation')
  }

  function ouvrirModification(article) {
    setArticleSelectionne(article)
    setReferenceAuto(false)
    setFormulaire({
      ...article,
      categorieId: String(article.categorieId),
      prixAchat: String(article.prixAchat),
      prixVente: String(article.prixVente),
      seuilAlerte: String(article.seuilAlerte)
    })
    setMessage('')
    setModal('modification')
  }

  function fermerModal() {
    setModal(null)
    setMessage('')
  }

  function modifierChamp(e) {
    const { name, value } = e.target
    setFormulaire({ ...formulaire, [name]: value })
    setMessage('')
  }

  function changerModeReference(e) {
    const automatique = e.target.value === 'auto'
    setReferenceAuto(automatique)
    setFormulaire({
      ...formulaire,
      reference: automatique ? genererReference(articles, 'ART') : ''
    })
  }

  function enregistrer(e) {
    e.preventDefault()

    const reference = formulaire.reference.trim()
    const nom = formulaire.nom.trim()

    if (!reference || !nom || !formulaire.categorieId) {
      setMessage('Veuillez renseigner la référence, la désignation et la catégorie.')
      return
    }

    const nombres = [formulaire.prixAchat, formulaire.prixVente, formulaire.seuilAlerte]
    if (nombres.some(valeur => valeur !== '' && (isNaN(Number(valeur)) || Number(valeur) < 0))) {
      setMessage('Les prix et le seuil doivent être des nombres positifs ou nuls.')
      return
    }

    const idIgnore = modal === 'modification' ? articleSelectionne.id : null
    if (referenceExiste(articles, reference, idIgnore)) {
      setMessage('Cette référence existe déjà. Choisissez une référence unique.')
      return
    }

    const donnees = {
      reference,
      nom,
      description: formulaire.description.trim(),
      categorieId: Number(formulaire.categorieId),
      unite: formulaire.unite,
      prixAchat: Number(formulaire.prixAchat || 0),
      prixVente: Number(formulaire.prixVente || 0),
      seuilAlerte: Number(formulaire.seuilAlerte || 0),
      statut: formulaire.statut
    }

    if (modal === 'modification') {
      // Le stock n'est pas touché : seuls les mouvements de stock le font évoluer
      setArticles(articles.map(article =>
        article.id === articleSelectionne.id ? { ...article, ...donnees } : article
      ))
      ajouterHistorique('Modification', reference, `Modification de l’article ${nom}`)
    } else {
      setArticles([...articles, { ...donnees, id: Date.now(), stock: 0 }])
      ajouterHistorique('Création', reference, `Création de l’article ${nom}`)
    }

    fermerModal()
  }

  function confirmerChangementStatut() {
    const nouveauStatut = confirmation.statut === 'Actif' ? 'Inactif' : 'Actif'
    setArticles(articles.map(article =>
      article.id === confirmation.id ? { ...article, statut: nouveauStatut } : article
    ))
    ajouterHistorique(
      nouveauStatut === 'Inactif' ? 'Désactivation' : 'Activation',
      confirmation.reference,
      `${nouveauStatut === 'Inactif' ? 'Désactivation' : 'Activation'} de l’article ${confirmation.nom}`
    )
    setConfirmation(null)
  }

  const texte = recherche.toLowerCase()
  const articlesFiltres = articles.filter(article =>
    article.nom.toLowerCase().includes(texte) ||
    article.reference.toLowerCase().includes(texte) ||
    nomDe(categories, article.categorieId).toLowerCase().includes(texte)
  )

  // Article affiché dans la modale de consultation (lu dans la liste pour être à jour)
  const articleCourant = articleSelectionne
    ? articles.find(article => article.id === articleSelectionne.id)
    : null

  return (
    <section className="page">
      <PageHeader
        titre="Articles"
        description="Gérez votre catalogue de produits et leurs informations."
        icone="articles"
      >
        <button type="button" className="btn btn-primary" onClick={ouvrirCreation}>
          <Icon name="plus" /> Nouvel article
        </button>
      </PageHeader>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>Liste des articles</h2>
            <p>{articlesFiltres.length} article(s) trouvé(s)</p>
          </div>
          <input
            type="search"
            className="form-control search-input"
            placeholder="Rechercher par référence, désignation ou catégorie..."
            value={recherche}
            onChange={e => setRecherche(e.target.value)}
            aria-label="Rechercher un article"
          />
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Désignation</th>
                <th>Catégorie</th>
                <th>Prix de vente</th>
                <th>Stock actuel</th>
                <th>Statut</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {articlesFiltres.map(article => (
                <tr
                  key={article.id}
                  className="row-clickable"
                  tabIndex="0"
                  onClick={() => ouvrirConsultation(article)}
                  onKeyDown={e => { if (e.key === 'Enter') ouvrirConsultation(article) }}
                >
                  <td className="cell-reference">{article.reference}</td>
                  <td>
                    <strong>{article.nom}</strong>
                    {article.description && <small>{article.description}</small>}
                  </td>
                  <td>{nomDe(categories, article.categorieId)}</td>
                  <td>{formaterPrix(article.prixVente, parametres.devise)}</td>
                  <td>
                    <span className={article.stock <= article.seuilAlerte ? 'stock-low' : 'stock-ok'}>
                      {article.stock} {article.unite}
                    </span>
                  </td>
                  <td><StatusBadge statut={article.statut} /></td>
                  <td>
                    <div className="table-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={e => { e.stopPropagation(); ouvrirModification(article) }}
                      >
                        <Icon name="edit" /> Modifier
                      </button>
                      <button
                        type="button"
                        className={article.statut === 'Actif' ? 'btn btn-danger-outline btn-sm' : 'btn btn-secondary btn-sm'}
                        onClick={e => { e.stopPropagation(); setConfirmation(article) }}
                      >
                        <Icon name={article.statut === 'Actif' ? 'disable' : 'enable'} />
                        {article.statut === 'Actif' ? 'Désactiver' : 'Activer'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {articlesFiltres.length === 0 && (
                <tr><td colSpan="7" className="empty-state">Aucun article trouvé.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="table-help">Cliquez sur une ligne pour consulter la fiche d’un article.</p>
      </div>

      {(modal === 'creation' || modal === 'modification') && (
        <Modal
          mode={modal === 'creation' ? 'Création' : 'Modification'}
          titre={modal === 'creation' ? 'Nouvel article' : 'Modifier l’article'}
          sousTitre={modal === 'creation'
            ? 'Renseignez les informations de votre article.'
            : 'Modifiez les informations de cet article.'}
          onFermer={fermerModal}
          onSubmit={enregistrer}
          pied={
            <>
              <button type="button" className="btn btn-secondary" onClick={fermerModal}><Icon name="cancel" /> Annuler</button>
              <button type="submit" className="btn btn-primary">
                <Icon name="save" />
                {modal === 'creation' ? 'Enregistrer' : 'Enregistrer les modifications'}
              </button>
            </>
          }
        >
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="article-mode-reference">Mode de référence</label>
              <select
                id="article-mode-reference"
                className="form-control"
                value={referenceAuto ? 'auto' : 'manuel'}
                onChange={changerModeReference}
                disabled={modal === 'modification'}
              >
                <option value="auto">Automatique</option>
                <option value="manuel">Saisie manuelle</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="article-reference">Référence <span className="required-mark">*</span></label>
              <input
                id="article-reference"
                name="reference"
                className="form-control"
                value={formulaire.reference}
                onChange={modifierChamp}
                readOnly={referenceAuto && modal === 'creation'}
                placeholder="Ex : ART-0010"
              />
            </div>

            <div className="form-group">
              <label htmlFor="article-nom">Désignation <span className="required-mark">*</span></label>
              <input
                id="article-nom"
                name="nom"
                className="form-control"
                value={formulaire.nom}
                onChange={modifierChamp}
                placeholder="Nom de l'article"
              />
            </div>

            <div className="form-group">
              <label htmlFor="article-categorie">Catégorie <span className="required-mark">*</span></label>
              <select
                id="article-categorie"
                name="categorieId"
                className="form-control"
                value={formulaire.categorieId}
                onChange={modifierChamp}
              >
                <option value="">Choisir une catégorie</option>
                {categoriesProposees.map(categorie => (
                  <option key={categorie.id} value={categorie.id}>{categorie.nom}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="article-unite">Unité de mesure</label>
              <select id="article-unite" name="unite" className="form-control" value={formulaire.unite} onChange={modifierChamp}>
                <option value="Pièce">Pièce</option>
                <option value="Carton">Carton</option>
                <option value="Boîte">Boîte</option>
                <option value="Kg">Kilogramme</option>
                <option value="Litre">Litre</option>
                <option value="Mètre">Mètre</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="article-statut">Statut</label>
              <select id="article-statut" name="statut" className="form-control" value={formulaire.statut} onChange={modifierChamp}>
                <option value="Actif">Actif</option>
                <option value="Inactif">Inactif</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="article-prix-achat">Prix d'achat ({parametres.devise})</label>
              <input id="article-prix-achat" type="number" min="0" name="prixAchat" className="form-control" value={formulaire.prixAchat} onChange={modifierChamp} placeholder="0" />
            </div>

            <div className="form-group">
              <label htmlFor="article-prix-vente">Prix de vente ({parametres.devise})</label>
              <input id="article-prix-vente" type="number" min="0" name="prixVente" className="form-control" value={formulaire.prixVente} onChange={modifierChamp} placeholder="0" />
            </div>

            <div className="form-group">
              <label htmlFor="article-seuil">Seuil d'alerte</label>
              <input id="article-seuil" type="number" min="0" name="seuilAlerte" className="form-control" value={formulaire.seuilAlerte} onChange={modifierChamp} />
            </div>

            <div className="form-group">
              <label>Stock actuel</label>
              <input
                className="form-control"
                value={modal === 'modification' ? `${articleSelectionne.stock} ${articleSelectionne.unite}` : '0 (nouvel article)'}
                disabled
              />
              <small className="form-hint">Le stock évolue uniquement avec les mouvements de stock.</small>
            </div>

            <div className="form-group full-width">
              <label htmlFor="article-description">Description</label>
              <textarea
                id="article-description"
                name="description"
                className="form-control"
                rows="3"
                value={formulaire.description}
                onChange={modifierChamp}
                placeholder="Informations complémentaires sur l'article"
              />
            </div>
          </div>

          {message && <div className="alert alert-error" role="alert">{message}</div>}
        </Modal>
      )}

      {modal === 'consultation' && articleCourant && (
        <Modal
          mode="Consultation"
          titre={articleCourant.nom}
          sousTitre={`Référence ${articleCourant.reference}`}
          onFermer={fermerModal}
          fermerAuClicDehors
          pied={
            <>
              <button type="button" className="btn btn-secondary" onClick={fermerModal}><Icon name="close" /> Fermer</button>
              <button type="button" className="btn btn-primary" onClick={() => ouvrirModification(articleCourant)}><Icon name="edit" /> Modifier</button>
            </>
          }
        >
          <Detail
            champs={[
              ['Référence', articleCourant.reference],
              ['Désignation', articleCourant.nom],
              ['Catégorie', nomDe(categories, articleCourant.categorieId)],
              ['Unité de mesure', articleCourant.unite],
              ['Prix d’achat', formaterPrix(articleCourant.prixAchat, parametres.devise)],
              ['Prix de vente', formaterPrix(articleCourant.prixVente, parametres.devise)],
              ['Stock actuel', `${articleCourant.stock} ${articleCourant.unite}`],
              ['Seuil d’alerte', articleCourant.seuilAlerte],
              ['Statut', <StatusBadge key="s" statut={articleCourant.statut} />],
              ['Description', articleCourant.description, true]
            ]}
          />
        </Modal>
      )}

      {confirmation && (
        <ConfirmModal
          titre={confirmation.statut === 'Actif' ? 'Désactiver cet article ?' : 'Activer cet article ?'}
          texteConfirmer={confirmation.statut === 'Actif' ? 'Désactiver' : 'Activer'}
          danger={confirmation.statut === 'Actif'}
          onConfirmer={confirmerChangementStatut}
          onAnnuler={() => setConfirmation(null)}
        >
          {confirmation.statut === 'Actif' ? (
            <p>
              Voulez-vous vraiment désactiver <strong>{confirmation.nom}</strong> ? L’article ne
              sera plus proposé pour de nouveaux mouvements, mais son historique est conservé.
            </p>
          ) : (
            <p>Voulez-vous réactiver <strong>{confirmation.nom}</strong> ?</p>
          )}
        </ConfirmModal>
      )}
    </section>
  )
}
