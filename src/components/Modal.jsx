import Icon from './Icon'

// Classe CSS associée à chaque mode (sans accent)
const classesMode = { Création: 'creation', Modification: 'modification', Consultation: 'consultation' }

// Fenêtre modale réutilisable par toutes les pages.
// Props :
//   titre, sousTitre   : textes de l'en-tête
//   mode               : 'Création' | 'Modification' | 'Consultation' (petite étiquette)
//   onFermer           : fonction appelée pour fermer la modale
//   onSubmit           : si fournie, le corps et le pied sont placés dans un <form>
//   pied               : boutons d'action affichés en bas
//   petite             : modale étroite (confirmations)
//   fermerAuClicDehors : ferme la modale quand on clique sur le fond sombre
//   children           : contenu (formulaire ou détails)
export default function Modal({
  titre,
  sousTitre,
  mode,
  onFermer,
  onSubmit,
  pied,
  petite = false,
  fermerAuClicDehors = false,
  children
}) {
  const contenu = (
    <>
      <div className="modal-body">{children}</div>
      {pied && <footer className="modal-footer">{pied}</footer>}
    </>
  )

  return (
    <div
      className="modal-backdrop"
      onMouseDown={e => {
        if (fermerAuClicDehors && e.target === e.currentTarget) onFermer()
      }}
    >
      <section
        className={petite ? 'modal modal-sm' : 'modal'}
        role="dialog"
        aria-modal="true"
        aria-label={titre}
      >
        <header className="modal-header">
          <div>
            {mode && <span className={`mode-tag mode-${classesMode[mode]}`}>{mode}</span>}
            <h2>{titre}</h2>
            {sousTitre && <p>{sousTitre}</p>}
          </div>
          <button type="button" className="modal-close" onClick={onFermer} aria-label="Fermer">
            <Icon name="close" />
          </button>
        </header>

        {onSubmit ? (
          <form className="modal-form" onSubmit={onSubmit} noValidate>
            {contenu}
          </form>
        ) : (
          contenu
        )}
      </section>
    </div>
  )
}
