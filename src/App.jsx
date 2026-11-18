import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'

import Sidebar from './components/Sidebar'
import Header from './components/Header'

import Dashboard from './pages/Dashboard'
import Articles from './pages/Articles'
import Categories from './pages/Categories'
import Fournisseurs from './pages/Fournisseurs'
import Entrepots from './pages/Entrepots'
import Mouvements from './pages/Mouvements'
import Inventaires from './pages/Inventaires'
import Historique from './pages/Historique'
import Rapports from './pages/Rapports'
import Parametres from './pages/Parametres'

import articlesInitiaux from './data/article'
import categoriesInitiales from './data/categories'
import fournisseursInitiaux from './data/fournisseurs'
import entrepotsInitiaux from './data/entrepots'
import mouvementsInitiaux from './data/mouvements'
import inventairesInitiaux from './data/inventaires'
import historiqueInitial from './data/historique'
import parametresInitiaux from './data/parametres'

import { dateDuJour, heureActuelle } from './utils/outils'

import './App.css'

// Les données partagées entre plusieurs pages vivent ici, dans le parent commun
// (technique « Lifting State Up » du cours) et sont transmises aux pages par props.
// Exemple : un mouvement de stock (page Mouvements) modifie le stock d'un article (page Articles).
export default function App() {
  const [articles, setArticles] = useState(articlesInitiaux)
  const [categories, setCategories] = useState(categoriesInitiales)
  const [fournisseurs, setFournisseurs] = useState(fournisseursInitiaux)
  const [entrepots, setEntrepots] = useState(entrepotsInitiaux)
  const [mouvements, setMouvements] = useState(mouvementsInitiaux)
  const [inventaires, setInventaires] = useState(inventairesInitiaux)
  const [historique, setHistorique] = useState(historiqueInitial)
  const [parametres, setParametres] = useState(parametresInitiaux)
  const [menuOuvert, setMenuOuvert] = useState(false)

  // Ajoute une ligne dans le journal. Chaque page l'appelle après une opération importante.
  function ajouterHistorique(action, reference, detail) {
    setHistorique(courant => [
      {
        id: Date.now() + Math.random(),
        date: dateDuJour(),
        heure: heureActuelle(),
        action,
        reference,
        detail,
        utilisateur: 'Administrateur'
      },
      ...courant
    ])
  }

  return (
    <div className="app">
      <Sidebar
        ouvert={menuOuvert}
        onFermer={() => setMenuOuvert(false)}
        entreprise={parametres.entreprise}
      />

      <main className="main-content">
        <Header onOuvrirMenu={() => setMenuOuvert(true)} />

        <Routes>
          <Route
            path="/"
            element={
              <Dashboard
                articles={articles}
                fournisseurs={fournisseurs}
                historique={historique}
                parametres={parametres}
              />
            }
          />
          <Route
            path="/articles"
            element={
              <Articles
                articles={articles}
                setArticles={setArticles}
                categories={categories}
                parametres={parametres}
                ajouterHistorique={ajouterHistorique}
              />
            }
          />
          <Route
            path="/categories"
            element={
              <Categories
                categories={categories}
                setCategories={setCategories}
                articles={articles}
                ajouterHistorique={ajouterHistorique}
              />
            }
          />
          <Route
            path="/fournisseurs"
            element={
              <Fournisseurs
                fournisseurs={fournisseurs}
                setFournisseurs={setFournisseurs}
                ajouterHistorique={ajouterHistorique}
              />
            }
          />
          <Route
            path="/entrepots"
            element={
              <Entrepots
                entrepots={entrepots}
                setEntrepots={setEntrepots}
                ajouterHistorique={ajouterHistorique}
              />
            }
          />
          <Route
            path="/mouvements"
            element={
              <Mouvements
                mouvements={mouvements}
                setMouvements={setMouvements}
                articles={articles}
                setArticles={setArticles}
                entrepots={entrepots}
                parametres={parametres}
                ajouterHistorique={ajouterHistorique}
              />
            }
          />
          <Route
            path="/inventaires"
            element={
              <Inventaires
                inventaires={inventaires}
                setInventaires={setInventaires}
                articles={articles}
                entrepots={entrepots}
                parametres={parametres}
                ajouterHistorique={ajouterHistorique}
              />
            }
          />
          <Route
            path="/historique"
            element={<Historique historique={historique} parametres={parametres} />}
          />
          <Route
            path="/rapports"
            element={
              <Rapports
                articles={articles}
                fournisseurs={fournisseurs}
                mouvements={mouvements}
                inventaires={inventaires}
                entrepots={entrepots}
                parametres={parametres}
              />
            }
          />
          <Route
            path="/parametres"
            element={
              <Parametres
                parametres={parametres}
                setParametres={setParametres}
                ajouterHistorique={ajouterHistorique}
              />
            }
          />
          <Route path="*" element={<div className="page"><p>404 - Page non trouvée</p></div>} />
        </Routes>
      </main>
    </div>
  )
}
