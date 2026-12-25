# Lolcord product direction

This document records the first product audit and the direction for the ongoing Lolcord refresh. It is a working plan, not a completion claim.

## Product principles

- Build an original identity: monochrome, geometric, calm, readable, and recognizable at small sizes.
- Keep the existing Vencord/Equicord foundation and preserve required upstream notices.
- Improve the client experience together: settings, profile tools, add-on discovery, installer, and documentation. The website is a separate, paused workstream.
- Prefer clear states, useful explanations, predictable controls, and accessible keyboard navigation over decorative effects.
- Never advertise platform support until that platform has a verified build and installation path.

## Reference observations

The public CloudCord experience makes several product areas easy to discover: downloads and platform notes, plugin and theme catalogs, first-run guidance, profile customization, troubleshooting, changelog, and creator documentation.

The desktop client also separates major settings areas and gives add-ons consistent descriptions and enable controls. CloudCord's profile editor is a separate, independently authored feature; preserve its original name, authorship, source, and notices when integrating it.

Lolcord can independently use these general product patterns. CloudCord-owned assets may be reused where the owner has explicitly authorized it; preserve source attribution and all third-party license and copyright notices. Do not copy CloudCord site copy or private implementation details.

## Lolcord workstreams

### 1. Identity and visual system
- Create a custom folded-L mark and matching wordmark.
- Use charcoal, near-black, white, and restrained silver tones.
- Apply the same design tokens to the client home, profile editor, and installer.
- Replace Foldcord product-facing labels without removing third-party attribution or historical migration keys.

### 2. CloudCord Fake Profile integration
- Keep the original CloudCord Fake Profile plugin as a separately credited feature; do not rename it into a Lolcord-made editor or rewrite its upstream source without an explicit need.
- Preserve its original author attribution, license notices, service requirements, and existing storage behavior.
- Use CloudCord-hosted endpoints only with the service owner's authorization and keep local-save versus shared-save behavior clear.
- Ensure cosmetic simulations remain clearly distinct from real Discord subscriptions, official badges, or account privileges.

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

### 6. Website and documentation (paused)
- Website development is intentionally paused while the client is the active priority.
- Revisit the separate website project after the client refresh is complete; do not make website work a blocker for client readiness.

## Initial code findings

- The repository is a fork of Foldcord. Preserve its historical identifiers and migration keys while keeping the visible product identity Lolcord.
- Package metadata and installer branding now identify the product as Lolcord; preserve internal upstream identifiers where compatibility requires them.
- The CloudCord Fake Profile implementation is already in `src/foldcordplugins/fakeProfile/` and is retained as a separately credited plugin, not a Lolcord-made Profile Studio.
- That implementation references `getcloudcord.com` for profile sync, custom badges, custom connections/previews, shared profiles, and templates. Keep those integrations only while the service owner authorizes them; disclose that the Discord user ID, profile fields, and images are uploaded, explain how sharing works, and show how users can keep changes local.
- Storage keys containing historical CloudCord/Foldcord names should not be renamed casually; migration must preserve existing user data.
- The installer currently has a Windows-oriented build path. Other platform support needs separate verification.

## Release quality bar

Lolcord is not ready to call complete until:
- product branding is consistent across the client, installer, and docs;
- user data is preserved across upgrades and migrations;
- no unauthorized CloudCord service endpoints remain;
- builds, type checks, lint, and installer checks pass for each claimed platform;
- profile editing, add-on management, theme management, backups, repair, and uninstall are manually tested;
- third-party licenses and notices are intact;

