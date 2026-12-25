# Idle Return Card

[Deutsch](README.de.md)

A Home Assistant dashboard card that returns to a chosen page when nobody has used the device for a while. Made for wall-mounted tablets.

The card is invisible. You only see it while editing the dashboard.

![Card editor with target page and time](images/editor.png)

## Installation

Requires Home Assistant 2026.11 or newer.

1. Open **Settings → Marketplace** and select **Add from link** in the upper right.
2. Under **GitHub link**, enter `qua1ken/idle-return-card` and select **Add**.
3. Open **Idle Return Card** and select **Install**.
4. Reload your browser.

If you manage dashboard resources in YAML, add the resource shown in the install dialog yourself.

## Usage

Add the card to every page that should return on its own. Search for **Idle Return Card** when adding a card, or use YAML:

```yaml
type: custom:idle-return-card
path: /dashboard-home/overview
after: 2
```

| Option | Description | Default |
| --- | --- | --- |
| `path` | **Required.** The page to return to | |
| `after` | Minutes without use before returning | `2` |
| `triggers` | Pages to open when an entity turns on | |

### Open a page when something happens

The card can also open a page on its own, such as the camera at the front door when the doorbell rings:

```yaml
type: custom:idle-return-card
path: /dashboard-home/overview
triggers:
  - entity: binary_sensor.doorbell
    path: /dashboard-home/front-door
```

The page opens when the entity changes from `off` to `on`. The time until the return starts again, so add the card to that page too.

## Good to know

- Touching, scrolling and typing restart the time, and so does bringing the dashboard back to the front.
- An open details dialog is closed when the time is up. On the target page, the card does only that, so add it there too if you want it.
- Nothing happens while the dashboard is being edited or in the background.
- The card works on every device that shows the page, including phones.

## License

[MIT](LICENSE)
