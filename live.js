/* Verbindung über öffentliche MQTT-Broker (WebSocket).
 * Teilnehmende und Moderation verbinden sich mit BEIDEN Brokern und senden an beide.
 * So reicht ein einziger, fester Link (fester QR-Code), auch wenn ein Broker ausfällt.
 *
 * Topics (alle retained):
 *   <PREFIX>state            {round, t}         – aktuelle Runde, gesetzt von der Moderation
 *   <PREFIX>r/<round>/<pid>  {a: {1: 0, 3: [1,2]}} – Antworten eines Geräts
 * Es werden keine Namen oder Texte übertragen, nur Zahlen.
 */
(function () {
  var BROKERS = [
    "wss://broker.hivemq.com:8884/mqtt",
    "wss://test.mosquitto.org:8081/mqtt"
  ];
  // Nur zum Testen: ?broker=ws://127.0.0.1:9001 ersetzt die öffentlichen Broker
  var test = /[?&]broker=([^&]+)/.exec(location.search);
  if (test) BROKERS = [decodeURIComponent(test[1])];
  var PREFIX = "zq7k3m/zervix/";
  var URL = "https://dendak.github.io/zervix-quiz/";

  function rand(n) {
    var s = "", abc = "abcdefghjkmnpqrstuvwxyz23456789";
    for (var i = 0; i < n; i++) s += abc[Math.floor(Math.random() * abc.length)];
    return s;
  }

  /* Verbindet sich mit allen Brokern.
   * opts.subs: Liste von Topic-Filtern (ohne PREFIX)
   * opts.onMessage(topic ohne PREFIX, obj|null)
   * opts.onStatus(anzahlVerbunden) */
  function connect(opts) {
    var clients = [];
    var up = BROKERS.map(function () { return false; });
    var subs = (opts.subs || []).slice();
    function status() {
      if (opts.onStatus) opts.onStatus(up.filter(Boolean).length, BROKERS.length);
    }
    BROKERS.forEach(function (url, i) {
      var c = mqtt.connect(url, {
        clientId: "zq_" + rand(10),
        clean: true,
        connectTimeout: 8000,
        reconnectPeriod: 3000,
        keepalive: 30
      });
      clients.push(c);
      c.on("connect", function () {
        up[i] = true; status();
        subs.forEach(function (s) { c.subscribe(PREFIX + s, { qos: 1 }); });
      });
      c.on("close", function () { up[i] = false; status(); });
      c.on("offline", function () { up[i] = false; status(); });
      c.on("error", function () {});
      c.on("message", function (topic, payload) {
        var obj = null;
        var txt = payload ? payload.toString() : "";
        if (txt) { try { obj = JSON.parse(txt); } catch (e) { return; } }
        opts.onMessage(topic.slice(PREFIX.length), obj);
      });
    });
    status();
    return {
      send: function (topic, obj) {
        var body = obj === null ? "" : JSON.stringify(obj);
        clients.forEach(function (c) {
          c.publish(PREFIX + topic, body, { qos: 1, retain: true });
        });
      },
      subscribe: function (s) {
        subs.push(s);
        clients.forEach(function (c, i) { if (up[i]) c.subscribe(PREFIX + s, { qos: 1 }); });
      },
      unsubscribe: function (s) {
        subs = subs.filter(function (x) { return x !== s; });
        clients.forEach(function (c, i) { if (up[i]) c.unsubscribe(PREFIX + s); });
      }
    };
  }

  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || "null");
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }

  /* h("div.klasse", {attr}, kinder...) */
  function h(tag, attrs) {
    var p = tag.split("."), el = document.createElement(p[0] || "div");
    if (p.length > 1) el.className = p.slice(1).join(" ");
    var kids = Array.prototype.slice.call(arguments, 2);
    if (attrs != null && (typeof attrs !== "object" || attrs.nodeType || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "onclick") el.addEventListener("click", attrs[k]);
      else if (k === "text") el.textContent = attrs[k];
      else if (attrs[k] !== false && attrs[k] != null) el.setAttribute(k, attrs[k]);
    });
    add(el, kids);
    return el;
  }
  function add(el, kids) {
    kids.forEach(function (k) {
      if (k == null || k === false) return;
      if (Array.isArray(k)) return add(el, k);
      el.appendChild(k.nodeType ? k : document.createTextNode(String(k)));
    });
  }
  function put(el) {
    el.textContent = "";
    add(el, Array.prototype.slice.call(arguments, 1));
  }

  function richtig(f, v) {
    if (v == null) return false;
    if (f.typ === "mehr") {
      if (!Array.isArray(v) || v.length !== f.c.length) return false;
      return f.c.every(function (x) { return v.indexOf(x) >= 0; });
    }
    return v === f.c;
  }

  window.LIVE = { URL: URL, rand: rand, connect: connect, store: store, h: h, put: put, richtig: richtig };
})();
