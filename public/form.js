// ============================================================
//  ASPEN demo-request form — validation + Firestore submission
//  Shared by index.html, services.html, about.html
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ------------------------------------------------------------------
// 2) Validation + submission
// ------------------------------------------------------------------
const form = document.getElementById("demoForm");
if (form) {
  const msg = document.getElementById("formMsg");
  const btn = form.querySelector('button[type="submit"]');

  const rules = {
    name:       { test: v => v.trim().length >= 2,                          error: "Please enter your name." },
    email:      { test: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),    error: "Please enter a valid email address." },
    dealership: { test: v => v.trim().length >= 2,                          error: "Please enter your dealership name." },
    phone:      { test: v => v.replace(/\D/g, "").length >= 10,             error: "Please enter a valid phone number (10+ digits)." }
  };

  const fieldEl = name => form.elements[name];
  const errEl   = name => form.querySelector(`.err[data-err="${name}"]`);

  function showError(name, text) {
    fieldEl(name).classList.add("invalid");
    const e = errEl(name);
    e.textContent = text;
    e.classList.add("show");
  }
  function clearError(name) {
    fieldEl(name).classList.remove("invalid");
    errEl(name).classList.remove("show");
  }

  // Clear a field's error as the user corrects it
  Object.keys(rules).forEach(name => {
    fieldEl(name).addEventListener("input", () => {
      if (rules[name].test(fieldEl(name).value)) clearError(name);
    });
  });

  function setMsg(text, kind) {
    msg.textContent = text;
    msg.className = "form-msg " + kind;
  }

  form.addEventListener("submit", async (evt) => {
    evt.preventDefault();
    setMsg("", "");

    // Validate all fields
    let firstBad = null;
    let valid = true;
    for (const name of Object.keys(rules)) {
      const val = fieldEl(name).value;
      if (rules[name].test(val)) {
        clearError(name);
      } else {
        showError(name, rules[name].error);
        valid = false;
        if (!firstBad) firstBad = name;
      }
    }
    if (!valid) {
      fieldEl(firstBad).focus();
      return;
    }

    // Submit to Firestore
    btn.disabled = true;
    const original = btn.textContent;
    btn.textContent = "Sending…";

    try {
      await addDoc(collection(db, "demoRequests"), {
        name: fieldEl("name").value.trim(),
        email: fieldEl("email").value.trim(),
        dealership: fieldEl("dealership").value.trim(),
        phone: fieldEl("phone").value.trim(),
        page: location.pathname,
        createdAt: serverTimestamp()
      });
      form.reset();
      setMsg("✓ Thanks! We've received your request and will reach out within one business day.", "ok");
      btn.textContent = "Request Sent";
    } catch (err) {
      console.error("Demo request failed:", err);
      setMsg("Sorry — something went wrong. Please call us at 303-932-6875 or email sales@aspendealers.com.", "bad");
      btn.disabled = false;
      btn.textContent = original;
    }
  });
}
