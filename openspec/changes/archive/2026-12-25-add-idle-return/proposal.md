# Proposal

## Why

Ein Wanddisplay soll nach der Bedienung von selbst wieder die Übersicht zeigen. Home Assistant bietet das nicht an.

## What Changes

- Neue, unsichtbare Dashboard-Karte `custom:idle-return-card` mit Zielseite und Zeit.
- Visueller Editor, Deutsch und Englisch, Installation über den Marketplace.

## Capabilities

### New Capabilities
- `idle-return`: Rückkehr zu einer Dashboard-Seite nach Untätigkeit, einschließlich Konfiguration und Editor.

### Modified Capabilities

## Impact

Neues Projekt ohne Laufzeitabhängigkeiten, eine JavaScript-Datei ohne Build.
