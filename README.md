# Projet Masque 3D - Créateur Web

> Petit projet de création et de personnalisation de masques en 3D, réalisé par Hugo Birard.

![Version](https://img.shields.io/badge/Version-Beta-blue.svg)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-black.svg?logo=three.js)

---

## 🚀 À propos du projet

Ce projet étudiant est une interface interactive permettant de concevoir des masques en 3D directement dans le navigateur. Il utilise **Three.js** pour la 3D et **HTML/CSS/JS** classique pour l'interface.

L'idée est de pouvoir choisir différentes parties (cornes, yeux, bouches), de les colorer ou d'y appliquer des images 2D, puis d'exporter le tout en fichier `.stl` pour l'imprimer en 3D !

L'utilisateur dispose d'un panneau de contrôle professionnel à gauche pour choisir l'univers de son masque, ses différentes parties (bouches, yeux, cornes, couleurs) et peut même importer ses propres images 2D pour texturer le modèle 3D instantanément.

---

## ✨ Fonctionnalités Principales

* **Système Multi-Univers :** Passez d'un masque de Démon (Oni/Tengu), à un Animatronique (FNAF), ou à un masque de Slasher (Horreur). Les formes et les accessoires s'adaptent instantanément.
* **Texturisation 2D vers 3D :** Un outil d'import d'image intégré (remplaçant le besoin de scripts Python externes). Uploadez votre design 2D, et le maillage 3D l'enveloppera.
* **Personnalisation Avancée :** Choix des accessoires, des yeux, de la bouche, et modification de toutes les couleurs. 
* **Environnement Dynamique :** Le fond 3D s'adapte intelligemment (contraste) à la couleur de base choisie pour toujours mettre le masque en valeur.
* **Sauvegarde Locale :** Quittez la page, revenez demain : votre configuration est sauvegardée dans le `localStorage` du navigateur.
* **Export STL (Prêt à imprimer) :** Ajustez la taille globale, ajoutez ou retirez des accroches pour élastiques, et exportez votre modèle 3D au format `.stl` en un clic.

---

## 🛠️ Stack technique

* **Front-end :** HTML5, JavaScript (Vanilla ES6)
* **Design :** Tailwind CSS (via CDN) pour un layout moderne et responsive.
* **Rendu 3D :** Three.js (WebGL) avec `OrbitControls` et `STLExporter`.

---

## ⚙️ Lancement rapide

Aucune installation complexe n'est requise puisque le projet est "Serverless" (Front-end only).
Toutefois, pour contourner les restrictions CORS de sécurité des navigateurs lors du chargement des modules 3D, il est conseillé de lancer un serveur web local basique.

1. Ouvrez un terminal dans ce dossier.
2. Lancez le serveur web intégré de Python :
   ```bash
   python -m http.server 8000
   ```
3. Ouvrez votre navigateur et allez sur : `http://localhost:8000`

---

## 🗺️ Fiche de route (Prochaines Étapes)

- [ ] **Modèles 3D Externes :** Permettre de charger des fichiers `.glb` de haute résolution sculptés sur Blender au lieu de générer les géométries primitives.
- [ ] **Découpage de Texture Avancé :** Coder un outil Canvas dans l'interface pour recadrer manuellement (Crop) la texture uploadée.

---

## 🤝 Contribution

Les suggestions, idées de design ou contributions (particulièrement l'ajout de nouveaux modèles 3D pour de nouveaux univers) sont les bienvenues ! N'hésitez pas à proposer une *Pull Request*.

---

## 📄 Licence

Ce projet est sous licence [MIT](LICENSE).
