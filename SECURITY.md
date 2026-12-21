# Sicherheit

## Unterstützte Versionen

Es wird immer nur die neueste veröffentlichte Version unterstützt.

## Schwachstelle melden

Bitte **nicht** öffentlich als Issue melden. Nutze stattdessen den privaten Weg:

1. Auf GitHub im Repository unter **Security → Report a vulnerability**
   (GitHub Security Advisories) eine Meldung erstellen.
2. Beschreibe Auswirkungen, Schritte zum Nachstellen und betroffene Version.
3. Du erhältst innerhalb weniger Tage eine Rückmeldung.

## Hinweise zum Datenumgang

- Die Karte läuft vollständig im Browser und spricht ausschließlich über die
  bestehende Home-Assistant-Verbindung mit Home Assistant
  (`webuntis.get_rest_timetable`, `calendar.get_events`).
- Es gibt keine externen Server, kein Tracking und keine Telemetrie.
- Stundenplan- und Kalenderdaten werden nur im `localStorage` des Browsers
  zwischengespeichert (maximal 21 Tage bzw. 80 Einträge).
- Konfigurationen enthalten WebUntis-Geräte-IDs; bitte teile sie nicht
  ungeprüft in Issues.
