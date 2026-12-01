/* Wissenscheck in zwei Teilen. Teil 2 wird erst nach Teil 1 freigeschaltet.
 *
 * typ "wahl":  eine Antwort, c = Index der richtigen Antwort
 * typ "mehr":  mehrere Antworten, c = Liste der richtigen Indizes
 * e = Erklärung, die nach dem Antworten erscheint
 */
window.QUIZ = { teile: [
 {
  titel: "Zervixinsuffizienz",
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
 },
 {
  titel: "Sectio caesarea (Kaiserschnitt)",
  fragen: [
    { typ: "wahl",
      q: "Was versteht man unter einer Sectio caesarea?",
      o: [
        "Eine operative Entfernung der Gebärmutter",
        "Eine operative Entbindung des Kindes durch Eröffnung der Bauchdecke und Gebärmutter",
        "Eine natürliche Geburt mit Unterstützung durch eine Saugglocke",
        "Eine operative Entfernung der Plazenta"
      ], c: 1,
      e: "Bei der Sectio wird das Kind über einen Schnitt in Bauchdecke und Gebärmutter entbunden, meist mit einem queren Hautschnitt oberhalb der Symphyse (Pfannenstiel)." },

    { typ: "wahl",
      q: "Welche Anästhesie wird bei einer geplanten Sectio häufig bevorzugt?",
      o: ["Lokalanästhesie", "Vollnarkose", "Spinalanästhesie", "Keine Anästhesie"], c: 2,
      e: "Bei der Spinalanästhesie ist die Mutter wach und erlebt die Geburt mit. Gegenüber der Vollnarkose entfallen Risiken wie Aspiration und schwieriger Atemweg. Die Vollnarkose bleibt vor allem für Notfälle und Kontraindikationen." },

    { typ: "wahl",
      q: "Warum wird die schwangere Patientin während der Sectio häufig leicht nach links gelagert?",
      o: [
        "Um die Atmung des Kindes zu verbessern",
        "Um den Druck der Gebärmutter auf große mütterliche Blutgefäße zu vermindern",
        "Um die Operationsdauer zu verkürzen",
        "Um die Blutung an der Haut zu verhindern"
      ], c: 1,
      e: "In Rückenlage drückt die Gebärmutter auf die untere Hohlvene (Vena-cava-Kompressionssyndrom). Die leichte Linksneigung verhindert Blutdruckabfall bei der Mutter und Minderdurchblutung der Plazenta." },

    { typ: "mehr",
      q: "Welche Aufgaben hat die OTA während einer Sectio?",
      o: [
        "Instrumente steril und vorausschauend anreichen",
        "Zählkontrolle von Instrumenten und Materialien durchführen",
        "Das Neugeborene eigenständig medizinisch versorgen",
        "Sterilität und Materialbedarf im Blick behalten"
      ], c: [0, 1, 3],
      e: "Die OTA instrumentiert, führt die Zählkontrolle durch und achtet auf Sterilität und Material. Das Neugeborene versorgen Hebamme und Pädiatrie." },

    { typ: "wahl",
      q: "Welche Komplikation kann während oder nach einer Sectio auftreten?",
      o: ["Starke Blutung", "Verletzung der Harnblase", "Wundinfektion", "Alle"], c: 3,
      e: "Alle genannten sind möglich: starke Blutung (z. B. bei Uterusatonie), Verletzung der Harnblase und Wundinfektion. Dazu kommen unter anderem Thrombosen und Embolien." }
  ]
 }
]};

// Für Handys, die noch eine ältere, zwischengespeicherte Seite haben: alle Fragen als eine Liste
window.QUIZ.titel = "Wissenscheck";
window.QUIZ.fragen = window.QUIZ.teile.reduce(function (alle, t) { return alle.concat(t.fragen); }, []);
