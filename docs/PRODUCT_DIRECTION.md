# Lolcord product direction

This document records the first product audit and the direction for the ongoing Lolcord refresh. It is a working plan, not a completion claim.

## Product principles

- Build an original identity: monochrome, geometric, calm, readable, and recognizable at small sizes.
- Keep the existing Vencord/Equicord foundation and preserve required upstream notices.
- Improve the whole experience together: client settings, profile tools, add-on discovery, installer, documentation, and website.
- Prefer clear states, useful explanations, predictable controls, and accessible keyboard navigation over decorative effects.
- Never advertise platform support until that platform has a verified build and installation path.

## Reference observations

The public CloudCord experience makes several product areas easy to discover: downloads and platform notes, plugin and theme catalogs, first-run guidance, profile customization, troubleshooting, changelog, and creator documentation.

The desktop client also separates major settings areas and gives add-ons consistent descriptions and enable controls. Its profile editor groups related controls and provides a preview alongside the editor.

Lolcord can independently use these general product patterns. CloudCord-owned assets may be reused where the owner has explicitly authorized it; preserve source attribution and all third-party license and copyright notices. Do not copy CloudCord site copy or private implementation details.

## Lolcord workstreams

### 1. Identity and visual system
- Create a custom folded-L mark and matching wordmark.
- Use charcoal, near-black, white, and restrained silver tones.
- Apply the same design tokens to the client home, profile editor, website, and installer.
- Replace Foldcord product-facing labels without removing third-party attribution or historical migration keys.

### 2. Profile Studio
- Keep personal avatar, banner, display name, biography, color, and profile-layout editing.
- Improve the live preview, field validation, image feedback, and responsive layout.
- Add dependable local presets and explicit import/export.
- Keep local data local by default and explain exactly what export or sharing actions do.
- Do not depend on CloudCord-hosted endpoints unless the service owner has explicitly authorized the integration and its data handling has been reviewed.
- Do not represent cosmetic previews as real Discord subscriptions, official badges, or account privileges.

### 3. Add-ons
- Improve search, filtering, sorting, categories, compatibility notes, and descriptions.
- Make source and author attribution visible.
- Explain when a change needs a reload.
- Keep the existing plugin system and avoid enabling add-ons without user action.

### 4. Themes
- Improve theme discovery, previews, format labels, and compatibility information.
- Make import, enable, disable, and restore states clear.
- Keep theme credits and original source links.

### 5. Installer and updates
- Audit every supported platform before claiming support.
- Improve install, repair, update, rollback, diagnostics, and uninstall flows where the platform supports them.
- Make failures actionable and preserve user settings during repair.

### 6. Website and documentation
- Build an original, responsive Lolcord website with overview, features, add-ons, themes, downloads, setup, FAQ, changelog, and legal pages.
- Do not invent download counts, platform support, release status, or compatibility claims.
- Publish through GitHub Pages after repository settings and deployment checks are confirmed.

## Initial code findings

- The repository is a fork of Foldcord. Preserve its historical identifiers and migration keys while keeping the visible product identity Lolcord.
- The package metadata still identifies the package as Equicord.
- The Fake Profile implementation is already in `src/foldcordplugins/fakeProfile/`.
- That implementation references `getcloudcord.com` for profile sync, custom badges, custom connections/previews, shared profiles, and templates. Keep those integrations only while the service owner authorizes them; disclose that the Discord user ID, profile fields, and images are uploaded, explain how sharing works, and show how users can keep changes local.
- Storage keys containing historical CloudCord/Foldcord names should not be renamed casually; migration must preserve existing user data.
- The installer currently has a Windows-oriented build path. Other platform support needs separate verification.

## Release quality bar

Lolcord is not ready to call complete until:
- product branding is consistent across the client, installer, website, and docs;
- user data is preserved across upgrades and migrations;
- no unauthorized CloudCord service endpoints remain;
- builds, type checks, lint, and installer checks pass for each claimed platform;
- profile editing, add-on management, theme management, backups, repair, and uninstall are manually tested;
- third-party licenses and notices are intact;
- the website's download links point only to real, verified releases.
