import Icon from './Icon'

// En-tête commun à toutes les pages : titre, description et bouton d'action (facultatif)
export default function PageHeader({ titre, description, icone, children }) {
  return (
    <div className="page-header">
      <div>
        <h1>{icone && <Icon name={icone} className="page-title-icon" />}{titre}</h1>
        <p>{description}</p>
      </div>
      {children && <div className="page-header-actions">{children}</div>}
    </div>
  )
}
