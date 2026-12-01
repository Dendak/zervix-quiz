(function () {
  var L = window.LIVE, h = L.h, put = L.put;
  var TEILE = window.QUIZ.teile || [{ titel: window.QUIZ.titel, fragen: window.QUIZ.fragen }], F = [];
  TEILE.forEach(function (t, ti) {
    t.start = F.length;
    t.fragen.forEach(function (f, k) { f.teil = ti; f.nr = k; F.push(f); });
  });
  var KEY = "zervixquiz-host1";
  var BUCH = ["A", "B", "C", "D", "E"];

  var H = L.store(KEY) || {};
  var round = null, roundT = 0;
  var answers = {};        // pid -> {1: .., 2: ..}
  var zeigen = !!H.zeigen; // Lösungen sichtbar
  var verbunden = 0, brokers = 2;

  var el = {
    status: document.getElementById("status"),
    zahl: document.getElementById("zahl"),
    grid: document.getElementById("grid"),
    loesung: document.getElementById("loesung"),
    neu: document.getElementById("neu"),
    qrbtn: document.getElementById("qrbtn"),
    overlay: document.getElementById("overlay"),
    qrgross: document.getElementById("qrgross"),
    qrklein: document.getElementById("qrklein")
  };

  function qrSvg(text) {
    var qr = qrcode(0, "M");
    qr.addData(text); qr.make();
    var n = qr.getModuleCount(), d = "";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) d += "M" + c + " " + r + "h1v1h-1z";
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "-2 -2 " + (n + 4) + " " + (n + 4));
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "QR-Code zu " + text);
    var bg = document.createElementNS(ns, "rect");
    bg.setAttribute("x", -2); bg.setAttribute("y", -2); bg.setAttribute("width", n + 4); bg.setAttribute("height", n + 4); bg.setAttribute("fill", "#fff");
    var p = document.createElementNS(ns, "path");
    p.setAttribute("d", d); p.setAttribute("fill", "#000");
    svg.appendChild(bg); svg.appendChild(p);
    return svg;
  }
  put(el.qrklein, qrSvg(L.URL));
  put(el.qrgross, qrSvg(L.URL));
  document.querySelectorAll(".url").forEach(function (n) {
    var u = L.URL.replace("https://", ""), i = u.indexOf("/") + 1;
    put(n, u.slice(0, i), h("wbr"), u.slice(i));
  });

  var conn = L.connect({
    subs: ["state"],
    onStatus: function (n, von) { verbunden = n; brokers = von; kopf(); },
    onMessage: function (topic, obj) {
      if (topic === "state") {
        if (!obj || !obj.round || (obj.t || 0) < roundT) return;
        if (obj.round !== round) setRound(obj.round, obj.t || 0);
        return;
      }
      var m = /^r\/([^/]+)\/([^/]+)$/.exec(topic);
      if (!m || m[1] !== round) return;
      if (obj && obj.a) answers[m[2]] = obj.a; else delete answers[m[2]];
      draw();
    }
  });

  function setRound(r, t) {
    if (round) conn.unsubscribe("r/" + round + "/+");
    round = r; roundT = t; answers = {};
    H.round = r; L.store(KEY, H);
    conn.subscribe("r/" + round + "/+");
    draw();
  }

  // Gibt es nach kurzer Zeit keine gespeicherte Runde auf den Brokern, eine anlegen
  setTimeout(function () {
    if (round) return;
    var r = H.round || L.rand(6), t = Date.now();
    conn.send("state", { round: r, t: t });
    setRound(r, t);
  }, 3000);

  function neueRunde() {
    Object.keys(answers).forEach(function (pid) { conn.send("r/" + round + "/" + pid, null); });
    var r = L.rand(6), t = Date.now();
    conn.send("state", { round: r, t: t });
    setRound(r, t);
  }

  var bestaetigen = null;
  el.neu.addEventListener("click", function () {
    if (bestaetigen) {
      clearTimeout(bestaetigen); bestaetigen = null;
      el.neu.textContent = "Neue Runde"; el.neu.classList.remove("warn");
      neueRunde();
      return;
    }
    el.neu.textContent = "Wirklich? Alle Antworten löschen";
    el.neu.classList.add("warn");
    bestaetigen = setTimeout(function () {
      bestaetigen = null; el.neu.textContent = "Neue Runde"; el.neu.classList.remove("warn");
    }, 4000);
  });

  el.loesung.addEventListener("click", function () {
    zeigen = !zeigen; H.zeigen = zeigen; L.store(KEY, H);
    draw();
  });

  function overlay(an) { el.overlay.hidden = !an; }
  el.qrbtn.addEventListener("click", function () { overlay(true); });
  el.overlay.addEventListener("click", function () { overlay(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") overlay(false);
    if (e.key === "q" || e.key === "Q") overlay(el.overlay.hidden);
    if (e.key === "l" || e.key === "L") el.loesung.click();
  });

  function kopf() {
    var cls = verbunden === brokers ? "gut" : verbunden ? "mittel" : "aus";
    el.status.className = "pill " + cls;
    el.status.textContent = verbunden ? "Live verbunden" + (verbunden < brokers ? " (" + verbunden + " von " + brokers + ")" : "") : "Verbinde …";
  }

  function draw() {
    kopf();
    var pids = Object.keys(answers);
    function fertig(t) {
      return pids.filter(function (p) {
        return t.fragen.every(function (_, k) { return answers[p][t.start + k + 1] !== undefined; });
      }).length;
    }
    put(el.zahl,
      h("span.kpi", h("strong", pids.length), " dabei"),
      TEILE.map(function (t, ti) {
        return h("span.kpi", h("strong", fertig(t)), " Teil " + (ti + 1) + " fertig");
      }));
    el.loesung.textContent = zeigen ? "Lösungen ausblenden" : "Lösungen zeigen";
    el.loesung.setAttribute("aria-pressed", zeigen ? "true" : "false");

    put(el.grid, TEILE.map(function (t, ti) {
      return [
        h("h2.teil", h("span", "Teil " + (ti + 1)), " " + t.titel),
        t.fragen.map(function (f, k) { return karte(f, t.start + k); })
      ];
    }));
  }

  function karte(f, i) {
      var pids = Object.keys(answers);
      var mehr = f.typ === "mehr";
      var count = f.o.map(function () { return 0; });
      var n = 0, ok = 0;
      pids.forEach(function (p) {
        var v = answers[p][i + 1];
        if (v === undefined || v === null) return;
        n++;
        if (L.richtig(f, v)) ok++;
        if (mehr && Array.isArray(v)) v.forEach(function (k) { if (count[k] != null) count[k]++; });
        else if (count[v] != null) count[v]++;
      });
      var rf = f.o.length === 2 && f.o[0] === "Richtig";
      return h("section.fk",
        h("div.fkkopf", h("span.fnr", "Frage " + (f.nr + 1)), h("span.fn", n + (n === 1 ? " Antwort" : " Antworten"))),
        h("h3", f.q),
        mehr ? h("p.hinweis", "Mehrfachauswahl – Balken: wie viele diese Antwort angekreuzt haben") : null,
        h("div.bars", f.o.map(function (txt, k) {
          var korrekt = mehr ? f.c.indexOf(k) >= 0 : f.c === k;
          var pct = n ? Math.round(count[k] / n * 100) : 0;
          var bar = h("div.balken");
          bar.style.width = pct + "%";
          return h("div.zeile" + (zeigen ? (korrekt ? ".richtig" : ".falsch") : ""),
            h("div.beschr", rf ? null : h("span.buch", BUCH[k]), h("span", txt),
              zeigen && korrekt ? h("span.haken", "✓") : null),
            h("div.spur", bar, h("span.wert", count[k] + (n ? " · " + pct + " %" : ""))));
        })),
        zeigen && n ? h("p.quote", ok + " von " + n + " richtig (" + Math.round(ok / n * 100) + " %)" + (mehr ? " – alle richtigen und keine falsche angekreuzt" : "")) : null);
  }

  draw();
})();
