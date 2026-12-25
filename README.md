<div align="center">

<img src="src/components/settings/tabs/foldcord/lolcord-mark.svg" width="120" alt="Lolcord logo">

# Lolcord

**A customizable Discord client mod with a clean, focused interface.**

Hundreds of plugins, a whole theme store, and a clean UI, without the bloat.

</div>

---

## What you get

- **A large plugin library** from Vencord, Equicord and Endcord, with search, category filters, sorting and list or grid view.
- **Theme management.** Browse the available theme catalog, search and filter by category, and manage installed BetterDiscord `.theme.css` themes.
- **Lolcord Profile Studio.** Preview profile cosmetics locally by default. Sharing is optional and sends the Discord user ID, profile customization, and images to the CloudCord service. Custom image and badge uploads are hosted there too; resolving a connection may fetch that user's shared profile. For another signed-in account, sync waits until you switch to it.
- **A clean settings layout.** **Lolcord** holds your home and settings; **Addons** is where plugins and themes live.
- **A quick tour** the first time you open it, so you know where everything is.
- **An animated installer** for Discord, PTB and Canary that can also repair or uninstall.

<div align="center">
<img src="src/components/settings/tabs/foldcord/tutorial/2-plugins.webp" width="49%" alt="Plugins page">
<img src="src/components/settings/tabs/foldcord/tutorial/3-themes.webp" width="49%" alt="Theme store">
</div>

## Install

1. Download `LolcordInstaller.exe` from [Lolcord Releases](https://github.com/unguents/lolcord/releases) when a verified release is published.
2. Open it, pick your Discord, and click **Install Lolcord**.
3. Open Discord. The tour shows you around.

Windows may warn you the first time because the installer isn't signed yet. Click **More info → Run anyway**.

To remove Lolcord, open the installer again and click **Uninstall**.

## Build it yourself

You need [Node.js](https://nodejs.org) and [pnpm](https://pnpm.io).

```bash
pnpm install --frozen-lockfile
pnpm build
```

Then build the installer (Windows, no extra tools needed):

```bash
bash installer/build.sh
```

It writes `installer/out/LolcordInstaller.exe`.

## Credits

Lolcord builds on a lot of great work:

- [Vencord](https://github.com/Vendicated/Vencord) by Vendicated and contributors
- [Equicord](https://github.com/Equicord/Equicord) and its contributors
- [Endcord](https://github.com/Endcord/Endcord) and its contributors, for the extra plugins in `src/endcordplugins/`
- Sincord and Endcord contributors, whose Custom Profile plugin Fake Profile is based on
- [BetterDiscord](https://github.com/BetterDiscord/BetterDiscord), for the addon card styles and the theme store

Every plugin keeps its authors' names. See [`NOTICE.md`](NOTICE.md) for the full list.

## License

- **Code:** GNU GPL v3.0 or later, see [`LICENSE`](LICENSE). BetterDiscord's card styles stay under Apache 2.0, see [`licenses/`](licenses/).
- **Original Foldcord name, logo and branding, and the CloudCord profile sync service:** © 2026 xohus & folded, see [`FOLDCORD-LICENSE.md`](FOLDCORD-LICENSE.md). Lolcord’s new mark and product identity are separate from those historical Foldcord assets.

Lolcord isn't affiliated with Discord. Client mods are against Discord's Terms of Service, so use it at your own risk.
