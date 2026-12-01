# Wissenscheck

Live-Quiz mit festem QR-Code, zum Beispiel für eine Folie in der Präsentation. Zwei Teile:

1. **Zervixinsuffizienz** (5 Fragen)
2. **Sectio caesarea (Kaiserschnitt)** (5 Fragen) – wird erst freigeschaltet, wenn Teil 1 beantwortet ist

- **Für Teilnehmende:** https://dendak.github.io/zervix-quiz/
- **Auswertung für die Vortragende:** https://dendak.github.io/zervix-quiz/ergebnisse.html
- **QR-Code für die Folie:** `qr-code.png` (1200 × 1200 px) oder `qr-code.svg`

Der QR-Code ändert sich nie. Er kann also einmal in die Präsentation eingefügt werden.

## Ablauf

1. Vor dem Vortrag `ergebnisse.html` öffnen (nicht im InPrivate-Fenster) und auf **Neue Runde** klicken (zweimal zur Bestätigung). Das löscht die Antworten von Proben.
2. In der Präsentation die Folie mit dem QR-Code zeigen. Alle scannen und beantworten die Fragen in ihrem Tempo; nach jeder Frage sehen sie, ob die Antwort richtig war, mit kurzer Erklärung.
3. Auf `ergebnisse.html` erscheinen die Antworten live. **Lösungen zeigen** (oder Taste L) markiert die richtigen Antworten.
4. Taste Q oder **QR-Code groß** zeigt den Code bildschirmfüllend.

## Technik

Statische Seite auf GitHub Pages. Die Antworten laufen über zwei öffentliche MQTT-Broker (HiveMQ und test.mosquitto.org, WebSocket über die Ports 8884 und 8081). Es werden nur Zahlen übertragen, keine Namen. Fällt die Verbindung aus, funktioniert das Quiz auf dem Handy trotzdem, nur die Auswertung bleibt leer.

- `fragen.js`: Teile, Fragen, Antworten, Erklärungen (Antwort-Nummern laufen über beide Teile: Teil 1 = 1–5, Teil 2 = 6–10)
- `index.html`, `quiz.js`: Seite für das Handy
- `ergebnisse.html`, `ergebnisse.js`: Auswertung
- `live.js`: Verbindung und Hilfsfunktionen
- `lib/`: mqtt.js 5.10.1 und qrcode-generator 1.4.4
