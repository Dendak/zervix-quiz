(function () {
  var Q = window.QUIZ, F = Q.fragen, L = window.LIVE, h = L.h, put = L.put;
  var KEY = "zervixquiz1";
  var main = document.getElementById("main");

  /* Gespeicherter Stand: {pid, round, a: {1: ..}, pos} */
  var S = L.store(KEY) || {};
  if (!S.pid) S.pid = L.rand(10);
  if (!S.a) S.a = {};
  if (S.round == null) S.round = "0";
  var roundT = 0;
  var showing = null;   // Index der Frage, deren Rückmeldung gerade sichtbar ist

  function save() { L.store(KEY, S); }

  var conn = L.connect({
    subs: ["state"],
    onStatus: function () {},
    onMessage: function (topic, obj) {
      if (topic !== "state" || !obj || !obj.round) return;
      if (obj.t && obj.t < roundT) return;   // älterer Stand vom zweiten Broker
      roundT = obj.t || 0;
      if (obj.round !== S.round) {
        // Neue Runde: alte Antworten verwerfen und von vorne beginnen
        // (Antworten aus der Zeit, bevor eine Runde bekannt war, werden übernommen)
        var hatte = Object.keys(S.a).length > 0;
        var alt = S.round;
        S.round = obj.round;
        if (alt !== "0") { S.a = {}; showing = null; if (hatte) render(); }
        save();
      }
      publish();
    }
  });

  function publish() {
    if (Object.keys(S.a).length) conn.send("r/" + S.round + "/" + S.pid, { a: S.a });
  }

  function next() {
    for (var i = 0; i < F.length; i++) if (S.a[i + 1] === undefined) return i;
    return -1;
  }

  function render() {
    window.scrollTo(0, 0);
    if (showing !== null) return feedback(showing);
    var i = next();
    if (i < 0) return ende();
    frage(i);
  }

  function kopf(i) {
    return h("div.kopf",
      h("span.nr", "Frage " + (i + 1) + " von " + F.length),
      h("div.fort", F.map(function (_, k) {
        return h("span" + (k < i ? ".ok" : k === i ? ".jetzt" : ""));
      })));
  }

  var BUCH = ["A", "B", "C", "D", "E"];

  function frage(i) {
    var f = F[i];
    var mehr = f.typ === "mehr";
    var rf = f.o.length === 2 && f.o[0] === "Richtig";
    var wahl = [];
    var pruefen = h("button.haupt", { disabled: "", onclick: function () {
      antworten(i, wahl.slice().sort());
    } }, "Antwort prüfen");

    var opts = f.o.map(function (txt, k) {
      var b = h("button.opt" + (rf ? ".rf" : ""), { onclick: function () {
        if (!mehr) return antworten(i, k);
        var p = wahl.indexOf(k);
        if (p >= 0) wahl.splice(p, 1); else wahl.push(k);
        b.classList.toggle("an", p < 0);
        b.setAttribute("aria-pressed", p < 0 ? "true" : "false");
        if (wahl.length) pruefen.removeAttribute("disabled"); else pruefen.setAttribute("disabled", "");
      } },
        rf ? null : h("span.buch", mehr ? "" : BUCH[k]),
        h("span.txt", txt));
      if (mehr) b.setAttribute("aria-pressed", "false");
      return b;
    });

    put(main,
      kopf(i),
      h("h2.frage", f.q),
      mehr ? h("p.hinweis", "Mehrere Antworten können richtig sein.") : null,
      h("div.opts" + (rf ? ".zwei" : "") + (mehr ? ".mehr" : ""), opts),
      mehr ? pruefen : null);
  }

  function antworten(i, v) {
    S.a[i + 1] = v; save();
    showing = i;
    publish();
    render();
  }

  function feedback(i) {
    var f = F[i], v = S.a[i + 1], ok = L.richtig(f, v);
    var mehr = f.typ === "mehr";
    var rf = f.o.length === 2 && f.o[0] === "Richtig";
    var opts = f.o.map(function (txt, k) {
      var gewaehlt = mehr ? v.indexOf(k) >= 0 : v === k;
      var korrekt = mehr ? f.c.indexOf(k) >= 0 : f.c === k;
      var cls = korrekt ? ".richtig" : gewaehlt ? ".falsch" : ".aus";
      return h("div.opt.fertig" + cls + (rf ? ".rf" : ""),
        rf ? null : h("span.buch", mehr ? (gewaehlt ? "✓" : "") : BUCH[k]),
        h("span.txt", txt,
          gewaehlt ? h("span.marke", korrekt ? "✓ deine Wahl" : "✗ deine Wahl") : korrekt && mehr ? h("span.marke", "fehlte") : null));
    });
    var letzte = next() < 0;
    put(main,
      kopf(i),
      h("div.urteil" + (ok ? ".gut" : ".schlecht"), ok ? "Richtig!" : mehr ? "Nicht ganz." : "Leider falsch."),
      h("h2.frage.klein", f.q),
      h("div.opts" + (rf ? ".zwei" : ""), opts),
      h("p.erkl", f.e),
      h("button.haupt", { onclick: function () { showing = null; render(); } }, letzte ? "Zum Ergebnis" : "Weiter"));
  }

  function ende() {
    var n = F.filter(function (f, i) { return L.richtig(f, S.a[i + 1]); }).length;
    var satz = n === F.length ? "Alles richtig, ausgezeichnet!" :
      n >= F.length - 1 ? "Sehr gut!" : n >= 3 ? "Gut gemacht." : "Danke fürs Mitmachen!";
    put(main,
      h("div.ende",
        h("p.klein", Q.titel),
        h("div.punkte", h("strong", n), " von " + F.length),
        h("p.satz", satz),
        h("ol.liste", F.map(function (f, i) {
          var ok = L.richtig(f, S.a[i + 1]);
          return h("li" + (ok ? ".gut" : ".schlecht"), h("span.zeichen", ok ? "✓" : "✗"), h("span", f.q));
        })),
        h("p.hinweis", "Deine Antworten sind anonym in die Auswertung eingeflossen.")));
  }

  render();
})();
