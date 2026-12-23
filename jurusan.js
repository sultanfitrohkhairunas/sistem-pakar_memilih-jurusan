const CATEGORIES = ["Semua", "Akademik", "Teknologi", "Kreatif", "Sosial"];

const SYMPTOMS = [
  { id: "G01", category: "Teknologi", text: "Tertarik membuat aplikasi, website, atau AI" },
  { id: "G02", category: "Akademik", text: "Menyukai logika matematika dan pemecahan masalah" },
  { id: "G03", category: "Kreatif", text: "Gemar desain grafis, ilustrasi, atau fotografi" },
  { id: "G04", category: "Sosial", text: "Percaya diri berbicara di depan umum dan menulis" },
  { id: "G05", category: "Sosial", text: "Tertarik pada pemasaran, media sosial, dan branding" },
  { id: "G06", category: "Teknologi", text: "Ingin memahami jaringan komputer dan keamanan siber" },
  { id: "G07", category: "Akademik", text: "Memiliki nilai bagus pada mata pelajaran eksakta/IPA" },
  { id: "G08", category: "Sosial", text: "Tertarik mengelola bisnis, keuangan, atau manajemen" }
];

const MAJORS = {
  J01: { code: "J01", name: "Teknik Informatika / Ilmu Komputer", desc: "Fokus pada rekayasa perangkat lunak, algoritma, data, dan kecerdasan buatan.", careers: ["Software Engineer", "Data Analyst", "AI Engineer"] },
  J02: { code: "J02", name: "Desain Komunikasi Visual (DKV)", desc: "Mempelajari komunikasi visual, tipografi, identitas merek, dan multimedia.", careers: ["Graphic Designer", "UI/UX Designer", "Illustrator"] },
  J07: { code: "J07", name: "Ilmu Komunikasi", desc: "Mempelajari penyampaian pesan, PR, jurnalistik, dan media digital.", careers: ["Public Relations", "Jurnalis", "Content Strategist"] },
  J08: { code: "J08", name: "Teknik Komputer / Jaringan", desc: "Fokus pada infrastruktur jaringan, administrasi server, dan keamanan sistem.", careers: ["Network Engineer", "DevOps", "Security Analyst"] },
  J09: { code: "J09", name: "Manajemen / Bisnis", desc: "Fokus pada strategi usaha, operasional, keuangan, dan kewirausahaan.", careers: ["Product Manager", "Business Analyst", "Entrepreneur"] }
};

const RULES = [
  { id: "R01", major: "J01", conditions: ["G01", "G02", "G07"] },
  { id: "R02", major: "J02", conditions: ["G03", "G05"] },
  { id: "R07", major: "J07", conditions: ["G04", "G05"] },
  { id: "R08", major: "J08", conditions: ["G01", "G06", "G02"] },
  { id: "R09", major: "J09", conditions: ["G05", "G08", "G04"] }
];

function runForwardChaining(selectedIds) {
  const facts = new Set(selectedIds);
  const trace = [];
  const evaluations = [];

  for (const rule of RULES) {
    const matched = rule.conditions.filter((id) => facts.has(id));
    const score = Math.round((matched.length / rule.conditions.length) * 100);
    const fired = matched.length === rule.conditions.length;

    trace.push(
      `${rule.id}: IF [${rule.conditions.join(", ")}] -> cocok [${matched.join(", ") || "-"}] (${score}%)${fired ? " [FIRED]" : ""}`
    );

    evaluations.push({
      ruleId: rule.id,
      major: MAJORS[rule.major],
      matchedCount: matched.length,
      totalCount: rule.conditions.length,
      score,
      fired
    });
  }

  evaluations.sort((a, b) => b.score - a.score || b.matchedCount - a.matchedCount);

  return {
    primary: evaluations[0],
    alternatives: evaluations.slice(1, 4),
    trace
  };
}

let activeCategory = "Semua";

function renderFilters() {
  const container = document.getElementById("categoryFilters");
  container.innerHTML = CATEGORIES.map(
    (cat) => `<button type="button" class="chip ${cat === activeCategory ? "active" : ""}" data-cat="${cat}">${cat}</button>`
  ).join("");

  container.querySelectorAll(".chip").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      renderFilters();
      renderSymptoms();
    });
  });
}

function renderSymptoms() {
  const list = document.getElementById("symptomList");
  const filtered = activeCategory === "Semua"
    ? SYMPTOMS
    : SYMPTOMS.filter((s) => s.category === activeCategory);

  list.innerHTML = filtered.map(
    (s) => `
      <label class="symptom-item">
        <input type="checkbox" class="symptom-cb" value="${s.id}" />
        <span><strong>${s.id}</strong> • ${s.text}</span>
      </label>
    `
  ).join("");
}

function renderRulesModal() {
  const el = document.getElementById("rulesContent");
  el.innerHTML = RULES.map((r) => {
    const major = MAJORS[r.major];
    return `<p><strong>${r.id}</strong>: IF <code>${r.conditions.join(" AND ")}</code> THEN <strong>${major.name}</strong> (${major.code})</p>`;
  }).join("");
}

document.getElementById("btnAnalyze").addEventListener("click", () => {
  const name = document.getElementById("studentName").value.trim() || "Siswa";
  const kelas = document.getElementById("studentClass").value.trim() || "Kelas XII";
  const selected = [...document.querySelectorAll(".symptom-cb:checked")].map((cb) => cb.value);

  const outcome = runForwardChaining(selected);
  const p = outcome.primary;

  document.getElementById("resultStudent").textContent = name.toUpperCase();
  document.getElementById("resultMeta").textContent = `Kelas: ${kelas} • ${new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`;

  document.getElementById("mainRecommendation").innerHTML = `
    <p class="eyebrow">Rekomendasi Jurusan Utama</p>
    <h2 style="margin:0 0 6px;">${p.major.name}</h2>
    <p style="margin:0 0 12px;">Kode: ${p.major.code} • Aturan: ${p.ruleId} • Kecocokan: <strong>${p.score}%</strong> (${p.matchedCount}/${p.totalCount} fakta)</p>
    <p style="margin:0 0 12px;">${p.major.desc}</p>
    <div>Prospek karier: ${p.major.careers.join(" • ")}</div>
  `;

  document.getElementById("alternativesGrid").innerHTML = outcome.alternatives.map((alt, i) => `
    <div class="symptom-item" style="flex-direction:column;">
      <strong>Alternatif #${i + 1} (${alt.score}%)</strong>
      <span>${alt.major.name}</span>
      <small class="muted">${alt.matchedCount}/${alt.totalCount} kriteria cocok (${alt.ruleId})</small>
    </div>
  `).join("");

  document.getElementById("traceList").innerHTML = outcome.trace.map((t) => `<li><code>${t}</code></li>`).join("");

  document.getElementById("formSection").classList.add("hidden");
  document.getElementById("resultSection").classList.remove("hidden");
});

document.getElementById("btnResetForm").addEventListener("click", () => {
  document.querySelectorAll(".symptom-cb").forEach((cb) => { cb.checked = false; });
});

document.getElementById("btnRestart").addEventListener("click", () => {
  document.getElementById("resultSection").classList.add("hidden");
  document.getElementById("formSection").classList.remove("hidden");
});

document.getElementById("btnPrint").addEventListener("click", () => window.print());
document.getElementById("btnOpenRules").addEventListener("click", () => {
  renderRulesModal();
  document.getElementById("rulesModal").classList.remove("hidden");
});
document.getElementById("btnCloseRules").addEventListener("click", () => {
  document.getElementById("rulesModal").classList.add("hidden");
});

renderFilters();
renderSymptoms();