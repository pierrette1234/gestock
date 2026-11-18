import Modal from './Modal'
import Icon from './Icon'

// Fenêtre de confirmation avant une opération importante
// (désactivation, activation, clôture...).
export default function ConfirmModal({
  titre,
  texteConfirmer = 'Confirmer',
  danger = false,
  onConfirmer,
  onAnnuler,
  children
}) {
  return (
    <Modal
      titre={titre}
      petite
      fermerAuClicDehors
      onFermer={onAnnuler}
      pied={
        <>
          <button type="button" className="btn btn-secondary" onClick={onAnnuler}>
            <Icon name="cancel" /> Annuler
          </button>
          <button
            type="button"
            className={danger ? 'btn btn-danger' : 'btn btn-primary'}
            onClick={onConfirmer}
          >
            <Icon name={danger ? 'disable' : 'enable'} /> {texteConfirmer}
          </button>
        </>
      }
    >
      <div className="confirm-text">{children}</div>
    </Modal>
  )
}
