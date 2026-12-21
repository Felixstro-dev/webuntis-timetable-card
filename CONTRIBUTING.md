# Beitragen

Danke für dein Interesse an der WebUntis Timetable Card! Beiträge – ob Fehlerbericht,
Feature-Wunsch, Dokumentation oder Code – sind willkommen.

## Fehler melden

1. Prüfe kurz, ob das Problem bereits als Issue existiert (sonst gerne als Kommentar ergänzen).
2. Öffne ein neues Issue über die Bug-Vorlage und fülle sie aus:
   - Home-Assistant- und Kartenversion,
   - relevante Konfiguration (**ohne echte Namen, Geräte-IDs oder Entitäten**),
   - erwartetes und tatsächliches Verhalten,
   - Fehler aus der Browser-Konsole (falls vorhanden).
3. Bitte keine echten Schüler- oder Lehrernamen, Geräte-IDs oder Screenshots mit
   persönlichen Daten veröffentlichen. Fiktive Beispiele reichen völlig.

## Feature-Wünsche

Bitte über die Feature-Vorlage einreichen und kurz beschreiben, welches Problem
gelöst werden soll – nicht nur die gewünschte Lösung. Gerne mit Skizze oder
Beispielkonfiguration.

## Entwicklung

Voraussetzungen: [Bun](https://bun.sh) (getestet mit 1.4.5). Keine globalen
Node-Pakete nötig.

```bash
bun install
bun run check        # Typecheck + Tests
bun run check:all    # Typecheck + Tests mit Coverage + Produktions-Build
bun run dev          # Vite-Build im Watch-Modus
```

Pull Requests bitte:

- klein und auf ein Thema fokussiert halten,
- neue Logik mit Tests abdecken (Vitest, DOM-Tests mit happy-dom),
- `bun run check:all` lokal grün laufen lassen,
- einen Eintrag im [CHANGELOG](CHANGELOG.md) ergänzen,
- die bestehende Struktur (TypeScript strict, Lit, deutsche UI-Texte) respektieren,
- keine neuen Laufzeit-Abhängigkeiten ohne vorherige Diskussion einführen.

Die Karte verwendet ausschließlich dokumentierte Home-Assistant-Schnittstellen
(WebSocket `call_service` für die WebUntis-Integration und `calendar.get_events`).
Bitte keine direkten WebUntis-API-Aufrufe oder externen Dienste einbauen.
