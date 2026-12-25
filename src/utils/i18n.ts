/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// English-only stand-in for Endcord's i18n module, so its plugins in src/endcordplugins build in Lolcord.
export function t(key: string, vars?: Record<string, string | number>): string {
    if (!vars) return key;
    return Object.entries(vars).reduce((s, [k, v]) => s.replace(new RegExp(String.fromCharCode(123) + k + String.fromCharCode(125), "g"), String(v)), key);
}

export const tPluginDesc = (_name: string, description: string) => description;

export function useI18n() {
    return { lang: "en", t, tPluginDesc, setLanguage: (_lang: string) => { } };
}
