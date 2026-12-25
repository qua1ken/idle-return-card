# page-triggers Specification

## Purpose

Zeigt auf einem offenen Dashboard von selbst eine bestimmte Seite, wenn etwas passiert, zum Beispiel das Kamerabild beim Klingeln.

## Requirements

### Requirement: Wechsel durch einen Auslöser
Wechselt die Entität eines Auslösers von `off` zu `on`, SHALL die Karte ohne Neuladen zu dessen Seite wechseln und einen offenen Detaildialog schließen. Die Zeit bis zur Rückkehr SHALL dabei neu beginnen, auch wenn die Seite schon offen ist.

#### Scenario: Klingeln
- **WHEN** das Dashboard die Übersicht zeigt und der Klingelsensor von `off` zu `on` wechselt
- **THEN** zeigt das Dashboard die Seite des Auslösers

#### Scenario: Erneutes Klingeln
- **WHEN** es nach 90 Sekunden auf der Seite des Auslösers noch einmal klingelt
- **THEN** kehrt das Dashboard frühestens 2 Minuten danach zurück

#### Scenario: Sensor kommt zurück
- **WHEN** der Sensor von `unavailable` zu `on` wechselt
- **THEN** findet kein Wechsel statt

### Requirement: Kein störender Auslöser
Ein Auslöser MUST NOT die Seite wechseln, wenn das Dashboard bearbeitet wird oder im Hintergrund ist. Er SHALL dann nicht nachgeholt werden.

#### Scenario: Handy in der Tasche
- **WHEN** es klingelt, während das Dashboard im Hintergrund ist
- **THEN** zeigt es später noch die vorherige Seite

### Requirement: Konfiguration der Auslöser
`triggers` SHALL eine Liste sein, in der jeder Eintrag `entity` und `path` hat. Für `path` gelten dieselben Regeln wie für die Zielseite der Rückkehr. Ungültige Angaben MUST mit einer verständlichen Meldung abgelehnt werden. Der Editor SHALL die Auslöser ohne YAML anbieten.

#### Scenario: Seite fehlt
- **WHEN** einem Auslöser `path` fehlt
- **THEN** wird die Konfiguration mit einer Meldung abgelehnt, die `triggers` nennt
