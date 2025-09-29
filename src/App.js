import React, { useMemo, useState, useEffect } from "react";

/* ---------------------------------------------------------
   UI professionale, single-file, senza librerie esterne
   - Layout con glassmorphism + gradient leggero (palette aggiornata)
   - Tipografia Inter (caricata dinamicamente)
   - Doppio menu: Fornitore → Modello
   - Azioni: Reimposta, Copia esito
   - Disegni SVG di armadi (decorativi)
   - Migliorie: colori più vividi + griglie responsive mobile
   --------------------------------------------------------- */

// Carica Google Font "Inter" dinamicamente
(function loadFont() {
  if (typeof document === "undefined") return;
  if (document.getElementById("inter-font-link")) return;
  const l = document.createElement("link");
  l.id = "inter-font-link";
  l.rel = "stylesheet";
  l.href =
    "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap";
  document.head.appendChild(l);
})();

// Dataset: fornitori e modelli con tolleranze L/H
const DEFAULT_MODELS = [
  {
    id: "marinelli_ante_battenti",
    fornitore: "MARINELLI",
    name: "Armadi ante battenti",
    tolerances: { clearance_width_cm: 4, clearance_height_cm: 3 },
  },
  {
    id: "marinelli_ante_scorrevoli",
    fornitore: "MARINELLI",
    name: "Armadi ante scorrevoli",
    tolerances: { clearance_width_cm: 4, clearance_height_cm: 6 },
  },
  {
    id: "marinelli_donatella",
    fornitore: "MARINELLI",
    name: "Camere e armadiature Donatella",
    tolerances: { clearance_width_cm: 8, clearance_height_cm: 8 },
  },
  {
    id: "marinelli_cabina_angolo",
    fornitore: "MARINELLI",
    name: "Elemento cabina angolo",
    tolerances: { clearance_width_cm: 4, clearance_height_cm: 3 },
  },

  {
    id: "mobilclass_ante_battenti",
    fornitore: "MOBIL CLASS",
    name: "Armadi ante battenti",
    tolerances: { clearance_width_cm: 4, clearance_height_cm: 3 },
  },
  {
    id: "mobilclass_ante_soffietto",
    fornitore: "MOBIL CLASS",
    name: "Armadi ante a soffietto",
    tolerances: { clearance_width_cm: 4, clearance_height_cm: 6 },
  },
  {
    id: "mobilclass_ante_scorrevoli",
    fornitore: "MOBIL CLASS",
    name: "Armadi ante scorrevoli",
    tolerances: { clearance_width_cm: 4, clearance_height_cm: 6 },
  },

  {
    id: "imab_ante_battenti",
    fornitore: "IMAB",
    name: "Armadi ante battenti",
    tolerances: { clearance_width_cm: 4, clearance_height_cm: 3 },
  },
  {
    id: "imab_ante_scorrevoli",
    fornitore: "IMAB",
    name: "Armadi ante scorrevoli",
    tolerances: { clearance_width_cm: 4, clearance_height_cm: 6 },
  },
  {
    id: "imab_cecilia_senza_cornice",
    fornitore: "IMAB",
    name: "Cecilia senza cornice",
    tolerances: { clearance_width_cm: 4, clearance_height_cm: 3 },
  },
  {
    id: "imab_cecilia_con_cornice",
    fornitore: "IMAB",
    name: "Cecilia con cornice",
    tolerances: { clearance_width_cm: 10, clearance_height_cm: 20 },
  },
  {
    id: "imab_cabina_angolo",
    fornitore: "IMAB",
    name: "Elemento cabina angolo",
    tolerances: { clearance_width_cm: 4, clearance_height_cm: 3 },
  },

  {
    id: "mediaprofili_armadiature",
    fornitore: "MEDIA PROFILI",
    name: "Armadiature (lineari e angolari)",
    tolerances: { clearance_width_cm: 4, clearance_height_cm: 3 },
  },
];

// Util
const cm = (val) => {
  const n =
    typeof val === "string" ? parseFloat(val.replace(",", ".")) : Number(val);
  return Number.isFinite(n) ? n : 0;
};
const formatCm = (n) => `${Math.round(n * 10) / 10} cm`;

// SVG — semplici disegni di armadi
function WardrobeSVG({ variant = "double", size = 56 }) {
  const common = {
    fill: "none",
    stroke: "#4253a6", // leggermente più acceso per la nuova palette
    strokeWidth: 1.5,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
  if (variant === "corner") {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
        <path {...common} d="M6 52 L6 18 L30 8 L58 18 L58 52 L30 62 Z" />
        <path {...common} d="M30 62 L30 28" />
        <path {...common} d="M30 28 L6 18" />
        <path {...common} d="M30 28 L58 18" />
      </svg>
    );
  }
  // doppia anta / simile scorrevoli
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect
        x="10"
        y="8"
        width="44"
        height="48"
        rx="2"
        fill="none"
        stroke="#4253a6"
        strokeWidth="1.5"
      />
      <line x1="32" y1="8" x2="32" y2="56" stroke="#4253a6" strokeWidth="1.5" />
      <circle cx="26" cy="32" r="1.6" fill="#4253a6" />
      <circle cx="38" cy="32" r="1.6" fill="#4253a6" />
    </svg>
  );
}

export default function App() {
  const [models] = useState(DEFAULT_MODELS);
  const [selectedFornitore, setSelectedFornitore] = useState(
    models[0]?.fornitore || ""
  );
  const [selectedModelId, setSelectedModelId] = useState(models[0]?.id || "");

  // Misure inserite dal venditore
  const [wardrobeWidth, setWardrobeWidth] = useState("");
  const [wardrobeHeight, setWardrobeHeight] = useState("");

  // Misure ambiente
  const [wallWidth, setWallWidth] = useState("");
  const [ceilingHeight, setCeilingHeight] = useState("");

  const fornitori = [...new Set(models.map((m) => m.fornitore))];
  const filteredModels = models.filter(
    (m) => m.fornitore === selectedFornitore
  );
  const selectedModel =
    filteredModels.find((m) => m.id === selectedModelId) ||
    filteredModels[0] ||
    null;

  useEffect(() => {
    if (filteredModels.length > 0) {
      setSelectedModelId(filteredModels[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFornitore]);

  const result = useMemo(() => {
    if (!selectedModel) return null;
    const w_w = cm(wardrobeWidth);
    const w_h = cm(wardrobeHeight);
    const c_w = cm(wallWidth);
    const c_h = cm(ceilingHeight);

    const L = selectedModel.tolerances.clearance_width_cm;
    const H = selectedModel.tolerances.clearance_height_cm;

    const needWidth = w_w + L;
    const needHeight = w_h + H;

    const checks = [];
    if (w_w > 0 && c_w > 0) {
      checks.push({
        ok: c_w >= needWidth,
        label: `Larghezza: disponibile ${formatCm(c_w)} ≥ richiesto ${formatCm(
          needWidth
        )} (armadio ${formatCm(w_w)} + L ${L} cm)`,
        need: needWidth,
        have: c_w,
      });
    }
    if (w_h > 0 && c_h > 0) {
      checks.push({
        ok: c_h >= needHeight,
        label: `Altezza: disponibile ${formatCm(c_h)} ≥ richiesto ${formatCm(
          needHeight
        )} (armadio ${formatCm(w_h)} + H ${H} cm)`,
        need: needHeight,
        have: c_h,
      });
    }
    const allKnown = checks.length > 0 && checks.every((c) => c.have > 0);
    const allOk = allKnown && checks.every((c) => c.ok);

    return {
      checks,
      allOk,
      allKnown,
      needWidth,
      needHeight,
      L,
      H,
      w_w,
      w_h,
      c_w,
      c_h,
    };
  }, [selectedModel, wardrobeWidth, wardrobeHeight, wallWidth, ceilingHeight]);

  function resetAll() {
    setWardrobeWidth("");
    setWardrobeHeight("");
    setWallWidth("");
    setCeilingHeight("");
  }

  async function copySummary() {
    if (!selectedModel) return;
    const R = result;
    const summary = [
      `Fornitore: ${selectedModel.fornitore}`,
      `Modello: ${selectedModel.name}`,
      `Tolleranze: L=${R?.L ?? "-"} cm, H=${R?.H ?? "-"} cm`,
      ``,
      `Armadio: L=${R?.w_w ?? "-"} cm, H=${R?.w_h ?? "-"} cm`,
      `Ambiente: L parete=${R?.c_w ?? "-"} cm, H soffitto=${R?.c_h ?? "-"} cm`,
      ``,
      `Esito: ${
        !R?.allKnown
          ? "In attesa dati"
          : R?.allOk
          ? "Montabile"
          : "Non montabile"
      }`,
      `Dettagli:`,
      ...(R?.checks || []).map((c) => `- ${c.ok ? "OK" : "KO"} ${c.label}`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      alert("Esito copiato negli appunti.");
    } catch {
      alert("Impossibile copiare negli appunti in questo contesto.");
    }
  }

  // Stili — SOLO ritocchi visivi + responsive mobile
  const S = {
    root: {
      fontFamily:
        "Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial",
      minHeight: "100vh",
      color: "#0b1020",
      background:
        // gradiente più ricco (blu → indaco → rosa molto tenue)
        "radial-gradient(1200px 800px at 10% -10%, #eaf1ff 0%, #f2f5ff 35%, #fff0f7 100%)",
    },
    container: { maxWidth: 1160, margin: "0 auto", padding: "28px 18px" },
    header: {
      display: "flex",
      alignItems: "center",
      gap: 14,
      marginBottom: 16,
    },
    h1: { fontSize: 28, fontWeight: 800, margin: 0, color: "#1a2455" },
    subtitle: { marginTop: 2, color: "#4b5a86", fontWeight: 500 },
    glass: {
      // glass più “vivo”
      background:
        "linear-gradient(180deg, rgba(255,255,255,0.85), rgba(255,255,255,0.65))",
      border: "1px solid rgba(66,83,166,0.18)",
      borderRadius: 18,
      boxShadow: "0 14px 28px rgba(66,83,166,0.12)",
      backdropFilter: "blur(10px)",
    },
    section: { padding: 16 },
    // responsive: 2 colonne su desktop, 1 colonna su mobile
    grid2: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
      gap: 14,
    },
    label: { fontSize: 12, color: "#5a6899", marginBottom: 6, fontWeight: 600 },
    select: {
      appearance: "none",
      width: "100%",
      padding: "14px 14px", // touch-friendly
      borderRadius: 12,
      border: "1px solid #c9d3ff",
      background: "#ffffff",
      outline: "none",
      fontWeight: 600,
    },
    input: {
      width: "100%",
      padding: "14px 14px", // touch-friendly
      borderRadius: 12,
      border: "1px solid #c9d3ff",
      background: "#ffffff",
      outline: "none",
      fontWeight: 600,
    },
    hint: { fontSize: 12, color: "#6a77a8", marginTop: 6 },
    status: (ok, known) => ({
      display: "inline-flex",
      alignItems: "center",
      gap: 8,
      padding: "10px 14px",
      borderRadius: 999,
      background: !known ? "#fff7ed" : ok ? "#ecfdf5" : "#fff1f2",
      border: `1px solid ${!known ? "#fed7aa" : ok ? "#86efac" : "#fda4af"}`,
      color: !known ? "#9a3412" : ok ? "#166534" : "#9f1239",
      fontWeight: 800,
    }),
    list: { marginTop: 12, paddingLeft: 18 },
    listItem: (ok) => ({
      color: ok ? "#166534" : "#9f1239",
      fontWeight: 600,
      marginBottom: 8,
    }),
    actions: { display: "flex", gap: 10, flexWrap: "wrap" },
    btn: {
      padding: "12px 16px", // più comodo su telefono
      borderRadius: 12,
      border: "1px solid #c9d3ff",
      background:
        "linear-gradient(180deg, rgba(255,255,255,1), rgba(248,250,255,1))",
      fontWeight: 700,
      cursor: "pointer",
      transition: "transform .06s ease",
    },
    primary: {
      background: "linear-gradient(180deg, #2b3a93 0%, #1f2a68 100%)", // blu profondo
      color: "#fff",
      borderColor: "transparent",
    },
    iconRow: { display: "flex", gap: 12, alignItems: "center" },
  };

  const isCorner = (selectedModel?.name || "").toLowerCase().includes("angolo");

  return (
    <div style={S.root}>
      <div style={S.container}>
        {/* Header */}
        <div style={S.header}>
          <WardrobeSVG variant={isCorner ? "corner" : "double"} size={48} />
          <div>
            <h1 style={S.h1}>Verifica montabilità armadi</h1>
            <div style={S.subtitle}>
              Controllo delle tolleranze di montaggio per modello e fornitore
            </div>
          </div>
        </div>

        {/* Selezione */}
        <section style={{ ...S.glass, ...S.section }}>
          <h3
            style={{
              margin: 0,
              fontSize: 16,
              fontWeight: 800,
              color: "#1a2455",
            }}
          >
            Selezione
          </h3>
          <div style={{ ...S.grid2, marginTop: 12 }}>
            <div>
              <label style={S.label}>Fornitore</label>
              <select
                style={S.select}
                value={selectedFornitore}
                onChange={(e) => setSelectedFornitore(e.target.value)}
              >
                {fornitori.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={S.label}>Modello</label>
              <select
                style={S.select}
                value={selectedModelId}
                onChange={(e) => setSelectedModelId(e.target.value)}
              >
                {filteredModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Tolleranze + Illustrazioni */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 16,
            marginTop: 16,
          }}
        >
          <div style={{ ...S.glass, ...S.section }}>
            <h3
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 800,
                color: "#1a2455",
              }}
            >
              Tolleranze del modello selezionato
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                gap: 12,
                marginTop: 12,
              }}
            >
              <div style={{ ...S.glass, ...S.section }}>
                <div style={{ fontSize: 12, color: "#5a6899" }}>
                  L (larghezza)
                </div>
                <div
                  style={{ fontSize: 26, fontWeight: 800, color: "#1b2a7a" }}
                >
                  {selectedModel?.tolerances.clearance_width_cm ?? "—"} cm
                </div>
              </div>
              <div style={{ ...S.glass, ...S.section }}>
                <div style={{ fontSize: 12, color: "#5a6899" }}>
                  H (altezza)
                </div>
                <div
                  style={{ fontSize: 26, fontWeight: 800, color: "#1b2a7a" }}
                >
                  {selectedModel?.tolerances.clearance_height_cm ?? "—"} cm
                </div>
              </div>
            </div>
            <div style={{ fontSize: 12, color: "#6a77a8", marginTop: 8 }}>
              Le tolleranze indicano i centimetri extra richiesti per il
              montaggio.
            </div>
          </div>
          <div
            style={{
              ...S.glass,
              ...S.section,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={S.iconRow}>
              <WardrobeSVG variant={isCorner ? "corner" : "double"} size={64} />
              <WardrobeSVG variant="double" size={46} />
              <WardrobeSVG variant="corner" size={46} />
            </div>
          </div>
        </section>

        {/* Misure */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 16,
            marginTop: 16,
          }}
        >
          <div style={{ ...S.glass, ...S.section }}>
            <h3
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 800,
                color: "#1a2455",
              }}
            >
              Misure armadio
            </h3>
            <div style={{ ...S.grid2, marginTop: 12 }}>
              <div>
                <label style={S.label}>Larghezza armadio (cm)</label>
                <input
                  style={S.input}
                  value={wardrobeWidth}
                  onChange={(e) => setWardrobeWidth(e.target.value)}
                  placeholder="es. 300"
                />
                <div style={S.hint}>
                  +L = {selectedModel?.tolerances.clearance_width_cm ?? 0} cm
                </div>
              </div>
              <div>
                <label style={S.label}>Altezza armadio (cm)</label>
                <input
                  style={S.input}
                  value={wardrobeHeight}
                  onChange={(e) => setWardrobeHeight(e.target.value)}
                  placeholder="es. 250"
                />
                <div style={S.hint}>
                  +H = {selectedModel?.tolerances.clearance_height_cm ?? 0} cm
                </div>
              </div>
            </div>
          </div>

          <div style={{ ...S.glass, ...S.section }}>
            <h3
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 800,
                color: "#1a2455",
              }}
            >
              Misure ambiente
            </h3>
            <div style={{ ...S.grid2, marginTop: 12 }}>
              <div>
                <label style={S.label}>Larghezza parete disponibile (cm)</label>
                <input
                  style={S.input}
                  value={wallWidth}
                  onChange={(e) => setWallWidth(e.target.value)}
                  placeholder="es. 310"
                />
              </div>
              <div>
                <label style={S.label}>Altezza soffitto (cm)</label>
                <input
                  style={S.input}
                  value={ceilingHeight}
                  onChange={(e) => setCeilingHeight(e.target.value)}
                  placeholder="es. 260"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Esito */}
        <section style={{ ...S.glass, ...S.section, marginTop: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: 16,
                fontWeight: 800,
                color: "#1a2455",
              }}
            >
              Esito
            </h3>
            <div style={S.status(result?.allOk, result?.allKnown)}>
              {!result?.allKnown
                ? "In attesa dati"
                : result?.allOk
                ? "Montabile"
                : "Non montabile"}
            </div>
          </div>

          <ul style={S.list}>
            {result?.checks.map((c, i) => (
              <li key={i} style={S.listItem(c.ok)}>
                {c.ok ? "✔️" : "✖️"} {c.label}
              </li>
            ))}
          </ul>

          {/* Azioni */}
          <div style={{ ...S.actions, marginTop: 10 }}>
            <button
              style={{
                ...S.btn,
              }}
              onClick={resetAll}
              onMouseDown={(e) =>
                (e.currentTarget.style.transform = "scale(0.98)")
              }
              onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
              onMouseLeave={(e) =>
                (e.currentTarget.style.transform = "scale(1)")
              }
            >
              Reimposta
            </button>
            <button
              style={{ ...S.btn, ...S.primary }}
              onClick={copySummary}
              onMouseDown={(e) =>
                (e.currentTarget.style.transform = "scale(0.98)")
              }
              onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
              onMouseLeave={(e) =>
                (e.currentTarget.style.transform = "scale(1)")
              }
            >
              Copia esito
            </button>
          </div>

          {/* Disclaimer — AVVISO SALIENTE */}
          <div
            style={{
              marginTop: 16,
              padding: "12px 16px",
              borderRadius: 12,
              background: "#fef2f2", // rosso chiarissimo
              border: "1px solid #fecaca", // bordo rosso chiaro
              color: "#991b1b", // rosso scuro per il testo
              fontSize: 13,
              fontWeight: 700,
              display: "flex",
              alignItems: "flex-start",
              gap: 8,
            }}
          >
            <span style={{ fontSize: 18 }}>⚠️</span>
            <span>
              Il risultato è vincolato alle tolleranze dichiarate dal
              produttore. Verificare sempre eventuali vincoli aggiuntivi
              (soffitti inclinati, travi, battiscopa, passaggi scala/porta). Le
              misure devono essere finite (intonaco e pavimento posati).
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
