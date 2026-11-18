import { useState } from 'react'

import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import StatusBadge from '../components/StatusBadge'
import Detail from '../components/Detail'
import Icon from '../components/Icon'
import { genererReference } from '../utils/outils'

export default function Categories({ categories, setCategories, articles, ajouterHistorique }) {
  const [recherche, setRecherche] = useState('')
  const [modal, setModal] = useState(null) // null | 'creation' | 'consultation' | 'modification'
  const [categorieSelectionnee, setCategorieSelectionnee] = useState(null)
  const [confirmation, setConfirmation] = useState(null)
  const [formulaire, setFormulaire] = useState({})
  const [message, setMessage] = useState('')

  // Nombre d'articles actifs rattachés à une catégorie
  function compterArticles(categorie) {
    return articles.filter(a => a.categorieId === categorie.id && a.statut === 'Actif').length
  }

  function ouvrirCreation() {
    setCategorieSelectionnee(null)
    setFormulaire({ reference: genererReference(categories, 'CAT'), nom: '', description: '', statut: 'Actif' })
    setMessage('')
    setModal('creation')
  }

  function ouvrirConsultation(categorie) {
    setCategorieSelectionnee(categorie)
    setModal('consultation')
  }

  function ouvrirModification(categorie) {
    setCategorieSelectionnee(categorie)
    setFormulaire({ ...categorie })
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
    const nom = formulaire.nom.trim()

    if (!nom) {
      setMessage('Veuillez saisir le nom de la catégorie.')
      return
    }

    const idIgnore = modal === 'modification' ? categorieSelectionnee.id : null
    const nomExiste = categories.some(c =>
      c.nom.toLowerCase() === nom.toLowerCase() && c.id !== idIgnore
    )
    if (nomExiste) {
      setMessage('Cette catégorie existe déjà.')
      return
    }

    const donnees = { nom, description: formulaire.description.trim(), statut: formulaire.statut }

    if (modal === 'modification') {
      setCategories(categories.map(c => c.id === categorieSelectionnee.id ? { ...c, ...donnees } : c))
      ajouterHistorique('Modification', formulaire.reference, `Modification de la catégorie ${nom}`)
    } else {
      setCategories([...categories, { ...donnees, id: Date.now(), reference: formulaire.reference }])
      ajouterHistorique('Création', formulaire.reference, `Création de la catégorie ${nom}`)
    }
    fermerModal()
  }

  function confirmerChangementStatut() {
    const nouveauStatut = confirmation.statut === 'Actif' ? 'Inactif' : 'Actif'
    setCategories(categories.map(c => c.id === confirmation.id ? { ...c, statut: nouveauStatut } : c))
    ajouterHistorique(
      nouveauStatut === 'Inactif' ? 'Désactivation' : 'Activation',
      confirmation.reference,
      `${nouveauStatut === 'Inactif' ? 'Désactivation' : 'Activation'} de la catégorie ${confirmation.nom}`
    )
    setConfirmation(null)
  }

  const texte = recherche.toLowerCase()
  const categoriesFiltrees = categories.filter(c =>
    c.nom.toLowerCase().includes(texte) || c.reference.toLowerCase().includes(texte)
  )

  const categorieCourante = categorieSelectionnee
    ? categories.find(c => c.id === categorieSelectionnee.id)
    : null

  return (
    <section className="page">
      <PageHeader titre="Catégories" description="Organisez et gérez les catégories de vos articles." icone="categories">
        <button type="button" className="btn btn-primary" onClick={ouvrirCreation}>
          <Icon name="plus" /> Nouvelle catégorie
        </button>
      </PageHeader>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>Liste des catégories</h2>
            <p>{categoriesFiltrees.length} catégorie(s) trouvée(s)</p>
          </div>
          <input
            type="search"
            className="form-control search-input"
            placeholder="Rechercher une catégorie..."
            value={recherche}
            onChange={e => setRecherche(e.target.value)}
            aria-label="Rechercher une catégorie"
          />
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Nom</th>
                <th>Description</th>
                <th>Articles actifs</th>
                <th>Statut</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categoriesFiltrees.map(categorie => (
                <tr
                  key={categorie.id}
                  className="row-clickable"
                  tabIndex="0"
                  onClick={() => ouvrirConsultation(categorie)}
                  onKeyDown={e => { if (e.key === 'Enter') ouvrirConsultation(categorie) }}
                >
                  <td className="cell-reference">{categorie.reference}</td>
                  <td><strong>{categorie.nom}</strong></td>
                  <td>{categorie.description || '—'}</td>
                  <td>{compterArticles(categorie)}</td>
                  <td><StatusBadge statut={categorie.statut} /></td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="btn btn-secondary btn-sm"
                        onClick={e => { e.stopPropagation(); ouvrirModification(categorie) }}>
                        <Icon name="edit" /> Modifier
                      </button>
                      <button type="button"
                        className={categorie.statut === 'Actif' ? 'btn btn-danger-outline btn-sm' : 'btn btn-secondary btn-sm'}
                        onClick={e => { e.stopPropagation(); setConfirmation(categorie) }}>
                        <Icon name={categorie.statut === 'Actif' ? 'disable' : 'enable'} />
                        {categorie.statut === 'Actif' ? 'Désactiver' : 'Activer'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categoriesFiltrees.length === 0 && (
                <tr><td colSpan="6" className="empty-state">Aucune catégorie trouvée.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="table-help">Cliquez sur une ligne pour consulter la fiche d’une catégorie.</p>
      </div>

      {(modal === 'creation' || modal === 'modification') && (
        <Modal
          mode={modal === 'creation' ? 'Création' : 'Modification'}
          titre={modal === 'creation' ? 'Nouvelle catégorie' : 'Modifier la catégorie'}
          sousTitre="Les champs marqués d’une étoile sont obligatoires."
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
              <label htmlFor="categorie-reference">Référence</label>
              <input id="categorie-reference" className="form-control" value={formulaire.reference} disabled />
            </div>

            <div className="form-group">
              <label htmlFor="categorie-statut">Statut</label>
              <select id="categorie-statut" name="statut" className="form-control" value={formulaire.statut} onChange={modifierChamp}>
                <option value="Actif">Actif</option>
                <option value="Inactif">Inactif</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label htmlFor="categorie-nom">Nom de la catégorie <span className="required-mark">*</span></label>
              <input id="categorie-nom" name="nom" className="form-control" value={formulaire.nom} onChange={modifierChamp} placeholder="Ex : Informatique" />
            </div>

            <div className="form-group full-width">
              <label htmlFor="categorie-description">Description</label>
              <textarea id="categorie-description" name="description" className="form-control" rows="3" value={formulaire.description} onChange={modifierChamp} placeholder="Décrivez cette catégorie..." />
            </div>
          </div>

          {message && <div className="alert alert-error" role="alert">{message}</div>}
        </Modal>
      )}

      {modal === 'consultation' && categorieCourante && (
        <Modal
          mode="Consultation"
          titre={categorieCourante.nom}
          sousTitre={`Référence ${categorieCourante.reference}`}
          onFermer={fermerModal}
          fermerAuClicDehors
          pied={
            <>
              <button type="button" className="btn btn-secondary" onClick={fermerModal}><Icon name="close" /> Fermer</button>
              <button type="button" className="btn btn-primary" onClick={() => ouvrirModification(categorieCourante)}><Icon name="edit" /> Modifier</button>
            </>
          }
        >
          <Detail
            champs={[
              ['Référence', categorieCourante.reference],
              ['Statut', <StatusBadge key="s" statut={categorieCourante.statut} />],
              ['Nom', categorieCourante.nom],
              ['Articles actifs', compterArticles(categorieCourante)],
              ['Description', categorieCourante.description, true]
            ]}
          />
        </Modal>
      )}

      {confirmation && (
        <ConfirmModal
          titre={confirmation.statut === 'Actif' ? 'Désactiver cette catégorie ?' : 'Activer cette catégorie ?'}
          texteConfirmer={confirmation.statut === 'Actif' ? 'Désactiver' : 'Activer'}
          danger={confirmation.statut === 'Actif'}
          onConfirmer={confirmerChangementStatut}
          onAnnuler={() => setConfirmation(null)}
        >
          {confirmation.statut === 'Actif' ? (
            <p>
              Voulez-vous vraiment désactiver <strong>{confirmation.nom}</strong> ? Elle ne sera plus
              proposée pour de nouveaux articles.
              {compterArticles(confirmation) > 0 &&
                ` ${compterArticles(confirmation)} article(s) actif(s) y sont rattachés et ne seront pas modifiés.`}
            </p>
          ) : (
            <p>Voulez-vous réactiver <strong>{confirmation.nom}</strong> ?</p>
          )}
        </ConfirmModal>
      )}
    </section>
  )
}
