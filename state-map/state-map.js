/* Transcendent Solar interactive state map. Requires d3 v7, topojson-client, state-data.js, utilities.js. */
(function () {
  "use strict";
  var root = document.getElementById("ts-state-map");
  if (!root) return;
  var META = window.TS_MAP_META, ST = window.TS_STATES, UT = window.TS_UTILITIES || {}, PR = window.TS_PROCESSES || {}, FIELDS = window.TS_FIELDS || "";
  var ATLAS = "vendor/states-albers-10m-3.0.1.json";

  var STATUS = {
    law:      { label: "Law in effect",            color: "var(--law)" },
    signed:   { label: "Signed, starts later",     color: "var(--signed)" },
    passed:   { label: "Passed, awaiting signature",color: "var(--passed)" },
    active:   { label: "Bill moving",              color: "var(--active)" },
    deferred: { label: "Introduced, back in 2027", color: "var(--deferred)" },
    none:     { label: "No bill yet",              color: "var(--none)" }
  };
  var byName = {};
  Object.keys(ST).forEach(function (ab) { byName[ST[ab].name] = ab; });

  var $ = function (s) { return root.querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  $("#tsm-reviewed").textContent = META.reviewed;
  $("#tsm-live").href = META.primaryTracker;
  $("#tsm-sun").href = META.secondaryTracker;

  // Legend with counts; click to highlight one status
  var counts = {};
  Object.keys(ST).forEach(function (ab) { counts[ST[ab].status] = (counts[ST[ab].status] || 0) + 1; });
  var legend = $(".tsm-legend"), filter = null;
  Object.keys(STATUS).forEach(function (k) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "tsm-chip"; b.setAttribute("role", "listitem"); b.setAttribute("aria-pressed", "false"); b.dataset.k = k;
    b.innerHTML = '<span class="tsm-dot" style="background:' + STATUS[k].color + '"></span>' + STATUS[k].label + ' <span class="tsm-count">' + (counts[k] || 0) + "</span>";
    b.addEventListener("click", function () {
      filter = filter === k ? null : k;
      legend.querySelectorAll(".tsm-chip").forEach(function (c) { c.setAttribute("aria-pressed", String(c.dataset.k === filter)); });
      d3.selectAll("#tsm-svg path.st").classed("dim", function (d) { return filter && ST[d.ab].status !== filter; });
    });
    legend.appendChild(b);
  });

  // State menu
  var sel = $("#tsm-select");
  sel.innerHTML = '<option value="">Select…</option>' + Object.keys(ST).sort(function (a, b) { return ST[a].name.localeCompare(ST[b].name); })
    .map(function (ab) { return '<option value="' + ab + '">' + esc(ST[ab].name) + "</option>"; }).join("");
  sel.addEventListener("change", function () { if (sel.value) choose(sel.value); });

  // Map
  var svg = d3.select("#tsm-svg"), tip = $("#tsm-tip"), card = $(".tsm-mapcard");
  d3.json(ATLAS).then(function (us) {
    var feats = topojson.feature(us, us.objects.states).features.filter(function (f) { f.ab = byName[f.properties.name]; return !!f.ab; });
    var path = d3.geoPath();
    svg.append("g").selectAll("path").data(feats).join("path")
      .attr("class", "st").attr("d", path).attr("data-ab", function (d) { return d.ab; })
      .attr("fill", function (d) { return STATUS[ST[d.ab].status].color; })
      .attr("tabindex", 0).attr("role", "button")
      .attr("aria-label", function (d) { return ST[d.ab].name + ": " + STATUS[ST[d.ab].status].label; })
      .on("click", function (e, d) { choose(d.ab); })
      .on("keydown", function (e, d) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(d.ab); } })
      .on("mousemove", function (e, d) {
        var r = card.getBoundingClientRect();
        tip.hidden = false; tip.style.left = (e.clientX - r.left) + "px"; tip.style.top = (e.clientY - r.top) + "px";
        tip.textContent = ST[d.ab].name + " · " + STATUS[ST[d.ab].status].label;
      })
      .on("mouseleave", function () { tip.hidden = true; });
    svg.append("path").datum(topojson.mesh(us, us.objects.states, function (a, b) { return a !== b; }))
      .attr("fill", "none").attr("stroke", "#fff").attr("stroke-width", 1).attr("pointer-events", "none").attr("d", path);
    var small = { DC: 1, RI: 1, DE: 1, CT: 1, NJ: 1, MD: 1, MA: 1, VT: 1, NH: 1, HI: 1 };
    svg.append("g").selectAll("text").data(feats.filter(function (f) { return !small[f.ab]; })).join("text")
      .attr("transform", function (d) { var c = path.centroid(d); return "translate(" + c[0] + "," + (c[1] + 3) + ")"; })
      .text(function (d) { return d.ab; });
    var hash = (location.hash.match(/state=([A-Z]{2})/) || [])[1];
    if (hash && ST[hash]) choose(hash, true);
  }).catch(function () {
    $(".tsm-credit").textContent = "The map couldn't load. Use the state menu above.";
  });

  function choose(ab, noScroll) {
    sel.value = ab;
    d3.selectAll("#tsm-svg path.st").classed("sel", function (d) { return d.ab === ab; });
    renderPanel(ab);
    try { history.replaceState(null, "", "#state=" + ab); } catch (e) { /* preview sandbox */ }
    if (!noScroll && window.matchMedia("(max-width:900px)").matches) $("#tsm-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function link(href, text, primary) {
    return href ? '<a class="tsm-btn' + (primary ? " primary" : "") + '" href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(text) + "</a>" : "";
  }

  function renderPanel(ab) {
    var s = ST[ab], st = STATUS[s.status], utils = (UT[ab] || []).slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    var legal = s.status === "law" || s.status === "signed";
    var h = '<span class="tsm-badge" style="background:' + st.color + '">' + st.label + "</span>" +
      "<h3>" + esc(s.name) + "</h3>" +
      '<dl class="tsm-facts"><dt>Bill</dt><dd>' + esc(s.bill) + "</dd>" +
      "<dt>" + (legal ? "Signed" : "Status") + "</dt><dd>" + esc(s.signed) + "</dd>" +
      (legal || s.status === "passed" ? "<dt>Effective</dt><dd>" + esc(s.effective) + "</dd><dt>Limit</dt><dd>" + esc(s.limit) + "</dd>" : "") + "</dl>" +
      (s.rules ? '<p class="tsm-block"><strong>Rules</strong>' + esc(s.rules) + "</p>" : "") +
      (s.notice ? '<p class="tsm-block"><strong>Utility notice</strong>' + esc(s.notice) + "</p>" : "") +
      (s.status === "signed" ? '<p class="tsm-note">Signed but not in effect until ' + esc(s.effective) + ". Don't connect under the new law before then.</p>" : "") +
      '<div class="tsm-links">' + link(s.tracker + "", "Live status (Bright Saver)", true) + link(s.official, "Official / news source") + link(s.puc, "State PUC page") + "</div>" +
      "<hr>" +
      '<div class="tsm-util"><label for="tsm-u">Your electric utility (' + utils.length + " in " + esc(s.name) + ')</label>' +
      '<select id="tsm-u"><option value="">Select your utility…</option>' +
      utils.map(function (u) { return '<option value="' + esc(u.id) + '">' + esc(u.name) + "</option>"; }).join("") + "</select>" +
      '<div id="tsm-proc"></div><div id="tsm-draft"></div></div>';
    var panel = $("#tsm-panel");
    panel.innerHTML = h;
    panel.querySelector("#tsm-u").addEventListener("change", function () { renderUtility(ab, this.value, this.options[this.selectedIndex].text); });
  }

  function renderUtility(ab, id, uname) {
    var box = $("#tsm-proc"), dbox = $("#tsm-draft");
    if (!id) { box.innerHTML = ""; dbox.innerHTML = ""; return; }
    var p = PR[ab + ":" + id], s = ST[ab];
    if (p) {
      var how = { phone: "Call", email: "Email", form: "Official form", portal: "Online registration" }[p.kind] || "Process";
      box.innerHTML = '<div class="tsm-proc ok"><b>Verified process: ' + how + "</b><br>" + esc(p.note) +
        (p.email ? "<br>Contact: <b>" + esc(p.email) + "</b>" : "") +
        (p.fields ? '<br><span class="tsm-note">They ask for: ' + esc(p.fields) + "</span>" : "") +
        '<div class="tsm-links" style="margin:8px 0 0">' + link(p.url, p.kind === "form" || p.kind === "portal" ? "Open official form" : "Utility instructions", true) + "</div></div>";
    } else {
      box.innerHTML = '<div class="tsm-proc unk"><b>Process not verified yet</b><br>We haven\'t confirmed how ' + esc(uname) +
        " handles plug-in solar. The draft below is a requirements inquiry, asking what they need before you connect.</div>";
    }
    var mode = p ? "notice" : "inquiry";
    dbox.innerHTML = '<p class="tsm-block" style="margin-top:12px"><strong>' + (mode === "notice" ? "Notification draft" : "Requirements inquiry draft") + "</strong>Fill in what you know. Nothing is sent from this page.</p>" +
      '<div class="tsm-form">' +
      ["Full name|name", "Phone|phone", "Service address|addr|full", "Account number|acct", "Email|email", "System size (AC watts)|watts", "Equipment / model|model", "Certification (e.g. UL 3700)|cert|full"]
        .map(function (f) { var a = f.split("|"); return '<input aria-label="' + a[0] + '" placeholder="' + a[0] + '" data-f="' + a[1] + '"' + (a[2] ? ' class="full"' : "") + ">"; }).join("") +
      "</div>" +
      '<textarea id="tsm-text" aria-label="Editable draft"></textarea>' +
      '<div class="tsm-links" style="margin-top:8px"><button type="button" class="tsm-btn primary" id="tsm-copy">Copy draft</button>' +
      (p && p.email ? '<a class="tsm-btn" id="tsm-mail">Open in my email app</a>' : "") + '<span class="tsm-copied" id="tsm-ok" hidden>Copied</span></div>' +
      '<p class="tsm-note">You review and send it yourself. ' + (p && p.kind === "form" ? "This is a cover note; the official form is still required." : p && p.kind === "portal" ? "Emailing doesn't replace the online registration." : p && p.kind === "phone" ? "Use it as a call checklist." : "") + "</p>";
    var ta = $("#tsm-text"), edited = false;
    ta.addEventListener("input", function () { edited = true; });
    function v(k) { var el = dbox.querySelector('[data-f="' + k + '"]'); return el && el.value.trim() ? el.value.trim() : "[" + el.placeholder + "]"; }
    function build() {
      var body = mode === "notice"
        ? "Hello " + uname + ",\n\nI am notifying you that I plan to install a plug-in (balcony) solar system at my home under " + s.name + " " + s.bill + ".\n\n"
        : "Hello " + uname + ",\n\nI am considering a small plug-in (balcony) solar system at my home. Before I connect anything, could you tell me what you require for this type of system in " + s.name + "? For example: any notice, form, inspection or equipment standard.\n\n";
      body += "Name: " + v("name") + "\nService address: " + v("addr") + "\nAccount number: " + v("acct") + "\nEmail: " + v("email") + "\nPhone: " + v("phone") +
        "\nSystem size: " + v("watts") + " AC\nEquipment: " + v("model") + "\nCertification: " + v("cert") + "\nExisting generation on this account: [none / describe]\n\n";
      body += mode === "notice" ? "Please let me know if you need anything else before installation.\n\nThank you,\n" + v("name") : "Thank you for your help,\n" + v("name");
      return body;
    }
    function sync() {
      if (!edited) ta.value = build();
      var m = $("#tsm-mail");
      if (m) m.href = "mailto:" + encodeURIComponent(p.email) + "?subject=" + encodeURIComponent("Plug-in solar notification - " + v("addr")) + "&body=" + encodeURIComponent(ta.value);
    }
    dbox.querySelectorAll("input").forEach(function (i) { i.addEventListener("input", sync); });
    ta.addEventListener("input", sync);
    sync();
    $("#tsm-copy").addEventListener("click", function () {
      var ok = $("#tsm-ok");
      var done = function () { ok.hidden = false; setTimeout(function () { ok.hidden = true; }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(done, function () { ta.select(); document.execCommand("copy"); done(); });
      else { ta.select(); document.execCommand("copy"); done(); }
    });
  }
})();
