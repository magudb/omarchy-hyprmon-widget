# waybar-hyprmon-widget

A Hyprland monitor profile manager: a status widget for your bar and an
interactive TUI for switching hyprmon profiles.

The bar widget works with **Waybar** (as a custom JSON module) and with
**Omarchy 4**'s Quickshell bar (as a shell plugin — see below — or as a
built-in `command` module, no plugin required).

## Features

- 🖥️ **Monitor Detection**: Automatically detects and displays connected monitors
- 📊 **Real-time Status**: Shows current monitor configuration in the bar
- 🎯 **Profile Management**: Interactive TUI for selecting and applying hyprmon profiles
- ⚡ **Fast Switching**: Quick profile switching with keyboard shortcuts or mouse
- 🎨 **Beautiful Interface**: Styled with Lip Gloss for a modern terminal UI
- 🐧 **Linux Native**: Built specifically for Hyprland on Linux

## Prerequisites

- **Hyprland**: The window manager this widget is designed for
- **hyprctl**: Hyprland's control utility (comes with Hyprland)
- **hyprmon**: Monitor profile management tool for Hyprland
- A bar that can run custom modules: **Waybar** or the **Omarchy 4** Quickshell bar

## Installation

### From Release (Recommended)

Download the latest binary from the [releases page](../../releases):

```bash
# For x86_64 systems
wget https://github.com/magudb/waybar-hyprmon-widget/releases/latest/download/waybar-hyprmon-widget_Linux_x86_64.tar.gz
tar -xzf waybar-hyprmon-widget_Linux_x86_64.tar.gz
sudo mv waybar-hyprmon-widget /usr/local/bin/

# For ARM64 systems
wget https://github.com/magudb/waybar-hyprmon-widget/releases/latest/download/waybar-hyprmon-widget_Linux_arm64.tar.gz
tar -xzf waybar-hyprmon-widget_Linux_arm64.tar.gz
sudo mv waybar-hyprmon-widget /usr/local/bin/
```

### From Source

```bash
git clone https://github.com/magudb/waybar-hyprmon-widget.git
cd waybar-hyprmon-widget
go build -o waybar-hyprmon-widget .
sudo mv waybar-hyprmon-widget /usr/local/bin/
```

## Omarchy 4 (Quickshell bar)

Omarchy 4 replaced Waybar with the Quickshell-based `omarchy-shell` bar. This
repository is an **Omarchy shell plugin**: the `manifest.json` at the
repository root declares a bar widget that polls the binary and opens the TUI
on click — the same behavior as the Waybar module.

### Install

```bash
git clone https://github.com/magudb/waybar-hyprmon-widget.git
cd waybar-hyprmon-widget
./install-omarchy.sh
```

The script builds the binary into `~/.local/bin` (which must be on the
shell's PATH) and registers this repository as the `magudb.hyprmon` plugin:

- `./install-omarchy.sh` — adds the plugin from the git remote (or upstream)
- `./install-omarchy.sh --local` — registers this checkout itself
- `./install-omarchy.sh --url <repo>` — build here, add the plugin from another repo

Or do it by hand:

```bash
go build -o waybar-hyprmon-widget .
install -Dm0755 ./waybar-hyprmon-widget ~/.local/bin/
omarchy plugin add https://github.com/magudb/waybar-hyprmon-widget --enable --yes
```

After enabling, the widget appears in the bar's right section. Drag it to
reorder it.

### Widget settings

The widget polls the binary on an interval and opens the TUI through the
shell's TUI launcher. All of it can be overridden inline in
`~/.config/omarchy/shell.json` (see `omarchy-shell.example.json` for the
full layout):

```json
{ "id": "magudb.hyprmon", "binary": "waybar-hyprmon-widget", "interval": 10 }
```

| Setting    | Default                         | Meaning                                          |
|------------|---------------------------------|--------------------------------------------------|
| `binary`   | `waybar-hyprmon-widget`         | Executable to poll (and to run `tui` on click)  |
| `interval` | `10`                            | Poll interval in seconds (minimum 1)             |
| `launcher` | `omarchy-launch-or-focus-tui`   | Launcher used to open the TUI in a terminal      |

While the binary is missing or failing, the widget hides itself after a few
failed polls and keeps retrying more slowly, so it reappears on its own once
the binary is installed or Hyprland is back.

### Alternative: no plugin (built-in command module)

If you would rather not register a plugin, the Omarchy bar also understands
plain waybar-style command modules — the binary is a drop-in for that:

```json
{
  "id": "hyprmon",
  "type": "command",
  "exec": "waybar-hyprmon-widget",
  "interval": 10,
  "onClick": "omarchy-launch-or-focus-tui waybar-hyprmon-widget tui"
}
```

Put this under `bar.layout.<section>` in `shell.json`. The only difference
from the plugin: you manage the module entry in `shell.json` yourself, and
there is no inline per-widget settings UI.

### Troubleshooting

- **Widget not in the bar**: check `omarchy plugin list` (the plugin must be
  enabled) and that `waybar-hyprmon-widget` runs from a plain login shell —
  it should print one JSON line. After copying the plugin in manually, run
  `omarchy-shell shell rescanPlugins`.
- **Widget appears then disappears**: the binary is failing; run
  `waybar-hyprmon-widget` by hand to see why (hyprmon missing, Hyprland down,
  ...).

## Waybar

### Waybar Configuration

Add the following module to your Waybar configuration (`~/.config/waybar/config`):

```json
{
    "modules-left": ["hyprland/workspaces"],
    "modules-center": ["clock"],
    "modules-right": ["custom/hyprmon", "pulseaudio", "network", "battery"],

    "custom/hyprmon": {
        "format": "{}",
        "return-type": "json",
        "exec": "waybar-hyprmon-widget",
        "on-click": "waybar-hyprmon-widget tui",
        "interval": 10,
        "tooltip": true
    }
}
```

### Waybar Styling

Add styling to your Waybar CSS (`~/.config/waybar/style.css`):

```css
#custom-hyprmon {
    padding: 0 10px;
    margin: 0 4px;
    background-color: #2e3440;
    color: #d8dee9;
    border-radius: 4px;
}

#custom-hyprmon:hover {
    background-color: #3b4252;
}
```

## Command line usage

```bash
# Display current monitor information (JSON output for the bar)
waybar-hyprmon-widget

# Launch interactive profile selector
waybar-hyprmon-widget tui

# Show help
waybar-hyprmon-widget --help
```

### TUI Controls

When you click the widget or run `waybar-hyprmon-widget tui`, an interactive terminal interface opens:

- **↑/k, ↓/j**: Navigate between profiles
- **Enter/Space**: Select and apply profile
- **1-9**: Quick select profile by number
- **Mouse**: Click to select, scroll to navigate
- **q/Ctrl+c/Esc**: Quit without changes

## Widget Output

The widget displays:

- **Single Monitor**: `󰍹` (monitor icon)
- **Multiple Monitors**: `󰍹 N` (where N is the number of monitors)
- **No Monitors**: `No monitors`

### Tooltip Information

The tooltip provides detailed information:

```
Active Profile: work-setup

Monitor Setup:

1. DP-1 - 2560x1440@144.0Hz (1.0x scale)
2. HDMI-A-1 - 1920x1080@60.0Hz (1.0x scale)

Click to open profile selector
```

## Development

### Building

```bash
git clone https://github.com/magudb/waybar-hyprmon-widget.git
cd waybar-hyprmon-widget
go mod download
go build -o waybar-hyprmon-widget .
```

### Testing

```bash
# Go tests
go test -v ./...

# Linting
golangci-lint run

# Check formatting
gofmt -s -l .

# Omarchy plugin manifest validation (mirrors the shell's rules)
bash scripts/validate-manifest.sh

# Bar widget output-parsing tests (node, no QML runtime needed)
node scripts/test-model.mjs
```

The Omarchy plugin code lives in `omarchy-plugin/`; `HyprmonModel.js` is
deliberately Qt-free so its parsing logic is unit testable under node.

### Continuous Integration

GitHub Actions (`.github/workflows/ci.yml`) runs three jobs on every push to
`master` and on all pull requests:

- **Lint** – `gofmt -s`, `golangci-lint`, `shellcheck` (install and
  validation scripts), `node --check` for the plugin JS, manifest
  validation, and a JSON syntax check of the root-level `.json` files.
- **Test** – `go vet`, the Go test suite, the node plugin-model tests, a
  full build, and a `--help` smoke test of the binary.
- **Package Omarchy plugin** – builds a
  `magudb.hyprmon-v<version>.tar.gz` source tarball (manifest, plugin,
  shell example, install script, README) plus a `sha256` checksum, uploaded
  as workflow artifacts.

The full Quickshell bar-widget contract tests cannot run in CI (they need a
live Wayland compositor), so the plugin's parsing logic is covered by the node
tests and the QML is validated by the shell at load time.

### Release

Releases are published by GitHub Actions (`.github/workflows/release.yml`)
when a GitHub release is created:

- **GoReleaser** builds and uploads the `waybar-hyprmon-widget` binaries
  (linux/amd64 and linux/arm64) plus `checksums.txt`.
- **Package Omarchy plugin** builds
  `magudb.hyprmon-v<version>.tar.gz` with the manifest version synced to
  the release tag, plus a `sha256` checksum, uploaded as release assets.

To cut a release:

```bash
git tag v1.0.0
git push origin v1.0.0
```

then create a release for that tag in the GitHub UI (or with
`gh release create`).

## Dependencies

- [Bubble Tea](https://github.com/charmbracelet/bubbletea) - TUI framework
- [Lip Gloss](https://github.com/charmbracelet/lipgloss) - Terminal styling
- [Cobra](https://github.com/spf13/cobra) - CLI framework

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built for the [Hyprland](https://hyprland.org/) community
- Inspired by other Waybar widgets and the need for easy monitor management
- Uses the excellent [Charm](https://charm.sh/) TUI libraries

## Support

If you encounter any issues or have questions:

1. Check the [issues page](../../issues) for existing solutions
2. Create a new issue with detailed information about your setup
3. Include relevant logs and configuration files

---

**Made with ❤️ for the Hyprland community**
