(function () {
  var L = window.LIVE, h = L.h, put = L.put;
  var TEILE = window.QUIZ.teile || [{ titel: window.QUIZ.titel, fragen: window.QUIZ.fragen }];
  var KEY = "zervixquiz1";
  var main = document.getElementById("main");
  var thema = document.getElementById("thema");

  /* Alle Fragen in einer Liste; die Antwort-Nummer (1, 2, …) läuft über beide Teile.
   * Teil 1 = Fragen 1–5, Teil 2 = Fragen 6–10. */
  var F = [];
  TEILE.forEach(function (t, ti) {
    t.start = F.length;
    t.fragen.forEach(function (f, k) { f.teil = ti; f.nr = k; F.push(f); });
  });

  /* Gespeicherter Stand: {pid, round, a: {1: ..}, offen: [teilIndex, …]} */
  var S = L.store(KEY) || {};
  if (!S.pid) S.pid = L.rand(10);
  if (!S.a) S.a = {};
  if (!S.offen) S.offen = [0];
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
        if (alt !== "0") { S.a = {}; S.offen = [0]; showing = null; if (hatte) render(); }
        save();
      }
      publish();
    }
  });

  function publish() {
    if (Object.keys(S.a).length) conn.send("r/" + S.round + "/" + S.pid, { a: S.a });
  }

  function beantwortet(i) { return S.a[i + 1] !== undefined; }
  function punkte(ti) {
    var t = TEILE[ti];
    return t.fragen.filter(function (f, k) { return L.richtig(f, S.a[t.start + k + 1]); }).length;
  }
  function next() {
    for (var i = 0; i < F.length; i++) if (!beantwortet(i)) return i;
    return -1;
  }

  function render() {
    window.scrollTo(0, 0);
    if (showing !== null) return feedback(showing);
    var i = next();
    if (i < 0) return ende(TEILE.length - 1);
    var ti = F[i].teil;
    // Ein neuer Teil beginnt erst, wenn er bewusst geöffnet wurde (nach dem Ergebnis des vorigen)
    if (S.offen.indexOf(ti) < 0) return ende(ti - 1);
    frage(i);
  }

  function kopf(i) {
    var f = F[i], t = TEILE[f.teil];
    thema.textContent = t.titel;
    return h("div.kopf",
      h("span.nr", (TEILE.length > 1 ? "Teil " + (f.teil + 1) + " · " : "") + "Frage " + (f.nr + 1) + " von " + t.fragen.length),
      h("div.fort", t.fragen.map(function (_, k) {
        return h("span" + (k < f.nr ? ".ok" : k === f.nr ? ".jetzt" : ""));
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
    var letzteImTeil = f.nr === TEILE[f.teil].fragen.length - 1;
    put(main,
      kopf(i),
      h("div.urteil" + (ok ? ".gut" : ".schlecht"), ok ? "Richtig!" : mehr ? "Nicht ganz." : "Leider falsch."),
      h("h2.frage.klein", f.q),
      h("div.opts" + (rf ? ".zwei" : ""), opts),
      h("p.erkl", f.e),
      h("button.haupt", { onclick: function () { showing = null; render(); } }, letzteImTeil ? "Zum Ergebnis" : "Weiter"));
  }

  /* Ergebnis von Teil ti; gibt es einen weiteren Teil, wird er hier freigeschaltet */
  function ende(ti) {
    var t = TEILE[ti], n = punkte(ti), max = t.fragen.length;
    var satz = n === max ? "Alles richtig, ausgezeichnet!" :
      n >= max - 1 ? "Sehr gut!" : n >= 3 ? "Gut gemacht." : "Danke fürs Mitmachen!";
    var weiter = TEILE[ti + 1];
    thema.textContent = t.titel;
    put(main,
      h("div.ende",
        h("p.klein", (TEILE.length > 1 ? "Teil " + (ti + 1) + ": " : "") + t.titel),
        h("div.punkte", h("strong", n), " von " + max),
        h("p.satz", satz),
        weiter ? h("div.frei",
          h("span.schloss", { "aria-hidden": "true" }, "🔓"),
          h("div",
            h("strong", "Teil " + (ti + 2) + " ist freigeschaltet"),
            h("span", weiter.titel + " · " + weiter.fragen.length + " Fragen"))) : null,
        weiter ? h("button.haupt", { onclick: function () {
          if (S.offen.indexOf(ti + 1) < 0) S.offen.push(ti + 1);
          save(); render();
        } }, "Weiter zu Teil " + (ti + 2)) : null,
        !weiter && TEILE.length > 1 ? h("div.gesamt",
          TEILE.map(function (tt, k) {
            return h("div", h("span", "Teil " + (k + 1) + ": " + tt.titel), h("strong", punkte(k) + " / " + tt.fragen.length));
          })) : null,
        h("ol.liste", t.fragen.map(function (f, k) {
          var ok = L.richtig(f, S.a[t.start + k + 1]);
          return h("li" + (ok ? ".gut" : ".schlecht"), h("span.zeichen", ok ? "✓" : "✗"), h("span", f.q));
        })),
        weiter ? null : h("p.hinweis", "Deine Antworten sind anonym in die Auswertung eingeflossen.")));
  }

  render();
})();
