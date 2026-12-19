# TryFinally

TryFinally ist eine Lernplattform für Programmieranfängerinnen und -anfänger. Man löst Aufgaben direkt im
Browser in C++, Java oder Python, bekommt von einem eigenen Judge-System ein Ergebnis, sammelt Punkte,
Level und Abzeichen und kann bei Problemen den KI-Assistenten oder das Forum fragen.

Projekt im Kurs INF303 Software Engineering (Türkisch-Deutsche Universität, Wintersemester 2026/2027).

## Funktionen

- **150 Aufgaben** in drei Schwierigkeitsstufen, jede auf Türkisch, Englisch und Deutsch, mit Startcode in C++, Java und Python
- **Code-Editor** (CodeMirror) mit Syntaxhervorhebung und Autovervollständigung
- **Judge-System**: führt den Code in einem Docker-Container ohne Netzwerk aus, mit Zeit- und Speichergrenzen
  (C++ 1 s, Java 2 s, Python 3 s pro Testfall, 256 MB). „Ausführen“ prüft die Beispieltests, „Einreichen“ alle Tests.
  Versteckte Tests zeigen nur das Ergebnis, nicht die Daten.
- **Gamification**: Punkte für die erste richtige Lösung, Level, Abzeichen, Rangliste, Profilseite
- **KI-Assistent** (Google Gemini): Hinweise in Stufen, Fehlererklärung, Code-Bewertung – ohne fertige Lösung
- **Forum**: Themen, verschachtelte Antworten, Bewertungen, Antwort als Lösung markieren
- **Lernpfad**: strukturierter 7-Stufen-Lernpfad mit 73 zugeordneten Übungsaufgaben
- **Oberfläche** auf Türkisch, Englisch und Deutsch umschaltbar

## Voraussetzungen

- [Node.js](https://nodejs.org/) 24 (mindestens 22.18) mit npm
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (oder Docker Engine unter Linux) – für die Datenbank und die Sandbox des Judge-Systems
- Git

## Installation und Start

```bash
# 1. Repository holen
git clone https://github.com/emrullah-enis-ctnky/TryFinallyProject.git
cd TryFinallyProject

# 2. Einstellungen anlegen (Werte passen bereits zu docker-compose.yml)
cp .env.example .env

# 3. Abhängigkeiten installieren
npm ci

# 4. Datenbank starten, Migrationen ausführen und Prisma-Client erzeugen
docker compose up -d
npx prisma migrate deploy
npx prisma generate

# 5. (optional) Beispielthemen im Forum anlegen
npm run db:seed

# 6. Docker-Images für C++, Java und Python laden (einmalig, ca. 3 GB)
npm run judge:images
```

Danach in **zwei Terminals** starten:

```bash
npm run dev            # Terminal 1: Webseite auf http://localhost:3000
npm run judge:worker   # Terminal 2: prüft eingereichte Lösungen
```

Ohne laufenden Judge-Worker bleiben Einreichungen im Zustand „wartet“.

### Anmelden

- **Testkonto** (nur in der Entwicklungsumgebung aktiv, im Produktivbetrieb deaktiviert): Auf der Login-Seite „Schnellanmeldung mit Testkonto“ klicken – ohne Zugangsdaten.
- **Google (optional)**: `AUTH_GOOGLE_ID` und `AUTH_GOOGLE_SECRET` in `.env` eintragen (OAuth-Client in der Google Cloud Console,
  Weiterleitungs-URL `http://localhost:3000/api/auth/callback/google`) und `AUTH_SECRET` setzen (z. B. `npx auth secret`).

### KI-Assistent (optional)

`GEMINI_API_KEY` in `.env` eintragen (kostenlos unter https://aistudio.google.com/app/apikey). Ohne Schlüssel liefert der
Assistent allgemeine Fallback-Hinweise in der gewählten Sprache; alle anderen Funktionen arbeiten uneingeschränkt weiter.

## Tests

| Befehl | Was wird geprüft? | Voraussetzung |
| :--- | :--- | :--- |
| `npm test` | Gamification, Judge-Komponenten (inkl. Sandbox), Forum-Service, Aufgabenliste | Datenbank und Docker laufen |
| `npm run test:api` | Schnittstellen `/api/submissions` (401/400/404/429/202) und `/api/ai` (Längen-/Ratenlimits) | zusätzlich `npm run dev` und `npm run judge:worker` |
| `npm run judge:selftest` | 15 absichtlich fehlerhafte Lösungen (5 Fehlerarten × 3 Sprachen) erhalten das erwartete Ergebnis | Docker |
| `npm run judge:check` | Musterlösungen aller 150 Aufgaben in allen drei Sprachen (450 Lösungen) | Docker |
| `npx tsx tests/perf/response-time.ts` | Antwortzeit von 60 Einreichungen (NFA-6) | `npm run dev` und `npm run judge:worker` |

## Projektstruktur

```text
judge/            Judge-Worker, Engine (Codegenerierung, Sandbox, Vergleich) und Prüfskripte
problems/<slug>/  eine Aufgabe: tr.md, en.md, de.md, testcases.json, solutions/
prisma/           Datenbankschema, Migrationen, Beispieldaten
src/app/          Seiten und API (Next.js App Router)
src/features/     Module: ai, forum, gamification, judge, problems, runner
src/i18n/         Texte der Oberfläche (tr, en, de)
tests/            automatische Tests
```

Jedes Modul unter `src/features/` hat `types.ts`, `service.ts` (Logik, nur auf dem Server), `ui.tsx` und `index.ts`.

## Neue Aufgabe hinzufügen

1. Ordner `problems/<slug>/` mit `tr.md`, `en.md`, `de.md` (Kopfbereich mit `slug`, `title`, `difficulty`, `topics`, `points`) anlegen.
2. `testcases.json` mit sichtbaren und versteckten (`"isHidden": true`) Testfällen schreiben.
3. Musterlösungen in `solutions/` (`solution.cpp`, `Solution.java`, `solution.py`) ablegen.
4. `npm run judge:check` ausführen – alle drei Lösungen müssen akzeptiert werden.

## Lizenz

[GNU General Public License v3.0](LICENSE)
