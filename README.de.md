# Idle Return Card

[English](README.md)

Eine Dashboard-Karte für Home Assistant, die zu einer festgelegten Seite zurückkehrt, wenn das Gerät eine Weile niemand bedient hat. Gedacht für Tablets an der Wand.

Die Karte ist unsichtbar. Zu sehen ist sie nur beim Bearbeiten des Dashboards.

![Karteneditor mit Zielseite und Zeit](images/editor.png)

## Installation

Benötigt Home Assistant 2026.11 oder neuer.

1. **Einstellungen → Marketplace** öffnen und oben rechts **Add from link** wählen.
2. Unter **GitHub link** `qua1ken/idle-return-card` eintragen und **Add** wählen.
3. **Idle Return Card** öffnen und **Install** wählen.
4. Den Browser neu laden.

Wer Dashboard-Ressourcen in YAML verwaltet, trägt die im Installationsdialog gezeigte Ressource selbst ein.

## Verwendung

Füge die Karte auf jeder Seite ein, die von selbst zurückkehren soll. Beim Hinzufügen nach **Idle Return Card** suchen oder per YAML:

```yaml
type: custom:idle-return-card
path: /dashboard-zuhause/uebersicht
after: 2
```

| Option | Beschreibung | Vorgabe |
| --- | --- | --- |
| `path` | **Erforderlich.** Seite, zu der die Karte zurückkehrt | |
| `after` | Minuten ohne Bedienung bis zur Rückkehr | `2` |
| `triggers` | Seiten, die sich öffnen, wenn eine Entität angeht | |

### Seite öffnen, wenn etwas passiert

Die Karte kann auch von selbst eine Seite öffnen, zum Beispiel das Kamerabild der Haustür beim Klingeln:

```yaml
type: custom:idle-return-card
path: /dashboard-zuhause/uebersicht
triggers:
  - entity: binary_sensor.klingel
    path: /dashboard-zuhause/haustuer
```

Die Seite öffnet sich, wenn die Entität von `off` zu `on` wechselt. Die Zeit bis zur Rückkehr beginnt dabei neu. Füge die Karte deshalb auch auf dieser Seite ein.

## Gut zu wissen

- Berühren, Scrollen und Tippen beginnen die Zeit neu, ebenso, wenn das Dashboard wieder in den Vordergrund kommt.
- Ein offener Detaildialog wird nach Ablauf geschlossen. Auf der Zielseite tut die Karte nur das; füge sie bei Bedarf auch dort ein.
- Beim Bearbeiten des Dashboards und im Hintergrund passiert nichts.
- Die Karte wirkt auf jedem Gerät, das die Seite zeigt, auch auf Handys.

## Lizenz

[MIT](LICENSE)
