import { NavLink } from 'react-router-dom'
import Icon from './Icon'

const liens = [
  { chemin: '/', libelle: 'Dashboard', icone: 'dashboard', exact: true },
  { chemin: '/articles', libelle: 'Articles', icone: 'articles' },
  { chemin: '/categories', libelle: 'Catégories', icone: 'categories' },
  { chemin: '/fournisseurs', libelle: 'Fournisseurs', icone: 'suppliers' },
  { chemin: '/entrepots', libelle: 'Entrepôts', icone: 'warehouse' },
  { chemin: '/mouvements', libelle: 'Mouvements', icone: 'movements' },
  { chemin: '/inventaires', libelle: 'Inventaires', icone: 'inventory' },
  { chemin: '/historique', libelle: 'Historique', icone: 'history' },
  { chemin: '/rapports', libelle: 'Rapports', icone: 'reports' },
  { chemin: '/parametres', libelle: 'Paramètres', icone: 'settings' }
]

// Menu latéral. Sur petit écran il se cache : « ouvert » et « onFermer » viennent de App.
export default function Sidebar({ ouvert, onFermer, entreprise }) {
  return (
    <>
      {ouvert && <div className="sidebar-overlay" onClick={onFermer} />}

      <aside className={ouvert ? 'sidebar sidebar-open' : 'sidebar'}>
        <div className="logo">
          <h2><img src="/logo.webp" className="brand-logo" alt="" /> Gestock</h2>
          <span>{entreprise}</span>
        </div>

        <nav onClick={onFermer}>
          <p className="menu-title">Menu principal</p>
          {liens.slice(0, 7).map(lien => (
            <NavLink key={lien.chemin} to={lien.chemin} end={lien.exact}>
              <Icon name={lien.icone} className="nav-icon" />
              {lien.libelle}
            </NavLink>
          ))}

          <p className="menu-title">Gestion</p>
          {liens.slice(7).map(lien => (
            <NavLink key={lien.chemin} to={lien.chemin}>
              <Icon name={lien.icone} className="nav-icon" />
              {lien.libelle}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <p>Gestock</p>
          <span>Version 1.0</span>
        </div>
      </aside>
    </>
  )
}
