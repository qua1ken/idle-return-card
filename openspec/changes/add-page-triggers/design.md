# Design

## Context

Nur eine Karte im offenen Dashboard kann dessen Seite wechseln. Die Idle Return Card tut das bereits und führt die Zeit bis zur Rückkehr.

## Goals / Non-Goals

**Goals:**
- Auslöser und Rückkehr nutzen denselben Seitenwechsel.

**Non-Goals:**
- Bildschirm einschalten, App in den Vordergrund holen, Mitteilungen.
- Wirkung auf Seiten ohne die Karte.

## Decisions

- **Option statt eigener Karte:** Ein Auslöser muss die Zeit bis zur Rückkehr neu beginnen. Getrennte Karten müssten sich dafür abstimmen.
- **Nur `off` nach `on`:** So lösen Neustart, Neuladen und ein zurückkehrender Sensor nichts aus.
- **Kein Nachholen:** Eine Klingel von vor einer Stunde ist beim Öffnen des Handys uninteressant.

## Risks / Trade-offs

- [Sehr kurze Signale können in Home Assistant zwischen zwei Aktualisierungen verloren gehen] → mit der echten Klingel testen.
