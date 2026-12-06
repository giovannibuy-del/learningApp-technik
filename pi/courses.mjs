function lesson(title, subtitle, content, question, answers, correct, explanation) {
  return { title, subtitle, content, question, answers, correct, explanation, minutes: 5 };
}

export default [
  {
    title: 'Webtechnologie · 5. Tag',
    chapters: [
      lesson('Das HTML-Grundgerüst', 'Technikraum – Temperaturüberwachung',
        'Lege eine index.html mit DOCTYPE, html lang="de", head und body an. Setze im head den Titel, UTF-8 und den Viewport. Schreibe die sichtbare Seitenüberschrift in den body.',
        'Wohin gehören der Dokumenttitel und die sichtbare Hauptüberschrift?',
        ['Beide in den body', 'title in den head, h1 in den body', 'h1 in den head, title in den body'], 1,
        'Der head enthält Metadaten wie den Dokumenttitel. Die h1 gliedert den sichtbaren Inhalt im body.'),
      lesson('Semantische Bereiche', 'Messwerte und Grenzwert',
        'Verwende header, nav, main und footer. Lege im main je eine section mit Überschrift für Messwerte und Grenzwert an. Liste Temperatur, Luftfeuchtigkeit und Luftdruck mit ul und li auf.',
        'Welches Element kennzeichnet den Hauptinhalt der Seite?',
        ['main', 'footer', 'nav'], 0,
        'main kennzeichnet den Hauptinhalt. nav kennzeichnet die Navigation.'),
      lesson('Messwerte als Tabelle', 'Exit-Ticket · Tabellenköpfe',
        'Erstelle die Tabelle «Messwerte Technikraum» mit caption und den Spalten Sensor, Messwert und Einheit. Verwende als Übungsdaten 22.5 °C, 48 % und 1013 hPa.',
        'Wofür setzt man <th> statt <td> ein?',
        ['Für besonders grosse Messwerte', 'Für die Tabellenbeschriftung', 'Für Zeilen- oder Spaltenüberschriften'], 2,
        'th kennzeichnet eine Kopfzelle. scope="col" ordnet einen Spaltenkopf den zugehörigen Datenzellen zu.'),
      lesson('Grenzwertformular', 'Exit-Ticket · Übertragung',
        'Verbinde jedes label über for mit der id des Feldes. Verwende required, ein Zahlenfeld von 0 bis 100 °C in 0.5-°C-Schritten und ein select für die Priorität. Teste die harmlose Demo mit method="get".',
        'Weshalb braucht ein Formularfeld ein name-Attribut?',
        ['Es wird zum Schlüssel, unter dem der Feldwert übertragen wird', 'Es legt automatisch den Eingabetyp fest', 'Es aktiviert die Pflichtfeldprüfung'], 0,
        'Der Browser verwendet name als Feldschlüssel. id verbindet das Feld über for mit seinem label.'),
      lesson('Quelltext und DOM', 'Exit-Ticket · Entwicklertools',
        'Öffne den Seitenquelltext und daneben den Elemente-Inspektor. Vergleiche die geschriebenen Tags mit der vom Browser aufgebauten Baumstruktur.',
        'Was unterscheidet Quelltext und DOM?',
        ['Beides ist dieselbe Zeichenfolge', 'Das DOM ist die vom Browser aus dem Quelltext aufgebaute Baumstruktur', 'Der Quelltext wird erst aus dem gerenderten DOM erzeugt'], 1,
        'Der Browser analysiert den Quelltext, baut daraus das DOM auf und kann dabei Elemente ergänzen. Skripte können das DOM später verändern.'),
      lesson('HTML validieren', 'Exit-Ticket · Fehler finden',
        'Prüfe deine index.html im W3C-Validator per Datei-Upload oder Direkteingabe. Dokumentiere Befund, Korrektur und Ergebnis.',
        'Welchen Fehler kann der Browser tolerieren, obwohl du ihn korrigieren solltest?',
        ['Ein korrekt gesetztes lang="de"', 'Eine caption innerhalb einer Tabelle', 'Ungültige Verschachtelung von Elementen'], 2,
        'Der HTML-Parser kann trotz ungültiger Verschachtelung ein DOM erzeugen. Eine sichtbare Seite allein belegt keine korrekte Struktur.')
    ]
  },
  {
    title: 'Elektrotechnik · Messkette im Technikraum',
    chapters: [
      lesson('Messkette', 'Vom Fühler zum Browser',
        'Ein Temperaturfühler liefert ein Signal. Eine Messschaltung und ein Wandler erfassen es. Die Software rechnet es in °C um und überträgt Messwert, Einheit und Zeitstempel an die Anzeige.',
        'Weshalb sollte die Anzeige den Zeitstempel ausgeben?',
        ['Damit die Aktualität des Messwerts beurteilt werden kann', 'Damit 22.5 °C genauer werden', 'Damit sich die Einheit automatisch ändert'], 0,
        'Ein älterer Messwert kann nach einem Kommunikationsausfall weiterhin plausibel aussehen. Der Zeitstempel zeigt sein Alter.'),
      lesson('Spannungsteiler', 'Analoger Sensor am Raspberry Pi',
        'Ein NTC gegen Masse und ein Festwiderstand zur Versorgung bilden einen Spannungsteiler. Der Raspberry Pi liest die Teilerspannung über einen passenden externen ADC ein. Spannung und Pegel müssen zu den Datenblättern der Komponenten passen.',
        'Wie ändert sich die Teilerspannung bei steigender Temperatur in dieser Schaltung?',
        ['Sie steigt', 'Sie sinkt', 'Sie bleibt gleich'], 1,
        'Beim NTC sinkt der Widerstand mit steigender Temperatur. Nach U = Uₛ · Rₙₜ꜀/(Rfest + Rₙₜ꜀) sinkt auch die Spannung gegen Masse.'),
      lesson('Stromschleife', '4–20 mA auf Temperatur abbilden',
        'Ein linearer Messumformer ordnet 4 mA dem Messbereichsanfang 0 °C und 20 mA dem Messbereichsende 100 °C zu. Die Mitte des Nutzbereichs liegt bei 12 mA.',
        'Welcher Temperatur entsprechen 12 mA?',
        ['12 °C', '60 °C', '50 °C'], 2,
        '(12 − 4) / (20 − 4) = 0.5. Das entspricht 50 % des Messbereichs, also 50 °C.'),
      lesson('Grenzwert mit Hysterese', 'Schalten bei 30 °C und 28 °C',
        'Ein Lüfter wird ab 30 °C eingeschaltet und bei 28 °C oder darunter ausgeschaltet. Zwischen diesen beiden Schwellen behält die Steuerung den letzten Zustand bei.',
        'Was passiert bei 29 °C, wenn der Lüfter zuvor bei 30 °C eingeschaltet wurde?',
        ['Er bleibt eingeschaltet', 'Er wird ausgeschaltet', 'Er schaltet periodisch ein und aus'], 0,
        'Die Ausschaltschwelle wurde noch nicht erreicht. Die Hysterese verhindert häufiges Umschalten bei kleinen Messwertschwankungen.')
    ]
  }
];
