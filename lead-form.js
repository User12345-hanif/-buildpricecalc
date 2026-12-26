/* BuildPriceCalc lead form — shared script (lead-form.js)
   One file, used unchanged on all 16 calculator pages.
   Per-page include (pasted below the calculator result):
       <div id="bpc-lead-form"></div>
       <script src="/lead-form.js" defer></script>
   The script injects the stylesheet + form markup into #bpc-lead-form.
   The trade is auto-detected: 1) data-bpc-trade on the container,
   2) window.BPC_TRADE, 3) URL slug lookup (table below).

   SUBMIT ENDPOINT — wired 2026-12-08 to the deployed Apps Script web app
   (https://script.google.com/macros/s/AKfycbwxx5-C8fAQ4apYSRKvuQb2fRUsNiklNVbSaSZ-o1FYRvsTFAh0kZURuxIYlXwTElaj/exec).
   window.BPC_SUBMIT_URL can still override it if set before this script loads.
   Live end-to-end test 2026-12-08: test lead POSTed, row landed in the
   "BuildPriceCalc Leads" Sheet, then deleted — endpoint verified working.
   (If the URL is ever emptied again, the form falls back to showing the lead
   record on screen and sending nothing — prototype mode.)

   CORS note: Apps Script web apps do not answer CORS preflight (OPTIONS)
   requests, so the POST below is deliberately a "simple request":
   mode "no-cors" + Content-Type "text/plain". The Apps Script doPost reads
   the JSON from the raw body. With no-cors the browser cannot read the
   response, so a resolved fetch is treated as "sent" — server-side
   validation failures are logged in the script's Executions log instead.
*/
(function () {
  "use strict";

  var container = document.getElementById("bpc-lead-form");
  if (!container) return; // no form container on this page
  if (container.getAttribute("data-bpc-loaded")) return; // already injected
  container.setAttribute("data-bpc-loaded", "1");

  // ---- Submit endpoint (wired 2026-12-08 to the deployed Apps Script web app) ----
  var SUBMIT_URL = (window.BPC_SUBMIT_URL || "https://script.google.com/macros/s/AKfycbwxx5-C8fAQ4apYSRKvuQb2fRUsNiklNVbSaSZ-o1FYRvsTFAh0kZURuxIYlXwTElaj/exec").trim();

  // ---- All 16 calculator pages: URL slug -> trade ----
  var SLUG_TRADE = {
    "insulation-calculator": "Insulation",
    "concrete-calculator": "Concrete",
    "deck-material-calculator": "Deck",
    "tile-calculator": "Tile Installation",
    "fence-calculator": "Fencing",
    "paint-calculator": "Painting",
    "flooring-calculator": "Flooring",
    "roofing-calculator": "Roofing",
    "metal-roof-cost-calculator": "Roofing",
    "roof-pitch-calculator": "Roofing",
    "roof-area-calculator": "Roofing",
    "concrete-bag-calculator": "Concrete",
    "deck-cost-calculator": "Deck",
    "kitchen-remodel-cost-calculator": "Kitchen remodel",
    "bathroom-remodel-cost-calculator": "Bathroom remodel",
    "concrete-slab-calculator": "Concrete"
  };

  // ---- Stylesheet (injected so pages only need the div + script) ----
  (function injectCss() {
    if (document.querySelector('link[href="/lead-form.css"]')) return;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/lead-form.css";
    document.head.appendChild(link);
  })();

  // ---- Form markup (injected into #bpc-lead-form) ----
  var TRADE_OPTIONS = ["Roofing", "HVAC", "Solar", "Windows", "Kitchen remodel",
    "Bathroom remodel", "Deck", "Concrete", "Insulation", "Painting",
    "Flooring", "Fencing", "Tile Installation"];

  function tradeOptionsHtml(selected) {
    var out = '<option value="">Select a project type\u2026</option>';
    for (var i = 0; i < TRADE_OPTIONS.length; i++) {
      var t = TRADE_OPTIONS[i];
      out += '<option' + (t === selected ? ' selected' : '') + '>' + t + '</option>';
    }
    return out;
  }

  container.innerHTML =
    '<section class="bpc-lf-card bpc-lf-form" id="bpc-lf-formCard">' +
    '<h2>Get Quotes from Local Pros</h2>' +
    '<p class="bpc-lf-intro">For projects in California and Florida, ask BuildPriceCalc to help find a contractor. Your estimate is free whether or not you request a quote.</p>' +
    '<div class="bpc-lf-steps" aria-hidden="true">' +
    '<div class="bpc-lf-step-pill bpc-lf-active" id="bpc-lf-pill1">Step 1 &middot; Your project</div>' +
    '<div class="bpc-lf-step-pill" id="bpc-lf-pill2">Step 2 &middot; Your details</div>' +
    '</div>' +
    '<form id="bpc-lf-form" novalidate>' +
    '<div class="bpc-lf-hp" aria-hidden="true">' +
    '<label for="bpc-lf-website">Leave this field empty</label>' +
    '<input type="text" id="bpc-lf-website" name="website" tabindex="-1" autocomplete="off">' +
    '</div>' +
    '<div id="bpc-lf-step1">' +
    '<div class="bpc-lf-field">' +
    '<label for="bpc-lf-trade">What project is this?</label>' +
    '<select id="bpc-lf-trade" name="trade">' + tradeOptionsHtml("") + '</select>' +
    '<div class="bpc-lf-error" id="bpc-lf-err-trade">Please choose a project type.</div>' +
    '</div>' +
    '<div class="bpc-lf-field">' +
    '<label for="bpc-lf-zip">ZIP code</label>' +
    '<input type="text" id="bpc-lf-zip" name="zip" inputmode="numeric" maxlength="5" placeholder="e.g. 90210" autocomplete="postal-code">' +
    '<div class="bpc-lf-hint">We currently connect homeowners in California and Florida.</div>' +
    '<div class="bpc-lf-error" id="bpc-lf-err-zip">Enter a valid 5-digit US ZIP code.</div>' +
    '<div class="bpc-lf-soft-warn" id="bpc-lf-warn-zip">This ZIP looks outside California and Florida. ' +
    'We can still take your details, but no contractor in your area is signed up yet.</div>' +
    '</div>' +
    '<div class="bpc-lf-field">' +
    '<label for="bpc-lf-timeline">When do you want the work done?</label>' +
    '<select id="bpc-lf-timeline" name="timeline">' +
    '<option value="">Select a timeline&hellip;</option>' +
    '<option>As soon as possible</option><option>Within 1 month</option>' +
    '<option>1&ndash;3 months</option><option>Just researching</option>' +
    '</select>' +
    '<div class="bpc-lf-error" id="bpc-lf-err-timeline">Please choose a timeline.</div>' +
    '<div class="bpc-lf-soft-warn" id="bpc-lf-warn-timeline">No problem &mdash; your estimate above is free. ' +
    'Pros will only contact you if you ask them to in step 2.</div>' +
    '</div>' +
    '<div class="bpc-lf-field">' +
    '<label for="bpc-lf-budget">Budget range <span class="bpc-lf-optional">(optional)</span></label>' +
    '<select id="bpc-lf-budget" name="budget">' +
    '<option value="">Prefer not to say</option>' +
    '<option>Under $5,000</option><option>$5,000 &ndash; $15,000</option>' +
    '<option>$15,000 &ndash; $30,000</option><option>$30,000+</option>' +
    '</select>' +
    '</div>' +
    '<div class="bpc-lf-btn-row">' +
    '<button type="button" class="bpc-lf-btn-primary" id="bpc-lf-toStep2">Continue</button>' +
    '</div>' +
    '<button type="button" class="bpc-lf-skip-link" id="bpc-lf-skipForm">No thanks &mdash; I just want my estimate</button>' +
    '</div>' + // step1
    '<div id="bpc-lf-step2" style="display:none">' +
    '<div class="bpc-lf-field">' +
    '<label for="bpc-lf-fullname">Full name</label>' +
    '<input type="text" id="bpc-lf-fullname" name="fullname" placeholder="e.g. Maria Garcia" autocomplete="name">' +
    '<div class="bpc-lf-error" id="bpc-lf-err-fullname">Please enter your first and last name.</div>' +
    '</div>' +
    '<div class="bpc-lf-field">' +
    '<label for="bpc-lf-phone">Phone (US)</label>' +
    '<input type="tel" id="bpc-lf-phone" name="phone" inputmode="tel" placeholder="(555) 123-4567" autocomplete="tel">' +
    '<div class="bpc-lf-hint">This is the number contractors will call. We&rsquo;ll confirm it with a quick call or text.</div>' +
    '<div class="bpc-lf-error" id="bpc-lf-err-phone">Enter a valid 10-digit US phone number.</div>' +
    '</div>' +
    '<div class="bpc-lf-field">' +
    '<label for="bpc-lf-email">Email</label>' +
    '<input type="email" id="bpc-lf-email" name="email" placeholder="you@example.com" autocomplete="email">' +
    '<div class="bpc-lf-error" id="bpc-lf-err-email">Enter a valid email address.</div>' +
    '</div>' +
    '<div class="bpc-lf-field">' +
    '<label for="bpc-lf-description">Tell us about the project <span class="bpc-lf-optional">(optional)</span></label>' +
    '<textarea id="bpc-lf-description" name="description" rows="3" maxlength="500" placeholder="1&ndash;2 sentences, e.g. &ldquo;Replacing the kitchen cabinets and countertops.&rdquo;"></textarea>' +
    '</div>' +
    '<div class="bpc-lf-consent-box" id="bpc-lf-consentBox">' +
    '<label class="bpc-lf-consent-label" for="bpc-lf-consent">' +
    '<input type="checkbox" id="bpc-lf-consent" name="consent">' +
    '<span>By checking this box and clicking &ldquo;Get my quotes&rdquo;, I agree that ' +
    'BuildPriceCalc may contact me at the phone number I provided using automated ' +
    'dialing technology, prerecorded voice messages, and/or SMS text messages about my ' +
    '<span id="bpc-lf-consentTrade">[roofing / HVAC / etc.]</span> project and about connecting ' +
    'me with a local contractor. I understand my consent is ' +
    '<strong>not required</strong> to get my free estimate or to buy anything, ' +
    'and I can revoke it at any time by replying STOP to any text or emailing ' +
    'hu397776@gmail.com. Message and data rates may apply.</span>' +
    '</label>' +
    '<div class="bpc-lf-error" id="bpc-lf-err-consent">Please tick the consent box &mdash; contractors can only contact you with your permission.</div>' +
    '</div>' +
    '<div class="bpc-lf-submit-error" id="bpc-lf-submitError"></div>' +
    '<div class="bpc-lf-btn-row">' +
    '<button type="button" class="bpc-lf-btn-secondary" id="bpc-lf-backToStep1">&larr; Back</button>' +
    '<button type="submit" class="bpc-lf-btn-primary" id="bpc-lf-submitBtn">Get my quotes</button>' +
    '</div>' +
    '</div>' + // step2
    '</form>' +
    '<p class="bpc-lf-privacy-note">We collect your name, phone, email, ZIP, project details and estimate to ' +
    'connect you with local contractors. We share them only with the local contractor you ' +
    'agree to when we call to confirm your project. We never sell your information to ' +
    'anyone else. <a href="/privacy-policy#quote-requests">See our Privacy Policy</a>.</p>' +
    '</section>' +
    '<section class="bpc-lf-card bpc-lf-success" id="bpc-lf-successCard">' +
    '<div class="bpc-lf-check">&#10003;</div>' +
    '<h2 style="text-align:center">Request submitted</h2>' +
    '<p style="text-align:center">Delivery cannot be confirmed here. If you do not hear back, email <a href="mailto:hu397776@gmail.com">BuildPriceCalc</a> to check your request.</p>' +
    '<div class="bpc-lf-btn-row">' +
    '<button type="button" class="bpc-lf-btn-primary" id="bpc-lf-startOver" style="flex:1">Start over</button>' +
    '</div>' +
    '</section>';

  // ---- Element refs ----
  function $(id) { return document.getElementById(id); }
  var form = $("bpc-lf-form");
  var step1 = $("bpc-lf-step1");
  var step2 = $("bpc-lf-step2");
  var pill1 = $("bpc-lf-pill1");
  var pill2 = $("bpc-lf-pill2");
  var successCard = $("bpc-lf-successCard");
  var formCard = $("bpc-lf-formCard");
  var trade = $("bpc-lf-trade");
  var zip = $("bpc-lf-zip");
  var timeline = $("bpc-lf-timeline");
  var budget = $("bpc-lf-budget");
  var fullname = $("bpc-lf-fullname");
  var phone = $("bpc-lf-phone");
  var email = $("bpc-lf-email");
  var description = $("bpc-lf-description");
  var consent = $("bpc-lf-consent");
  var consentTrade = $("bpc-lf-consentTrade");
  var honeypot = $("bpc-lf-website");
  var submitBtn = $("bpc-lf-submitBtn");
  var submitError = $("bpc-lf-submitError");

  function scrollToEl(el) {
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // ---- Trade auto-detection ----
  // Priority: 1) data-bpc-trade on the container  2) window.BPC_TRADE
  //          3) URL slug lookup
  function detectTrade() {
    var attr = container.getAttribute("data-bpc-trade");
    if (attr) return attr;
    if (window.BPC_TRADE) return window.BPC_TRADE;
    var path = (window.location.pathname || "").replace(/^\/|\/$/g, "");
    if (SLUG_TRADE[path]) return SLUG_TRADE[path];
    // also match a slug anywhere in the path (e.g. /foo/roofing-calculator/)
    var parts = path.split("/");
    for (var i = 0; i < parts.length; i++) {
      if (SLUG_TRADE[parts[i]]) return SLUG_TRADE[parts[i]];
    }
    return "";
  }

  // ---- Read the live calculator result from the page itself ----
  // The big number element differs per page template; try them in order.
  // Returns { text, range_text, found } — text is what the visitor sees.
  var RESULT_SELECTORS = ["#bigTotal", ".big-cost", ".big-pitch", ".res-big",
    ".bignum", "#r-total", "#outMid", ".big-yd", ".big-gal", ".big-tiles",
    ".big-boxes", ".big-bags", ".big-buy"];
  var RANGE_SELECTORS = ["#rangeOut", "#outRange", ".range-line"];
  function textOf(el) {
    if (!el) return null;
    var t = (el.textContent || "").replace(/\s+/g, " ").trim();
    return t || null;
  }
  function readLiveEstimate() {
    var result = { text: null, range_text: null, found: false };
    for (var i = 0; i < RESULT_SELECTORS.length; i++) {
      var el = document.querySelector(RESULT_SELECTORS[i]);
      var t = textOf(el);
      if (t) { result.text = t; result.found = true; break; }
    }
    for (var j = 0; j < RANGE_SELECTORS.length; j++) {
      var r = textOf(document.querySelector(RANGE_SELECTORS[j]));
      if (r) { result.range_text = r; break; }
    }
    if (!result.found) { result.text = textOf(document.querySelector("[data-result]")); result.found = !!result.text; }
    return result;
  }

  // ---- Validation helpers ----
  function digitsOnly(s) { return (s || "").replace(/\D/g, ""); }
  function validZip(v) { return /^\d{5}$/.test(v.trim()); }
  function zipInCoveredArea(v) {
    var z = parseInt(v, 10);
    if (isNaN(z)) return false;
    // CA approx 90001–96162, FL approx 32003–34997 (ranges, not exact)
    return (z >= 90001 && z <= 96162) || (z >= 32003 && z <= 34997);
  }
  function validPhone(v) {
    var d = digitsOnly(v);
    if (d.length === 11 && d.charAt(0) === "1") d = d.slice(1); // allow +1
    if (d.length !== 10) return false;
    if (d.charAt(0) === "0" || d.charAt(0) === "1") return false; // bad area code
    if (/^(\d)\1{9}$/.test(d)) return false; // 5555555555 etc.
    if (d.slice(3, 6) === "555" && /^01\d\d$/.test(d.slice(6))) return false; // fictional 555-01xx
    return true;
  }
  function validEmail(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  }
  function validName(v) {
    var parts = v.trim().split(/\s+/).filter(Boolean);
    return parts.length >= 2 && parts.every(function (p) { return p.length >= 2; });
  }
  function setError(id, on) {
    var el = $(id);
    if (el) el.classList.toggle("bpc-lf-show", !!on);
  }
  function markInvalid(input, on) {
    if (input) input.classList.toggle("bpc-lf-invalid", !!on);
  }

  // Live: format phone as the user types
  phone.addEventListener("input", function () {
    var d = digitsOnly(phone.value).slice(0, 11);
    if (d.length > 10 && d.charAt(0) === "1") d = d.slice(1);
    if (d.length <= 3) { phone.value = d; return; }
    if (d.length <= 6) { phone.value = "(" + d.slice(0, 3) + ") " + d.slice(3); return; }
    phone.value = "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6, 10);
  });
  zip.addEventListener("input", function () {
    zip.value = digitsOnly(zip.value).slice(0, 5);
    $("bpc-lf-warn-zip").classList.toggle("bpc-lf-show",
      validZip(zip.value) && !zipInCoveredArea(zip.value));
  });
  timeline.addEventListener("change", function () {
    $("bpc-lf-warn-timeline").classList.toggle("bpc-lf-show",
      timeline.value === "Just researching");
  });

  // Keep the consent text in step 2 in sync with the trade chosen in step 1
  function syncConsentTrade() {
    var t = trade.value;
    consentTrade.textContent = t ? t.toLowerCase() : "[roofing / HVAC / etc.]";
  }

  // ---- Step navigation ----
  function validateStep1() {
    var ok = true;
    var tradeOk = trade.value !== "";
    setError("bpc-lf-err-trade", !tradeOk); markInvalid(trade, !tradeOk); ok = ok && tradeOk;
    var zipOk = validZip(zip.value);
    setError("bpc-lf-err-zip", !zipOk); markInvalid(zip, !zipOk); ok = ok && zipOk;
    var tlOk = timeline.value !== "";
    setError("bpc-lf-err-timeline", !tlOk); markInvalid(timeline, !tlOk); ok = ok && tlOk;
    return ok;
  }

  $("bpc-lf-toStep2").addEventListener("click", function () {
    if (!validateStep1()) return;
    syncConsentTrade();
    step1.style.display = "none";
    step2.style.display = "block";
    pill1.classList.remove("bpc-lf-active"); pill1.classList.add("bpc-lf-done");
    pill2.classList.add("bpc-lf-active");
    scrollToEl(formCard);
    fullname.focus();
  });

  $("bpc-lf-backToStep1").addEventListener("click", function () {
    step2.style.display = "none";
    step1.style.display = "block";
    pill2.classList.remove("bpc-lf-active");
    pill1.classList.add("bpc-lf-active"); pill1.classList.remove("bpc-lf-done");
  });

  $("bpc-lf-skipForm").addEventListener("click", function () {
    // Back to the calculator the form sits under (the element before us)
    var calcEl = container.previousElementSibling;
    scrollToEl(calcEl || formCard);
  });

  // ---- Submit ----
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    submitError.classList.remove("bpc-lf-show");

    // Honeypot: a bot that filled the hidden field gets a dead end, no record.
    if (honeypot.value.trim() !== "") {
      formCard.style.display = "none";
      successCard.classList.add("bpc-lf-show");
      return;
    }

    var ok = true;
    var nameOk = validName(fullname.value);
    setError("bpc-lf-err-fullname", !nameOk); markInvalid(fullname, !nameOk); ok = ok && nameOk;
    var phoneOk = validPhone(phone.value);
    setError("bpc-lf-err-phone", !phoneOk); markInvalid(phone, !phoneOk); ok = ok && phoneOk;
    var emailOk = validEmail(email.value);
    setError("bpc-lf-err-email", !emailOk); markInvalid(email, !emailOk); ok = ok && emailOk;
    var consentOk = consent.checked;
    setError("bpc-lf-err-consent", !consentOk); ok = ok && consentOk;
    if (!ok) return;

    var now = new Date();
    var consentText = document.querySelector("#bpc-lf-consentBox .bpc-lf-consent-label span").textContent
      .replace(/\s+/g, " ").trim();
    var live = readLiveEstimate();

    // Quality flags — help the owner spot junk before selling the lead
    var flags = [];
    if (!zipInCoveredArea(zip.value)) flags.push("zip_outside_ca_fl");
    if (timeline.value === "Just researching") flags.push("timeline_just_researching");
    if (!budget.value) flags.push("no_budget_given");
    if (!live.found) flags.push("calculator_result_not_found");

    var record = {
      lead_id: "LEAD-" + now.toISOString().slice(0, 10).replace(/-/g, "") + "-" +
        Math.random().toString(36).slice(2, 6).toUpperCase(),
      submitted_at_utc: now.toISOString(),
      source: {
        page: window.location.origin + window.location.pathname,
        page_title: document.title
      },
      project: {
        trade: trade.value,
        zip: zip.value,
        zip_in_covered_area_ca_fl: zipInCoveredArea(zip.value),
        timeline: timeline.value,
        budget_range: budget.value || null,
        description: description.value.trim() || null
      },
      contact: {
        full_name: fullname.value.trim(),
        phone_digits: digitsOnly(phone.value),
        email: email.value.trim().toLowerCase()
      },
      calculator_result: {
        page: window.location.origin + window.location.pathname,
        page_title: document.title,
        result_text: live.text,
        range_text: live.range_text,
        live_values: live.found
      },
      consent: {
        given: true,
        consent_given_to: "BuildPriceCalc only — no buyer named on the form (buyer is named later, on the verification call)",
        buyer_named_at_verification: null,
        homeowner_agreed_to_buyer: null,
        consent_text_shown: consentText,
        consent_timestamp_utc: now.toISOString(),
        user_agent: navigator.userAgent,
        note: "Consent text is a DRAFT. Get a US lawyer review before launch. The buyer is named on the owner's verification call; record the buyer name and the homeowner's yes/no in buyer_named_at_verification and homeowner_agreed_to_buyer before sending the lead to any buyer."
      },
      bot_check: { honeypot_field_empty: true },
      quality_flags: flags,
      status: "new",
      verification: {
        verified: false,
        verified_by: null,
        verified_at_utc: null,
        method: "owner callback (call/text) — pending"
      },
      buyer: { sent_to: null, sent_at_utc: null, accepted: null, rejection_reason: null, paid: false }
    };

    function showSuccess() {
      formCard.style.display = "none";
      successCard.classList.add("bpc-lf-show");
      scrollToEl(successCard);
    }
    if (!SUBMIT_URL) {
      submitError.textContent = "The quote form is unavailable. Please use the email draft instead.";
      submitError.classList.add("bpc-lf-show");
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending\u2026";
    // Simple request (no preflight): Apps Script web apps do not answer CORS
    // preflights. text/plain body carries the JSON; doPost parses it.
    // Response is opaque under no-cors, so a resolved fetch = sent.
    fetch(SUBMIT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(record)
    }).then(function () {
      showSuccess();
    }).catch(function (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Get my quotes";
      submitError.textContent = "Sorry — we could not send your request (" + err.message +
        "). Please try again, or email hu397776@gmail.com.";
      submitError.classList.add("bpc-lf-show");
    });
  });

  $("bpc-lf-startOver").addEventListener("click", function () {
    form.reset();
    successCard.classList.remove("bpc-lf-show");
    formCard.style.display = "block";
    step2.style.display = "none";
    step1.style.display = "block";
    pill1.classList.add("bpc-lf-active"); pill1.classList.remove("bpc-lf-done");
    pill2.classList.remove("bpc-lf-active");
    var errs = container.querySelectorAll(".bpc-lf-error");
    for (var i = 0; i < errs.length; i++) errs[i].classList.remove("bpc-lf-show");
    var warns = container.querySelectorAll(".bpc-lf-soft-warn");
    for (var j = 0; j < warns.length; j++) warns[j].classList.remove("bpc-lf-show");
    submitError.classList.remove("bpc-lf-show");
    submitBtn.disabled = false;
    submitBtn.textContent = "Get my quotes";

    scrollToEl(formCard);
  });

  // ---- Init: auto-select the trade for the page this snippet sits on ----
  (function initTrade() {
    var detected = detectTrade();
    if (detected) {
      trade.value = detected;
      syncConsentTrade();
    }
  })();
})();

