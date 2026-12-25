# idle-return Specification

## Purpose

Bringt ein Wanddisplay von selbst auf eine festgelegte Dashboard-Seite zurück, wenn es eine Weile niemand bedient hat.

## Requirements

### Requirement: Rückkehr nach Untätigkeit
Die Karte SHALL ohne Neuladen zur Seite `path` wechseln, wenn das Gerät `after` Minuten lang nicht bedient wurde, ohne Angabe 2 Minuten. Jede Berührung, Tastatureingabe und jedes Scrollen SHALL die Zeit neu beginnen, ebenso, wenn das Dashboard wieder sichtbar wird.

#### Scenario: Zurück zur Übersicht
- **WHEN** eine Seite mit der Karte 2 Minuten lang nicht bedient wird
- **THEN** zeigt das Dashboard die Seite aus `path`

#### Scenario: Bedienung
- **WHEN** der Benutzer nach 90 Sekunden scrollt
- **THEN** findet der Wechsel frühestens 2 Minuten danach statt

### Requirement: Offener Detaildialog
Ist die Zeit abgelaufen, SHALL die Karte einen offenen Detaildialog schließen, auch wenn die Zielseite schon offen ist.

#### Scenario: Dialog auf der Übersicht
- **WHEN** auf der Zielseite ein Detaildialog offen ist und die Zeit abläuft
- **THEN** ist die Zielseite ohne Dialog zu sehen

### Requirement: Kein störender Wechsel
Die Karte MUST NOT wechseln, wenn die Zielseite schon offen ist, das Dashboard bearbeitet wird oder im Hintergrund ist.

#### Scenario: Dashboard wird bearbeitet
- **WHEN** das Dashboard im Bearbeitungsmodus ist und die Zeit abläuft
- **THEN** bleibt die Seite offen

### Requirement: Unsichtbarkeit
Die Karte SHALL keinen Platz belegen. Im Bearbeitungsmodus SHALL sie Zielseite und Zeit anzeigen.

#### Scenario: Normale Ansicht
- **WHEN** das Dashboard nicht bearbeitet wird
- **THEN** ist von der Karte nichts zu sehen und sie arbeitet trotzdem

### Requirement: Konfiguration
`path` MUST ein Pfad innerhalb von Home Assistant sein, der mit genau einem `/` beginnt. `after` MUST eine Zahl größer als 0 sein. Andere Angaben MUST mit einer verständlichen Meldung abgelehnt werden. Der Editor SHALL beide Einstellungen ohne YAML anbieten.

#### Scenario: Fremde Adresse
- **WHEN** `path` eine Adresse mit `https://` ist
- **THEN** wird die Konfiguration mit einer Meldung abgelehnt, die `path` nennt

### Requirement: Sprache
Texte SHALL bei deutscher Sprache in Home Assistant deutsch und sonst englisch sein.

#### Scenario: Deutsch
- **WHEN** Home Assistant auf Deutsch eingestellt ist
- **THEN** sind Hinweis und Editor deutsch
