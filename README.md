![claude-glow themes for Claude Code](docs/banner.png)

# claude-glow

Make the window you work in all day feel a little more like your own.

A Claude Code plugin that adds four themes to the desktop and mobile apps. Each one changes the colours, your message bubbles and the background glow, in both light and dark mode.

## Quick install

Run this command.

```sh
claude plugin install themes --marketplace kalosteve/claude-glow
```

Start a new Claude Code session to see **Pine**, the default theme.

### Install from a local copy on Windows

From your local copy's folder, run this command in Windows PowerShell.

```powershell
.\install.ps1
```

Start a new Claude Code session. Keep the local folder in place after installation.

## Pick a theme

![Pine, Violet, Wine, and Lagoon in light and dark mode](docs/showcase.png)

| Theme | Colours | Command |
|---|---|---|
| Pine (default) | Deep green and warm gold | `/glow pine` |
| Violet | Purple and tangerine | `/glow violet` |
| Wine | Bordeaux red and cream | `/glow wine` |
| Lagoon | Cool cyan and coral | `/glow lagoon` |

`/glow` lists the available themes and shows your current choice. Use `/glow <id>` to switch or `/glow off` to return to the app's own look.

On desktop, right-click a reply and choose **Next theme** to cycle through the themes. Your theme choice is remembered across sessions.

**Light or dark?** There's nothing to set in the plugin. Each theme follows the app's own appearance setting, so switch the app between light, dark or system and your theme changes with it.

```
/theme light       light mode
/theme dark        dark mode
/theme system      follow your device
```

Use the built-in `/theme` command to set the app’s appearance mode and `/glow` to pick a colour theme.

**The theme command and its options:**

```
/glow              show the current theme and the choices
/glow pine         Pine
/glow violet       Violet
/glow wine         Wine
/glow lagoon       Lagoon
/glow off          back to the app's own look
```

![Light and dark colour swatches for all four themes](docs/palettes.svg)

The images are mockups. In the desktop app, the bottom of Violet dark looks lighter than intended. All four themes come in light and dark and are available only in the desktop and mobile apps.

## Uninstall

```sh
claude plugin uninstall themes@claude-glow
```

For a local install, run `.\install.ps1 -Uninstall` from the plugin folder in Windows PowerShell.

claude-glow is an independent project with no affiliation to Anthropic.

## License

[MIT](LICENSE). The exception is `make-colors` (`plugins/themes/hooks/make-colors.*` and `tools/make-colors.mjs`), a generated helper from Claude Code that this license does not cover.
