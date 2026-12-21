# Changelog

Alle nennenswerten Änderungen an diesem Projekt werden in dieser Datei
festgehalten. Das Format orientiert sich an
[Keep a Changelog](https://keepachangelog.com/de/1.1.0/), die Versionierung an
[Semantic Versioning](https://semver.org/lang/de/).

## [1.2.0] – 2026-12-21

### Hinzugefügt

- **Detail-Popup pro Stunde (touch-freundlich)**: Tippen/Klicken auf einen
  Block oder Listeneintrag öffnet einen nativen Dialog mit Zeitraum, Dauer,
  Schulstunden, Lehrkraft/Raum (inkl. Originalen), Status, Änderungsgründen,
  Notizen aus WebUntis sowie Prüfungsquelle, Konfidenz und Nachweisen. Der
  Dialog schließt per Knopf, Tipp auf den Hintergrund oder Escape; auf
  Smartphones erscheint er als Bottom-Sheet mit großen Touch-Zielen.
- **Schnellere Anzeige**: Stundenplan und Kalendermitteilungen werden jetzt
  unabhängig voneinander geladen. Der Stundenplan erscheint, sobald er da ist,
  ohne auf langsame Kalenderabfragen zu warten; die Mitteilungen werden
  nachgereicht. Fehlgeschlagene Quellen werden weiterhin getrennt mit
  exponentiellem Backoff erneut versucht.

### Geändert

- Projekt umbenannt zu **WebUntis Timetable Card** (`webuntis-timetable-card`);
  die Karte ist als `custom:webuntis-timetable-card` registriert.
- Beispieldaten, Tests und Dokumentation enthalten nur noch fiktive Namen,
  Räume und Geräte-IDs.

## [1.1.0] – 2026-12-20

### Hinzugefügt

- **Standard-Ansicht wählbar**: `display.default_layout` (`auto` | `timeline` |
  `agenda`) bzw. das Feld „Standard-Ansicht“ im visuellen Editor legt fest, ob
  die Karte beim Öffnen den Zeitplan oder die Listenansicht zeigt. `auto`
  behält das bisherige Verhalten (Smartphone: Liste, sonst Zeitplan) bei; die
  Ansichts-Schaltfläche im Kopfbereich überschreibt die Auswahl jederzeit für
  die laufende Sitzung.

## [1.0.0] – 2026-12-20

Erste vollständige Version der `webuntis-timetable-card`.

### Hinzugefügt

- **Lovelace-Karte** (`custom:webuntis-timetable-card`) mit gemeinsamer
  Zeitachse für mehrere Kinder, 5 Schultagen (Mo–Fr), Wochennavigation
  (`‹`/`›`), „Heute“-Button, Kalenderwoche und Datumsbereich.
- **Stundenplanänderungen**: getrennte Erkennung von Vertretung,
  Stundenentfall, reiner Raumänderung („Raumwechsel“), Zeit-, Fach- und
  Lehrkraftänderung sowie Zusatzstunden; Originale werden nur angezeigt, wenn
  WebUntis sie mitliefert. Statusfarben und Abzeichen mit erklärenden Tooltips.
- **Prüfungserkennung**: bestätigte WebUntis-Prüfungen (`EXAM`), verdächtige
  Stichwörter (Deutsch/Englisch, konfigurierbare Konfidenz und Schwelle) sowie
  Kalendertermine, die nur bei eindeutiger Zuordnung als Prüfungsverdacht
  verwendet werden. Nicht zuordenbare Termine erscheinen als „Termine ohne
  Fach“ in der Kopfzeile.
- **Zeitachsen-Layout**: dynamische Zeitspanne (10 min Rand, 15-min-Raster,
  Fallback 07:30–13:30), optional fester Zeitraum über
  `display.start_time`/`display.end_time` (wird bei Bedarf erweitert),
  sichtbare Lücken, Überlappungsspuren, Schulschluss, Blocknummern und
  hervorgehobene laufende Stunde inklusive Fortschrittsbalken.
- **Kopfzeile pro Kind**: Avatar, Akzentfarbe, „Jetzt: …“/„Als Nächstes: …“,
  Schulschluss, Anzahl aktiver Stunden und Änderungen, Prüfungs- und
  Termin-Badges, letzter erfolgreicher Abruf mit Veraltet-Hinweis.
- **Tagesleiste mit Statuspunkten** für Prüfung (bestätigt/vermutet),
  Änderungen, Ferien und Ladefehler.
- **Mobile Listenansicht (Agenda)**: unter ca. 640 px standardmäßig aktiv,
  chronologische Einträge pro Kind mit „Jetzt“/„Als Nächstes“-Markierung;
  jederzeit manuell zwischen Liste und Zeitachse umschaltbar.
- **Bedienung**: Tastatur (`←`/`→` für Tage, `Bild↑`/`Bild↓` für Wochen),
  Wischgesten auf Touch-Geräten, klebende Tagesleiste beim Scrollen.
- **Cache pro Kind**: getrennte TTLs für Stundenplan und Mitteilungen,
  In-Flight-Deduplizierung, Hintergrundaktualisierung, Persistenz in
  `localStorage` mit Bereinigung (max. 21 Tage, max. 80 Einträge),
  Weiterverwendung veralteter Daten bei Fehlern und Fehlerisolierung pro Kind.
- **Wiederholversuche**: exponentielles Backoff mit Jitter (5 s bis 120 s),
  manueller Abruf und „Erneut versuchen“ umgehen das Warteintervall.
- **Verbindungsstatus**: Offline-Banner bei getrennter HA-Verbindung, kein
  API-Aufruf im Offline-Zustand, automatische Aktualisierung nach dem
  Wiederverbinden; verständliche deutsche Fehlermeldungen mit Originaltext.
- **Visueller Editor**: Titel, Kinder hinzufügen/entfernen/sortieren, Name,
  Geräte-ID mit Formatprüfung, Avatar, Akzentfarbe, Mitteilungskalender mit
  Entitätsvorschlägen, Anzeigeoptionen inklusive festem Zeitraum,
  Prüfungserkennung, Cache, Statusfarben (einzeln/global zurücksetzbar) und
  Design.
- **Design & Barrierefreiheit**: eigenes Dunkel-/Hell-Theme, Hoher Kontrast,
  Kompaktmodus, Fokusringe, `aria-label`, `aria-live`-Statusmeldungen,
  `prefers-reduced-motion`.
- **Qualitätssicherung**: 238 Tests in 13 Dateien (Unit-, Integrations- und
  DOM-Tests mit happy-dom), Coverage-Schwellenwerte, strenge
  TypeScript-Prüfung, Vite-Build nach `dist/webuntis-timetable-card.js`,
  GitHub-Actions-CI.
