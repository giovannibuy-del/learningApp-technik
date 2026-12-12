# Lumio Technik auf dem Raspberry Pi

Die eigenständige Lernversion verbindet HTML-Struktur und -Semantik mit der
Temperaturüberwachung eines Technikraums. Der Kurs **Webtechnologie · 5. Tag**
enthält die vier Exit-Ticket-Fragen aus dem [Notion-Unterrichtsentwurf](https://app.notion.com/p/42e39bc5a3ab80d2b068ec07a13883b7)
als Multiple-Choice-Fragen und ergänzt sie um das HTML-Grundgerüst und
semantische Bereiche. Der Kurs **Elektrotechnik · Messkette im Technikraum**
behandelt Messwertalter, NTC-Spannungsteiler, 4–20-mA-Skalierung und Hysterese.
Messwerte und Grenzwerte sind Übungsdaten. Ein realer Analogfühler würde einen
externen ADC und eine zum Eingang passende Messschaltung erfordern.

## Technische Umsetzung

Node.js stellt die HTTPS-Verbindung bereit und reicht jede Anfrage nach lokaler
Anmeldung an die bestehende App-Logik weiter. Der Server setzt die Identität
anhand des geprüften Zugangsschlüssels selbst. Dadurch basieren Berechtigungen
für Assets, Lerninhalte und API auf derselben Identität. Zugangsschlüssel
haben 256 Bit Zufallsentropie und werden serverseitig als SHA-256-Hashes
gespeichert. Die App-Rollen und Gruppenzuordnungen werden in SQLite geprüft.

SQLite nutzt dieselben Migrationen wie D1 und legt Kurse und Lernfortschritt
auf dem Pi ab. Schreibserien laufen in Transaktionen. Der lokale Server
bearbeitet Worker-Anfragen nacheinander, damit parallele Änderungen am
Fortschritt konsistent bleiben. Die Technikkurse werden beim ersten Zugriff
auf eine leere Datenbank eingerichtet. Der Pi startet mit einer eigenen
Datenbank. Ein Transfer produktiver D1-Daten wäre ein separater Migrationsschritt.

## Installation

Voraussetzungen sind Raspberry Pi OS mit systemd, Node.js 22.13 oder neuer,
OpenSSL und ein freier Port 8443. Die Befehle im geklonten Repository als
vorgesehener Dienstbenutzer ausführen.

```sh
./pi/install.sh 192.168.1.202 admin@example.test
```

Die Admin-E-Mail durch die gewünschte Adresse ersetzen. Die App ist danach
unter `https://192.168.1.202:8443` erreichbar. Das Setup erzeugt ein lokales
Zertifikat mit der Pi-IP als SAN. Den ausgegebenen SHA-256-Fingerabdruck prüfen
und das Zertifikat auf den vorgesehenen Browsergeräten als vertrauenswürdig
einrichten oder ein bereits vertrauenswürdiges Zertifikat im Server-Setup
hinterlegen. Für die Anmeldung die Admin-E-Mail und den lokalen Schlüssel
verwenden. Den Schlüssel aus `~/.config/lumio-technik/initial-owner-token`
sicher ablegen und diese Klartextdatei danach entfernen. Für einen Dienststart
vor der ersten Anmeldung `sudo loginctl enable-linger pi` ausführen.

Weitere Benutzer zuerst mit Gruppe im App-Adminbereich anlegen und die Kurse
für diese Gruppe freigeben. Danach ihren Schlüssel erzeugen und den Dienst neu
starten, damit er die aktualisierte Datei einliest.

```sh
node pi/credentials.mjs ~/.config/lumio-technik/credentials.jsonl person@example.test
systemctl --user restart lumio-technik
```

Ein neuer Schlüssel für dieselbe E-Mail ersetzt den vorherigen beim nächsten
Dienststart. Die SQLite-Datei unter `~/.local/share/lumio-technik/lumio.sqlite`
mit der SQLite-Backup-Funktion sichern oder den Dienst für eine konsistente
Dateisicherung anhalten. Zertifikat, Schlüssel und Zugangsdaten liegen unter
`~/.config/lumio-technik`.

```sh
systemctl --user status lumio-technik
journalctl --user -u lumio-technik -n 30
```

## HTML-Training BZ03

Die zehn HTML-Lernpfade enthalten je fünf Aufgaben. Die Vorlage
[«BZ03 · 27.11.2026»](https://app.notion.com/p/42539bc5a3ab8097a709c137d2a1d5bf)
liefert die 18 Aufgaben H1–H13 und F1–F5. Die übrigen 32 Übungen ergänzen sie
mit Anwendungsfragen, Richtig/Falsch-Aufgaben und Lückentexten. Der Editor kann
zwischen Lückentext und Auswahl mit zwei bis fünf Antwortmöglichkeiten wechseln.

Das Update ergänzt die neuen Lernpfade einmalig mit festen IDs. Bestehende
Kurse, persönliche Fortschritte und Gruppenfreigaben bleiben erhalten. Admins
können die zusätzlichen HTML-Lernpfade unter «Benutzer & Gruppen» freigeben.

## Bonusspiele nach dem Lernpfad

Wenn die letzte offene Frage richtig beantwortet ist, startet das gewählte
Bonusspiel im Fragenbereich. Die Quizwertung ist bereits gespeichert.
Ein Spiel lässt sich überspringen, wiederholen oder über den festen Footer
verlassen. Die Spielzeit ist auf höchstens 300 Sekunden begrenzt.

Unter «Inhalte verwalten» kann pro Lernpfad ein Spiel oder «Kein Spiel»
gespeichert werden. Ohne eigene Einstellung startet «Schaltung schliessen».
Für «Schaltung schliessen», «Tag-Stack», «Widerstands-Code» und «DOM-Debugger»
gibt es Standardlevels. Über «Beispiel einsetzen» lassen sich die Leveldaten
als Vorlage öffnen, ändern und um zusätzliche Einträge ergänzen. Pro
Konfiguration sind bis zu zwölf Levels möglich. Ohne eigene Leveldaten
verwendet die App die Standardlevels des gewählten Spiels.

Mit «Spiel testen» startet ein Testlauf mit den aktuellen Eingaben aus dem
Editor. Er ist auch vor dem Speichern oder Abschliessen des Lernpfads möglich
und beeinflusst keine persönlichen Lernfortschritte.

## Cloudflare Access

Der Pi kann zusätzlich zum lokalen HTTPS-Zugang einen HTTP-Listener für
`cloudflared` auf `127.0.0.1` starten. Beide Zugänge nutzen dieselbe
SQLite-Datenbank. Der Tunnel-Listener prüft die Cloudflare-Signatur, die
Gültigkeit, den Team-Aussteller und die App-Audience des Access-Tokens.

Für die Inbetriebnahme zuerst eine Cloudflare-Access-Anwendung für den
gewünschten Hostnamen anlegen und One-time PIN sowie die zugelassenen Adressen
konfigurieren. Danach die Tunnel-Anwendung auf
`http://127.0.0.1:8080` richten und «Protect with Access» aktivieren.
Die Route übernimmt den öffentlichen Hostnamen als HTTP-Host-Header.

In `~/.config/lumio-technik/server.env` ergänzen:

```ini
LUMIO_ACCESS_ORIGIN=https://lernen.example.test
LUMIO_ACCESS_ISSUER=https://team.cloudflareaccess.com
LUMIO_ACCESS_AUD=<Audience-Tag der Access-Anwendung>
LUMIO_ACCESS_OWNER_EMAIL=<freigegebene Admin-Mailadresse>
LUMIO_ACCESS_PORT=8080
```

Die signierte Admin-Adresse wird auf das bestehende lokale Eigentümerkonto
abgebildet. Andere Lernende brauchen einen Benutzer-Eintrag mit derselben
E-Mail-Adresse in Lumio sowie die gewünschte Gruppenfreigabe. Ein zusätzlicher
lokaler Zugangsschlüssel ist für den Cloudflare-Zugang nicht erforderlich.

## Kurszugang ohne E-Mail

Der optionale Kurs-Host stellt eine eigene Lumio-Anmeldeseite bereit. Setze
`LUMIO_STUDENT_ORIGIN` auf seine öffentliche HTTPS-Adresse und
`LUMIO_STUDENT_PORT` auf den Loopback-Port (Standard 8081). Auf Cloudflare
zeigt nur die Route des Kurs-Hosts auf diesen Port. Der bestehende Admin-Host
nutzt weiterhin seine eigene Cloudflare-Access-Regel und seinen eigenen Port.

Nach dem Neustart kann `pi/provision-students.mjs` eine neue Gruppe anlegen
und allen Mitgliedern die vorhandenen HTML-Lernpfade zuordnen. Das Skript
liest die Namen zeilenweise von stdin und gibt die persönlichen Codes einmal
aus. Die Ausgabe als private Datei ablegen und jeden Code einzeln ausgeben.
Lumio speichert Hashes der Codes. Interne Adressen unter `student.lumio.invalid`
dienen nur als Datenbankschlüssel. Ein Nutzer lässt sich unter «Benutzer &
Gruppen» deaktivieren. Die Sperre gilt für neue und bestehende Sitzungen.

### Einmalcode per E-Mail

Hinterlege unter «Benutzer & Gruppen» im gemeinsamen Benutzerformular für
«Mit Lumio-Code» eine E-Mail-Adresse beim Kurskonto. Der dauerhafte Lumio-Code
bleibt verwendbar.

Für den Versand braucht der Pi ein eingerichtetes sendmail-kompatibles
Mailprogramm und die Variable `LUMIO_MAIL_FROM` mit einer freigegebenen
Absenderadresse in der Datei `~/.config/lumio-technik/server.env`.
`LUMIO_SENDMAIL` kann den absoluten Pfad zu einem anderen kompatiblen
Programm setzen. Der Standardpfad ist `/usr/sbin/sendmail`. Nach dem Neustart
des Dienstes erscheint «Code per E-Mail anfordern» beim Kurslogin.


#### Cloudflare Email Sending

Für Cloudflare Email Sending wird auf dem Raspberry Pi kein lokales Mailprogramm benötigt.
Aktiviere die Absenderdomain in Cloudflare unter **Compute → Email Service → Email Sending**
und hinterlege in der geschützten `server.env` des Lumio-Dienstes:

```ini
LUMIO_MAIL_FROM=lumio@giovannibuy.gripe
LUMIO_CF_MAIL_ACCOUNT_ID=<Cloudflare-Konto-ID>
LUMIO_CF_MAIL_API_TOKEN=<Token für Email Sending>
```

Der Token benötigt für das betreffende Konto **Email Sending: Edit**. Mit Workers Free
sind bestätigte Zieladressen möglich. Für andere Empfängeradressen ist Workers Paid erforderlich.
Starte anschliessend den Dienst mit `systemctl --user restart lumio-technik` neu.
