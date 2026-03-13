# YPK Préhistoire — Evolution Tree

## Description
Outil de présentation interactif couvrant la période préhistorique complète — du Big Bang à la révolution néolithique. Arbre d'évolution SVG/React animé en 2D avec navigation panoramique.

## Architecture
- **Stack**: Express + Vite + React + TypeScript + GSAP + Tailwind CSS
- **Data**: Données statiques dans `client/src/data/evolutionData.ts` — pas de base de données nécessaire
- **Layout**: 3 panneaux — Présentateur (gauche), Arbre SVG navigable (centre), InfoPanel (droite)

## Design
- **Thème**: "Dark Future" sci-fi — cyan néon #00F0FF, rouge néon #FF0055, or #FFD700, fond sombre #030816
- **SVG Canvas**: viewBox "-1500 0 14000 4200", disposition diagonale ascendante (bas-gauche → haut-droite)
- **Nœuds morts**: Paranthrope (nœud 3) et Néandertal (nœud 5/8), branches descendantes

## Composants clés
- `client/src/components/EvolutionTree.tsx` — Arbre SVG principal avec animations GSAP et robot voyageur
- `client/src/data/evolutionData.ts` — Données des étapes (coordonnées, contenu, notes)
- `client/src/pages/Home.tsx` — Page principale, gestion caméra, raccourcis clavier
- `client/src/components/InfoPanel.tsx` — Panneau droit avec détails de chaque étape
- `client/src/components/MiniMap.tsx` — Minimap radar (bas-droite)
- `client/src/components/PresenterDesk.tsx` — Notes présentateur (gauche)
- `client/src/components/EasterEggs.tsx` — Toasty et Raptorize
- `client/src/components/Badges.tsx` — Badges/achievements + barre XP
- `client/src/components/Quiz.tsx` — Quiz interactif modal
- `client/src/components/ParticlesBackground.tsx` — Particules ambiantes par période
- `client/src/lib/soundEngine.ts` — Moteur son Web Audio API
- `client/src/utils/travelMath.ts` — Maths caméra et voyage du robot

## Coordonnées des nœuds SVG
Toutes les coordonnées sont cohérentes entre evolutionData.ts et EvolutionTree.tsx :
- Node 0 (Big Bang): x=-2880, y=4040
- Node 1 (Système Solaire): x=-640, y=3620
- Node 2 (Théia): x=1600, y=3200
- Node 3 (Paranthrope): x=3840, y=2800
- Node 4 (Premiers hominidés): x=6080, y=2400
- Node 5 (Néandertal dead-end): x=7360, y=2900
- Node 6: x=8320, y=2000
- Node 7: x=10560, y=1600
- Node 8 (dead-end): x=11840, y=2100
- Node 9: x=12800, y=1200

## Formule Caméra
`pixelX = (svgX + 2780) * scale` — le viewBox commence à x=-2780, donc l'offset est +2780.
`transX = vpW/2 - pixelX` pour centrer le nœud à l'écran.
TREE_VIEWBOX_X_OFFSET = 2780 (défini dans travelMath.ts).
SVG viewBox: "-2780 0 15280 4200".
PhyloScene at x=50000, MigrationScene at x=-50000 (far from main tree to prevent accidental visibility on zoom-out).

## Animation technique
- Les animations SVG des scènes (beginElement) se déclenchent uniquement à la première visite de chaque nœud (tracking via `animatedSteps` ref dans Home.tsx)
- Cliquer sur la scène d'un nœud actif rejoue l'animation (replay-on-click via `onReplayAnimation` prop)
- `prevStep()` et `nextStep()` utilisent tous deux `lastViewedStep.current` en vue globale pour naviguer correctement

## Raccourcis clavier
- Flèche Droite/Espace = étape suivante
- Flèche Gauche = étape précédente
- Échap = vue globale
- H = masquer/afficher panneau info
- F = plein écran
- 0-9 = aller directement à une étape

## Easter Eggs
- Toasty! sur clic Théia (glisse depuis droite, 2.5s après explosion)
- Raptorize sur Néandertal (raptor traverse l'écran)

## Commandes
- `npm run dev` — démarrage développement (Express + Vite, port 5000)
- `npm run build` — build production
- `npm start` — démarrage production

## Fix appliqués
- **Bug tremblement robot (Bug 3)** : Séparation du `transform: rotate(76deg)` et de `animation: robotRunBounce` en deux éléments `<g>` imbriqués distincts. Avant, les deux modifiaient `transform` sur le même élément, causant un conflit CSS qui produisait un tremblement visible.
- **Bug 1 (caméra)** et **Bug 2 (robot dans le vide)** : Coordonnées déjà cohérentes dans cette version clean.

## Améliorations techniques (sans changement visuel/UX)
- **Fuites mémoire corrigées** : TypeWriter (InfoPanel) — ajout cleanup requestAnimationFrame + setTimeout ; EvolutionTree — nettoyage GSAP tweens et timeouts wheel/sync au démontage.
- **Layout thrashing corrigé** : MiniMap — remplacement de `window.innerWidth/Height` appelés directement dans le render par un state + listener resize.
- **Code mort supprimé** : useEffects vides (Home.tsx), code audio commenté, imports inutilisés (gsap, PresenterDesk, RobotCompanion), variable `panelOpenTransform` inutilisée (MiniMap).
- **Keyframes déplacés** : `@keyframes uiFadeIn` retiré d'un tag `<style>` inline JSX → placé dans index.css.
- **TypeScript renforcé** : `any[]` → `Particle[]` dans ParticlesBackground.
- **React performance** : `useMemo` pour la config contexte MiniMap, `useCallback` pour updateFromMap.
- **Saut de caméra au départ corrigé** : le preZoom démarrait d'une position calculée (idéale) au lieu de la position réelle → maintenant part de `currentTrans.current`.
- **Pop du robot corrigé** : plages de fondu augmentées (FADE_IN 0.04→0.12, FADE_OUT 0.12→0.18) + courbe smoothstep pour une émergence progressive.
- **Jitter caméra à l'arrivée corrigé** : flag `travelJustEndedRef` empêche une double animation GSAP à la fin du voyage.
- **Bug caméra centering vide corrigé** : `getStepSceneMaskData` utilisait `getCTM()` qui retourne des coordonnées en espace pixel viewport (incluant l'offset viewBox +1500 en x). Ces coordonnées étaient passées à `getCameraTransformForPoint` qui ajoute `TREE_VIEWBOX_X_OFFSET` (+1500) une deuxième fois → décalage caméra de ~5000px. Corrigé en soustrayant `TREE_VIEWBOX_X_OFFSET` du résultat de `getCTM()` pour retourner des coordonnées viewBox.
- **Race condition corrigée (Home.tsx)** : les `setTimeout` dans `activateStep` et le callback BigBangIntro sont maintenant traqués via `pendingTimersRef` et annulés lors d'un nouveau clic ou au démontage — empêche les animations concurrentes si l'utilisateur clique rapidement.
- **Timer cleanup (RobotCompanion)** : le `setTimeout` de 2s pour reset du clic est maintenant nettoyé au démontage.
- **Timer cleanup (StartScreen)** : les `setTimeout` de `handleLetsGo` sont traqués et nettoyés au démontage.
- **Mode performance "PC Ancien"** : sélecteur sur l'écran d'accueil (Version Normale / PC Ancien). Le mode lite désactive : particules canvas (ParticlesBackground), filtres SVG blur(20px) sur 12 cercles de fond opaque, 122 animations SMIL SVG (pauseAnimations), blur/drop-shadow sur le robot voyageur, backdrop-blur du InfoPanel, blur de distance sur la Timeline. Contexte React `PerformanceContext` (`client/src/contexts/PerformanceContext.tsx`) partagé via `usePerformance()`.
- **Focus points caméra corrigés** : `sourceFocusPoint` et `destFocusPoint` utilisent les coordonnées `stepsData` (cohérentes avec `updateCamera`) au lieu des centres de masque de scène qui ont un décalage y de ~90 unités.
- **Émergence/disparition robot lissée** : masque d'occlusion élargi (radius + 80 au lieu de +28), TRAVEL_PATH_EDGE_PADDING réduit (80 au lieu de 165), TRAVEL_HIDDEN_PATH_EDGE_PADDING réduit (40 au lieu de 96) pour que le robot ait ~50% d'opacité quand il sort visuellement du fond opaque.
- **Navigation branche principale uniquement** : les boutons Suivant/Précédent et les flèches clavier suivent uniquement la branche bleue (branch-active) de l'arbre d'évolution (ordre : 0,1,2,3,4,6,7,9,10,11,12), sautant les dead-ends rouges (nœuds 5 et 8). Les dead-ends restent accessibles par clic direct sur les nœuds SVG. Fallback caméra ajouté dans EvolutionTree pour les transitions sans chemin SVG (téléportation + caméra directe).
