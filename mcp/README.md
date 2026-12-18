# Lumio-Inhalte über MCP bearbeiten

Der MCP-Server läuft lokal auf dem Mac und spricht über HTTPS mit Lumio. Auf dem Lumio-Server braucht es für die Schnittstelle keinen zusätzlichen Dienst. Wähle nach dem Serverwechsel die neue Lumio-Adresse und starte den lokalen MCP-Client mit Node.js 20 oder neuer.

## Verbindung einrichten

- Verwende `node` und den absoluten Pfad zu `mcp/server.mjs` als Startbefehl in deinem MCP-Client. Der Transport ist stdio.
- Setze `LUMIO_URL` auf die HTTPS-Basisadresse. Für den lokalen Lumio-Zugang übergib `LUMIO_USER` und `LUMIO_PASSWORD` über die geschützte Umgebung des Clients. Alternativ akzeptiert `LUMIO_COOKIE` den vollständigen Cookie-Header einer bestehenden Lumio-Sitzung. Bei Ablauf muss er erneuert werden.
- Für die lokale HTTPS-Adresse des Raspberry Pi muss Node dem Serverzertifikat vertrauen. Hinterlege bei Bedarf das vom Serverbetreiber erhaltene Zertifikat über `NODE_EXTRA_CA_CERTS`. Speichere keine Zugangsdaten in Git.

## Lerninhalte bearbeiten

`search_courses` findet Lernpfade und Aufgabentitel. `read_chapter` lädt eine Aufgabe. Die Aufgabennummer beginnt bei 1. `preview_chapter` zeigt den bisherigen und den vorgeschlagenen Inhalt. Ohne Aufgabennummer hängt das Werkzeug eine neue Aufgabe an den Lernpfad an. Nach der Freigabe ruft der Assistent `apply_chapter` mit der Vorschau-ID auf. Die Freigabe erfolgt im MCP-Client bzw. im Gespräch. Lumio prüft beim Speichern die Inhaltsversion und die Berechtigungen erneut.

Admins bearbeiten alle Lernpfade. Klassenlehrpersonen bearbeiten die ihnen exklusiv zugeordneten Lernpfade. Bilder oder Videos können über vorhandene Medienreferenzen verwendet werden. Das Hochladen erfolgt über die Lumio-Oberfläche.

Beispiel für den Assistenten

> Suche HTML 01 und öffne Aufgabe 3. Vereinfache den Lerninhalt und ergänze ein HTML-Codebeispiel. Zeige mir zuerst die Vorschau und speichere nach meiner Freigabe.
