/* Wissenscheck: Zervixinsuffizienz
 *
 * typ "wahl":  eine Antwort, c = Index der richtigen Antwort
 * typ "mehr":  mehrere Antworten, c = Liste der richtigen Indizes
 * e = Erklärung, die nach dem Antworten erscheint
 */
window.QUIZ = {
  titel: "Wissenscheck: Zervixinsuffizienz",
  fragen: [
    { typ: "wahl",
      q: "Was versteht man unter einer Zervixinsuffizienz?",
      o: [
        "Die Plazenta löst sich vorzeitig von der Gebärmutterwand.",
        "Der Gebärmutterhals öffnet sich vorzeitig und kann die Schwangerschaft nicht ausreichend halten.",
        "Der Muttermund bleibt während der Geburt vollständig geschlossen.",
        "Die Gebärmutter zieht sich während der Schwangerschaft zu stark zusammen."
      ], c: 1,
      e: "Bei einer Zervixinsuffizienz verkürzt und öffnet sich der Gebärmutterhals zu früh, meist im zweiten Trimenon. Das erhöht das Risiko für Spätabort und Frühgeburt." },

    { typ: "wahl",
      q: "Eine Zervixinsuffizienz kann dazu führen, dass sich der Gebärmutterhals vorzeitig und häufig ohne starke Schmerzen oder Wehen öffnet.",
      o: ["Richtig", "Falsch"], c: 0,
      e: "Typisch ist gerade die schmerzlose Eröffnung ohne spürbare Wehen. Deshalb wird sie oft erst spät bemerkt, zum Beispiel bei einer Kontrolle oder bei Druckgefühl und vermehrtem Ausfluss." },

    { typ: "mehr",
      q: "Welche Faktoren können das Risiko für eine Zervixinsuffizienz erhöhen?",
      o: [
        "Eine unkomplizierte Erkältung ohne weitere Beschwerden",
        "Frühere Verletzungen des Gebärmutterhalses bei einer Geburt",
        "Eine bekannte Bindegewebsschwäche",
        "Frühere Operationen am Gebärmutterhals, zum Beispiel eine Konisation"
      ], c: [1, 2, 3],
      e: "Risikofaktoren sind Verletzungen und Operationen an der Zervix (z. B. Konisation) sowie Bindegewebsschwächen. Eine einfache Erkältung spielt keine Rolle." },

    { typ: "wahl",
      q: "Was ist das Ziel einer Cerclage?",
      o: [
        "Die Gebärmutter dauerhaft zu entfernen.",
        "Die Wehentätigkeit gezielt auszulösen.",
        "Den Gebärmutterhals mit einer Naht mechanisch zu unterstützen und geschlossen zu halten.",
        "Die Plazenta an der Gebärmutterwand zu befestigen."
      ], c: 2,
      e: "Bei der Cerclage wird eine Naht um den Gebärmutterhals gelegt. Sie wird meist um die 37. SSW oder bei Wehenbeginn wieder entfernt." },

    { typ: "wahl",
      q: "Ein Gebärmutterhals von 25 mm oder weniger in der Schwangerschaft bedeutet automatisch, dass eine Zervixinsuffizienz vorliegt.",
      o: ["Richtig", "Falsch"], c: 1,
      e: "Eine Zervixlänge von 25 mm oder weniger ist ein wichtiger Risikohinweis für eine Frühgeburt, aber keine automatische Diagnose. Entscheidend sind auch Vorgeschichte, Schwangerschaftswoche und Befund." }
  ]
};
