# Lolcord

<div align="center">
  <img src="src/components/settings/tabs/foldcord/lolcord-mark.svg" width="112" alt="Lolcord folded-L mark">

  **A customizable Discord desktop client, with a focused interface and a powerful add-on ecosystem.**

  Plugins, themes, useful client tools, and a clean dark-first experience — brought together under the Lolcord name.
</div>

---

## About Lolcord

Lolcord is a community-built desktop client based on the Vencord ecosystem. It brings customization and add-on management into one place while keeping the interface straightforward.

The **client, installer, settings experience, and product branding are Lolcord**. Third-party plugins, themes, integrations, and independently authored add-ons keep their original names, authorship, credits, and licenses. They are not renamed or presented as Lolcord-made features.

### Features

- **Plugin browser** — discover and manage plugins from supported ecosystems, with search, filtering, and sorting.
- **Theme browser** — browse the available theme catalog and manage installed BetterDiscord-compatible CSS themes.
- **Add-on management** — find plugin and theme controls in the dedicated Addons area.
- **Client customization** — a Lolcord-branded settings experience with a minimal, monochrome visual identity.
- **Guided introduction** — a first-run tour to help you find the main parts of the client.
- **Windows installer** — install, repair, or uninstall Lolcord for supported Discord desktop channels.

> **About CloudCord add-ons:** CloudCord-authored plugins and assets included in this project remain credited and named as their original work. In particular, the CloudCord Fake Profile plugin is kept as its own feature; it is not being renamed into a Lolcord-made profile editor. See the project notices and the relevant plugin files for attribution and licensing.

## Installation

Download a published installer from the [Lolcord GitHub Releases](https://github.com/unguents/lolcord/releases) page when a release is available.

1. Download the installer asset for the release.
2. Run it and choose the Discord installation you want to modify.
3. Follow the installer prompts, then launch Discord.

If no release asset is listed yet, there is no published installer available from that page.

Windows may display a SmartScreen warning for unsigned builds. Only run builds you trust and that you obtained from a source you trust.

To remove the client, run the installer again and choose its uninstall option.

## Build from source

### Requirements

- [Node.js](https://nodejs.org/) 22 or newer
- [pnpm](https://pnpm.io/) (the version declared in `package.json`)
- Windows for the native Windows installer build

### Build the client

```bash
git clone https://github.com/unguents/lolcord.git
cd lolcord
pnpm install --frozen-lockfile
pnpm build
```

### Build the Windows installer

From the repository root:

```bash
bash installer/build.sh
```

The installer output is written to `installer/out/LolcordInstaller.exe`.

### Useful development commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Watch and rebuild the client during development |
| `pnpm build` | Build the desktop client |
| `pnpm testTsc` | Run the TypeScript check |
| `pnpm lint` | Run ESLint |
| `pnpm lint-styles` | Run Stylelint |
| `pnpm test` | Run the repository's full test/build sequence |

## Project structure

- `src/components/settings/` — client settings and user-facing configuration.
- `src/components/settings/tabs/foldcord/` — the Lolcord-branded customization and add-on area (legacy internal paths are retained for compatibility).
- `src/endcordplugins/` — additional Endcord-origin plugins.
- `src/foldcordplugins/` — Foldcord/CloudCord-origin plugins and related integrations.
- `installer/` — Windows installer source and build scripts.
- `docs/` — project direction and QA notes.

Folder names and historical identifiers may remain for compatibility. Their presence does not change the product name: the client is **Lolcord**.

## Credits and acknowledgements

Lolcord stands on the work of upstream projects and independent developers. Thank you to the people who build and maintain:

- [Vencord](https://github.com/Vendicated/Vencord)
- [Equicord](https://github.com/Equicord/Equicord)
- [Endcord](https://github.com/Endcord/Endcord)
- [BetterDiscord](https://github.com/BetterDiscord)
- CloudCord and the original authors of the CloudCord assets and plugins included here

Individual add-ons retain their own author information. Please read [NOTICE.md](NOTICE.md), [LICENSE](LICENSE), [FOLDCORD-LICENSE.md](FOLDCORD-LICENSE.md), and the files in [licenses/](licenses/) before redistributing parts of this project. Keep all required notices with the code and assets they cover.

## Disclaimer

Lolcord is an independent, community-developed project and is **not affiliated with, endorsed by, or supported by Discord Inc.** Client modifications may carry account or service risks and may conflict with Discord's Terms of Service. Use the software at your own discretion.

## License

The main project code is licensed under **GNU GPL-3.0-or-later**, unless a file or directory states otherwise. Third-party components and assets may have separate terms; their original licenses and notices take precedence for those materials.
