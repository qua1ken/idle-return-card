# Proposal

## Why

Klingelt es an der Haustür, soll ein Wanddisplay von selbst die Seite mit dem Kamerabild zeigen und danach zur Übersicht zurückkehren. Home Assistant kann die Seite eines offenen Dashboards nicht selbst wechseln.

## What Changes

- Neue Option `triggers`: Liste aus Entität und Seite. Geht die Entität auf „an“, wechselt die Karte zu dieser Seite.
- Der Auslöser beginnt die Zeit bis zur Rückkehr neu.
- Ohne `triggers` ändert sich nichts.

## Capabilities

### New Capabilities
- `page-triggers`: Wechsel zu einer Dashboard-Seite, wenn eine Entität eingeschaltet wird.

### Modified Capabilities

## Impact

`dist/idle-return-card.js`, Tests, READMEs, Version 0.0.2.
