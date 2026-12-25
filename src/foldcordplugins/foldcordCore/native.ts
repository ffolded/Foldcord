/*
 * Lolcord
 * Copyright (c) 2026 xohus and CloudCord
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { THEMES_DIR } from "@main/utils/constants";
import { ensureSafePath } from "@main/utils/ensureSafePath";
import { IpcMainInvokeEvent } from "electron";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "fs";

const STORE_URL = "https://api.betterdiscord.app/v3/store/themes";
const MAX_THEME_BYTES = 5 * 1024 * 1024;

// The store API sends no CORS headers, so the renderer asks the main process.
export async function fetchThemeStore(_: IpcMainInvokeEvent): Promise<string> {
    const res = await fetch(STORE_URL, { headers: { "User-Agent": "Lolcord", Accept: "application/json" } });
    if (!res.ok) throw new Error(`Theme store returned ${res.status}`);
    return res.text();
}

function themePath(fileName: string) {
    if (!/^[\w .()+-]+\.theme\.css$/i.test(fileName)) return null;
    return ensureSafePath(THEMES_DIR, fileName);
}

export async function installTheme(_: IpcMainInvokeEvent, url: string, fileName: string) {
    let source: URL;
    try {
        source = new URL(url);
    } catch {
        throw new Error("Invalid theme source URL");
    }
    if (source.protocol !== "https:" || source.hostname !== "raw.githubusercontent.com" || source.username || source.password) {
        throw new Error("Theme sources must be HTTPS URLs from raw.githubusercontent.com");
    }

    const path = themePath(fileName);
    if (!path) throw new Error("Invalid theme file name");

    // Do not follow redirects: the source allowlist must also apply to the final download host.
    const res = await fetch(source, { redirect: "manual", signal: AbortSignal.timeout(30_000) });
    if (res.status >= 300 && res.status < 400) throw new Error("Theme source redirected to an unsupported host");
    if (!res.ok) throw new Error(`Download failed (${res.status})`);

    const declaredLength = Number(res.headers.get("content-length"));
    if (Number.isFinite(declaredLength) && declaredLength > MAX_THEME_BYTES) {
        throw new Error("Theme file exceeds the 5 MB size limit");
    }

    const bytes = await res.arrayBuffer();
    if (bytes.byteLength === 0) throw new Error("Theme download was empty");
    if (bytes.byteLength > MAX_THEME_BYTES) throw new Error("Theme file exceeds the 5 MB size limit");

    const css = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    mkdirSync(THEMES_DIR, { recursive: true });
    writeFileSync(path, css, "utf-8");
}

export async function uninstallTheme(_: IpcMainInvokeEvent, fileName: string) {
    const path = themePath(fileName);
    if (path && existsSync(path)) rmSync(path);
}
