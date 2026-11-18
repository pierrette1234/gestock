import Icon from './Icon'

export default function Header({ onOuvrirMenu }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button type="button" className="menu-toggle" onClick={onOuvrirMenu} aria-label="Ouvrir le menu">
          <Icon name="menu" />
        </button>
        <div>
          <strong>Gestock</strong>
          <p>Gestion de stock</p>
        </div>
      </div>

      <div className="user-info">
        <span>Administrateur</span>
        <div className="avatar">AD</div>
      </div>
    </header>
  )
}
