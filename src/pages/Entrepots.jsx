import { useState } from 'react'

import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import StatusBadge from '../components/StatusBadge'
import Detail from '../components/Detail'
import Icon from '../components/Icon'
import { genererReference } from '../utils/outils'

export default function Entrepots({ entrepots, setEntrepots, ajouterHistorique }) {
  const [recherche, setRecherche] = useState('')
  const [modal, setModal] = useState(null) // null | 'creation' | 'consultation' | 'modification'
  const [entrepotSelectionne, setEntrepotSelectionne] = useState(null)
  const [confirmation, setConfirmation] = useState(null)
  const [formulaire, setFormulaire] = useState({})
  const [message, setMessage] = useState('')

  function ouvrirCreation() {
    setEntrepotSelectionne(null)
    setFormulaire({
      reference: genererReference(entrepots, 'ENT'),
      nom: '', responsable: '', telephone: '', ville: '', adresse: '', statut: 'Actif'
    })
    setMessage('')
    setModal('creation')
  }

  function ouvrirConsultation(entrepot) {
    setEntrepotSelectionne(entrepot)
    setModal('consultation')
  }

  function ouvrirModification(entrepot) {
    setEntrepotSelectionne(entrepot)
    setFormulaire({ ...entrepot })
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
      setMessage('Le nom de l’entrepôt est obligatoire.')
      return
    }

    const idIgnore = modal === 'modification' ? entrepotSelectionne.id : null
    const existe = entrepots.some(en => en.nom.toLowerCase() === nom.toLowerCase() && en.id !== idIgnore)
    if (existe) {
      setMessage('Cet entrepôt existe déjà.')
      return
    }

    const donnees = {
      nom,
      responsable: formulaire.responsable.trim(),
      telephone: formulaire.telephone.trim(),
      ville: formulaire.ville.trim(),
      adresse: formulaire.adresse.trim(),
      statut: formulaire.statut
    }

    if (modal === 'modification') {
      setEntrepots(entrepots.map(en => en.id === entrepotSelectionne.id ? { ...en, ...donnees } : en))
      ajouterHistorique('Modification', formulaire.reference, `Modification de l’entrepôt ${nom}`)
    } else {
      setEntrepots([...entrepots, { ...donnees, id: Date.now(), reference: formulaire.reference }])
      ajouterHistorique('Création', formulaire.reference, `Création de l’entrepôt ${nom}`)
    }
    fermerModal()
  }

  function confirmerChangementStatut() {
    const nouveauStatut = confirmation.statut === 'Actif' ? 'Inactif' : 'Actif'
    setEntrepots(entrepots.map(en => en.id === confirmation.id ? { ...en, statut: nouveauStatut } : en))
    ajouterHistorique(
      nouveauStatut === 'Inactif' ? 'Désactivation' : 'Activation',
      confirmation.reference,
      `${nouveauStatut === 'Inactif' ? 'Désactivation' : 'Activation'} de l’entrepôt ${confirmation.nom}`
    )
    setConfirmation(null)
  }

  const texte = recherche.toLowerCase()
  const entrepotsFiltres = entrepots.filter(en =>
    en.nom.toLowerCase().includes(texte) ||
    en.reference.toLowerCase().includes(texte) ||
    en.ville.toLowerCase().includes(texte) ||
    en.responsable.toLowerCase().includes(texte)
  )

  const entrepotCourant = entrepotSelectionne
    ? entrepots.find(en => en.id === entrepotSelectionne.id)
    : null

  return (
    <section className="page">
      <PageHeader titre="Entrepôts" description="Gérez vos lieux de stockage." icone="warehouse">
        <button type="button" className="btn btn-primary" onClick={ouvrirCreation}>
          <Icon name="plus" /> Nouvel entrepôt
        </button>
      </PageHeader>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>Liste des entrepôts</h2>
            <p>{entrepotsFiltres.length} entrepôt(s) trouvé(s)</p>
          </div>
          <input
            type="search"
            className="form-control search-input"
            placeholder="Rechercher par nom, ville ou responsable..."
            value={recherche}
            onChange={e => setRecherche(e.target.value)}
            aria-label="Rechercher un entrepôt"
          />
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Entrepôt</th>
                <th>Responsable</th>
                <th>Téléphone</th>
                <th>Ville</th>
                <th>Statut</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {entrepotsFiltres.map(entrepot => (
                <tr
                  key={entrepot.id}
                  className="row-clickable"
                  tabIndex="0"
                  onClick={() => ouvrirConsultation(entrepot)}
                  onKeyDown={e => { if (e.key === 'Enter') ouvrirConsultation(entrepot) }}
                >
                  <td className="cell-reference">{entrepot.reference}</td>
                  <td><strong>{entrepot.nom}</strong></td>
                  <td>{entrepot.responsable || '—'}</td>
                  <td>{entrepot.telephone || '—'}</td>
                  <td>{entrepot.ville || '—'}</td>
                  <td><StatusBadge statut={entrepot.statut} /></td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="btn btn-secondary btn-sm"
                        onClick={e => { e.stopPropagation(); ouvrirModification(entrepot) }}>
                        <Icon name="edit" /> Modifier
                      </button>
                      <button type="button"
                        className={entrepot.statut === 'Actif' ? 'btn btn-danger-outline btn-sm' : 'btn btn-secondary btn-sm'}
                        onClick={e => { e.stopPropagation(); setConfirmation(entrepot) }}>
                        <Icon name={entrepot.statut === 'Actif' ? 'disable' : 'enable'} />
                        {entrepot.statut === 'Actif' ? 'Désactiver' : 'Activer'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {entrepotsFiltres.length === 0 && (
                <tr><td colSpan="7" className="empty-state">Aucun entrepôt trouvé.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="table-help">Cliquez sur une ligne pour consulter la fiche d’un entrepôt.</p>
      </div>

      {(modal === 'creation' || modal === 'modification') && (
        <Modal
          mode={modal === 'creation' ? 'Création' : 'Modification'}
          titre={modal === 'creation' ? 'Nouvel entrepôt' : 'Modifier l’entrepôt'}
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
              <label htmlFor="entrepot-reference">Référence</label>
              <input id="entrepot-reference" className="form-control" value={formulaire.reference} disabled />
            </div>

            <div className="form-group">
              <label htmlFor="entrepot-statut">Statut</label>
              <select id="entrepot-statut" name="statut" className="form-control" value={formulaire.statut} onChange={modifierChamp}>
                <option value="Actif">Actif</option>
                <option value="Inactif">Inactif</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label htmlFor="entrepot-nom">Nom de l’entrepôt <span className="required-mark">*</span></label>
              <input id="entrepot-nom" name="nom" className="form-control" value={formulaire.nom} onChange={modifierChamp} placeholder="Ex : Entrepôt principal" />
            </div>

            <div className="form-group">
              <label htmlFor="entrepot-responsable">Responsable</label>
              <input id="entrepot-responsable" name="responsable" className="form-control" value={formulaire.responsable} onChange={modifierChamp} />
            </div>

            <div className="form-group">
              <label htmlFor="entrepot-telephone">Téléphone</label>
              <input id="entrepot-telephone" name="telephone" className="form-control" value={formulaire.telephone} onChange={modifierChamp} placeholder="+229 ..." />
            </div>

            <div className="form-group">
              <label htmlFor="entrepot-ville">Ville</label>
              <input id="entrepot-ville" name="ville" className="form-control" value={formulaire.ville} onChange={modifierChamp} />
            </div>

            <div className="form-group">
              <label htmlFor="entrepot-adresse">Adresse</label>
              <input id="entrepot-adresse" name="adresse" className="form-control" value={formulaire.adresse} onChange={modifierChamp} />
            </div>
          </div>

          {message && <div className="alert alert-error" role="alert">{message}</div>}
        </Modal>
      )}

      {modal === 'consultation' && entrepotCourant && (
        <Modal
          mode="Consultation"
          titre={entrepotCourant.nom}
          sousTitre={`Référence ${entrepotCourant.reference}`}
          onFermer={fermerModal}
          fermerAuClicDehors
          pied={
            <>
              <button type="button" className="btn btn-secondary" onClick={fermerModal}><Icon name="close" /> Fermer</button>
              <button type="button" className="btn btn-primary" onClick={() => ouvrirModification(entrepotCourant)}><Icon name="edit" /> Modifier</button>
            </>
          }
        >
          <Detail
            champs={[
              ['Référence', entrepotCourant.reference],
              ['Statut', <StatusBadge key="s" statut={entrepotCourant.statut} />],
              ['Nom', entrepotCourant.nom],
              ['Responsable', entrepotCourant.responsable],
              ['Téléphone', entrepotCourant.telephone],
              ['Ville', entrepotCourant.ville],
              ['Adresse', entrepotCourant.adresse, true]
            ]}
          />
        </Modal>
      )}

      {confirmation && (
        <ConfirmModal
          titre={confirmation.statut === 'Actif' ? 'Désactiver cet entrepôt ?' : 'Activer cet entrepôt ?'}
          texteConfirmer={confirmation.statut === 'Actif' ? 'Désactiver' : 'Activer'}
          danger={confirmation.statut === 'Actif'}
          onConfirmer={confirmerChangementStatut}
          onAnnuler={() => setConfirmation(null)}
        >
          {confirmation.statut === 'Actif' ? (
            <p>Voulez-vous vraiment désactiver <strong>{confirmation.nom}</strong> ? Il ne sera plus proposé pour de nouveaux mouvements ou inventaires, mais son historique est conservé.</p>
          ) : (
            <p>Voulez-vous réactiver <strong>{confirmation.nom}</strong> ?</p>
          )}
        </ConfirmModal>
      )}
    </section>
  )
}
