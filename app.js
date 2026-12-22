const BOOKS = [
  {
    barcode: "PTAR-884120",
    title: "Python Crash Course (3rd Ed.)",
    author: "Eric Matthes",
    year: 2023,
    callNo: "QA76.73 .P98 M38",
    level: "L2",
    aisle: "Aisle 4",
    bay: "QA76",
    row: 3,
    slot: 5,
    leftNeighbor: "QA76.71 (Java Basics)",
    rightNeighbor: "QA76.75 (C++ Primer)",
    status: "Available",
    loanRule: "14-Day Loan",
    synopsis: "Hands-on introduction to Python programming covering lists, dictionaries, functions, file handling and practical projects.",
    chapters: "Ch. 3-4: Lists & Loops | Ch. 8: Functions | Ch. 10: Files",
    browses: 42
  },
  {
    barcode: "PTAR-884129",
    title: "Fluent Python (2nd Ed.)",
    author: "Luciano Ramalho",
    year: 2022,
    callNo: "QA76.73 .P98 R35",
    level: "L2",
    aisle: "Aisle 4",
    bay: "QA76",
    row: 3,
    slot: 7,
    leftNeighbor: "QA76.73 (Python Crash Course)",
    rightNeighbor: "QA76.76 (Web APIs)",
    status: "Available",
    loanRule: "14-Day Loan",
    synopsis: "Deep practical guide to clear, idiomatic Python data structures, decorators, concurrency and object-oriented design.",
    chapters: "Ch. 2: Sequences | Ch. 7: Functions | Ch. 14: Inheritance",
    browses: 28
  },
  {
    barcode: "PTAR-884095",
    title: "Automate the Boring Stuff with Python",
    author: "Al Sweigart",
    year: 2020,
    callNo: "QA76.73 .P98 S94",
    level: "L2",
    aisle: "Aisle 4",
    bay: "QA76",
    row: 4,
    slot: 3,
    leftNeighbor: "QA76.70 (Algorithms Intro)",
    rightNeighbor: "QA76.74 (Scripting Lab)",
    status: "Checked Out (Due 29 Dec)",
    loanRule: "14-Day Loan",
    synopsis: "Practical automation recipes for spreadsheets, PDFs, web scraping and everyday desktop workflows.",
    chapters: "Ch. 6: Strings | Ch. 13: Excel | Ch. 15: PDFs",
    browses: 31
  },
  {
    barcode: "PTAR-771204",
    title: "Foundations of Library and Information Science (5th Ed.)",
    author: "Richard E. Rubin & Rachel G. Rubin",
    year: 2020,
    callNo: "Z665 .R83 2020",
    level: "L1",
    aisle: "Aisle 2",
    bay: "Z665",
    row: 2,
    slot: 4,
    leftNeighbor: "Z664 (Information Policy)",
    rightNeighbor: "Z668 (LIS Careers)",
    status: "Available",
    loanRule: "Red Spot (In-House / Overnight)",
    synopsis: "Core library informatics textbook covering knowledge organization, patron services, ethics and emerging library technologies.",
    chapters: "Ch. 2: History | Ch. 5: Organization | Ch. 8: Ethics",
    browses: 53
  },
  {
    barcode: "PTAR-771318",
    title: "Innovative Library Services in ICT Era",
    author: "S. Bhavsar & S. Patil",
    year: 2019,
    callNo: "Z678.9 .B43 2019",
    level: "L1",
    aisle: "Aisle 2",
    bay: "Z678",
    row: 3,
    slot: 6,
    leftNeighbor: "Z678.8 (Digital Libraries)",
    rightNeighbor: "Z680 (Library Automation)",
    status: "Available",
    loanRule: "14-Day Loan",
    synopsis: "Explores practical ICT applications for library services, QR discovery, automation workflows and equitable access.",
    chapters: "Ch. 1: Smart Libraries | Ch. 4: Barcode & RFID | Ch. 7: Patrons",
    browses: 36
  }
];

const BAYS_L2 = ["QA60", "QA64", "QA68", "QA70", "QA72", "QA74", "QA76", "QA78"];
const BAYS_L1 = ["Z660", "Z665", "Z668", "Z672", "Z674", "Z678", "Z690", "Z696"];

const state = {
  selectedBook: BOOKS[0],
  anchorBay: "QA70",
  filter: "all",
  query: "",
  staffUnlocked: false,
  verifiedBarcode: null,
  exitPass: null,
  reshelveCart: [],
  heatmap: [
    { bay: "Bay QA76 (Computer Science)", scans: 412 },
    { bay: "Bay Z678 (Library & ICT)", scans: 346 },
    { bay: "Bay HF54 (Entrepreneurship)", scans: 228 },
    { bay: "Bay HD30 (Info Governance)", scans: 164 },
  ],
  alerts: [
    { callNo: "Z696 .D5", msg: "Found at Bay QA76 -> Return to Bay Z696 (Row 2)", tag: "STAFF AUDIT" },
    { callNo: "HF5415", msg: "Found at Bay Z678 -> Return to Bay HF54 (Row 1)", tag: "PATRON ALERT" },
  ],
};

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.style.display = "block";
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { el.style.display = "none"; }, 2600);
}

function switchTab(tabId) {
  document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
  document.getElementById(`tab-${tabId}`).classList.add("active");
  document.querySelectorAll(".nav-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.tab === tabId);
  });
  if (tabId === "map") renderFloorMap();
  if (tabId === "rack") renderRack();
  if (tabId === "book") renderBookDetail();
}

document.querySelectorAll(".nav-tab").forEach((btn) => {
  btn.addEventListener("click", () => switchTab(btn.dataset.tab));
});

// ---------------- 1. BUILT-IN PTAR OPAC ----------------
function renderOpac() {
  const container = document.getElementById("opacResults");
  const q = state.query.trim().toLowerCase();
  const filtered = BOOKS.filter((b) => {
    if (state.filter === "available" && b.status !== "Available") return false;
    if ((state.filter === "L1" || state.filter === "L2") && b.level !== state.filter) return false;
    if (!q) return true;
    return `${b.title} ${b.author} ${b.callNo} ${b.bay}`.toLowerCase().includes(q);
  });

  if (!filtered.length) {
    container.innerHTML = `<div class="card"><p class="small-note">No physical book matched "${state.query}".</p></div>`;
    return;
  }

  container.innerHTML = filtered.map((b) => {
    const isOk = b.status === "Available";
    return `
      <div class="card">
        <div class="book-item">
          <div class="book-cover">
            <div>${b.title.split(" ").slice(0, 3).join("<br>")}</div>
            <div class="call">${b.bay}</div>
          </div>
          <div style="flex:1;">
            <div style="font-weight:700;font-size:0.92rem;color:var(--navy);">${b.title}</div>
            <div class="small-note">${b.author} · ${b.year}</div>
            <div style="font-size:0.78rem;font-weight:700;margin:4px 0;">Call No: ${b.callNo}</div>
            <span class="badge ${isOk ? "badge-ok" : "badge-out"}">${b.status}</span>
            <div class="small-note" style="margin-top:6px;">
              <strong>Shelf:</strong> ${b.level === "L2" ? "Level 2" : "Level 1"} -> ${b.aisle} -> Bay ${b.bay} -> Row ${b.row}
            </div>
          </div>
        </div>
        <button class="btn btn-primary guide-btn" data-barcode="${b.barcode}">
          ${isOk ? "Guide Me to This Book ->" : "Locate Bay & See Alternatives ->"}
        </button>
      </div>
    `;
  }).join("");

  container.querySelectorAll(".guide-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const book = BOOKS.find((x) => x.barcode === btn.dataset.barcode);
      state.selectedBook = book;
      state.anchorBay = book.level === "L2" ? "QA70" : "Z660";
      state.verifiedBarcode = null;
      state.exitPass = null;
      switchTab("map");
      showToast(`Routing to Bay ${book.bay} (Row ${book.row})`);
    });
  });
}

document.getElementById("searchInput").addEventListener("input", (e) => {
  state.query = e.target.value;
  renderOpac();
});

document.querySelectorAll(".chip").forEach((c) => {
  c.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach((x) => x.classList.remove("active"));
    c.classList.add("active");
    state.filter = c.dataset.filter;
    renderOpac();
  });
});

// ---------------- 2. FLOOR MAP & SCAN-TO-ANCHOR ----------------
function renderFloorMap() {
  const b = state.selectedBook;
  const bays = b.level === "L2" ? BAYS_L2 : BAYS_L1;
  document.getElementById("mapTitle").textContent = `${b.level === "L2" ? "Level 2" : "Level 1"} · Route to Bay ${b.bay}`;

  const grid = document.getElementById("floorMapGrid");
  let html = "";
  for (let i = 0; i < bays.length; i += 2) {
    const left = bays[i];
    const right = bays[i + 1];
    const lCls = left === b.bay ? "target" : left === state.anchorBay ? "here" : "";
    const rCls = right === b.bay ? "target" : right === state.anchorBay ? "here" : "";
    const lit = (left === state.anchorBay || right === state.anchorBay || left === b.bay || right === b.bay) ? "lit" : "";
    html += `
      <div class="bay-box ${lCls}" data-bay="${left}">Bay ${left}${left === b.bay ? " (TARGET)" : left === state.anchorBay ? " (YOU)" : ""}</div>
      <div class="aisle-dot ${lit}"></div>
      <div class="bay-box ${rCls}" data-bay="${right}">Bay ${right}${right === b.bay ? " (TARGET)" : right === state.anchorBay ? " (YOU)" : ""}</div>
    `;
  }
  grid.innerHTML = html;

  grid.querySelectorAll(".bay-box").forEach((el) => {
    el.addEventListener("click", () => {
      state.anchorBay = el.dataset.bay;
      renderFloorMap();
      if (state.anchorBay === b.bay) {
        showToast(`Scanned Bay ${b.bay} QR! Opening 2D Rack Map...`);
        setTimeout(() => switchTab("rack"), 550);
      } else {
        showToast(`Anchored "You Are Here" at Bay ${state.anchorBay}`);
      }
    });
  });

  const idxA = bays.indexOf(state.anchorBay);
  const idxB = bays.indexOf(b.bay);
  const steps = Math.max(1, Math.abs(Math.floor(idxB / 2) - Math.floor(idxA / 2)));
  const eta = steps * 8 + 6;
  document.getElementById("walkEta").textContent = `~${eta}s (${steps * 6}m)`;
  document.getElementById("directionsBox").innerHTML = `
    <strong>Turn-by-Turn Directions:</strong><br>
    1. Start at <strong>Bay ${state.anchorBay}</strong> (${b.level === "L2" ? "Level 2" : "Level 1"}).<br>
    2. Walk ${idxB >= idxA ? "forward" : "back"} <strong>${steps} bay(s)</strong> along the center aisle into <strong>${b.aisle}</strong>.<br>
    3. Scan the <strong>Bay ${b.bay}</strong> acrylic QR clip to open the 2D Shelf Map.
  `;
}

document.getElementById("openCamBayBtn").addEventListener("click", async () => {
  const video = document.getElementById("camPreviewBay");
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast("Demo mode: tap any Bay box above to simulate QR scan.");
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    video.srcObject = stream;
    video.style.display = "block";
    await video.play();
    showToast("Camera active! Point at QR clip (or tap a bay box to simulate).");
    setTimeout(() => {
      stream.getTracks().forEach((t) => t.stop());
      video.style.display = "none";
    }, 4500);
  } catch {
    showToast("Camera permission unavailable — tap any Bay box to simulate QR scan.");
  }
});

document.getElementById("arrivedAtBayBtn").addEventListener("click", () => switchTab("rack"));

// ---------------- 3. 2D VISUAL SHELF-RACK PINPOINT ----------------
function renderRack() {
  const b = state.selectedBook;
  document.getElementById("rackHeading").textContent = `Bay ${b.bay} · 2D Rack Pinpoint`;
  document.getElementById("rackRowBadge").textContent = `Row ${b.row} · Slot ${b.slot}`;
  document.getElementById("rackGuide").textContent = `Look at Row ${b.row} (Middle Shelf) for "${b.title}".`;
  document.getElementById("fallbackBox").style.display = "none";

  const rack = document.getElementById("rackVisual");
  let html = "";
  for (let r = 1; r <= 5; r++) {
    const active = r === b.row;
    let spines = "";
    for (let s = 1; s <= 11; s++) {
      if (active && s === b.slot) {
        spines += `<div class="spine target-book">★</div>`;
      } else {
        spines += `<div class="spine"></div>`;
      }
    }
    html += `
      <div class="shelf-row ${active ? "active" : ""}">
        <div class="shelf-label">Row ${r} ${r === 1 ? "(Top)" : r === 5 ? "(Bottom)" : active ? "<- TARGET BOOK HERE" : ""}</div>
        <div class="spines">${spines}</div>
      </div>
    `;
  }
  rack.innerHTML = html;

  document.getElementById("neighborClues").innerHTML = `
    <div style="font-weight:700;font-size:0.82rem;margin-bottom:4px;">Visual Spine Clues:</div>
    <div class="small-note">• Left Neighbor: <strong>${b.leftNeighbor}</strong></div>
    <div class="small-note" style="color:var(--purple);font-weight:700;">• TARGET: ${b.callNo} (${b.barcode})</div>
    <div class="small-note">• Right Neighbor: <strong>${b.rightNeighbor}</strong></div>
  `;
}

function recordBookScan(book) {
  book.browses += 1;
  state.verifiedBarcode = book.barcode;
  const bayPrefix = `Bay ${book.bay} `;
  const entry = state.heatmap.find((h) => h.bay.startsWith(bayPrefix) || h.bay === `Bay ${book.bay}`);
  if (entry) {
    entry.scans += 1;
  } else {
    state.heatmap.push({ bay: `Bay ${book.bay} (Physical Stack)`, scans: 1 });
  }
}

document.getElementById("scanBookBarcodeBtn").addEventListener("click", () => {
  recordBookScan(state.selectedBook);
  showToast(`Verified existing barcode ${state.selectedBook.barcode}!`);
  switchTab("book");
});

const manualBarcodeBtn = document.getElementById("manualBarcodeBtn");
if (manualBarcodeBtn) {
  manualBarcodeBtn.addEventListener("click", () => {
    const raw = (document.getElementById("manualBarcodeInput").value || "").trim().toUpperCase();
    const matched = BOOKS.find((x) => x.barcode === raw || x.barcode.endsWith(raw));
    if (!raw || !matched) {
      showToast(`Enter a valid barcode (e.g. ${state.selectedBook.barcode}).`);
      return;
    }
    state.selectedBook = matched;
    recordBookScan(matched);
    showToast(`Manual fallback verified ${matched.barcode}!`);
    switchTab("book");
  });
}

document.getElementById("missingSlotBtn").addEventListener("click", () => {
  const b = state.selectedBook;
  state.alerts.unshift({
    callNo: b.callNo.split(" ")[0],
    msg: `Reported Empty Slot -> Check Bay ${b.bay} (Row ${b.row})`,
    tag: "PATRON ALERT",
  });
  const alts = BOOKS.filter((x) => x.barcode !== b.barcode && x.status === "Available").slice(0, 2);
  const fb = document.getElementById("fallbackBox");
  fb.style.display = "block";
  fb.innerHTML = `
    <h3>Missing Alert Sent to Librarians</h3>
    <p class="small-note">Available similar physical books nearby:</p>
    ${alts.map((a) => `
      <div style="padding:8px 0;border-top:1px solid var(--border);">
        <strong>${a.title}</strong> (${a.callNo})<br>
        <span class="small-note">Bay ${a.bay} · Row ${a.row} · ${a.loanRule}</span>
      </div>
    `).join("")}
  `;
  showToast("Missing report logged! Similar books shown below.");
});

// ---------------- 4. VERIFY BARCODE & SELF-CHECKOUT ----------------
function renderBookDetail() {
  const b = state.selectedBook;
  const isVerified = state.verifiedBarcode === b.barcode || (state.exitPass && state.exitPass.barcode === b.barcode);
  document.getElementById("bookDetailCard").innerHTML = `
    <span class="badge ${isVerified ? "badge-ok" : "badge-out"}" style="margin-bottom:8px;">
      ${isVerified ? `[OK] PTAR BARCODE VERIFIED (${b.barcode})` : `[PENDING] SCAN PHYSICAL BARCODE AT BAY ${b.bay}`}
    </span>
    <h2 style="margin-bottom:2px;">${b.title}</h2>
    <div class="small-note">${b.author} · ${b.year}</div>
    <div style="margin:8px 0;">
      <span class="badge badge-blue">${b.loanRule}</span>
      <span class="badge badge-purple">Bay ${b.bay} · Row ${b.row}</span>
    </div>
    <p class="small-note" style="color:var(--text);">${b.synopsis}</p>
    <div class="small-note"><strong>Key Chapters:</strong> ${b.chapters}</div>
  `;

  const cc = document.getElementById("checkoutCard");
  if (state.exitPass && state.exitPass.barcode === b.barcode) {
    cc.innerHTML = `
      <div class="exit-pass">
        <span class="badge badge-ok">BORROWED SUCCESSFULLY</span>
        <h3 style="margin:8px 0 4px;">QR Digital Exit Pass</h3>
        <div class="small-note">Student: ${state.exitPass.studentId} · Due: ${state.exitPass.dueDate}</div>
        <svg class="qr-svg" viewBox="0 0 100 100" aria-label="QR Exit Pass">
          <rect width="100" height="100" fill="#fff" stroke="#12806c" stroke-width="3" rx="8"/>
          <rect x="12" y="12" width="24" height="24" fill="#102442"/>
          <rect x="64" y="12" width="24" height="24" fill="#102442"/>
          <rect x="12" y="64" width="24" height="24" fill="#102442"/>
          <rect x="44" y="20" width="12" height="12" fill="#102442"/>
          <rect x="42" y="42" width="18" height="18" fill="#12806c"/>
          <rect x="66" y="48" width="10" height="16" fill="#102442"/>
          <rect x="48" y="68" width="20" height="12" fill="#102442"/>
          <rect x="74" y="72" width="12" height="12" fill="#102442"/>
        </svg>
        <div class="small-note">Scan at exit gate release pad (2s) or show at ungated school/library exit.<br>Token: <strong>${state.exitPass.token}</strong></div>
      </div>
    `;
  } else if (b.status !== "Available") {
    cc.innerHTML = `
      <h3>Currently Checked Out</h3>
      <p class="small-note">Status: <strong>${b.status}</strong>. This physical copy is currently on loan and cannot be checked out again until returned.</p>
      <button class="btn btn-primary" onclick="switchTab('rack')">Check Bay ${b.bay} & See Available Alternatives</button>
      <button class="btn btn-outline" onclick="switchTab('opac')">Search Another Book</button>
    `;
  } else if (b.loanRule.includes("In-House")) {
    cc.innerHTML = `
      <h3>In-House Reference Only</h3>
      <p class="small-note">This Red Spot book cannot be checked out overnight. Your anonymous browse (+1) was logged for PTAR collection analytics.</p>
      <button class="btn btn-outline" onclick="switchTab('opac')">Search Another Book</button>
    `;
  } else if (!isVerified) {
    cc.innerHTML = `
      <h3>Physical Barcode Scan Required</h3>
      <p class="small-note">To prevent off-campus prank checkouts, Smart Shelf Assist requires scanning the physical PTAR barcode (${b.barcode}) at Bay ${b.bay} before borrowing.</p>
      <button class="btn btn-teal" onclick="switchTab('rack')">Go to 2D Rack & Scan Barcode</button>
      <button id="verifyHereBtn" class="btn btn-outline">Simulate Physical Barcode Scan (${b.barcode})</button>
    `;
    document.getElementById("verifyHereBtn").addEventListener("click", () => {
      recordBookScan(b);
      renderBookDetail();
      showToast(`Verified existing barcode ${b.barcode}!`);
    });
  } else {
    cc.innerHTML = `
      <h3>Mobile Self-Checkout (Skip Counter Queue)</h3>
      <p class="small-note">Confirm your UiTM Student ID to borrow <strong>${b.title}</strong> right here in the aisle.</p>
      <input id="studentIdInput" class="input-inline" type="text" value="2024620964" placeholder="UiTM Student ID" />
      <button id="borrowNowBtn" class="btn btn-teal">Borrow Now -> Generate QR Exit Pass</button>
      <button id="browseOnlyBtn" class="btn btn-outline">Just Browsing (Log Anonymous Read & Return)</button>
    `;
    document.getElementById("borrowNowBtn").addEventListener("click", () => {
      const sid = document.getElementById("studentIdInput").value.trim() || "2024620964";
      b.status = "Checked Out (Self-Checkout)";
      state.exitPass = {
        barcode: b.barcode,
        studentId: sid,
        dueDate: "5 Jan 2027",
        token: `SSA-${Math.floor(100000 + Math.random() * 900000)}`,
      };
      renderBookDetail();
      renderOpac();
      showToast("Book checked out! Digital Exit Pass ready.");
    });
    document.getElementById("browseOnlyBtn").addEventListener("click", () => {
      showToast("Anonymous in-house browse count (+1) saved!");
      switchTab("opac");
    });
  }
}

// ---------------- 5. LIBRARIAN OPERATIONS MODE ----------------
document.getElementById("staffToggleBtn").addEventListener("click", () => {
  const btn = document.getElementById("staffToggleBtn");
  const isStaff = document.getElementById("tab-staff").classList.contains("active");
  if (isStaff) {
    btn.classList.remove("active");
    document.getElementById("patronTabs").style.display = "grid";
    switchTab("opac");
  } else {
    btn.classList.add("active");
    document.getElementById("patronTabs").style.display = "none";
    document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
    document.getElementById("tab-staff").classList.add("active");
    renderStaffDashboard();
  }
});

document.getElementById("staffLoginBtn").addEventListener("click", () => {
  const pin = document.getElementById("staffPinInput").value.trim();
  if (pin !== "1234") {
    showToast("Invalid PIN (demo PIN is 1234)");
    return;
  }
  state.staffUnlocked = true;
  document.getElementById("staffAuthCard").style.display = "none";
  document.getElementById("staffDashboard").style.display = "flex";
  renderStaffDashboard();
  showToast("Librarian Operations Mode unlocked");
});

document.getElementById("backToPatronBtn").addEventListener("click", () => {
  document.getElementById("staffToggleBtn").click();
});

document.getElementById("simMatchBtn").addEventListener("click", () => {
  document.getElementById("auditResultBox").innerHTML = `
    <div style="background:#e4f9ee;border:1.5px solid #129456;border-radius:10px;padding:10px;">
      <span class="badge badge-ok">OK · CORRECT SHELF</span>
      <div style="font-weight:700;margin-top:4px;">Python Crash Course (QA76.73)</div>
      <div class="small-note">Auto-refreshed 2D Rack coordinates: Bay QA76 -> Row 3, Slot 5.</div>
    </div>
  `;
});

document.getElementById("simMismatchBtn").addEventListener("click", () => {
  state.alerts.unshift({
    callNo: "Z696 .D5",
    msg: "Found in Bay QA76 -> Home: Level 1 Bay Z696",
    tag: "STAFF AUDIT",
  });
  document.getElementById("auditResultBox").innerHTML = `
    <div style="background:#feecef;border:2px solid #d22c3a;border-radius:10px;padding:10px;">
      <span class="badge badge-out">! MISPLACED BOOK ALERT</span>
      <div style="font-weight:700;margin-top:4px;">Library Classification (Z696 .D5)</div>
      <div class="small-note" style="color:#b91c1c;font-weight:700;">Home Bay: Level 1 -> Bay Z696 -> Row 2</div>
    </div>
  `;
  renderStaffDashboard();
});

function renderStaffDashboard() {
  const kpi = document.getElementById("staffKpiGrid");
  if (kpi) {
    const totalScans = state.heatmap.reduce((acc, h) => acc + h.scans, 98);
    kpi.innerHTML = `
      <div style="background:#f8fafc;border:1px solid var(--border);padding:8px;">
        <div style="font-size:0.68rem;color:var(--muted);font-weight:700;">TOTAL SCANS</div>
        <div style="font-size:1.05rem;font-weight:800;color:var(--navy);">${totalScans.toLocaleString()}</div>
      </div>
      <div style="background:#f8fafc;border:1px solid var(--border);padding:8px;">
        <div style="font-size:0.68rem;color:var(--muted);font-weight:700;">MISPLACED ALERTS</div>
        <div style="font-size:1.05rem;font-weight:800;color:#ce352c;">${state.alerts.length}</div>
      </div>
      <div style="background:#f8fafc;border:1px solid var(--border);padding:8px;">
        <div style="font-size:0.68rem;color:var(--muted);font-weight:700;">AUDIT ACCURACY</div>
        <div style="font-size:1.05rem;font-weight:800;color:#12806c;">98.6%</div>
      </div>
      <div style="background:#f8fafc;border:1px solid var(--border);padding:8px;">
        <div style="font-size:0.68rem;color:var(--muted);font-weight:700;">PATRON IDS STORED</div>
        <div style="font-size:1.05rem;font-weight:800;color:var(--purple);">0</div>
      </div>
    `;
  }

  const hm = document.getElementById("heatmapContainer");
  const max = Math.max(...state.heatmap.map((h) => h.scans));
  hm.innerHTML = state.heatmap.map((h) => `
    <div class="heatmap-row">
      <div style="display:flex;justify-content:space-between;font-size:0.78rem;font-weight:600;">
        <span>${h.bay}</span><span>${h.scans} scans</span>
      </div>
      <div class="heatmap-bar-bg"><div class="heatmap-bar" style="width:${Math.round((h.scans / max) * 100)}%"></div></div>
    </div>
  `).join("");

  document.getElementById("alertsQueue").innerHTML = state.alerts.slice(0, 4).map((a, idx) => `
    <div style="padding:8px 0;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:8px;">
      <div>
        <div style="font-weight:700;font-size:0.82rem;">Call No: ${a.callNo}</div>
        <div class="small-note">${a.msg}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
        <span class="badge ${a.tag === "STAFF AUDIT" ? "badge-out" : "badge-purple"}">${a.tag}</span>
        <button class="chip reshelve-btn" data-idx="${idx}" style="font-size:0.66rem;padding:2px 6px;">Log to Reshelve Cart</button>
      </div>
    </div>
  `).join("");

  document.querySelectorAll(".reshelve-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.idx);
      const removed = state.alerts.splice(idx, 1)[0];
      if (removed) {
        state.reshelveCart.push(removed);
        showToast(`Logged ${removed.callNo} to Reshelve Cart (${state.reshelveCart.length}).`);
        renderStaffDashboard();
      }
    });
  });
}

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

renderOpac();
renderFloorMap();
renderRack();
renderBookDetail();

const urlParams = new URLSearchParams(window.location.search);
const bayParam = (urlParams.get("bay") || "").trim().toUpperCase();
if (bayParam) {
  const matchedBook = BOOKS.find((b) => b.bay === bayParam);
  if (matchedBook) {
    state.selectedBook = matchedBook;
    state.anchorBay = bayParam;
    switchTab("rack");
    showToast(`Scanned Bay ${bayParam} QR clip -> 2D Rack Pinpoint ready!`);
  } else if (BAYS_L2.includes(bayParam) || BAYS_L1.includes(bayParam)) {
    state.anchorBay = bayParam;
    const levelBook = BOOKS.find((b) => b.level === (BAYS_L2.includes(bayParam) ? "L2" : "L1"));
    if (levelBook) state.selectedBook = levelBook;
    switchTab("map");
    showToast(`Anchored "You Are Here" at Bay ${bayParam}`);
  }
}
