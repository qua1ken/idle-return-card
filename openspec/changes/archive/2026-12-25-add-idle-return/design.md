# Design

## Context

Dashboards können kein eigenes JavaScript ausführen, nur Karten. Zielgerät ist unter anderem ein iPad Air 2 mit höchstens iPadOS 15.

## Goals / Non-Goals

**Goals:**
- Eine Datei, keine Abhängigkeiten, zwei Einstellungen.

**Non-Goals:**
- Wirkung auf Seiten ohne die Karte.
- Beschränkung auf bestimmte Geräte; dafür gibt es die Sichtbarkeitsbedingungen von Home Assistant.

## Decisions

- **Unsichtbar weiterlaufen:** `connectedWhileHidden = true` hält die Karte im DOM, `hidden` und `card-visibility-changed` geben den Platz frei, wie bei eingebauten Karten.
- **Wechsel wie in Home Assistant:** Verlaufseintrag ersetzen und `location-changed` auslösen. Ein Neuladen würde flackern und die Tonfreigabe des Browsers verlieren.
- **Dialog zuerst schließen:** `hass-more-info` ohne Entität, danach 500 ms warten, weil das Schließen den Browserverlauf ändert.
- **Bearbeitungsmodus:** erkennbar an `edit=1` in der Adresse und an `preview`.

## Risks / Trade-offs

- [Andere Dialoge als der Detaildialog bleiben offen] → hingenommen.
- [`location-changed` ist keine dokumentierte Schnittstelle] → weit verbreitet; vor Releases mit echter Oberfläche testen.
