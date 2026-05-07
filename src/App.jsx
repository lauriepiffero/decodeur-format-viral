import { useState, useRef, useEffect } from "react";

const SELLING_OPTIONS = [
  "Rien pour l'instant",
  "Une offre / un service",
  "Un produit",
  "Les deux",
];

const PLATFORM_OPTIONS = [
  "Instagram",
  "TikTok",
  "YouTube Shorts",
  "Multi-plateforme",
];

const DIFFICULTY_COLORS = {
  "Facile à tourner": "#34d399",
  "Moyen": "#fbbf24",
  "Mise en scène": "#f87171",
};

const SYSTEM_PROMPT = `Tu es un expert en stratégie de contenu vidéo courte (Reels, TikTok, Shorts). Tu analyses les mécanismes qui influencent souvent la performance d'un format : hook, promesse, curiosité, tension, démonstration, structure, preuve, storytelling, différenciation et potentiel visuel. Tu ne prétends pas connaître l'algorithme exact des plateformes.

Tu connais les grands types de contenus et formats performants en vidéo courte : éducatif, actionnable, tutoriel, démonstration, storytelling, avant/après, curiosité, angle clivant, erreur fréquente, gain de temps, détail visuel, coulisses, comparaison, objection/réponse, clone, hook controversé, boucle avec CTA en légende, POV, micro-learning, voix off sur b-roll, reveal, fail + lesson, debunking.

Tu dois répondre UNIQUEMENT en JSON valide, sans markdown, sans backticks, sans texte avant ou après. Voici la structure exacte attendue :

{
  "decoded_format": {
    "format_name": "string",
    "content_type": "string",
    "main_hook_type": "string",
    "main_promise": "string",
    "psychological_driver": "string",
    "visual_strength": number (1-10),
    "clarity_score": number (1-10),
    "curiosity_score": number (1-10),
    "proof_score": number (1-10)
  },
  "why_it_works": ["string", "string", "string"],
  "reusable_mechanics": ["string", "string", "string"],
  "do_not_copy": ["string", "string", "string"],
  "adaptations": [
    {
      "title": "string",
      "angle": "string",
      "hook": "string",
      "format": "string",
      "first_shot": "string",
      "why_it_fits_niche": "string",
      "difficulty": "Facile à tourner" | "Moyen" | "Mise en scène"
    }
  ]
}

Les adaptations doivent être au nombre de 3 exactement. La difficulté doit être exactement l'une de ces valeurs : "Facile à tourner", "Moyen", "Mise en scène".
Tous les textes doivent être en français. Sois précis, concret, utile et adapté à la niche de l'utilisateur.`;

function ScoreBar({ label, value, color }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth((value / 10) * 100), 100);
    return () => clearTimeout(t);
  }, [value]);
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <span style={{ fontSize: 13, color: "#a1a1aa", fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.02em" }}>{label}</span>
        <span style={{ fontSize: 13, color: color, fontWeight: 600, fontFamily: "'DM Mono', monospace" }}>{value}/10</span>
      </div>
      <div style={{ height: 6, background: "#27272a", borderRadius: 3, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${width}%`, background: `linear-gradient(90deg, ${color}88, ${color})`,
          borderRadius: 3, transition: "width 1s cubic-bezier(0.22, 1, 0.36, 1)"
        }} />
      </div>
    </div>
  );
}

function Card({ children, style }) {
  return (
    <div style={{
      background: "#18181b", border: "1px solid #27272a", borderRadius: 12,
      padding: 24, ...style
    }}>
      {children}
    </div>
  );
}

function Badge({ text, color = "#a78bfa" }) {
  return (
    <span style={{
      display: "inline-block", fontSize: 11, fontWeight: 600, letterSpacing: "0.05em",
      color: color, background: `${color}18`, border: `1px solid ${color}30`,
      padding: "3px 10px", borderRadius: 6, fontFamily: "'DM Mono', monospace", textTransform: "uppercase"
    }}>{text}</span>
  );
}

function SectionTitle({ icon, text }) {
  return (
    <h3 style={{
      fontSize: 15, fontWeight: 600, color: "#e4e4e7", margin: "0 0 16px 0",
      fontFamily: "'DM Sans', sans-serif", display: "flex", alignItems: "center", gap: 8,
      letterSpacing: "0.01em"
    }}>
      <span style={{ fontSize: 18 }}>{icon}</span> {text}
    </h3>
  );
}

function Field({ label, value, full, accent }) {
  return (
    <div style={{ gridColumn: full ? "1 / -1" : undefined }}>
      <div style={{
        fontSize: 11, color: "#71717a", marginBottom: 4, fontFamily: "'DM Mono', monospace",
        letterSpacing: "0.04em", textTransform: "uppercase"
      }}>{label}</div>
      <div style={{
        fontSize: 13, color: accent ? "#c4b5fd" : "#d4d4d8", lineHeight: 1.6,
        padding: "8px 12px", background: "#09090b", borderRadius: 6,
        borderLeft: accent ? "2px solid #a78bfa44" : "none"
      }}>{value}</div>
    </div>
  );
}

const lbl = {
  display: "block", fontSize: 12, fontWeight: 500, color: "#a1a1aa", marginBottom: 6,
  fontFamily: "'DM Mono', monospace", letterSpacing: "0.04em", textTransform: "uppercase"
};

const inputStyle = {
  width: "100%", padding: "10px 14px", background: "#09090b", border: "1px solid #27272a",
  borderRadius: 8, color: "#e4e4e7", fontSize: 14, fontFamily: "'DM Sans', sans-serif",
  transition: "border-color .2s, box-shadow .2s", lineHeight: 1.5
};

export default function App() {
  const [niche, setNiche] = useState("montage vidéo");
  const [selling, setSelling] = useState("Une offre / un service");
  const [platform, setPlatform] = useState("Instagram");
  const [formatText, setFormatText] = useState(
    "Pourquoi personne ne parle de cette IA ? Puis la personne montre l'outil, explique rapidement à quoi il sert, fait une démonstration simple, puis invite à commenter pour recevoir un guide."
  );
  const [pastSuccess, setPastSuccess] = useState("hooks de curiosité, face caméra, tutos concrets");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);
  const [followUp, setFollowUp] = useState("");
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpHistory, setFollowUpHistory] = useState([]);
  const followUpRef = useRef(null);

  const handleSubmit = async () => {
    if (!niche.trim() || !formatText.trim()) {
      setError("Remplis au minimum ta niche et le format à décoder.");
      return;
    }
    setLoading(true);
    setError("");
    setResult(null);
    setFollowUpHistory([]);
    setFollowUp("");

    const userMsg = `Niche : ${niche}
Ce que je vends : ${selling}
Plateforme principale : ${platform}
Format à décoder : ${formatText}
${pastSuccess.trim() ? `Ce qui a déjà marché chez moi : ${pastSuccess}` : ""}

Analyse ce format et réponds uniquement en JSON valide.`;

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: userMsg }],
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error?.message || errData?.error || `Erreur ${res.status}`);
      }

      const data = await res.json();
      const text = data.content?.map((b) => b.text || "").join("") || "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setResult(parsed);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 200);
    } catch (e) {
      console.error(e);
      setError(e.message || "Une erreur est survenue pendant l'analyse. Réessaie dans quelques secondes.");
    } finally {
      setLoading(false);
    }
  };

  const d = result?.decoded_format;

  const FOLLOW_UP_SYSTEM = `Tu es un expert en stratégie de contenu vidéo courte. On vient d'analyser un format viral pour un créateur. Tu dois répondre de manière concrète, actionnable et adaptée à sa niche. Réponds en français, de manière structurée mais naturelle (pas de JSON). Utilise des paragraphes clairs. Sois précis et donne des exemples concrets.`;

  const handleFollowUp = async (question) => {
    const q = question || followUp.trim();
    if (!q || !result) return;
    setFollowUpLoading(true);
    setFollowUp("");

    const context = `Contexte de l'analyse précédente :
- Niche : ${niche}
- Ce que je vends : ${selling}
- Plateforme : ${platform}
- Format analysé : ${formatText}
- Nom du format détecté : ${result.decoded_format?.format_name}
- Type de contenu : ${result.decoded_format?.content_type}
- Hook principal : ${result.decoded_format?.main_hook_type}
- Promesse : ${result.decoded_format?.main_promise}
- Adaptations proposées : ${result.adaptations?.map((a, i) => `${i + 1}. ${a.title} — ${a.angle}`).join("; ")}
${pastSuccess.trim() ? `- Ce qui a déjà marché chez moi : ${pastSuccess}` : ""}

Question de l'utilisateur : ${q}`;

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          system: FOLLOW_UP_SYSTEM,
          messages: [{ role: "user", content: context }],
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error?.message || errData?.error || "Erreur");
      }

      const data = await res.json();
      const text = data.content?.map((b) => b.text || "").join("") || "";
      setFollowUpHistory((prev) => [...prev, { question: q, answer: text }]);
      setTimeout(() => followUpRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 200);
    } catch (e) {
      console.error(e);
      setFollowUpHistory((prev) => [...prev, { question: q, answer: "Une erreur est survenue. Réessaie dans quelques secondes." }]);
    } finally {
      setFollowUpLoading(false);
    }
  };

  const QUICK_QUESTIONS = [
    "Donne-moi un script complet pour l'adaptation n°1",
    "Comment je filme ça avec juste un iPhone ?",
    "Propose 5 hooks alternatifs pour ma niche",
    "Comment adapter ce format en carrousel ?",
    "Quelle légende / CTA écrire pour ce format ?",
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700&family=DM+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #09090b; color: #e4e4e7; }
        ::selection { background: #a78bfa44; color: #fff; }
        textarea:focus, input:focus, select:focus { outline: none; border-color: #a78bfa !important; box-shadow: 0 0 0 2px #a78bfa22; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div style={{
        minHeight: "100vh", background: "#09090b", fontFamily: "'DM Sans', sans-serif",
        padding: "0 16px 80px"
      }}>
        <header style={{
          maxWidth: 760, margin: "0 auto", paddingTop: 48, paddingBottom: 12, textAlign: "center"
        }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 20,
            background: "#18181b", border: "1px solid #27272a", borderRadius: 8,
            padding: "6px 14px", fontSize: 11, color: "#71717a", fontFamily: "'DM Mono', monospace",
            letterSpacing: "0.06em", textTransform: "uppercase"
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#a78bfa", display: "inline-block" }} />
            Analyse de mécanismes · pas de l'algorithme
          </div>
          <h1 style={{
            fontFamily: "'Instrument Serif', serif", fontSize: "clamp(32px, 6vw, 52px)",
            fontWeight: 400, color: "#fafafa", lineHeight: 1.1, marginBottom: 12, letterSpacing: "-0.02em"
          }}>
            Décodeur de format viral
          </h1>
          <p style={{
            fontSize: 15, color: "#71717a", maxWidth: 540, margin: "0 auto", lineHeight: 1.6
          }}>
            Comprends pourquoi un format fonctionne, identifie les mécanismes réutilisables et adapte-le à ta niche — sans copier.
          </p>
        </header>

        <main style={{ maxWidth: 760, margin: "0 auto" }}>
          <Card style={{ marginTop: 32 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label style={lbl}>Ta niche</label>
                <input value={niche} onChange={(e) => setNiche(e.target.value)}
                  placeholder="ex. montage vidéo, bijoux, branding…" style={inputStyle} />
              </div>
              <div>
                <label style={lbl}>Ce que tu vends</label>
                <select value={selling} onChange={(e) => setSelling(e.target.value)} style={inputStyle}>
                  {SELLING_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label style={lbl}>Plateforme principale</label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {PLATFORM_OPTIONS.map((p) => (
                    <button key={p} onClick={() => setPlatform(p)} style={{
                      padding: "8px 16px", borderRadius: 8, border: "1px solid",
                      borderColor: platform === p ? "#a78bfa" : "#27272a",
                      background: platform === p ? "#a78bfa18" : "#09090b",
                      color: platform === p ? "#c4b5fd" : "#71717a",
                      fontSize: 13, cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                      fontWeight: 500, transition: "all .2s"
                    }}>{p}</button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={lbl}>Format à décoder</label>
              <textarea value={formatText} onChange={(e) => setFormatText(e.target.value)}
                rows={5} placeholder="Colle le hook, le résumé ou la structure d'une vidéo qui a marché…"
                style={{ ...inputStyle, resize: "vertical", lineHeight: 1.6 }} />
            </div>

            <div style={{ marginTop: 16 }}>
              <label style={lbl}>Ce qui a déjà marché chez toi <span style={{ color: "#52525b", fontWeight: 400 }}>(optionnel)</span></label>
              <input value={pastSuccess} onChange={(e) => setPastSuccess(e.target.value)}
                placeholder="ex. hooks de curiosité, face caméra, tutos concrets…" style={inputStyle} />
            </div>

            {error && (
              <div style={{
                marginTop: 16, padding: "12px 16px", background: "#7f1d1d22", border: "1px solid #7f1d1d44",
                borderRadius: 8, color: "#fca5a5", fontSize: 13, lineHeight: 1.5
              }}>{error}</div>
            )}

            <button onClick={handleSubmit} disabled={loading} style={{
              marginTop: 24, width: "100%", padding: "16px 24px", border: "none", borderRadius: 10,
              background: loading
                ? "linear-gradient(90deg, #a78bfa22 0%, #a78bfa44 50%, #a78bfa22 100%)"
                : "linear-gradient(135deg, #7c3aed, #a78bfa)",
              backgroundSize: loading ? "200% 100%" : "100%",
              animation: loading ? "shimmer 1.5s infinite linear" : "none",
              color: loading ? "#a78bfa" : "#fff", fontSize: 16, fontWeight: 600,
              cursor: loading ? "wait" : "pointer", fontFamily: "'DM Sans', sans-serif",
              letterSpacing: "0.01em", transition: "all .3s",
              boxShadow: loading ? "none" : "0 4px 24px #7c3aed33"
            }}>
              {loading ? "Analyse en cours…" : "Décoder ce format"}
            </button>
          </Card>

          {result && d && (
            <div ref={resultRef} style={{ marginTop: 40, animation: "fadeUp .6s ease-out" }}>
              <Card>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
                  <Badge text={d.content_type} color="#a78bfa" />
                  <Badge text={d.main_hook_type} color="#38bdf8" />
                </div>
                <h2 style={{
                  fontFamily: "'Instrument Serif', serif", fontSize: 28, fontWeight: 400,
                  color: "#fafafa", marginBottom: 8, letterSpacing: "-0.01em"
                }}>{d.format_name}</h2>
                <p style={{ color: "#a1a1aa", fontSize: 14, lineHeight: 1.6, marginBottom: 6 }}>
                  <strong style={{ color: "#d4d4d8" }}>Promesse :</strong> {d.main_promise}
                </p>
                <p style={{ color: "#a1a1aa", fontSize: 14, lineHeight: 1.6 }}>
                  <strong style={{ color: "#d4d4d8" }}>Levier psychologique :</strong> {d.psychological_driver}
                </p>
              </Card>

              <Card style={{ marginTop: 16 }}>
                <SectionTitle icon="◈" text="Scores du format" />
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 32px" }}>
                  <ScoreBar label="Force visuelle" value={d.visual_strength} color="#a78bfa" />
                  <ScoreBar label="Clarté" value={d.clarity_score} color="#38bdf8" />
                  <ScoreBar label="Curiosité" value={d.curiosity_score} color="#fbbf24" />
                  <ScoreBar label="Preuve" value={d.proof_score} color="#34d399" />
                </div>
              </Card>

              <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16, marginTop: 16 }}>
                <Card>
                  <SectionTitle icon="✦" text="Pourquoi ça marche" />
                  {result.why_it_works?.map((w, i) => (
                    <div key={i} style={{
                      padding: "10px 14px", background: "#09090b", borderRadius: 8, marginBottom: 8,
                      fontSize: 13, color: "#d4d4d8", lineHeight: 1.6, borderLeft: "2px solid #a78bfa44"
                    }}>{w}</div>
                  ))}
                </Card>
                <Card>
                  <SectionTitle icon="↻" text="Ce que tu peux réutiliser" />
                  {result.reusable_mechanics?.map((r, i) => (
                    <div key={i} style={{
                      padding: "10px 14px", background: "#09090b", borderRadius: 8, marginBottom: 8,
                      fontSize: 13, color: "#d4d4d8", lineHeight: 1.6, borderLeft: "2px solid #34d39944"
                    }}>{r}</div>
                  ))}
                </Card>
                <Card>
                  <SectionTitle icon="⊘" text="Ce qu'il ne faut pas copier" />
                  {result.do_not_copy?.map((dc, i) => (
                    <div key={i} style={{
                      padding: "10px 14px", background: "#09090b", borderRadius: 8, marginBottom: 8,
                      fontSize: 13, color: "#d4d4d8", lineHeight: 1.6, borderLeft: "2px solid #f8717144"
                    }}>{dc}</div>
                  ))}
                </Card>
              </div>

              <div style={{ marginTop: 32 }}>
                <h3 style={{
                  fontFamily: "'Instrument Serif', serif", fontSize: 24, fontWeight: 400,
                  color: "#fafafa", marginBottom: 20, letterSpacing: "-0.01em"
                }}>
                  3 adaptations pour ta niche
                </h3>
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>
                  {result.adaptations?.map((a, i) => (
                    <Card key={i} style={{ borderColor: "#27272a", position: "relative", overflow: "hidden" }}>
                      <div style={{
                        position: "absolute", top: 0, left: 0, right: 0, height: 2,
                        background: `linear-gradient(90deg, transparent, ${["#a78bfa", "#38bdf8", "#fbbf24"][i]}, transparent)`
                      }} />
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span style={{
                            width: 28, height: 28, borderRadius: 8,
                            background: `${["#a78bfa", "#38bdf8", "#fbbf24"][i]}18`,
                            color: ["#a78bfa", "#38bdf8", "#fbbf24"][i],
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 13, fontWeight: 700, fontFamily: "'DM Mono', monospace"
                          }}>{i + 1}</span>
                          <h4 style={{
                            fontSize: 17, fontWeight: 600, color: "#fafafa",
                            fontFamily: "'DM Sans', sans-serif"
                          }}>{a.title}</h4>
                        </div>
                        <span style={{
                          fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 6,
                          background: `${DIFFICULTY_COLORS[a.difficulty] || "#a78bfa"}18`,
                          color: DIFFICULTY_COLORS[a.difficulty] || "#a78bfa",
                          border: `1px solid ${DIFFICULTY_COLORS[a.difficulty] || "#a78bfa"}30`,
                          fontFamily: "'DM Mono', monospace", whiteSpace: "nowrap"
                        }}>{a.difficulty}</span>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                        <Field label="Angle" value={a.angle} />
                        <Field label="Format" value={a.format} />
                        <Field label="Hook" value={a.hook} full />
                        <Field label="Premier plan" value={a.first_shot} full />
                        <Field label="Pourquoi ça colle à ta niche" value={a.why_it_fits_niche} full accent />
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <p style={{
                marginTop: 32, textAlign: "center", fontSize: 11, color: "#52525b",
                fontFamily: "'DM Mono', monospace", lineHeight: 1.6, maxWidth: 540, marginLeft: "auto", marginRight: "auto"
              }}>
                Cette analyse porte sur les mécanismes du format (hook, structure, preuve, curiosité…), pas sur l'algorithme des plateformes.
                Les scores et recommandations sont des estimations qualitatives, pas des prédictions de performance.
              </p>

              {/* Follow-up section */}
              <div ref={followUpRef} style={{ marginTop: 48 }}>
                <Card style={{ borderColor: "#a78bfa22" }}>
                  <SectionTitle icon="💬" text="Creuser une idée" />
                  <p style={{ fontSize: 13, color: "#71717a", marginBottom: 16, lineHeight: 1.6 }}>
                    Pose une question pour approfondir l'analyse, développer une adaptation ou obtenir un script.
                  </p>

                  {/* Quick questions */}
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
                    {QUICK_QUESTIONS.map((q, i) => (
                      <button key={i} onClick={() => handleFollowUp(q)}
                        disabled={followUpLoading}
                        style={{
                          padding: "6px 14px", borderRadius: 8, border: "1px solid #27272a",
                          background: "#09090b", color: "#a1a1aa", fontSize: 12, cursor: "pointer",
                          fontFamily: "'DM Sans', sans-serif", transition: "all .2s",
                          opacity: followUpLoading ? 0.5 : 1,
                        }}>
                        {q}
                      </button>
                    ))}
                  </div>

                  {/* Free text input */}
                  <div style={{ display: "flex", gap: 8 }}>
                    <input value={followUp} onChange={(e) => setFollowUp(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleFollowUp()}
                      placeholder="Pose ta question ici…"
                      disabled={followUpLoading}
                      style={{ ...inputStyle, flex: 1 }} />
                    <button onClick={() => handleFollowUp()} disabled={followUpLoading || !followUp.trim()}
                      style={{
                        padding: "10px 20px", background: followUpLoading ? "#27272a" : "#7c3aed",
                        color: followUpLoading ? "#71717a" : "#fff", border: "none", borderRadius: 8,
                        fontSize: 13, fontWeight: 600, cursor: followUpLoading ? "wait" : "pointer",
                        fontFamily: "'DM Sans', sans-serif", whiteSpace: "nowrap", transition: "all .2s"
                      }}>
                      {followUpLoading ? "…" : "Envoyer"}
                    </button>
                  </div>
                </Card>

                {/* Follow-up answers */}
                {followUpHistory.map((item, i) => (
                  <Card key={i} style={{ marginTop: 16, animation: "fadeUp .5s ease-out" }}>
                    <div style={{
                      fontSize: 13, fontWeight: 600, color: "#a78bfa", marginBottom: 10,
                      fontFamily: "'DM Sans', sans-serif", display: "flex", alignItems: "center", gap: 8
                    }}>
                      <span style={{
                        width: 22, height: 22, borderRadius: 6, background: "#a78bfa18",
                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11
                      }}>?</span>
                      {item.question}
                    </div>
                    <div style={{
                      fontSize: 14, color: "#d4d4d8", lineHeight: 1.7, whiteSpace: "pre-wrap",
                      padding: "12px 16px", background: "#09090b", borderRadius: 8,
                      borderLeft: "2px solid #a78bfa33"
                    }}>
                      {item.answer}
                    </div>
                  </Card>
                ))}

                {followUpLoading && (
                  <Card style={{ marginTop: 16 }}>
                    <div style={{
                      display: "flex", alignItems: "center", gap: 10, color: "#71717a", fontSize: 13,
                    }}>
                      <span style={{
                        width: 16, height: 16, border: "2px solid #a78bfa44", borderTopColor: "#a78bfa",
                        borderRadius: "50%", animation: "spin 1s linear infinite", display: "inline-block"
                      }} />
                      Réflexion en cours…
                    </div>
                  </Card>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
