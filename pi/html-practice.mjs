import { readFileSync } from 'node:fs';

const notion = JSON.parse(readFileSync(new URL('notion-html.json', import.meta.url), 'utf8'));
const lesson = (title, question, answers, correct, explanation, format) => ({
  title, question, answers, correct, explanation, format,
});
const fill = (title, question, answers, explanation) => lesson(title, question, answers, 0, explanation, 'fill');
const choice = (title, question, answers, correct, explanation) => lesson(title, question, answers, correct, explanation);
const judge = (title, question, correct, explanation) => choice(title, question, ['Richtig', 'Falsch'], correct ? 0 : 1, explanation);

const paths = [
  ['grundgeruest', 'Dokument und Head', 'Sprache, Zeichensatz, Dokumenttitel, Stylesheet und Standards-Modus.', [
    notion.H5, notion.H6, notion.H12,
    fill('Zeichensatz ergänzen', 'Ersetze ___ durch den Zeichensatz für Unicode.\n<meta charset="___">', ['UTF-8', 'utf-8'], 'UTF-8 ermöglicht die Darstellung von Zeichen wie «°», «µ» und «ä».'),
    fill('Doctype ergänzen', 'Ersetze ___ durch den fehlenden Teil.\n<!DOCTYPE ___>', ['html', 'HTML'], '<!DOCTYPE html> aktiviert in modernen Browsern den Standards-Modus.'),
  ]],
  ['semantik', 'Semantik und Verschachtelung', 'Überschriften bilden eine Hierarchie. Semantische Elemente beschreiben die Rolle des Inhalts.', [
    notion.H2, notion.H3,
    fill('Hauptinhalt kennzeichnen', 'Setze den Elementnamen für den Hauptinhalt ein.\n<___><h1>Sensorstatus</h1></___>', ['main', 'MAIN'], 'main kennzeichnet den dominanten Inhalt der Seite.'),
    judge('Überschrift und Schriftgrösse', 'Ein h2 ist semantisch immer eine Überschrift der zweiten Ebene, auch wenn ein Stylesheet seine Schriftgrösse verändert.', true, 'Die Überschriftenebene steckt im Element. CSS steuert seine Darstellung.'),
    choice('Navigation strukturieren', 'Welches Element eignet sich für die Hauptnavigation zu den Ansichten «Messwerte» und «Alarme»?', ['footer', 'nav', 'aside'], 1, 'nav kennzeichnet einen bedeutenden Navigationsblock.'),
  ]],
  ['links', 'Links und Sprungmarken', 'Linkziel, sichtbarer Linktext und Sprungmarken erfüllen unterschiedliche Aufgaben.', [
    notion.H1, notion.H11,
    fill('Relativen Link schreiben', 'Beide Dateien liegen im selben Ordner. Ersetze ___ durch den relativen Zielpfad ohne ./ am Anfang.\n<a href="___">Sensorstatus</a>\nZieldatei: status.html', ['status.html'], 'status.html wird relativ zum Ordner der aktuellen Datei aufgelöst.'),
    choice('Linktext verbessern', 'Welcher Linktext beschreibt das Ziel eines Links zu einem PDF-Messprotokoll am besten?', ['Hier klicken', 'Dokument', 'Messprotokoll herunterladen (PDF)'], 2, 'Ein beschreibender Linktext macht das Ziel verständlich, auch wenn der Link isoliert vorgelesen wird.'),
    judge('Sprungmarke mit Punkt', 'Der Wert href=".alarm" springt zum Element mit id="alarm".', false, 'Ein Fragment beginnt mit #. Der passende Wert ist #alarm.'),
  ]],
  ['bilder', 'Bilder, Pfade und Alt-Texte', 'Bilder benötigen einen auflösbaren Quellpfad. Der Alternativtext hängt vom Zweck des Bildes ab.', [
    notion.H7, notion.H8,
    fill('Bildquelle ergänzen', 'Welches Attribut setzt hier den Pfad zum Bild?\n<img ___="sensor.png" alt="Temperaturfühler">', ['src', 'SRC'], 'src gibt die Adresse der Bildressource an.'),
    choice('Dekorative Grafik', 'Eine reine Zierlinie liefert keine Information und ist kein Link. Welches alt-Attribut passt zur Grafik?', ['alt="Grafik"', 'alt=""', 'alt="linie.svg"'], 1, 'Der leere Alternativtext erlaubt es assistiven Technologien, die dekorative Grafik zu überspringen.'),
    fill('Bild beschriften', 'Ergänze den Elementnamen für die sichtbare Beschriftung der Abbildung.\n<figure><img src="sensor.png" alt="Fühlergehäuse"><___>Messstelle 3</___></figure>', ['figcaption', 'FIGCAPTION'], 'figcaption beschriftet die ganze figure sichtbar.'),
  ]],
  ['listen', 'Listen und Arbeitsschritte', 'Unterscheide Reihenfolgen, gleichwertige Einträge sowie Begriffe und Beschreibungen.', [
    notion.H4,
    fill('Materialliste ergänzen', 'Die Reihenfolge spielt keine Rolle. Ersetze ___ durch den passenden Listen-Elementnamen.\n<___><li>Messleitung</li><li>Sensor</li></___>', ['ul', 'UL'], 'ul kennzeichnet eine ungeordnete Liste.'),
    fill('Listeneintrag ergänzen', 'Welches Element fehlt in dieser Liste?\n<ol><___>Spannung prüfen</___></ol>', ['li', 'LI'], 'li steht für einen einzelnen Listeneintrag.'),
    choice('Begriff und Erklärung', 'Welches Element enthält eine Liste aus Fachbegriffen und ihren Beschreibungen?', ['ol', 'dl', 'nav'], 1, 'dl gruppiert Namen oder Begriffe (dt) mit Beschreibungen (dd).'),
    choice('Unterliste platzieren', 'Wo steht eine Unterliste, die zum Listeneintrag «Verdrahtung» gehört?', ['Im zugehörigen li', 'Direkt nach der gesamten übergeordneten Liste', 'Als direktes Kind neben den li-Elementen'], 0, 'Die Unterliste gehört in das li, dessen Eintrag sie untergliedert.'),
  ]],
  ['tabellen', 'Messwerttabellen und DOM', 'Eine Tabelle verknüpft Datenzellen, Tabellenköpfe und Beschriftung. Der Browser erzeugt daraus das DOM.', [
    notion.H9, notion.H13,
    fill('Tabelle benennen', 'Setze den Elementnamen für die Tabellenbeschriftung ein.\n<table><___>Messwerte Technikraum</___>…</table>', ['caption', 'CAPTION'], 'caption benennt die gesamte Tabelle.'),
    fill('Datenzelle einsetzen', 'Ergänze den Elementnamen für die Datenzelle.\n<tr><th scope="row">Sensor A</th><___>24 °C</___></tr>', ['td', 'TD'], 'td bezeichnet eine Datenzelle. Der Zeilenkopf steht in th.'),
    choice('Zeilenkopf zuordnen', 'Welches Attribut kennzeichnet «Sensor A» ausdrücklich als Kopf der aktuellen Zeile?', ['scope="col"', 'scope="row"', 'scope="table"'], 1, 'scope="row" ordnet die Kopfzelle den Datenzellen ihrer Zeile zu.'),
  ]],
  ['formulare-auswahl', 'Formulare und Eingabetypen', 'Wähle das passende Element für Pflichtfelder, eindeutige Auswahl und numerische Werte.', [
    notion.F1, notion.F5,
    fill('Eintrag in Auswahlliste ergänzen', 'Welches Element fehlt?\n<select name="raum"><___ value="r1">Raum 1</___></select>', ['option', 'OPTION'], 'option definiert einen Eintrag innerhalb von select.'),
    choice('Radiobuttons gruppieren', 'Zwei Radiobuttons im selben Formular sollen eine gemeinsame Auswahl bilden. Welche Eigenschaft müssen sie teilen?', ['Dieselbe id', 'Denselben value', 'Denselben name'], 2, 'Radiobuttons im selben Formular bilden bei gleichem name eine Gruppe. id bleibt für jedes Element eindeutig.'),
    fill('Schrittweite ergänzen', 'Ergänze das Attribut für Schritte von 0.5.\n<input type="number" min="0" max="100" ___="0.5">', ['step', 'STEP'], 'step definiert die zulässige Schrittweite.'),
  ]],
  ['formulare-daten', 'Labels und Formularübermittlung', 'Verknüpfe Feldbeschriftungen korrekt und bestimme Ziel, Methode sowie Name und Wert übertragener Daten.', [
    notion.F2, notion.F3, notion.F4,
    fill('Beschriftung verbinden', 'Ersetze ___ durch den passenden Wert.\n<label for="___">Messstelle</label>\n<input id="messstelle" name="sensor">', ['messstelle'], 'for verweist auf die ID messstelle. Der Übertragungsschlüssel lautet sensor.'),
    judge('GET und URL', 'Bei einem normalen HTML-Formular mit method="get" stehen die übertragenen Felder als Abfrageparameter in der Ziel-URL.', true, 'GET kodiert die Formulardaten als Query-String. Verwende hier nur harmlose Übungsdaten.'),
  ]],
  ['zeichen', 'Zeichenreferenzen und HTML-Syntax', 'Lies HTML als Quelltext und unterscheide Markup von den Zeichen, die im Browser sichtbar werden.', [
    notion.H10,
    fill('Ampersand maskieren', 'Schreibe die vollständige benannte HTML-Zeichenreferenz für das Zeichen & inklusive Abschlusszeichen.', ['&amp;'], '&amp; erzeugt im Text ein wörtliches &.'),
    fill('Kleiner-als-Zeichen anzeigen', 'Schreibe die vollständige benannte HTML-Zeichenreferenz für < inklusive Abschlusszeichen.', ['&lt;'], '&lt; erzeugt im Text ein wörtliches <, ohne einen Start-Tag einzuleiten.'),
    judge('Schliessender Bild-Tag', 'Zu jedem img-Start-Tag gehört zwingend ein </img>.', false, 'img ist ein Void-Element. HTML sieht dafür keinen End-Tag vor.'),
    choice('Kommentar erkennen', 'Welcher Ausschnitt ist ein HTML-Kommentar?', ['// Messstelle A', '/* Messstelle A */', '<!-- Messstelle A -->'], 2, 'HTML-Kommentare beginnen mit <!-- und enden mit -->.'),
  ]],
  ['transfer', 'Praxischeck Temperaturüberwachung', 'Wende die HTML-Grundlagen auf die Ansicht eines Technikraums an.', [
    fill('Numerisches Pflichtfeld', 'Setze das boolesche Attribut ein, das die normale Browserübermittlung bei leerem Feld verhindert.\n<input type="number" name="grenzwert" ___>', ['required', 'REQUIRED'], 'required verlangt einen Wert bei der normalen Browservalidierung.'),
    choice('Messwert und Einheit', 'Ein Datenwert lautet 22.5 °C. In der Tabelle sind «Messwert» und «Einheit» zwei Spalten. Wie gehört der Wert in diese beiden Datenzellen?', ['<td>22.5</td><td>°C</td>', '<th>22.5 °C</th>', '<td colspan="2">22.5 °C</td>'], 0, 'Bei getrennten Spalten bekommt jede Angabe eine zugehörige Datenzelle.'),
    fill('Abschnitt verlinken', 'Ergänze den Zielwert zum vorhandenen Abschnitt.\n<a href="___">Grenzwert</a>\n<section id="grenzwert">…</section>', ['#grenzwert'], '#grenzwert ist das Fragment für das Element mit id="grenzwert".'),
    choice('HTML prüfen', 'Der Browser zeigt die Seite an. Welches Werkzeug prüft die HTML-Struktur auf Konformitätsfehler?', ['Farbauswahl des Browsers', 'Ein HTML-Validator', 'Das Dateisymbol im Explorer'], 1, 'Ein HTML-Validator meldet auch Fehler, die der Browser bei der Darstellung toleriert.'),
    judge('Serverprüfung', 'Weil ein Feld in HTML min, max und required hat, darf der Server den übermittelten Grenzwert ungeprüft übernehmen.', false, 'Die Browserprüfung verbessert die Eingabe. Der Server muss eingehende Daten trotzdem selbst prüfen.'),
  ]],
];

export const htmlPractice = paths.map(([id, title, content, tasks], i) => ({
  id: 'bz03-html-' + id,
  course: {
    title: 'HTML ' + String(i + 1).padStart(2, '0') + ' · ' + title,
    kind: 'html-practice',
    chapters: tasks.map(task => ({
      ...task,
      subtitle: task.title,
      content,
      minutes: 2,
    })),
  },
}));
