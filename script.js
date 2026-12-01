
const clusters = [
 {id:1,issue:"Irregular water supply",district:"Bhopal",department:"Water Supply",complaints:186,repeat:62,reopened:31,risk:"High",cause:"Possible supply-schedule gaps, ageing pipelines or local valve-management issues.",action:"Map low-pressure zones, publish ward-wise supply schedules and inspect the highest-repeat pipeline segments."},
 {id:2,issue:"Frequent power interruptions",district:"Indore",department:"Electricity",complaints:154,repeat:48,reopened:22,risk:"High",cause:"Possible transformer overload, feeder faults or delayed fault isolation.",action:"Correlate outage locations with feeder assets and prioritise preventive transformer maintenance."},
 {id:3,issue:"Garbage not collected",district:"Jabalpur",department:"Sanitation",complaints:142,repeat:55,reopened:27,risk:"High",cause:"Possible route coverage gaps, missed pickup windows or insufficient collection capacity.",action:"Review route completion logs, add missed-stop alerts and monitor repeat complaints by ward."},
 {id:4,issue:"Damaged internal roads",district:"Gwalior",department:"Roads",complaints:128,repeat:43,reopened:18,risk:"Medium",cause:"Possible patchwork repairs, drainage damage or unclear maintenance ownership.",action:"Create a defect-to-work-order trail and inspect repaired road sections after the next rainfall."},
 {id:5,issue:"Pension payment delay",district:"Chhatarpur",department:"Pension",complaints:117,repeat:39,reopened:14,risk:"Medium",cause:"Possible verification bottlenecks, bank-data mismatches or delayed approval cycles.",action:"Track application ageing by processing stage and provide clear exception reasons to applicants."},
 {id:6,issue:"Blocked drainage",district:"Bhopal",department:"Sanitation",complaints:108,repeat:51,reopened:20,risk:"High",cause:"Possible recurring blockage at shared choke points or inadequate pre-monsoon desilting.",action:"Cluster reports by drain segment, schedule targeted desilting and verify completion with field evidence."},
 {id:7,issue:"Streetlight not working",district:"Indore",department:"Electricity",complaints:96,repeat:34,reopened:11,risk:"Medium",cause:"Possible bulk lamp failure, wiring issues or slow replacement cycles.",action:"Identify streets with repeated faults and shift from individual replacement to section-level inspection."},
 {id:8,issue:"Irregular medicine availability",district:"Jabalpur",department:"Healthcare",complaints:88,repeat:29,reopened:9,risk:"Low",cause:"Possible stock forecasting gaps or uneven distribution across facilities.",action:"Review stock-out frequency and set replenishment alerts for essential medicines."},
 {id:9,issue:"Water leakage",district:"Gwalior",department:"Water Supply",complaints:83,repeat:41,reopened:13,risk:"Medium",cause:"Possible ageing connections or delayed leak isolation.",action:"Prioritise repeat leak locations for engineering inspection and permanent repair."},
 {id:10,issue:"Roadside encroachment",district:"Chhatarpur",department:"Roads",complaints:71,repeat:22,reopened:5,risk:"Low",cause:"Possible recurring obstruction points and unclear follow-up after removal.",action:"Record repeat locations and coordinate periodic follow-up with the responsible local team."},
 {id:11,issue:"Health centre service delay",district:"Bhopal",department:"Healthcare",complaints:64,repeat:26,reopened:7,risk:"Low",cause:"Possible peak-hour staffing mismatch or appointment-flow bottlenecks.",action:"Compare patient footfall with staffing schedules and test queue-management improvements."},
 {id:12,issue:"Electricity billing dispute",district:"Chhatarpur",department:"Electricity",complaints:47,repeat:18,reopened:4,risk:"Low",cause:"Possible meter-reading corrections or delayed bill-adjustment communication.",action:"Review repeat correction requests and send clear status updates after meter verification."}
];

const $ = id => document.getElementById(id);

const USERS_KEY = "jana awaaz_demo_users_v1".replace(" ","");
const SESSION_KEY = "jana awaaz_demo_session_v1".replace(" ","");
const COMPLAINTS_KEY = "jana awaaz_demo_complaints_v1".replace(" ","");

let authMode = "login";
let activeCluster = null;
let toastTimer;

function readStore(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStore(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function currentUser() {
  const email = localStorage.getItem(SESSION_KEY);
  return readStore(USERS_KEY, []).find(u => u.email === email) || null;
}

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[c]));
}

function showToast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    el.classList.remove("show");
  }, 2800);
}

function openModal(name) {
  $(name + "-modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeModal(name) {
  $(name + "-modal").classList.add("hidden");
  document.body.style.overflow = "";
}

// LOGIN AND REGISTRATION

function setAuthMode(mode) {
  authMode = mode;

  $("tab-login").classList.toggle("active", mode === "login");
  $("tab-register").classList.toggle("active", mode === "register");

  $("name-field").classList.toggle("hidden", mode === "login");

  $("auth-title").textContent =
    mode === "login" ? "Welcome back" : "Create your account";

  $("auth-subtitle").textContent =
    mode === "login"
      ? "Login to manage your complaints."
      : "Register to submit and track grievances.";

  $("auth-submit").textContent =
    mode === "login" ? "Login" : "Create account";

  $("auth-password").autocomplete =
    mode === "login" ? "current-password" : "new-password";

  $("auth-error").textContent = "";
}

function openAuth(mode = "login") {
  setAuthMode(mode);
  openModal("auth");
}

function updateHeader() {
  const user = currentUser();

  $("login-open").classList.toggle("hidden", !!user);
  $("register-open").classList.toggle("hidden", !!user);
  $("logout-btn").classList.toggle("hidden", !user);
  $("user-greeting").classList.toggle("hidden", !user);

  $("user-greeting").textContent =
    user ? `Hi, ${user.name.split(" ")[0]}` : "";

  renderMyComplaints();
}

function authSubmit(event) {
  event.preventDefault();

  const name = $("auth-name").value.trim();
  const email = $("auth-email").value.trim().toLowerCase();
  const password = $("auth-password").value;

  const users = readStore(USERS_KEY, []);

  $("auth-error").textContent = "";

  if (authMode === "register") {

    if (name.length < 2) {
      $("auth-error").textContent = "Please enter your full name.";
      return;
    }

    if (password.length < 6) {
      $("auth-error").textContent =
        "Password must be at least 6 characters.";
      return;
    }

    if (users.some(u => u.email === email)) {
      $("auth-error").textContent =
        "An account with this email already exists. Please login.";
      return;
    }

    users.push({ name, email, password });

    writeStore(USERS_KEY, users);

  } else {

    const user = users.find(
      u => u.email === email && u.password === password
    );

    if (!user) {
      $("auth-error").textContent =
        "Email or password is incorrect. Try registering first.";
      return;
    }
  }

  localStorage.setItem(SESSION_KEY, email);

  $("auth-form").reset();

  closeModal("auth");
  updateHeader();

  showToast(
    authMode === "register"
      ? "Account created. You are now logged in."
      : "Login successful."
  );
}

// COMPLAINT REGISTRATION

function openComplaint() {
  if (!currentUser()) {
    openAuth("login");
    showToast("Please login or register before submitting a complaint.");
    return;
  }

  $("complaint-form").reset();
  $("complaint-error").textContent = "";

  openModal("complaint");
}

function submitComplaint(event) {
  event.preventDefault();

  const user = currentUser();

  if (!user) {
    closeModal("complaint");
    openAuth("login");
    return;
  }

  const items = readStore(COMPLAINTS_KEY, []);

  const id = "JA-" + Date.now().toString().slice(-8);

  items.unshift({
    id,
    user: user.email,
    subject: $("complaint-subject").value.trim(),
    department: $("complaint-department").value,
    district: $("complaint-district").value,
    area: $("complaint-area").value.trim(),
    description: $("complaint-description").value.trim(),
    status: "Submitted",
    date: new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    })
  });

  writeStore(COMPLAINTS_KEY, items);

  closeModal("complaint");

  renderMyComplaints();

  showToast(`Complaint submitted. Demo reference: ${id}`);
}

// MY COMPLAINTS

function renderMyComplaints() {
  const user = currentUser();
  const target = $("my-complaints-content");

  if (!user) {
    target.innerHTML = `
      <div class="signed-out-state">
        <span class="empty-icon">♙</span>
        <h3>Login to access your complaints</h3>
        <p>Create an account or sign in to register and view your submissions.</p>
        <button id="complaints-login" class="btn btn-primary">
          Login / Register
        </button>
      </div>
    `;

    $("complaints-login").addEventListener(
      "click",
      () => openAuth("login")
    );

    return;
  }

  const items = readStore(COMPLAINTS_KEY, [])
    .filter(c => c.user === user.email);

  if (!items.length) {
    target.innerHTML = `
      <div class="signed-out-state">
        <span class="empty-icon">✎</span>
        <h3>No complaints submitted yet</h3>
        <p>Use the Register complaint button to submit your first grievance.</p>
        <button id="first-complaint" class="btn btn-primary">
          ＋ Register complaint
        </button>
      </div>
    `;

    $("first-complaint").addEventListener("click", openComplaint);

    return;
  }

  target.innerHTML = `
    <div class="complaint-list">
      ${items.map(c => `
        <div class="complaint-row">
          <div>
            <strong>${escapeHTML(c.subject)}</strong>
            <small>${escapeHTML(c.id)} · ${escapeHTML(c.date)}</small>
          </div>

          <div>
            ${escapeHTML(c.department)}
            <small>
              ${escapeHTML(c.district)} · ${escapeHTML(c.area)}
            </small>
          </div>

          <span class="status">${escapeHTML(c.status)}</span>
          <small>Received</small>
        </div>
      `).join("")}
    </div>
  `;
}

// CLUSTER DASHBOARD

function riskClass(risk) {
  return risk === "High"
    ? "risk-high"
    : risk === "Medium"
      ? "risk-medium"
      : "risk-low";
}

function filteredClusters() {
  const district = $("district-filter").value;
  const department = $("department-filter").value;
  const risk = $("risk-filter").value;

  return clusters.filter(c =>
    (district === "All" || c.district === district) &&
    (department === "All" || c.department === department) &&
    (risk === "All" || c.risk === risk)
  );
}

function populateFilters() {
  [...new Set(clusters.map(c => c.district))]
    .sort()
    .forEach(v => $("district-filter").add(new Option(v, v)));

  [...new Set(clusters.map(c => c.department))]
    .sort()
    .forEach(v => $("department-filter").add(new Option(v, v)));
}

function showCluster(id) {
  const c = clusters.find(x => x.id === Number(id));

  if (!c) return;

  activeCluster = c.id;

  $("detail-hint").textContent =
    `${c.district} · ${c.department}`;

  $("cluster-detail").innerHTML = `
    <div class="detail-content">

      <h4 class="detail-title">
        ${escapeHTML(c.issue)}
      </h4>

      <div class="detail-meta">
        <span class="meta-chip">${escapeHTML(c.district)}</span>
        <span class="meta-chip">${escapeHTML(c.department)}</span>
        <span class="meta-chip ${riskClass(c.risk)}">
          ${c.risk} risk
        </span>
      </div>

      <div class="detail-block">
        <label>Observed pattern</label>
        <p>
          ${c.complaints} sample complaints ·
          ${c.repeat}% repeat indicator ·
          ${c.reopened} reopened
        </p>
      </div>

      <div class="detail-block">
        <label>Possible root cause · hypothesis only</label>
        <p>${escapeHTML(c.cause)}</p>
      </div>

      <div class="detail-block">
        <label>Suggested preventive action</label>
        <p>${escapeHTML(c.action)}</p>
      </div>

      <p class="form-note">
        This is an illustrative hypothesis, not an official finding.
        Validate with department records and human review.
      </p>

    </div>
  `;
}

function renderClusters() {
  const data = filteredClusters();

  $("cluster-count").textContent = `${data.length} clusters`;

  $("cluster-table").innerHTML = data.map(c => `
    <tr data-id="${c.id}">
      <td>${escapeHTML(c.issue)}</td>
      <td>${c.district}</td>
      <td>${escapeHTML(c.department)}</td>
      <td>${c.complaints}</td>
      <td>${c.repeat}%</td>
      <td>
        <span class="risk-pill ${riskClass(c.risk)}">
          ${c.risk}
        </span>
      </td>
    </tr>
  `).join("") || `
    <tr>
      <td colspan="6">No clusters match these filters.</td>
    </tr>
  `;

  $("cluster-table")
    .querySelectorAll("tr[data-id]")
    .forEach(row => {
      row.addEventListener("click", () => showCluster(row.dataset.id));
    });

  $("kpi-complaints").textContent =
    data.reduce((s, c) => s + c.complaints, 0).toLocaleString("en-IN");

  $("kpi-clusters").textContent = data.length;

  $("kpi-risk").textContent =
    data.filter(c => c.risk === "High").length;

  $("kpi-repeat").textContent =
    (data.length
      ? Math.round(data.reduce((s, c) => s + c.repeat, 0) / data.length)
      : 0) + "%";

  if (activeCluster && !data.some(c => c.id === activeCluster)) {
    $("cluster-detail").textContent =
      "Select a cluster to view its details.";

    activeCluster = null;
  }

  if (window.Plotly) {
    Plotly.react(
      "cluster-chart",
      [{
        x: data.map(c => c.complaints),
        y: data.map(c => c.repeat),
        text: data.map(c => c.issue),
        customdata: data.map(c => c.id),
        mode: "markers",
        type: "scatter",
        marker: {
          size: data.map(c => Math.max(13, c.reopened * 1.25)),
          sizemode: "diameter",
          opacity: 0.78,
          color: data.map(c =>
            c.risk === "High"
              ? "#e28a55"
              : c.risk === "Medium"
                ? "#7d78df"
                : "#55b995"
          ),
          line: {
            color: "#fff",
            width: 2
          }
        },
        hovertemplate:
          "<b>%{text}</b><br>" +
          "Complaints: %{x}<br>" +
          "Repeat rate: %{y}%<extra></extra>"
      }],
      {
        margin: { l: 48, r: 15, t: 12, b: 45 },
        paper_bgcolor: "rgba(0,0,0,0)",
        plot_bgcolor: "rgba(0,0,0,0)",
        font: {
          family: "DM Sans",
          size: 10,
          color: "#778197"
        },
        xaxis: {
          title: "Complaint volume",
          gridcolor: "#eff0f5",
          zeroline: false
        },
        yaxis: {
          title: "Repeat indicator (%)",
          gridcolor: "#eff0f5",
          ticksuffix: "%",
          range: [0, 75]
        },
        showlegend: false,
        hoverlabel: {
          bgcolor: "#202942",
          font: { color: "#fff" }
        },
        autosize: true
      },
      {
        responsive: true,
        displayModeBar: false
      }
    );

    $("cluster-chart").on("plotly_click", ev => {
      if (ev.points?.[0]) {
        showCluster(ev.points[0].customdata);
      }
    });

  } else {
    $("cluster-chart").innerHTML =
      "<p>Chart library could not load. Please check your internet connection.</p>";
  }
}

// INITIALIZATION

function init() {
  populateFilters();
  renderClusters();
  updateHeader();

  [
    "district-filter",
    "department-filter",
    "risk-filter"
  ].forEach(id => {
    $(id).addEventListener("change", renderClusters);
  });

  $("reset-filters").addEventListener("click", () => {
    [
      "district-filter",
      "department-filter",
      "risk-filter"
    ].forEach(id => {
      $(id).value = "All";
    });

    renderClusters();
  });

  $("login-open").addEventListener(
    "click",
    () => openAuth("login")
  );

  $("register-open").addEventListener(
    "click",
    () => openAuth("register")
  );

  $("hero-complaint").addEventListener(
    "click",
    openComplaint
  );

  $("complaint-open").addEventListener(
    "click",
    openComplaint
  );

  $("logout-btn").addEventListener("click", () => {
    localStorage.removeItem(SESSION_KEY);
    updateHeader();
    showToast("You have been logged out.");
  });

  $("tab-login").addEventListener(
    "click",
    () => setAuthMode("login")
  );

  $("tab-register").addEventListener(
    "click",
    () => setAuthMode("register")
  );

  $("auth-form").addEventListener(
    "submit",
    authSubmit
  );

  $("complaint-form").addEventListener(
    "submit",
    submitComplaint
  );

  document.querySelectorAll("[data-close]").forEach(el => {
    el.addEventListener("click", () => {
      closeModal(el.dataset.close);
    });
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      closeModal("auth");
      closeModal("complaint");
    }
  });

  $("complaints-login").addEventListener(
    "click",
    () => openAuth("login")
  );
}

document.addEventListener("DOMContentLoaded", init);
