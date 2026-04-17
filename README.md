# FitAi — Entraînement au poids de corps assisté par IA

Application web de coaching en temps réel : détection de pose MediaPipe, comptage des reps, correction de forme, tempo et gestion du repos. Tout tourne dans le navigateur — aucun compte requis.

---

## Prérequis

- **Node.js 18+** — [télécharger](https://nodejs.org/)
- **Python 3.11+** (optionnel, pour le backend de suggestions)

---

## Installation rapide (Frontend uniquement)

```bash
cd frontend
npm install
npm run dev
```

Ouvre [http://localhost:3000](http://localhost:3000) dans Chrome ou Edge.

> **Important :** Utilise Chrome ou Edge — Firefox ne supporte pas encore les SharedArrayBuffer nécessaires au WASM MediaPipe.

---

## Avec le backend FastAPI (suggestions d'exercices)

```bash
# Terminal 1 — Frontend
cd frontend
npm install && npm run dev

# Terminal 2 — Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

---

## Fonctionnalités

| Fonctionnalité | Détail |
|---|---|
| **Détection de pose** | MediaPipe Pose Landmarker (33 points, 3D, WASM GPU) — 30-60 FPS |
| **Comptage des reps** | Machine à états angulaire avec lissage sur 5 frames |
| **Correction de forme** | Règles biomécaniques par exercice, alertes visuelles + vocales (TTS) |
| **Tempo** | Métronome Web Audio API (précision sub-milliseconde) |
| **Timer de repos** | Countdown SVG avec alerte à 10s |
| **Overlay canvas** | Squelette coloré : vert=OK, orange=warning, rouge=erreur |
| **Historique** | Sauvegarde IndexedDB locale (Dexie.js) |

---

## Exercices supportés

| Exercice | Angle analysé | Type |
|---|---|---|
| Push-Up | Coude (épaule-coude-poignet) | Reps |
| Squat | Genou (hanche-genou-cheville) | Reps |
| Pull-Up | Coude (épaule-coude-poignet) | Reps |
| Dip | Coude | Reps |
| Fente | Genou avant | Reps |
| Planche | Alignement corps | Durée |
| Burpee | Hauteur des hanches | Reps |
| Mountain Climber | Angle de hanche | Reps |

---

## Architecture

```
frontend/src/
├── lib/
│   ├── mediapipe/      # PoseLandmarker singleton, drawUtils, landmarks
│   ├── analysis/       # angles.ts, stateMachine.ts, 8 configs exercices
│   ├── tempo/          # Metronome Web Audio API
│   └── db/             # Dexie IndexedDB
├── hooks/              # usePoseDetection, useRepCounter, useFormAnalysis...
├── components/
│   ├── camera/         # CameraFeed, PoseCanvas
│   └── workout/        # WorkoutController, RepCounter, TempoGuide, RestTimer...
├── stores/             # Zustand (workoutStore, settingsStore)
└── app/                # Next.js pages (/, /workout, /history)
```

---

## Conseils d'utilisation

- Place la caméra à **2-3 mètres** de distance pour voir ton corps entier
- Assure-toi d'avoir une **bonne luminosité** (évite le contre-jour)
- Porte des vêtements **contrastés** avec le fond pour une meilleure détection
- Pour les push-ups/planches, filme de **côté** (profil)
- Pour les squats/fentes, filme de **face ou de 45°**

---

## Stack technique

- **Next.js 14** (App Router, TypeScript)
- **MediaPipe Tasks Vision** (@mediapipe/tasks-vision)
- **Zustand** — state management
- **Dexie.js** — IndexedDB wrapper
- **Web Audio API** — métronome précis
- **Web Speech API** — corrections vocales en français
- **Tailwind CSS** — styling
- **FastAPI** (Python) — backend suggestions
