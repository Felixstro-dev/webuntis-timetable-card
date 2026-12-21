# WebUntis Timetable Card

[![CI](https://github.com/Felixstro-dev/webuntis-timetable-card/actions/workflows/ci.yml/badge.svg)](https://github.com/Felixstro-dev/webuntis-timetable-card/actions/workflows/ci.yml)
[![HACS Custom](https://img.shields.io/badge/HACS-Custom-orange.svg)](https://hacs.xyz)
[![Home Assistant 2025.1+](https://img.shields.io/badge/Home%20Assistant-2025.1%2B-41BDF5.svg)](https://www.home-assistant.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Eine kompakte Lovelace-Custom-Card (Dunkel- oder Hell-Theme) für Home Assistant, die die
WebUntis-Stundenpläne mehrerer Kinder **parallel auf einer gemeinsamen
Zeitachse** anzeigt – inspiriert von der WebUntis-App, mit echten Start- und
Endzeiten, sichtbaren Lücken, Überschneidungen, Statusfarben, Prüfungshinweisen,
Caching und visuellem Editor.

Die Karte nutzt ausschließlich die bestehende Home-Assistant-WebUntis-Integration
(`webuntis.get_rest_timetable` mit `raw: true`) sowie optional vorhandene
Kalender-Entitäten (`calendar.get_events`). Es wird kein Backend, kein Add-on und
kein zusätzlicher Dienst benötigt.

![Zeitplan-Ansicht mit drei Kindern](docs/screenshot-timeline.png)

| Listenansicht (Smartphone) | Detail-Popup |
| --- | --- |
| ![Listenansicht](docs/screenshot-agenda.png) | ![Detail-Popup](docs/screenshot-detail.png) |

---

## Funktionen

- **5 Schultage (Mo–Fr)** mit Tagesauswahl, Wochenpfeilen, Kalenderwoche und
  Datumsbereich; standardmäßig ist der heutige Tag ausgewählt (am Wochenende
  springt die Karte auf Montag der kommenden Schulwoche).
- **Gemeinsame Navigation**: Tages- und Wochenwechsel aktualisieren alle Kinder
  gleichzeitig. Tageswechsel auch per Wischen (Smartphone) oder Pfeiltasten
  ←/→, Wochenwechsel per Bild↑/Bild↓; die Tagesleiste bleibt beim Scrollen
  oben stehen.
- **Gemeinsame Zeitachse**: feste linke Zeitspalte (auf Smartphones sticky),
  eine Spalte pro Kind, dynamische Zeitspanne (10 Minuten Rand, auf 15 Minuten
  gerundet, Fallback 07:30–13:30; optional fester Zeitraum über
  `display.start_time`/`display.end_time`), echte Start-/Endzeiten, sichtbare
  Pausen, saubere Darstellung **überlappender** Einträge (z. B. Veranstaltung
  neben Unterricht). Die laufende Stunde ist hervorgehoben.
- **Kopfzeile pro Kind**: Name, optionales Avatar (Bild, URL, Emoji oder
  Initialen), Akzentfarbe, laufende/nächste Stunde („Jetzt: … bis …“ bzw.
  „Als Nächstes: …“), Schulschluss, Anzahl aktiver Stunden und Anzahl der
  Änderungen, offene Kalendertermine ohne Fach, letzter erfolgreicher Abruf
  („Stand HH:MM“) inklusive Veraltet-Hinweis.
- **Tagesleiste mit Statuspunkten**: pro Schultag zeigen kleine Punkte
  Prüfungen (gefüllt = bestätigt, hohl = vermutet), Änderungen, Ferien und
  Ladefehler; der zugängliche Name nennt die Anzahl.
- **Zeitplan oder Listenansicht als Standard wählbar**: über
  `display.default_layout` (`auto` | `timeline` | `agenda`) bzw. im Editor
  lässt sich festlegen, ob die Karte standardmäßig die Zeitachse („Zeitplan“)
  oder die chronologische Listenansicht zeigt. `auto` (Standard) verwendet auf
  Smartphones unter ca. 640 px die Listenansicht und sonst den Zeitplan. Die
  Ansichts-Schaltfläche im Kopfbereich wechselt jederzeit manuell; die
  Listenansicht zeigt pro Kind laufende/nächste Stunde und alle Hinweise.
- **Detail-Popup pro Stunde (touch-freundlich)**: Tippen/Klicken auf einen
  Block oder Listeneintrag öffnet einen nativen Dialog mit Fach, Zeitraum,
  Dauer, Schulstunden, Lehrkraft/Raum (inklusive Originalen), Status,
  Änderungsgründen, Notizen aus WebUntis sowie Prüfungsquelle und Konfidenz.
  Schließen per Knopf, Tipp auf den Hintergrund oder Escape; auf Smartphones
  als Bottom-Sheet mit großen Touch-Zielen.
- **Schnelle Anzeige**: Bereits gecachte Daten erscheinen sofort; Stundenplan
  und Kalendertermine werden unabhängig voneinander geladen, sodass der
  Stundenplan schon sichtbar ist, während Prüfungs-Kalendertermine noch
  nachgeladen werden. Skeletons überbrücken den ersten Abruf.
- **Verbindungsstatus**: Ist Home Assistant getrennt, erscheint ein
  Hinweisbanner; nach dem Wiederverbinden werden die Daten automatisch
  aktualisiert. Transport- und Dienstfehler werden in verständliche deutsche
  Meldungen übersetzt.
- **Originalgetreue WebUntis-Status**:
  - Regulär = Blau
  - Vertretung = Grün/Türkis
  - Geändert (z. B. reiner Raumwechsel) = Violett
  - Entfall = Rot/Pink
  - Prüfung = Orange/Gelb
  - Hinweise/Veranstaltungen = neutrale Info-Blöcke
  - Originale werden nur angezeigt, wenn WebUntis sie mitliefert
    („Schulte statt ~~Krüger~~“, „Raum 202 unten statt ~~Raum 101~~“).
- **Prüfungserkennung** mit zwei Quellen: von WebUntis als `EXAM` markierte
  Stunden (bestätigt, Abzeichen „Prüfung“) und Schlüsselwort-/Kalenderhinweise
  (vermutet, Abzeichen „Prüfung?“ mit Konfidenz im Tooltip).
- **Zentraler Cache pro Kind** mit getrennten TTLs für Stundenplan und
  Mitteilungen, Hintergrundaktualisierung, Deduplizierung paralleler Aufrufe,
  automatischer Bereinigung alter Einträge, Erhalt der letzten erfolgreichen
  Daten bei Fehlern („Veraltet“), Wiederholversuchen mit exponentiellem Backoff
  und Fehlerisolierung pro Kind.
- **Visueller Editor** für Titel, Kinder (Hinzufügen/Entfernen, Reihenfolge,
  Name, Geräte-ID mit Formatprüfung, Avatar, Akzentfarbe, Mitteilungskalender
  mit Entitätsvorschlägen), Anzeigeoptionen inklusive festem Zeitraum,
  Prüfungserkennung, Cache, Farben (mit Zurücksetzen) und Design.
- **Responsive**: Desktop zeigt alle Kinder nebeneinander, Tablet bleibt lesbar,
  Smartphones nutzen die Listenansicht bzw. scrollen die Kinderspalten
  horizontal bei stehenbleibender Zeitspalte.
- **Barrierefrei & effizient**: semantische Buttons, Fokusringe, Tooltips,
  `aria-label`, `aria-live`-Statusmeldungen, Tastatursteuerung,
  `prefers-reduced-motion`; DOM-Aktualisierung nur bei echten Änderungen, keine
  API-Aufrufe im Render-Pfad.

---

## Voraussetzungen

- Home Assistant **2025.1 oder neuer** (getestet mit 2026.12).
- Die offizielle **WebUntis-Integration** mit eingerichteten Geräten für jedes
  Kind (liefert den Service `webuntis.get_rest_timetable`).
- Optional pro Kind eine Kalender-Entität für Prüfungsmitteilungen, z. B.
  `calendar.mia_untis_prufungen` (die üblichen `*_untis_prufungen`-Kalender der
  Integration). Ohne Kalender funktioniert die Karte vollständig; es entfallen
  nur die Kalenderhinweise der Prüfungserkennung.

Die **WebUntis-Geräte-ID** findest du in Home Assistant unter
*Einstellungen → Geräte & Dienste → WebUntis → Gerät öffnen*; sie steht in der
URL des Geräts (`/config/devices/device/<device_id>`) bzw. in den
Diagnoseinformationen der Integration.

---

## Installation

### Variante A: HACS (benutzerdefiniertes Repository)

1. HACS öffnen → **Integrationen/Frontend** → Drei-Punkte-Menü →
   **Benutzerdefiniertes Repository hinzufügen**.
2. Repository-URL dieses Projekts eintragen, Kategorie **Lovelace** (Dashboard).
3. **WebUntis Timetable Card** installieren.
4. HACS legt die Ressource normalerweise automatisch an. Falls nicht, unter
   *Einstellungen → Dashboards → Ressourcen* hinzufügen:
   - URL: `/hacsfiles/webuntis-timetable-card/dist/webuntis-timetable-card.js`
   - Typ: **JavaScript-Modul**
5. Browser-Cache leeren bzw. Seite neu laden.

> Die fertige Datei `dist/webuntis-timetable-card.js` liegt im Repository, damit
> HACS sie ohne Build-Schritt ausliefern kann.

### Variante B: Manuell

1. `dist/webuntis-timetable-card.js` nach `/config/www/webuntis-timetable-card.js`
   kopieren (z. B. per Samba, Studio Code Server oder SSH).
2. *Einstellungen → Dashboards → Drei-Punkte-Menü → Ressourcen* →
   **Ressource hinzufügen**:
   - URL: `/local/webuntis-timetable-card.js`
   - Typ: **JavaScript-Modul**
3. Seite neu laden.

### Variante C: Inline-Ressource (ohne Dateizugriff)

Falls kein Zugriff auf `/config/www` besteht, kann der Inhalt von
`dist/webuntis-timetable-card.js` als Inline-Ressource hinterlegt werden
(*Einstellungen → Dashboards → Ressourcen → Ressource hinzufügen → JavaScript
als Inline-Modul* bzw. über die Dashboard-Ressourcen-API). Die Datei ist
minifiziert und selbstständig (Lit ist eingebettet).

Nach der Installation steht die Karte im Dashboard-Editor unter **Benutzerdefinierte
Karten** bzw. per YAML als `custom:webuntis-timetable-card` zur Verfügung.

---

## Konfiguration

### Vollständiges Beispiel (YAML)

```yaml
type: custom:webuntis-timetable-card
title: Familien-Stundenplan
children:
  - name: Mia
    device_id: 0a1b2c3d4e5f60718293a4b5c6d7e8f9
    avatar: /local/mia.png          # optional: Bild-URL, Emoji oder Kürzel
    accent: "#f59e0b"                # optional: Akzentfarbe (Hex)
    messages_entity: calendar.mia_untis_prufungen   # optional
  - name: Lea
    device_id: 1f2e3d4c5b6a79880716253443526170
    avatar: L
    accent: "#10b981"
    messages_entity: calendar.lea_untis_prufungen
  - name: Jonas
    device_id: 9e8d7c6b5a4938271605142332415060
    avatar: J
    accent: "#8b5cf6"
    messages_entity: calendar.jonas_untis_prufungen
display:
  default_view: today        # today | week (Starttag beim Öffnen)
  default_layout: auto       # auto | timeline | agenda (Standard-Ansicht)
  show_teacher: true
  show_room: true
  show_current_time: true
  show_school_end: true
  show_exam_indicators: true
  show_lesson_number: false
  show_events: true
  # Optionaler fester Zeitraum (HH:MM). Die Achse wird bei Bedarf erweitert.
  # start_time: "07:30"
  # end_time: "16:00"
cache:
  timetable_ttl: 300         # Sekunden (10–86400)
  messages_ttl: 600          # Sekunden (10–86400)
  refresh_interval: 60       # Sekunden (15–3600)
appearance:
  theme: dark                # dark | light
  high_contrast: true
  compact: false
  accent: "#4a91c4"
exam_detection:
  enabled: true
  threshold: 0.55            # 0.1–1.0
  keywords:
    - Klassenarbeit
    - Schulaufgabe
    - Klausur
    - Prüfung
    - Pruefung
    - Lernzielkontrolle
    - Vokabeltest
    - Test
    - Arbeit
    - KA
    - Examen
    - Exam
    - Quiz
    - written test
    - oral exam
status_colors:
  regular: "#4a91c4"
  substitution: "#00a985"
  cancelled: "#ff174d"
  exam: "#ffb300"
  modified: "#a78bfa"
```

Fertige Kopiervorlagen liegen unter [`examples/`](examples/):
`timetable-card.yaml` (Kartenkonfiguration) und `dashboard-view.yaml` (komplette
View im Sections-Modus mit voller Breite).

### Optionen im Überblick

#### Karte

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `type` | string | – | Muss `custom:webuntis-timetable-card` sein. |
| `title` | string | `Familien-Stundenplan` | Überschrift der Karte. |
| `children` | Liste | `[]` | Kinder (siehe unten). Die Reihenfolge bestimmt die Spalten. |

#### `children[]`

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `name` | string | Geräte-ID bzw. `Kind N` | Anzeigename. |
| `device_id` | string | – | WebUntis-Geräte-ID aus Home Assistant. |
| `avatar` | string | Initialen | Bild-URL (`/local/...`, `https://...`, `/api/image/...`), Emoji oder Kürzel. |
| `accent` | Hex-Farbe | `#4a91c4` | Akzentfarbe für Avatar-Ring, Kopfzeile und Spaltenmarkierung. |
| `messages_entity` | string | – | Kalender-Entität mit Prüfungsmitteilungen (z. B. `calendar.lea_untis_prufungen`). |
| `id` | string | aus Name/ID abgeleitet | Optionaler stabiler Schlüssel (nur selten nötig). |

#### `display`

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `default_view` | `today` \| `week` | `today` | Starttag beim Öffnen: `today` öffnet den heutigen Tag (am Wochenende den Montag), `week` öffnet die Woche mit Montag. |
| `default_layout` | `auto` \| `timeline` \| `agenda` | `auto` | Standard-Ansicht beim Öffnen: `timeline` = Zeitplan (Zeitachse), `agenda` = Listenansicht, `auto` = auf Smartphones (< 640 px) Liste, sonst Zeitplan. Manuelles Umschalten im Kopfbereich gilt für die aktuelle Sitzung. |
| `show_teacher` | boolean | `true` | Lehrkraft in den Blöcken anzeigen. |
| `show_room` | boolean | `true` | Raum in den Blöcken anzeigen. |
| `show_current_time` | boolean | `true` | Rote Linie für die aktuelle Uhrzeit (nur heute). |
| `show_school_end` | boolean | `true` | Schulschluss im Kopf jedes Kindes anzeigen. |
| `show_exam_indicators` | boolean | `true` | Prüfungsfarben und -abzeichen anzeigen. |
| `show_lesson_number` | boolean | `false` | Laufende Blocknummer vor der Uhrzeit anzeigen. |
| `show_events` | boolean | `true` | Hinweise/Veranstaltungen (z. B. „Schulschluss“, „Weihnachtstheater“) als Info-Blöcke anzeigen. |
| `start_time` | `HH:MM` | – | Optionaler frühester Zeitpunkt der Zeitachse (z. B. `"07:30"`). Lehrt der Tag früher, wird die Achse erweitert. |
| `end_time` | `HH:MM` | – | Optionaler spätester Zeitpunkt der Zeitachse (z. B. `"16:00"`). Liegt der Schulschluss später, wird die Achse erweitert. |

#### `cache`

| Schlüssel | Typ | Standard | Bereich | Beschreibung |
| --- | --- | --- | --- | --- |
| `timetable_ttl` | Zahl (s) | `300` | 10–86400 | Wie lange ein Stundenplan-Abruf als frisch gilt. |
| `messages_ttl` | Zahl (s) | `600` | 10–86400 | Wie lange Kalendermitteilungen als frisch gelten. |
| `refresh_interval` | Zahl (s) | `60` | 15–3600 | Prüfintervall, in dem die Karte fällige Daten im Hintergrund nachlädt. |

#### `appearance`

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `theme` | `dark` \| `light` | `dark` | Farbwelt der Karte (unabhängig vom HA-Theme, damit sie immer gleich aussieht). |
| `high_contrast` | boolean | `true` | Kräftigere Texte, Linien und Rahmen. |
| `compact` | boolean | `false` | Engere Zeitachse (0,82 px pro Minute) und kompaktere Spalten. |
| `accent` | Hex-Farbe | `#4a91c4` | Globaler Akzent (z. B. Fokusringe), sofern kein Kinder-Akzent gesetzt ist. |

#### `exam_detection`

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `enabled` | boolean | `true` | Prüfungserkennung (Schlüsselwörter und Mitteilungen) aktiv. Die bestätigte WebUntis-Kennzeichnung `EXAM` wird unabhängig davon erkannt. |
| `keywords` | Liste | siehe Beispiel | Schlüsselwörter für vermutete Prüfungen; Groß-/Kleinschreibung egal. Leere Liste = Standardliste. |
| `threshold` | Zahl | `0.55` | Mindestkonfidenz (0,1–1,0) für vermutete Prüfungen. |

#### `status_colors`

Hex-Farben (`#rgb` oder `#rrggbb`) für `regular`, `substitution`, `cancelled`,
`exam`, `modified`. Standardwerte entsprechen dem dunklen WebUntis-Look; die
Blöcke werden aus der jeweiligen Farbe eingefärbt (dunkler Hintergrund, farbige
Kante und Abzeichen).

### Visueller Editor

In der Dashboard-Oberfläche die Karte bearbeiten → **Visueller Editor** öffnet
sich automatisch. Er deckt ab:

- **Allgemein**: Titel, Design (Dunkel/Hell), Akzentfarbe (mit
  Zurücksetzen-Schaltfläche), Hoher Kontrast, Kompakt.
- **Kinder**: Name, WebUntis-Geräte-ID (mit Hinweis bei ungültigem Format),
  Avatar, Mitteilungskalender (mit Vorschlagsliste der vorhandenen
  `calendar.*`-Entitäten), Akzentfarbe (mit Standard-Reset), Reihenfolge über
  Pfeiltasten sowie Hinzufügen/Entfernen.
- **Anzeige**: Starttag beim Öffnen, Standard-Ansicht (Automatisch, Zeitplan
  oder Listenansicht), frühester/spätester Zeitpunkt (optional, mit Warnung bei
  umgekehrter Reihenfolge), Lehrkraft, Raum, aktuelle Uhrzeit, Schulschluss,
  Prüfungshinweise, Blocknummern, Hinweise & Ereignisse.
- **Prüfungserkennung**: aktiv/inaktiv, Mindest-Konfidenz, Schlüsselwörter
  (eine Zeile oder kommagetrennt).
- **Cache & Aktualisierung**: alle drei Sekundenwerte.
- **Statusfarben**: fünf Farbwähler mit Hex-Anzeige, einzelne und globale
  Zurücksetzen-Schaltflächen.

Der Editor nutzt native Formularelemente (keine Abhängigkeit von HA-internen
Web-Components) und schreibt Änderungen direkt in die Kartenkonfiguration.

---

## Bedienung

| Element | Funktion |
| --- | --- |
| Tagesleiste (Mo–Fr) | Gemeinsamer Tageswechsel für alle Kinder; Statuspunkte zeigen Prüfungen, Änderungen, Ferien und Fehler. |
| `‹` / `›` | Vorherige/nächste Schulwoche. |
| `Heute` | Springt zur aktuellen Woche und zum heutigen Tag (am Wochenende Montag). |
| Ansichts-Symbol | Wechselt zwischen Zeitachse und chronologischer Listenansicht (auf schmalen Bildschirmen standardmäßig aktiv). |
| Aktualisieren-Symbol | Lädt alle Daten sofort neu (Cache und Backoff werden umgangen). |
| Pfeiltasten ← / → | Ein Schultag zurück/vor, auch über Wochengrenzen hinweg. |
| Bild↑ / Bild↓ | Vorherige/nächste Schulwoche. |
| Wischen (links/rechts) | Tageswechsel auf Touch-Geräten in der Listenansicht bzw. außerhalb des horizontalen Zeitachsen-Scrollers. |
| Block / Listeneintrag | Öffnet das Detail-Popup mit Zeiten, Status, Originalen, Prüfungsnachweis und Hinweisen (auf Touch-Geräten als Bottom-Sheet). |

**Kopfzeile eines Kindes** zeigt: Avatar, Name, die laufende bzw. nächste
Stunde („Jetzt: Mathe bis 09:15 · danach Physik 09:35“ oder „Als Nächstes:
…“), Schulschluss („Schulende 15:50“), Anzahl aktiver Stunden,
geänderte/ausgefallene Stunden, Badge „N Prüfung(en)“, bei Bedarf „N Termine
ohne Fach“ und rechts „Stand HH:MM“. Ist ein Kind noch nie erfolgreich geladen
worden, erscheint statt der Blöcke eine Fehlermeldung mit **Erneut versuchen**;
andere Kinder sind davon nicht betroffen. Schlagen Aktualisierungen fehl,
bleiben die letzten Daten sichtbar und werden mit „Veraltet“ markiert.

### Aktuelle Stunde & Listenansicht

- Die gerade laufende, nicht ausgefallene Stunde wird in der Zeitachse mit
  Rahmen, Schatten und Fortschrittsbalken hervorgehoben; in der Kopfzeile steht
  die laufende und die nächste aktive Stunde, in der Listenansicht zusätzlich
  die Abzeichen **Jetzt** und **Als Nächstes**. Ausgefallene Stunden und
  Hinweise zählen dabei nicht als laufende oder nächste Stunde.
- Unter ca. 640 px Breite zeigt die Karte pro Kind eine chronologische Liste
  mit Start-/Endzeit, Fach, Status-Badges, Metadaten und Hinweisen. Die
  Ansichts-Schaltfläche im Kopfbereich erzwingt die jeweils andere Ansicht.
- Ist ein Kalendertermin keinem Fach eindeutig zuzuordnen, erscheint er nicht
  als Prüfungsverdacht, sondern als Zähler **„N Termine ohne Fach“** in der
  Kopfzeile (Details im Tooltip).

---

## Verhalten im Detail

### Statuslogik

Die Karte erfindet keine Daten. Jede Anzeige stammt aus den Rohdaten von
WebUntis (Ressourcen `SUBJECT`, `TEACHER`, `ROOM`, `INFO`, `CLASS`; Status
`REGULAR`, `CHANGED`, `CANCELLED`; `removed`-Ressourcen als Originale).

| Situation | Status | Farbe | Abzeichen |
| --- | --- | --- | --- |
| Normale Stunde | `regular` | `status_colors.regular` | – |
| Stunde mit `CANCELLED` | `cancelled` | `status_colors.cancelled` | `Entfall` |
| Lehrkraft oder Fach ersetzt | `substitution` | `status_colors.substitution` | `Vertretung` |
| Nur der Raum hat sich geändert | `modified` | `status_colors.modified` | `Raumwechsel` |
| Sonstige Änderung (z. B. Zeit) | `modified` | `status_colors.modified` | `Geändert` |
| Prüfung (bestätigt/vermutet) | Farbpriorität | `status_colors.exam` | `Prüfung` / `Prüfung?` |
| Hinweis/Veranstaltung ohne Fach | `event` | Info-Farbe | `Info` |

Farbpriorität: **Entfall > Prüfung > Vertretung > Geändert > Regulär**.
Abzeichen werden zusätzlich gesetzt (eine ausgefallene Prüfung zeigt also
„Prüfung“ und „Entfall“). Ein reiner Raumwechsel wird bewusst **nicht** als
Vertretung eingestuft. Originale erscheinen nur, wenn WebUntis sie in
`removed` mitliefert, im Format „neu statt ~~alt~~“; durchgestrichen wird nur
das tatsächlich übermittelte Original.

**Schulschluss** ist das späteste Ende aller nicht ausgefallenen Stunden sowie
angezeigter Hinweise/Veranstaltungen des Tages. **Stundenzahl** zählt aktive
(also nicht ausgefallene) Unterrichtsstunden; **Änderungen** zählen Stunden mit
einem Status ungleich `regular`. Die Periodenzahl eines Blocks ergibt sich aus
der tatsächlichen Dauer (gerundet auf 45-Minuten-Einheiten, mindestens 1), nicht
aus der Länge des `ids`-Arrays.

### Prüfungserkennung

1. **Bestätigt**: Der Rohdatensatz ist als `EXAM` markiert (oder die
   Stundeninfo enthält die WebUntis-Prüfungskennzeichnung). Anzeige:
   „Prüfung“.
2. **Vermutet durch Schlüsselwörter**: Stichworte wie „KA“, „Klassenarbeit“,
   „Test“, „Prüfung“, „Exam“, „oral exam“ usw. werden ohne Beachtung der
   Groß-/Kleinschreibung in Fach, Info-Text und Notizen gesucht. Kontextwörter
   (z. B. „Abgabe“, „Thema“, „Halbjahr“) erhöhen die Konfidenz. Liegt sie
   über `threshold`, erscheint „Prüfung?“ (Konfidenz im Tooltip).
3. **Kalendermitteilungen**: Termine aus `messages_entity` werden nur dann
   einer Stunde zugeordnet, wenn sie am selben Tag liegen und sich zeitlich mit
   genau einer Kandidatenstunde überschneiden. Bei mehreren Kandidaten wird
   versucht, über das im Termin genannte Fach einzugrenzen; bleibt die
   Zuordnung mehrdeutig, wird der Hinweis **nicht** angehängt. Termine mit
   eigenem Prüfungs-Schlüsselwort werden wie vermutete Prüfungen behandelt.

Die Prüfungserkennung verändert niemals die Rohdaten im Cache; sie arbeitet auf
Kopien.

### Cache & Aktualisierung

- Pro Kind getrennte Cache-Schlüssel für Stundenplan (Woche) und Mitteilungen
  (Woche), jeweils mit eigenem Zeitstempel.
- Frische Daten werden nicht erneut abgefragt. Fällige Daten werden im
  Hintergrund geladen, während die vorhandene Anzeige stehen bleibt.
- Parallele Anfragen für denselben Schlüssel werden zusammengefasst
  (In-Flight-Deduplizierung).
- Schlägt ein Abruf fehl, bleiben die letzten erfolgreichen Daten erhalten und
  werden als „Veraltet“ gekennzeichnet; ein Fehler bei Kind A beeinflusst die
  Kinder B und C nicht.
- Stundenplan- und Kalenderfehler werden getrennt behandelt.
- Fehlgeschlagene Abrufe werden mit **exponentiellem Backoff und Jitter**
  automatisch erneut versucht (Basis 5 s, Verdopplung bis maximal 120 s,
  Jitter 0–1 s). Ein manueller Abruf (Aktualisieren/Erneut versuchen) umgeht
  das Warteintervall sofort. Nur die tatsächlich fehlgeschlagene Quelle
  (Stundenplan oder Mitteilungen) wird erneut geladen.
- Die localStorage-Persistenz ist begrenzt: Einträge älter als 21 Tage werden
  entfernt und die Gesamtzahl automatisch auf 80 Einträge gekappt (älteste
  zuerst). Schreibfehler (z. B. Quota) werden abgefangen; der In-Memory-Cache
  funktioniert weiter.
- Die Karte schreibt nur dann neu ins DOM, wenn sich der sichtbare Zustand
  geändert hat; `hass`-Updates ohne relevante Änderung lösen keine Arbeit aus.
- Ist `hass.connected === false`, fragt die Karte keine Dienste ab, sondern
  zeigt ein Offline-Banner. Sobald die Verbindung zurückkehrt, werden alle
  Kinder neu geladen. Verbindungs-, Dienst-, Entitäts-, Geräte-, Anmelde- und
  Timeout-Fehler werden in verständliche deutsche Texte mit dem Originaltext in
  Klammern übersetzt.

### Zeitzonen & Datumswechsel

Alle Datums- und Zeitangaben werden in der Zeitzone von Home Assistant
(`hass.config.time_zone`) interpretiert. Tage werden als lokale Kalendertage
(`YYYY-MM-DD`) geführt, Zeiten als Minuten seit Mitternacht. Die „Stand“-Zeit
wird beim Tageswechsel korrekt formatiert (Uhrzeit heute, sonst `TT.MM. HH:MM`).

---

## Datenschutz & API-Nutzung

Die Karte verwendet ausschließlich dokumentierte Home-Assistant-Schnittstellen:

- WebSocket `call_service` für `webuntis.get_rest_timetable` mit
  `service_data: { device_id, start, end, raw: true }` und
  `return_response: true`.
- WebSocket `call_service` für `calendar.get_events` mit
  `service_data: { start_date_time, end_date_time }` und `target.entity_id`.

Es gibt keine direkten Aufrufe an WebUntis-Server, keine externen Skripte, kein
Tracking und keine Speicherung außerhalb des Browser-Speichers der Karte.

---

## Fehlerbehebung

| Symptom | Ursache / Lösung |
| --- | --- |
| „Keine Daten“ / Fehler in allen Spalten | Ressource nicht geladen (Browser-Konsole prüfen, URL/Typ `module` kontrollieren), WebUntis-Integration nicht geladen oder Geräte-ID falsch. |
| Einzelnes Kind fehlerhaft, andere nicht | Geräte-ID oder Kalender-Entität dieses Kindes prüfen; die Karte isoliert Fehler pro Kind. |
| Kein Kalenderhinweis | `messages_entity` leer/falsch oder Termin ist zeitlich keinem eindeutigen Unterricht zuzuordnen. |
| Falsche Prüfungsvermutung | `exam_detection.keywords` anpassen oder `threshold` erhöhen; bestätigte `EXAM`-Einträge bleiben unberührt. |
| „Veraltet“ trotz Verbindung | WebUntis war beim letzten Abruf nicht erreichbar; die letzten Daten bleiben absichtlich sichtbar. Die Karte versucht es automatisch mit Backoff erneut; Aktualisieren-Button oder „Erneut versuchen“ wirken sofort. |
| Banner „Keine Verbindung zu Home Assistant“ | Die HA-Verbindung ist getrennt; die Karte lädt automatisch neu, sobald die Verbindung wieder steht. |
| Auf dem Smartphone fehlt die Zeitachse | Unter ca. 640 px ist standardmäßig die Listenansicht aktiv; über das Ansichts-Symbol im Kopfbereich lässt sich die Zeitachse einblenden. |
| Zeitachse beginnt/endet ungewohnt | `display.start_time`/`display.end_time` leeren oder anpassen; ein fester Zeitraum wird bei späteren/ früheren Stunden automatisch erweitert. |
| Ferien werden als „Ferien“ statt Name angezeigt | WebUntis liefert für manche Schulen Datumsbereiche oder generische Namen wie `Ferien2`; die Karte fällt dann auf „Ferien“ zurück. |
| Karte wirkt zu groß/klein | `appearance.compact` bzw. `appearance.theme` anpassen. |
| Nach Update alte Version sichtbar | Browser-Cache leeren bzw. Hard-Reload; ggf. Ressourcen-Version prüfen. |

---

## Entwicklung

Voraussetzungen: [Bun](https://bun.sh) (getestet mit 1.4.5). Es werden keine
globalen Node-Pakete benötigt.

```bash
bun install
bun run dev            # Vite-Build im Watch-Modus
bun run build          # erzeugt dist/webuntis-timetable-card.js
bun run typecheck      # strenges TypeScript
bun run test           # Vitest-Suite inkl. DOM-Tests (happy-dom)
bun run test:coverage  # Tests mit Coverage-Bericht (Schwellenwerte in vitest.config.ts)
bun run check          # typecheck + Tests
bun run check:all      # typecheck + Coverage + Produktions-Build
```

Die GitHub-Actions-Pipeline (`.github/workflows/ci.yml`) führt bei jedem Push
und Pull Request `bun run check`, `bun run test:coverage` und `bun run build`
aus. Änderungen werden im [CHANGELOG.md](CHANGELOG.md) festgehalten.

### Projektstruktur

```
src/
  index.ts                      Registrierung von Karte & Editor
  config/
    defaults.ts                 Standardwerte & Farbpaletten
    schema.ts                   normalizeConfig / toEditableConfig
  data/
    types.ts                    Datenmodelle
    time.ts                     Datums-, Wochen- & Zeitzonenhelfer
    cache-manager.ts            TTL-Cache, Persistenz, Bereinigung, In-Flight-Deduplizierung
    webuntis-client.ts          HA-WebSocket-Aufrufe & Fehlerübersetzung
    event-normalizer.ts         Rohdaten → normalisiertes Modell
    child-manager.ts            Laden, Cachen, Backoff-Zustände, Tagesansicht
    day-status.ts               Tageszusammenfassung, „Jetzt/Danach“, Sortierung
    timeline.ts                 Zeitspanne, Blöcke, Überlappungsspuren
  detection/
    cancellation-detector.ts    Entfall-Erkennung
    substitution-detector.ts    Vertretung/Änderung/Originale
    exam-detector.ts            Prüfungen (bestätigt/vermutet/Kalender)
  card/
    timetable-card.ts              Lovelace-Karte (Lit)
    editor.ts                   Visueller Editor (Lit)
    agenda.ts                   Aufbereitung der mobilen Listenansicht
    presentation.ts             Farben, Abzeichen, Tooltips
    styles.ts                   komplettes CSS (eigenes Theme)
    helpers.ts                  Avatar, Kontrast, Zeitformatierung
    icons.ts                    Inline-SVGs
tests/                          Vitest-Suite: Unit-, Integrations- & DOM-Tests (happy-dom)
examples/                       Beispielkonfigurationen
demo/                           Lokale Demo mit fiktiven Daten (ohne WebUntis)
docs/                           Screenshots für die Dokumentation
dist/                           gebaute Karte (HACS-Artefakt)
CHANGELOG.md                    Versionshistorie
```

### Demo ohne Home Assistant

`demo/index.html` rendert die Karte mit fiktiven Daten und einer simulierten
Home-Assistant-Verbindung – ohne echte WebUntis-Integration:

```bash
bun run build
python3 -m http.server 8000     # oder ein anderer statischer Server
# http://localhost:8000/demo/ öffnen
```

### Tests

Die Suite (`tests/`) umfasst derzeit 261 Tests in 14 Dateien und deckt u. a.
ab: Zeit- und Wochenlogik, Zeitzonen und Datumswechsel, dynamische und feste
Zeitachsen, Schulschluss, Überlappungen, Status- und Originalerkennung, reine
Raumwechsel, Entfall, Prüfungserkennung (Deutsch/Englisch, Konfidenz,
Kalenderzuordnung), Cache-TTLs, Bereinigung, Deduplizierung, Retry-Backoff,
API- und Verbindungsfehler, veraltete Daten, fehlende Kinddaten,
Konfigurationsnormalisierung, Präsentationslogik, Tageszusammenfassung,
Agenda-Aufbereitung sowie DOM-Tests für Karte (Rendering, Tastatur/Wischen,
Listenansicht, Offline/Reconnect, Fehlerisolierung) und Editor
(`config-changed`, Sortieren, Validierung, Zurücksetzen). Die Coverage liegt
über 90 % der Zeilen (Mindestschwellen in `vitest.config.ts`).

---

## Grenzen & Hinweise

- Die Karte ist auf die Datenstruktur von `webuntis.get_rest_timetable` mit
  `raw: true` der offiziellen HA-WebUntis-Integration ausgelegt. Andere
  Integrationen oder direkt gegen die WebUntis-API gerichtete Dienste werden
  nicht unterstützt.
- Es werden nur Mo–Fr angezeigt; Wochenend-Einträge werden ignoriert.
- Einträge mit einer Dauer von 12 Stunden oder mehr (z. B. schulweite
  Rundnachrichten) werden nicht als Block gezeichnet, sondern nur als
  Tageshinweis genutzt, wenn keine anderen Einträge vorliegen.
- Die Prüfungserkennung ist eine Heuristik und ersetzt keine verbindliche
  Auskunft der Schule; bestätigte Prüfungen stammen direkt aus WebUntis.
- Die Karte bringt ihr eigenes Farbsystem mit und übernimmt bewusst keine
  HA-Theme-Variablen, damit sie in jedem Dashboard identisch und kontrastreich
  aussieht.

## Beitragen

Beiträge sind willkommen! Details stehen in [CONTRIBUTING.md](CONTRIBUTING.md).
Sicherheitslücken bitte privat über [SECURITY.md](SECURITY.md) melden. Für alle
Beteiligten gilt der [Verhaltenskodex](CODE_OF_CONDUCT.md).

## Lizenz

MIT – siehe [LICENSE](LICENSE).
