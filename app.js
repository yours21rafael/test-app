// ============================================================
// Paste your Apps Script web app URL here (ends in /exec).
// Leave it empty to run with built-in demo data.
// ============================================================
const API_URL = "https://script.google.com/macros/s/AKfycbyC9DgOOEGax0h_B2Fd7-A5hwtoP5VDj50aTFSjNyHoBLpx4i6ctIfllwhDRHHgr7xR/exec";

const $ = (id) => document.getElementById(id);

// Demo data used when API_URL is empty
const DEMO_ROWS = [
  { date: "2026-12-01", store: "Rakuten", sales: 128000 },
  { date: "2026-12-01", store: "Yahoo!", sales: 94000 },
  { date: "2026-12-01", store: "Amazon", sales: 151000 },
];

$("status").textContent = API_URL
  ? "Connected to Apps Script API."
  : "Demo mode: set API_URL in app.js to use your Apps Script backend.";

// ---- 1. Pure front-end logic ---------------------------------
let clicks = 0;
$("btn-local").addEventListener("click", () => {
  clicks++;
  $("local-result").textContent = ` Clicked ${clicks} time(s)`;
});

// ---- 2. GET: replaces google.script.run.getData() -------------
$("btn-get").addEventListener("click", async () => {
  const btn = $("btn-get");
  btn.disabled = true;
  try {
    let rows;
    if (API_URL) {
      const res = await fetch(`${API_URL}?action=getSales`);
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      rows = json.data;
    } else {
      rows = DEMO_ROWS;
    }
    renderTable(rows);
  } catch (err) {
    alert("Failed to load: " + err.message);
  } finally {
    btn.disabled = false;
  }
});

function renderTable(rows) {
  const tbody = $("data-table").querySelector("tbody");
  tbody.innerHTML = "";
  for (const r of rows) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${r.date}</td><td>${r.store}</td><td>¥${Number(r.sales).toLocaleString()}</td>`;
    tbody.appendChild(tr);
  }
  $("data-table").hidden = false;
}

// ---- 3. POST: replaces google.script.run.saveNote(text) --------
$("btn-post").addEventListener("click", async () => {
  const note = $("note").value.trim();
  if (!note) return;
  const btn = $("btn-post");
  btn.disabled = true;
  try {
    if (API_URL) {
      // text/plain avoids a CORS preflight, which Apps Script can't answer
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "saveNote", note }),
      });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error);
      $("post-result").textContent = ` Saved: ${json.saved}`;
    } else {
      $("post-result").textContent = ` (Demo) Would save: ${note}`;
    }
    $("note").value = "";
  } catch (err) {
    alert("Failed to send: " + err.message);
  } finally {
    btn.disabled = false;
  }
});
