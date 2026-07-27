// ============================================================
//  ASPEN admin dashboard — Google sign-in + view demo requests
// ============================================================
import { firebaseConfig } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore, collection, getDocs, query, orderBy }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

/* ------------------------------------------------------------------
   ADMIN ALLOWLIST — must match the emails in firestore.rules.
   Add any staff Google accounts that should see the leads.
------------------------------------------------------------------ */
const ADMIN_EMAILS = [
  "farhan.iftikhar@constellationdealer.com"
];

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// Views
const vLogin = document.getElementById("view-login");
const vDenied = document.getElementById("view-denied");
const vDash = document.getElementById("view-dash");
const show = el => { [vLogin, vDenied, vDash].forEach(v => v.style.display = "none"); el.style.display = "block"; };

// Buttons
document.getElementById("signInBtn").onclick = () =>
  signInWithPopup(auth, provider).catch(err => {
    document.getElementById("loginErr").textContent =
      err.code === "auth/popup-closed-by-user" ? "Sign-in cancelled." : "Sign-in failed: " + err.message;
  });
document.getElementById("signOutBtn").onclick = () => signOut(auth);
document.getElementById("deniedSignOut").onclick = () => signOut(auth);
document.getElementById("refreshBtn").onclick = () => loadLeads();

// Auth state
onAuthStateChanged(auth, user => {
  if (!user) { show(vLogin); return; }
  if (!ADMIN_EMAILS.includes(user.email)) { document.getElementById("deniedEmail").textContent = user.email; show(vDenied); return; }
  document.getElementById("whoami").textContent = user.email;
  show(vDash);
  loadLeads();
});

async function loadLeads() {
  const tbody = document.getElementById("leadsBody");
  const count = document.getElementById("leadCount");
  const empty = document.getElementById("leadsEmpty");
  tbody.innerHTML = "";
  count.textContent = "Loading…";
  empty.style.display = "none";
  try {
    const snap = await getDocs(query(collection(db, "demoRequests"), orderBy("createdAt", "desc")));
    count.textContent = snap.size + (snap.size === 1 ? " request" : " requests");
    if (snap.empty) { empty.style.display = "block"; return; }
    snap.forEach(doc => {
      const d = doc.data();
      const when = d.createdAt && d.createdAt.toDate
        ? d.createdAt.toDate().toLocaleString()
        : "—";
      const page = (d.page || "").replace(/^\//, "") || "home";
      const tr = document.createElement("tr");
      [when, d.name, d.dealership, d.email, d.phone, page].forEach((val, i) => {
        const td = document.createElement("td");
        if (i === 3 && val) { // email as mailto link
          const a = document.createElement("a");
          a.href = "mailto:" + val; a.textContent = val;
          td.appendChild(a);
        } else {
          td.textContent = val || "—";
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
    count.textContent = "";
    empty.style.display = "block";
    empty.textContent = "Couldn't load requests: " + err.message +
      " (check that your email is in the Firestore rules allowlist).";
  }
}
