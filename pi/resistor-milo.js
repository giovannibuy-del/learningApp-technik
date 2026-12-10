// Four bands: brown, black, red, gold = 1 kΩ ±5%.
const resistorMilo = [
  {
    id: 'breadboard',
    title: 'Breadboard',
    quips: [
      "Auf dem Breadboard heisst das Kabelmanagement noch «Prototyp».",
      "Wenn die LED schweigt, frage ich zuerst nach der Masse.",
      "Mein Lieblings-Commit: «Jumper um genau ein Loch verschoben.»",
      "Der Schaltplan war richtig. Ich war nur eine Reihe daneben."
    ],
    label: 'Milo steckt eine Schaltung auf dem Breadboard',
    prop: '<rect x="40" y="109" width="100" height="35" rx="7" fill="#e3edf4" stroke="#7899ac"/><path d="M48 117h84M48 136h84" stroke="#b85449" stroke-width="2"/><path d="M51 127h78" stroke="#7899ac" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 7"/><path d="M62 128v-21q0-7 7-7h15m20 0h16q7 0 7 7v21" fill="none" stroke="#007c81" stroke-width="3" stroke-linecap="round"/>'
  },
  {
    id: 'multimeter',
    title: 'Multimeter',
    quips: [
      "Andere haben Bauchgefühl. Ich habe einen Messbereich.",
      "Heute bin ich auf Durchgang. Kritik nehme ich trotzdem an.",
      "Bei 1 kΩ bin ich ganz bei mir. Plus/minus fünf Prozent.",
      "Eine Messung sagt mehr als drei «müsste eigentlich gehen»."
    ],
    label: 'Milo misst mit dem Multimeter rund ein Kiloohm',
    prop: '<rect x="54" y="102" width="72" height="45" rx="8" fill="#173b50" stroke="#7899ac"/><rect x="62" y="109" width="56" height="17" rx="3" fill="#b0ded5"/><text x="90" y="121" text-anchor="middle" fill="#102b41" font-size="10" font-weight="700">1.00 kΩ</text><circle cx="90" cy="136" r="5" fill="#f9ca78"/><path d="M59 133Q38 132 42 96m79 37q21-1 17-37" fill="none" stroke="#c35d50" stroke-width="2"/>'
  },
  {
    id: 'html',
    title: 'HTML-Check',
    quips: [
      "Mein Lieblings-Tag? Der, der auch wieder geschlossen wird.",
      "Der Browser ist geduldig. Der Validator führt Protokoll.",
      "«Funktioniert bei mir» ist kein HTML-Standard.",
      "Ein gutes <label> weiss, für wen es da ist."
    ],
    label: 'Milo prüft HTML im Terminal',
    prop: '<rect x="40" y="104" width="100" height="41" rx="6" fill="#102b41" stroke="#7899ac"/><path d="M41 113h98" stroke="#7899ac"/><circle cx="48" cy="109" r="1.5" fill="#f9ca78"/><text x="50" y="128" fill="#9fe3db" font-size="10">&lt;html&gt;</text><text x="50" y="139" fill="#d6eef2" font-size="8">✓ valide</text><rect class="resistor-activity-light" x="85" y="122" width="4" height="7" fill="#f9ca78"/>'
  },
  {
    id: 'oscilloscope',
    title: 'Oszilloskop',
    quips: [
      "Ein Rechtecksignal ist auch nur ein Takt mit klaren Kanten.",
      "Wenn die Kurve tanzt, war der Trigger vielleicht noch im Feierabend.",
      "Andere zählen Schafe. Ich zähle Flanken.",
      "Die Störung war nur kurz da. Das Oszilloskop hat sie trotzdem erwischt."
    ],
    label: 'Milo beobachtet ein Signal am Oszilloskop',
    prop: '<rect x="42" y="103" width="96" height="44" rx="7" fill="#173b50" stroke="#7899ac"/><rect x="49" y="109" width="67" height="30" rx="3" fill="#0b2638"/><path d="M55 124h56m-31-12v24" stroke="#476a7d" stroke-width=".6"/><path class="resistor-activity-light" d="M54 125h8v-8h12v16h12v-16h12v8h13" fill="none" stroke="#9fe3db" stroke-width="2"/><circle cx="127" cy="118" r="4" fill="#f9ca78"/><circle cx="127" cy="131" r="4" fill="#a0b9ca"/>'
  }
];

function resistorMiloMarkup(activity, decorative = false) {
  const label = decorative ? 'aria-hidden="true"' : `role="img" aria-label="${activity.label}"`;
  return `<svg class="milo-animation resistor-milo" data-activity="${activity.id}" ${label} viewBox="0 0 180 155" width="160" height="138">
    <g class="resistor-body">
      <path d="M42 67H14m124 0h28" fill="none" stroke="#66899d" stroke-width="5" stroke-linecap="round"/>
      <path d="M40 55q7-9 16-9l13 5h42l13-5q9 0 16 9v24q-7 9-16 9l-13-5H69l-13 5q-9 0-16-9z" fill="#eac490" stroke="#906c48" stroke-width="2"/>
      <path d="M54 47v40" stroke="#743e2a" stroke-width="7"/>
      <path d="M68 51v32" stroke="#232630" stroke-width="7"/>
      <path d="M83 51v32" stroke="#b84139" stroke-width="7"/>
      <path d="M126 47v40" stroke="#b78926" stroke-width="6"/>
      <path d="M96 63h.1m15 0h.1" stroke="#102b41" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M99 72q5 5 10 0" fill="none" stroke="#102b41" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M61 95q7 7 13 0m33 0q7 7 13 0" fill="none" stroke="#406278" stroke-width="2.5" stroke-linecap="round"/>
    </g>
    <g class="resistor-prop">${activity.prop}</g>
  </svg>`;
}
