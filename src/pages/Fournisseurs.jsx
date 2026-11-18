import { useState } from 'react'

import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import StatusBadge from '../components/StatusBadge'
import Detail from '../components/Detail'
import Icon from '../components/Icon'
import { genererReference } from '../utils/outils'

export default function Fournisseurs({ fournisseurs, setFournisseurs, ajouterHistorique }) {
  const [recherche, setRecherche] = useState('')
  const [modal, setModal] = useState(null) // null | 'creation' | 'consultation' | 'modification'
  const [fournisseurSelectionne, setFournisseurSelectionne] = useState(null)
  const [confirmation, setConfirmation] = useState(null)
  const [formulaire, setFormulaire] = useState({})
  const [message, setMessage] = useState('')

  function ouvrirCreation() {
    setFournisseurSelectionne(null)
    setFormulaire({
      reference: genererReference(fournisseurs, 'FOU'),
      nom: '', contact: '', telephone: '', email: '', adresse: '', ville: '', statut: 'Actif'
    })
    setMessage('')
    setModal('creation')
  }

  function ouvrirConsultation(fournisseur) {
    setFournisseurSelectionne(fournisseur)
    setModal('consultation')
  }

  function ouvrirModification(fournisseur) {
    setFournisseurSelectionne(fournisseur)
    setFormulaire({ ...fournisseur })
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
    const telephone = formulaire.telephone.trim()
    const email = formulaire.email.trim()

    if (!nom || !telephone || !email) {
      setMessage('Veuillez renseigner le nom, le téléphone et l’e-mail.')
      return
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setMessage('L’adresse e-mail n’est pas valide.')
      return
    }

    const idIgnore = modal === 'modification' ? fournisseurSelectionne.id : null
    const nomExiste = fournisseurs.some(f =>
      f.nom.toLowerCase() === nom.toLowerCase() && f.id !== idIgnore
    )
    if (nomExiste) {
      setMessage('Ce fournisseur existe déjà.')
      return
    }

    const donnees = {
      nom,
      contact: formulaire.contact.trim(),
      telephone,
      email,
      adresse: formulaire.adresse.trim(),
      ville: formulaire.ville.trim(),
      statut: formulaire.statut
    }

    if (modal === 'modification') {
      setFournisseurs(fournisseurs.map(f => f.id === fournisseurSelectionne.id ? { ...f, ...donnees } : f))
      ajouterHistorique('Modification', formulaire.reference, `Modification du fournisseur ${nom}`)
    } else {
      setFournisseurs([...fournisseurs, { ...donnees, id: Date.now(), reference: formulaire.reference }])
      ajouterHistorique('Création', formulaire.reference, `Création du fournisseur ${nom}`)
    }
    fermerModal()
  }

  function confirmerChangementStatut() {
    const nouveauStatut = confirmation.statut === 'Actif' ? 'Inactif' : 'Actif'
    setFournisseurs(fournisseurs.map(f => f.id === confirmation.id ? { ...f, statut: nouveauStatut } : f))
    ajouterHistorique(
      nouveauStatut === 'Inactif' ? 'Désactivation' : 'Activation',
      confirmation.reference,
      `${nouveauStatut === 'Inactif' ? 'Désactivation' : 'Activation'} du fournisseur ${confirmation.nom}`
    )
    setConfirmation(null)
  }

  const texte = recherche.toLowerCase()
  const fournisseursFiltres = fournisseurs.filter(f =>
    f.nom.toLowerCase().includes(texte) ||
    f.reference.toLowerCase().includes(texte) ||
    f.contact.toLowerCase().includes(texte) ||
    f.ville.toLowerCase().includes(texte)
  )

  const fournisseurCourant = fournisseurSelectionne
    ? fournisseurs.find(f => f.id === fournisseurSelectionne.id)
    : null

  return (
    <section className="page">
      <PageHeader titre="Fournisseurs" description="Gérez vos fournisseurs et leurs coordonnées." icone="suppliers">
        <button type="button" className="btn btn-primary" onClick={ouvrirCreation}>
          <Icon name="plus" /> Nouveau fournisseur
        </button>
      </PageHeader>

      <div className="panel">
        <div className="panel-header">
          <div>
            <h2>Liste des fournisseurs</h2>
            <p>{fournisseursFiltres.length} fournisseur(s) trouvé(s)</p>
          </div>
          <input
            type="search"
            className="form-control search-input"
            placeholder="Rechercher par nom, contact ou ville..."
            value={recherche}
            onChange={e => setRecherche(e.target.value)}
            aria-label="Rechercher un fournisseur"
          />
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Référence</th>
                <th>Fournisseur</th>
                <th>Contact</th>
                <th>Téléphone</th>
                <th>Ville</th>
                <th>Statut</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {fournisseursFiltres.map(fournisseur => (
                <tr
                  key={fournisseur.id}
                  className="row-clickable"
                  tabIndex="0"
                  onClick={() => ouvrirConsultation(fournisseur)}
                  onKeyDown={e => { if (e.key === 'Enter') ouvrirConsultation(fournisseur) }}
                >
                  <td className="cell-reference">{fournisseur.reference}</td>
                  <td>
                    <strong>{fournisseur.nom}</strong>
                    <small>{fournisseur.email}</small>
                  </td>
                  <td>{fournisseur.contact || '—'}</td>
                  <td>{fournisseur.telephone}</td>
                  <td>{fournisseur.ville || '—'}</td>
                  <td><StatusBadge statut={fournisseur.statut} /></td>
                  <td>
                    <div className="table-actions">
                      <button type="button" className="btn btn-secondary btn-sm"
                        onClick={e => { e.stopPropagation(); ouvrirModification(fournisseur) }}>
                        <Icon name="edit" /> Modifier
                      </button>
                      <button type="button"
                        className={fournisseur.statut === 'Actif' ? 'btn btn-danger-outline btn-sm' : 'btn btn-secondary btn-sm'}
                        onClick={e => { e.stopPropagation(); setConfirmation(fournisseur) }}>
                        <Icon name={fournisseur.statut === 'Actif' ? 'disable' : 'enable'} />
                        {fournisseur.statut === 'Actif' ? 'Désactiver' : 'Activer'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {fournisseursFiltres.length === 0 && (
                <tr><td colSpan="7" className="empty-state">Aucun fournisseur trouvé.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="table-help">Cliquez sur une ligne pour consulter la fiche d’un fournisseur.</p>
      </div>

      {(modal === 'creation' || modal === 'modification') && (
        <Modal
          mode={modal === 'creation' ? 'Création' : 'Modification'}
          titre={modal === 'creation' ? 'Nouveau fournisseur' : 'Modifier le fournisseur'}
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
              <label htmlFor="fournisseur-reference">Référence</label>
              <input id="fournisseur-reference" className="form-control" value={formulaire.reference} disabled />
            </div>

            <div className="form-group">
              <label htmlFor="fournisseur-statut">Statut</label>
              <select id="fournisseur-statut" name="statut" className="form-control" value={formulaire.statut} onChange={modifierChamp}>
                <option value="Actif">Actif</option>
                <option value="Inactif">Inactif</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label htmlFor="fournisseur-nom">Nom du fournisseur <span className="required-mark">*</span></label>
              <input id="fournisseur-nom" name="nom" className="form-control" value={formulaire.nom} onChange={modifierChamp} placeholder="Ex : ABC Distribution" />
            </div>

            <div className="form-group">
              <label htmlFor="fournisseur-contact">Personne à contacter</label>
              <input id="fournisseur-contact" name="contact" className="form-control" value={formulaire.contact} onChange={modifierChamp} />
            </div>

            <div className="form-group">
              <label htmlFor="fournisseur-telephone">Téléphone <span className="required-mark">*</span></label>
              <input id="fournisseur-telephone" name="telephone" className="form-control" value={formulaire.telephone} onChange={modifierChamp} placeholder="+229 ..." />
            </div>

            <div className="form-group full-width">
              <label htmlFor="fournisseur-email">E-mail <span className="required-mark">*</span></label>
              <input id="fournisseur-email" type="email" name="email" className="form-control" value={formulaire.email} onChange={modifierChamp} placeholder="contact@exemple.com" />
            </div>

            <div className="form-group">
              <label htmlFor="fournisseur-ville">Ville</label>
              <input id="fournisseur-ville" name="ville" className="form-control" value={formulaire.ville} onChange={modifierChamp} />
            </div>

            <div className="form-group">
              <label htmlFor="fournisseur-adresse">Adresse</label>
              <input id="fournisseur-adresse" name="adresse" className="form-control" value={formulaire.adresse} onChange={modifierChamp} />
            </div>
          </div>

          {message && <div className="alert alert-error" role="alert">{message}</div>}
        </Modal>
      )}

      {modal === 'consultation' && fournisseurCourant && (
        <Modal
          mode="Consultation"
          titre={fournisseurCourant.nom}
          sousTitre={`Référence ${fournisseurCourant.reference}`}
          onFermer={fermerModal}
          fermerAuClicDehors
          pied={
            <>
              <button type="button" className="btn btn-secondary" onClick={fermerModal}><Icon name="close" /> Fermer</button>
              <button type="button" className="btn btn-primary" onClick={() => ouvrirModification(fournisseurCourant)}><Icon name="edit" /> Modifier</button>
            </>
          }
        >
          <Detail
            champs={[
              ['Référence', fournisseurCourant.reference],
              ['Statut', <StatusBadge key="s" statut={fournisseurCourant.statut} />],
              ['Nom', fournisseurCourant.nom],
              ['Personne à contacter', fournisseurCourant.contact],
              ['Téléphone', fournisseurCourant.telephone],
              ['E-mail', fournisseurCourant.email],
              ['Ville', fournisseurCourant.ville],
              ['Adresse', fournisseurCourant.adresse]
            ]}
          />
        </Modal>
      )}

      {confirmation && (
        <ConfirmModal
          titre={confirmation.statut === 'Actif' ? 'Désactiver ce fournisseur ?' : 'Activer ce fournisseur ?'}
          texteConfirmer={confirmation.statut === 'Actif' ? 'Désactiver' : 'Activer'}
          danger={confirmation.statut === 'Actif'}
          onConfirmer={confirmerChangementStatut}
          onAnnuler={() => setConfirmation(null)}
        >
          {confirmation.statut === 'Actif' ? (
            <p>Voulez-vous vraiment désactiver <strong>{confirmation.nom}</strong> ? La fiche est conservée avec son historique.</p>
          ) : (
            <p>Voulez-vous réactiver <strong>{confirmation.nom}</strong> ?</p>
          )}
        </ConfirmModal>
      )}
    </section>
  )
}
