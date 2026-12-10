const paths = [
  ['grundlagen', 'Regeln und Einbindung', 'CSS-Regeln bestehen aus einem Selektor und einem Deklarationsblock. CSS kann im HTML stehen oder als eigene Datei eingebunden werden.', [
    ['Eigenschaft und Wert', 'Welcher Teil der Regel ist der Wert der Eigenschaft color?\np { color: teal; }', ['teal', 'color', 'p', '{ }'], 0, 'teal ist der Wert. color ist die Eigenschaft, p der Selektor.'],
    ['Deklaration ergänzen', 'Welches einzelne Zeichen fehlt zwischen Eigenschaft und Wert?\np { color ___ blue; }', [':'], 0, 'Ein Doppelpunkt trennt die Eigenschaft color vom Wert blue.', 'fill'],
    ['CSS-Kommentare', 'Wie schreibst du den Kommentar Test in einer CSS-Datei?', ['// Test', '<!-- Test -->', '/* Test */', '# Test'], 2, 'CSS-Kommentare beginnen mit /* und enden mit */.'],
    ['Externes Stylesheet', 'Welcher Wert fehlt beim rel-Attribut des link-Elements, das styles.css als Stylesheet einbindet?', ['stylesheet'], 0, 'Mit rel="stylesheet" erkennt der Browser die verlinkte Datei als Stylesheet.', 'fill'],
    ['Internes Stylesheet', 'Das style-Element im head-Bereich kann CSS-Regeln für das aktuelle HTML-Dokument enthalten.', ['Richtig', 'Falsch'], 0, 'Ein style-Element kann die Regeln direkt im Dokument aufnehmen.']
  ]],
  ['selektoren', 'Selektoren und Kaskade', 'CSS wählt Elemente über Selektoren aus. Bei konkurrierenden Regeln spielen unter anderem Spezifität und Reihenfolge eine Rolle.', [
    ['Klassenselektor', 'Ergänze das einzelne Zeichen vor warnung, um die Klasse warnung zu wählen.\n___warnung { color: red; }', ['.'], 0, 'Mit .warnung wählst du alle Elemente mit der Klasse warnung.', 'fill'],
    ['ID-Selektor', 'Welcher Selektor wählt das Element mit id="status"?', ['.status', 'status', '#status', '*status'], 2, 'Ein ID-Selektor beginnt mit einer Raute.'],
    ['Nachfahren auswählen', 'Welche Elemente erfasst diese Regel?\nnav a { color: green; }', ['Alle Links innerhalb eines nav-Elements', 'Nur direkte Kinder von nav', 'Alle nav-Elemente nach einem Link', 'Alle Links ausserhalb von nav'], 0, 'Das Leerzeichen steht für Nachfahren. Links dürfen auch tiefer verschachtelt sein.'],
    ['Spezifität vergleichen', 'Ein p-Element hat class="hinweis" und id="status". Welche Textfarbe gewinnt in diesem Stylesheet?\n#status { color: blue; }\n.hinweis { color: red; }\np { color: green; }', ['rot', 'blau', 'grün', 'Die Regeln heben sich auf.'], 1, 'Der ID-Selektor ist hier spezifischer als der Klassen- und der Elementselektor.'],
    ['Textfarbe erben', 'Ergänze die CSS-Eigenschaft. Ein Kind ohne eigene Regel für diese Eigenschaft erbt so die Textfarbe des Elternteils.\narticle { ___: purple; }', ['color'], 0, 'color wird standardmässig vererbt.', 'fill']
  ]],
  ['farben-text', 'Farben, Text und Einheiten', 'Textfarbe, Schrift und Grösse können separat gesetzt werden. Relative Einheiten haben je nach Einheit unterschiedliche Bezugsgrössen.', [
    ['Hex-Farben lesen', 'Welche Farbe setzt diese Regel?\np { color: #ff0000; }', ['Grün', 'Weiss', 'Schwarz', 'Rot'], 3, 'Die drei Hexadezimalpaare stehen für Rot, Grün und Blau. ff setzt den Rotanteil auf das Maximum.'],
    ['Schriftfamilie setzen', 'Ergänze die Eigenschaft für diese Liste von Ersatzschriften.\np { ___: Arial, Verdana, sans-serif; }', ['font-family'], 0, 'font-family enthält die Schriften in der Reihenfolge, in der der Browser sie ausprobiert.', 'fill'],
    ['Text ausrichten', 'Welcher Wert richtet den Text in der Mitte aus?\nh2 { text-align: ___; }', ['center'], 0, 'text-align: center zentriert den Text innerhalb des Elements.', 'fill'],
    ['em berechnen', 'Die Schriftgrösse des Elternelements beträgt 16 px. Welche Schriftgrösse erhält das p-Element?\np { font-size: 1.5em; }', ['8 px', '16 px', '24 px', '32 px'], 2, 'Bei font-size bezieht sich em auf die Schriftgrösse des Elternteils. 16 × 1,5 ergibt 24.'],
    ['Prozentwerte', 'Der umschliessende Inhaltsbereich ist 400 px breit. Wie breit wird der Inhaltsbereich der Karte?\n.karte { width: 50%; }', ['50 px', '100 px', '200 px', '400 px'], 2, 'Bei width beziehen sich die 50 % hier auf die Breite des umschliessenden Inhaltsbereichs.']
  ]],
  ['layout', 'Box-Modell und responsives Layout', 'Das Box-Modell unterscheidet Inhalt, Innenabstand, Rahmen und Aussenabstand. Media Queries passen Regeln an die Eigenschaften des Anzeigegeräts an.', [
    ['Innenabstand ergänzen', 'Welche Eigenschaft setzt den Abstand zwischen Inhalt und Rahmen?\n.karte { ___: 12px; }', ['padding'], 0, 'padding liegt innen zwischen Inhalt und Rahmen. margin liegt ausserhalb des Rahmens.', 'fill'],
    ['Boxbreite berechnen', 'Die Karte verwendet das Standard-Box-Modell content-box. Wie breit ist sie von Rahmenkante zu Rahmenkante?\n.karte {\n  width: 100px;\n  padding: 10px;\n  border: 2px solid black;\n}', ['100 px', '112 px', '120 px', '124 px'], 3, 'Für beide Seiten kommen je 10 px Innenabstand und 2 px Rahmen hinzu.'],
    ['Aussenabstand erkennen', 'margin bestimmt den Abstand ausserhalb des Rahmens.', ['Richtig', 'Falsch'], 0, 'margin definiert den Aussenabstand der Box.'],
    ['Media Query ergänzen', 'Ergänze das Schlüsselwort inklusive @, damit die Regel ab 700 px Viewportbreite greift.\n___ (min-width: 700px) {\n  .karte { width: 50%; }\n}', ['@media'], 0, '@media (min-width: 700px) enthält Regeln für Viewports ab 700 px Breite.', 'fill'],
    ['Bild vom Text umfliessen lassen', 'Welche Eigenschaft lässt das Bild links stehen und nachfolgenden Text daneben fliessen?\nimg { ___: left; }', ['float'], 0, 'float: left legt das Bild links ab und lässt Text daneben fliessen, falls genügend Platz vorhanden ist.', 'fill']
  ]]
];

export const cssPractice = paths.map(([id, title, content, tasks], index) => ({
  id: `p5-css-${id}`,
  course: {
    title: `CSS 0${index + 1} · ${title}`,
    kind: 'css-practice',
    chapters: tasks.map(([title, question, answers, correct, explanation, format], taskIndex) => ({
      title,
      subtitle: `CSS · Frage ${taskIndex + 1}`,
      content,
      minutes: 2,
      question,
      answers,
      correct,
      explanation,
      ...(format && { format })
    }))
  }
}));
