import Link from "next/link";

const FEATURES = [
  {
    icon: "🎯",
    title: "Comptage des reps",
    desc: "Détection automatique des répétitions via l'analyse angulaire de tes articulations en temps réel.",
  },
  {
    icon: "✅",
    title: "Correction de forme",
    desc: "Alertes visuelles et vocales dès que ta posture dévie des standards bioméchaniques.",
  },
  {
    icon: "🥁",
    title: "Guidage du tempo",
    desc: "Métronome précis au milliseconde (Web Audio API) pour cadencer descente, pause et montée.",
  },
  {
    icon: "💤",
    title: "Timer de repos",
    desc: "Récupération chronométrée entre les séries avec alerte sonore à 10 secondes.",
  },
  {
    icon: "📊",
    title: "Score de forme",
    desc: "Indicateur en temps réel de la qualité de tes mouvements sur 100 frames glissantes.",
  },
  {
    icon: "📅",
    title: "Historique local",
    desc: "Toutes tes séances sont sauvegardées dans le navigateur — aucun compte nécessaire.",
  },
];

const EXERCISES = ["💪 Push-Up", "🦵 Squat", "🏋️ Pull-Up", "🤸 Dip", "🚶 Fente", "🏄 Planche", "⚡ Burpee", "🧗 Mountain Climber"];

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-green-900/20 via-gray-950 to-gray-950 pointer-events-none" />
        <div className="max-w-5xl mx-auto px-6 py-20 text-center relative">
          <div className="text-6xl mb-6">🤸</div>
          <h1 className="text-5xl sm:text-6xl font-black mb-6 leading-tight">
            <span className="bg-gradient-to-r from-green-400 to-emerald-300 bg-clip-text text-transparent">
              FitAi
            </span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed">
            Entraîne-toi au poids de corps avec un coach IA en temps réel.
            Détection de pose, comptage des reps, corrections instantanées —
            directement dans ton navigateur.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/workout"
              className="px-8 py-4 bg-green-600 hover:bg-green-500 rounded-2xl font-bold text-lg transition-all hover:scale-105 hover:shadow-lg hover:shadow-green-900/50"
            >
              Commencer l&apos;entraînement 🚀
            </Link>
            <Link
              href="/history"
              className="px-8 py-4 bg-gray-800 hover:bg-gray-700 rounded-2xl font-bold text-lg transition-colors"
            >
              Mon historique 📊
            </Link>
          </div>
        </div>
      </section>

      {/* Exercises */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-center mb-8 text-gray-200">
          8 exercices supportés
        </h2>
        <div className="flex flex-wrap gap-3 justify-center">
          {EXERCISES.map((e) => (
            <span
              key={e}
              className="px-4 py-2 bg-gray-800 rounded-full text-sm font-medium text-gray-300 border border-gray-700"
            >
              {e}
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-2xl font-bold text-center mb-12 text-gray-200">
          Fonctionnalités
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="bg-gray-800/60 border border-gray-700 rounded-2xl p-6 hover:border-green-700 transition-colors"
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-white mb-2">{f.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tech stack */}
      <section className="max-w-5xl mx-auto px-6 py-16 text-center">
        <p className="text-gray-600 text-sm">
          Propulsé par{" "}
          <span className="text-gray-400">MediaPipe Pose Landmarker</span> ·{" "}
          <span className="text-gray-400">Next.js 14</span> ·{" "}
          <span className="text-gray-400">Web Audio API</span> ·{" "}
          <span className="text-gray-400">IndexedDB</span>
        </p>
      </section>
    </main>
  );
}
