# Lumio Technik auf dem Raspberry Pi aktualisieren

Für den bisherigen Checkout `~/learningapp-technik` mit Basis
`31f194fadb662cf9a7d653b8edc942d8a7cd70fd` und den Dienst
`lumio-technik.service` unter dem Konto `pi`. Erst nach Wiederherstellung
des SSH-Zugangs und erneuter Bestätigung des Hosts ausführen. Die ältere
[Übergabenotiz](RASPBERRY-PI-HANDOVER.md) beschreibt die Vorgängerarchitektur.
Für Dienst und Migrationen gilt das aktuelle `pi/server.mjs`.

## Vorbereitungen

1. Mit dem bekannten SSH-Hostschlüssel anmelden. Host, Checkout-Commit,
   sauberen Git-Status, Dienstzustand, ExecStart und die aktive Datenbank
   anhand der bestehenden Service-Konfiguration prüfen. Bei Abweichungen
   zuerst die tatsächliche Basis klären. Geheimnisse aus der Konfiguration
   weder ausgeben noch übertragen.
2. Den lokal getesteten Commit per Git-Bundle bereitstellen. Am Ziel Bundle
   und Commit-ID verifizieren. Node 22 oder neuer verwenden. Build und
   synthetische Tests im Staging durchführen.
3. Ein Wartungsfenster einplanen. Ein privates Sicherungsverzeichnis
   ausserhalb des Checkouts mit Modus 0700 anlegen. Basis-Commit
   dokumentieren. Konfiguration, effektive Unit samt Drop-ins und
   bestehende Medien lokal sichern. Den tatsächlichen Medienpfad aus
   `pi/server.mjs` und der aktiven Datenbankkonfiguration ableiten.
4. Den Dienst anhalten. Mit SQLite Backup API eine konsistente Kopie der
   aktiven Datenbank erstellen und die Kopie mit `PRAGMA integrity_check`
   prüfen. Keine reine Kopie der SQLite-Hauptdatei bei laufendem WAL
   verwenden. Den Sicherungsstand, die Dateirechte und den benötigten
   Plattenplatz verifizieren. Eine unabhängige Kopie des Backups als
   Probe wiederherstellen und auf Konsistenz prüfen.

## Installation und Kontrolle

- Den neuen Commit mit Fast-Forward übernehmen und mit
  `node scripts/build-worker.mjs --pi` bauen. Der Dienst führt beim Start
  die additiven SQLite-Migrationen 0011 bis 0013 aus.
- Diensteinheit und Konfiguration beibehalten. Den Dienst starten,
  Aktivzustand, Logs, HTTP-Antwort und angewandte Migrationen prüfen.
  Mit einem dafür vorgesehenen synthetischen Testkonto über die
  bestehende Anmeldung prüfen, dass Lernpfad, Methoden-FAQ und Abgaben
  erreichbar sind. Echte Studierendenkonten und Lernstände dabei nicht
  verändern.
- Freitext und Drag-&-Drop erscheinen im Editor unter
  **Inhalte verwalten → Wissenscheck → Aufgabenformat**. Lehrpersonen sehen
  **Methoden-FAQ** und **Abgaben** im Menü. Nur automatische Aufgaben
  werden in Duellen verwendet.

## Rollback

Wenn Dienststart, Datenbankmigration oder Zugriffsprüfung scheitern, den
Dienst sofort wieder anhalten. Den fehlgeschlagenen Stand privat sichern.
Den Checkout auf den dokumentierten Basis-Commit zurücksetzen und dessen
Pi-Build neu erzeugen. Die aktive SQLite-Datenbank mitsamt dazugehörigen
WAL-/SHM-Dateien zur Seite legen, die geprüfte Sicherung an den aktiven
Pfad zurückkopieren und Eigentümer und Rechte prüfen. Falls erforderlich,
gesicherte Konfiguration und Medien wiederherstellen. Anschliessend den
alten Dienst starten und Erreichbarkeit, Anmeldung und Lernpfade prüfen.
Die Sicherung bis zur Abnahme aufbewahren. Ein Restore nach Wiederaufnahme
des Betriebs setzt die seit dem Backup erfolgten Schreibvorgänge zurück.
