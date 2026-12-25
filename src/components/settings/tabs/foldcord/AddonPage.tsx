/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { isPluginEnabled, plugins } from "@api/PluginManager";
import { Settings, useSettings } from "@api/Settings";
import { FolderIcon, SearchIcon } from "@components/Icons";
import { AddonCard } from "@components/settings/AddonCard";
import { openSettingsTabModal, SettingsTab } from "@components/settings/tabs/BaseTab";
import type { UserThemeHeader } from "@main/themes";
import { classNameFactory } from "@utils/css";
import { promptToRestart } from "@utils/promptToRestart";
import type { PluginNative } from "@utils/types";
import { showToast, useEffect, useMemo, useRef, useState } from "@webpack/common";

import { PluginCard } from "../plugins/PluginCard";
import ThemesTab from "../themes";

const cl = classNameFactory("fc-addons-");

type Sort = "name" | "enabled";

const uniqueTags = (values: Array<string[] | undefined>) => [...new Set(values.flatMap(tags => tags ?? []).map(tag => tag.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));

const ListIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="4" width="18" height="6" rx="1.5" /><rect x="3" y="14" width="18" height="6" rx="1.5" /></svg>
);
const GridIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" /></svg>
);
const OffIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
);

export function AddonHeader({ title, count, query, setQuery }: { title: string; count: number; query: string; setQuery(q: string): void; }) {
    return (
        <div className={cl("header")}>
            <h2 className={cl("title")}>{title}<span className={cl("count")}>{count}</span></h2>
            <label className={cl("search")}>
                <SearchIcon width={16} height={16} />
                <input type="search" aria-label={`Search ${title}`} value={query} onChange={e => setQuery(e.currentTarget.value)} placeholder={`Search ${count} ${title.toLowerCase()}...`} />
            </label>
        </div>
    );
}

/** The plugins people can turn on and off; shared by Home and the Plugins page so the counts match. */
export const listablePlugins = () =>
    Object.values(plugins).filter(p => !p.hidden && !p.required && !(p.name.endsWith("API") && !p.settings?.def));

// Render cards in pages as you scroll, so opening Plugins stays fast.
const PAGE = 48;

function LoadMore({ onVisible }: { onVisible(): void; }) {
    const ref = useRef<HTMLButtonElement>(null);
    const onVisibleRef = useRef(onVisible);
    onVisibleRef.current = onVisible;

    useEffect(() => {
        if (!ref.current || typeof IntersectionObserver === "undefined") return;
        const observer = new IntersectionObserver(entries => {
            if (entries[0]?.isIntersecting) onVisibleRef.current();
        }, { rootMargin: "600px" });
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return <button ref={ref} type="button" className={cl("more")} onClick={onVisible}>Load more</button>;
}

export function PluginsPage() {
    useSettings(["plugins.*"]);
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState<Sort>("name");
    const [category, setCategory] = useState("all");
    const [status, setStatus] = useState<"all" | "enabled" | "disabled">("all");
    const [grid, setGrid] = useState(false);
    const [, force] = useState(0);
    const [limit, setLimit] = useState(PAGE);
    useEffect(() => setLimit(PAGE), [query, sort, category, status]);

    const visible = useMemo(listablePlugins, []);
    const categories = useMemo(() => uniqueTags(visible.map(plugin => plugin.tags)), [visible]);
    const enabledPluginCount = visible.filter(plugin => isPluginEnabled(plugin.name)).length;

    const q = query.trim().toLowerCase();
    const shown = visible
        .filter(p => (status === "all" || isPluginEnabled(p.name) === (status === "enabled")) && (category === "all" || p.tags?.some(tag => tag === category)) && (!q || (p.displayName || p.name).toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.tags?.some(t => t.toLowerCase().includes(q))))
        .sort((a, b) => sort === "enabled"
            ? Number(isPluginEnabled(b.name)) - Number(isPluginEnabled(a.name)) || (a.displayName || a.name).localeCompare(b.displayName || b.name)
            : (a.displayName || a.name).localeCompare(b.displayName || b.name));

    const onRestartNeeded = () => promptToRestart("reload", { subtitle: "Reload Discord to finish turning this plugin on or off." });

    const disableAll = () => {
        let changed = false;
        for (const p of visible) if (Settings.plugins[p.name]?.enabled) { Settings.plugins[p.name].enabled = false; changed = true; }
        force(n => n + 1);
        if (changed) promptToRestart("reload", { subtitle: "Reload Discord to turn all plugins off." });
    };

    return (
        <SettingsTab>
            <AddonHeader title="Plugins" count={shown.length} query={query} setQuery={setQuery} />
            <div className={cl("controls")}>
                <div className={cl("basic")}>
                    {!IS_WEB && (
                        <button type="button" className={cl("icon-btn")} title="Open settings folder" aria-label="Open settings folder" onClick={() => VencordNative.settings.openFolder()}><FolderIcon width={20} height={20} /></button>
                    )}
                    <button type="button" className={cl("icon-btn")} title={enabledPluginCount ? `Disable all (${enabledPluginCount} enabled)` : "All plugins are already disabled"} aria-label="Disable all plugins" disabled={!enabledPluginCount} onClick={disableAll}><OffIcon /></button>
                </div>
                <div className={cl("advanced")}>
                    <label className={cl("select")}>
                        Status:
                        <select value={status} onChange={e => setStatus(e.currentTarget.value as typeof status)}>
                            <option value="all">All</option>
                            <option value="enabled">Enabled</option>
                            <option value="disabled">Disabled</option>
                        </select>
                    </label>
                    <label className={cl("select")}>
                        Category:
                        <select value={category} onChange={e => setCategory(e.currentTarget.value)}>
                            <option value="all">All</option>
                            {categories.map(tag => <option key={tag} value={tag}>{tag}</option>)}
                        </select>
                    </label>
                    <label className={cl("select")}>
                        Sort by:
                        <select value={sort} onChange={e => setSort(e.currentTarget.value as Sort)}>
                            <option value="name">Name</option>
                            <option value="enabled">Enabled first</option>
                        </select>
                    </label>
                    <div className={cl("views")}>
                        <button type="button" className={cl("view", { "view-on": !grid })} title="List view" aria-label="List view" aria-pressed={!grid} onClick={() => setGrid(false)}><ListIcon /></button>
                        <button type="button" className={cl("view", { "view-on": grid })} title="Grid view" aria-label="Grid view" aria-pressed={grid} onClick={() => setGrid(true)}><GridIcon /></button>
                    </div>
                </div>
            </div>

            {shown.length === 0
                ? <div className={cl("empty")}>{query ? <>No plugins match “{query}”.</> : <>No plugins match these filters.</>} {(query || category !== "all" || status !== "all") && <button type="button" className={cl("install")} onClick={() => { setQuery(""); setCategory("all"); setStatus("all"); setSort("name"); }}>Clear filters</button>}</div>
                : (
                    <div className={cl("list", { grid })}>
                        {shown.slice(0, limit).map(p => <PluginCard key={p.name} plugin={p} disabled={false} onRestartNeeded={onRestartNeeded} />)}
                    </div>
                )}
            {shown.length > limit && <LoadMore onVisible={() => setLimit(l => l + PAGE)} />}
        </SettingsTab>
    );
}

const RefreshIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" /></svg>
);
const LinkIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
);

interface StoreTheme {
    id: number;
    name: string;
    description: string;
    version: string;
    author: { display_name: string; };
    downloads: number;
    likes: string;
    tags: string[];
    file_name: string;
    thumbnail_url: string | null;
    latest_source_url: string;
}

const Native = VencordNative.pluginHelpers.FoldcordCore as PluginNative<typeof import("../../../../foldcordplugins/foldcordCore/native")>;

let storeCache: StoreTheme[] | null = null;
const safeThemeFileName = (value: string) => /^[a-z0-9][a-z0-9._-]*\.theme\.css$/i.test(value) && !value.includes("..");
const isStoreTheme = (value: unknown): value is StoreTheme => {
    if (!value || typeof value !== "object") return false;
    const theme = value as Partial<StoreTheme>;
    return typeof theme.id === "number" && Number.isSafeInteger(theme.id) && theme.id > 0
        && typeof theme.name === "string" && theme.name.trim().length > 0
        && typeof theme.description === "string"
        && typeof theme.version === "string"
        && typeof theme.author === "object" && theme.author !== null
        && typeof theme.author.display_name === "string" && theme.author.display_name.trim().length > 0
        && typeof theme.downloads === "number" && Number.isSafeInteger(theme.downloads) && theme.downloads >= 0
        && typeof theme.likes === "string"
        && Array.isArray(theme.tags) && theme.tags.every(tag => typeof tag === "string")
        && typeof theme.file_name === "string" && safeThemeFileName(theme.file_name)
        && (theme.thumbnail_url === null || typeof theme.thumbnail_url === "string")
        && typeof theme.latest_source_url === "string" && theme.latest_source_url.trim().length > 0;
};
async function fetchStore() {
    if (storeCache) return storeCache;
    const parsed: unknown = JSON.parse(await Native.fetchThemeStore());
    if (!Array.isArray(parsed)) throw new Error("The theme catalog returned an invalid response.");
    const validThemes = parsed.filter(isStoreTheme);
    if (parsed.length > 0 && validThemes.length === 0) throw new Error("The theme catalog did not contain any valid theme entries.");
    storeCache = validThemes;
    return storeCache;
}

const linkName = (url: string) => {
    const file = url.split("/").pop() ?? url;
    try { return decodeURIComponent(file).replace(/\.theme\.css$|\.css$/i, ""); } catch { return file.replace(/\.theme\.css$|\.css$/i, ""); }
};

const safeHttpsUrl = (value: string) => {
    try {
        const url = new URL(value);
        return url.protocol === "https:" && !url.username && !url.password ? url.toString() : null;
    } catch {
        return null;
    }
};

/** Keep the browse UI aligned with the native installer source allowlist. */
const safeThemeDownloadUrl = (value: string) => {
    const safe = safeHttpsUrl(value);
    if (!safe) return null;
    try {
        const url = new URL(safe);
        return value.startsWith("https://raw.githubusercontent.com/") && url.hostname === "raw.githubusercontent.com" && !url.username && !url.password ? url.toString() : null;
    } catch {
        return null;
    }
};

/** Theme thumbnails are served by the BetterDiscord catalog; reject unsafe or off-origin URLs. */
const safeThemeThumbnail = (value: string | null) => {
    if (!value?.trim()) return null;
    try {
        const url = new URL(value, "https://betterdiscord.app");
        return url.origin === "https://betterdiscord.app" && !url.username && !url.password ? url.toString() : null;
    } catch {
        return null;
    }
};

/**
 * Most BetterDiscord themes @import their real stylesheet (plus images and fonts) from the
 * author's site, which Discord's CSP blocks. Ask the user to allow those sites, once per site,
 * using the existing CSP prompt. The change applies after Discord restarts.
 */
async function allowThemeSources(fileName: string) {
    const css = await VencordNative.themes.getThemeData(fileName);
    if (!css) return;
    const origins = new Set<string>();
    for (const m of css.matchAll(/(?:@import\s+(?:url\()?|url\()\s*["']?(https:\/\/[^"')\s;]+)/gi)) {
        try { origins.add(new URL(m[1]).origin); } catch { }
    }
    const directives = ["style-src", "img-src", "font-src"];
    const needed: string[] = [];
    for (const origin of origins) {
        if (!await VencordNative.csp.isDomainAllowed(origin, directives)) needed.push(origin);
    }
    if (!needed.length) return;
    const result = await VencordNative.csp.requestAddOverride(needed, directives, "Themes");
    if (result === "ok") {
        showToast({ text: "Restart Discord to finish loading this theme", variant: "success" } as any);
    }
}

interface Row {
    key: string;
    name: string;
    author?: string;
    description?: string;
    version?: string;
    on: boolean;
    set(on: boolean): void;
    remove?(): void;
}

export function ThemesPage() {
    const settings = useSettings(["enabledThemes", "themeLinks", "enabledThemeLinks"]);
    const [mode, setMode] = useState<"installed" | "browse">("installed");
    const [themes, setThemes] = useState<UserThemeHeader[] | null>(null);
    const [store, setStore] = useState<StoreTheme[] | null>(storeCache);
    const [storeError, setStoreError] = useState("");
    const [themesError, setThemesError] = useState("");
    const [themesLoading, setThemesLoading] = useState(false);
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState<Sort>("name");
    const [category, setCategory] = useState("all");
    const [status, setStatus] = useState<"all" | "enabled" | "disabled">("all");
    const [grid, setGrid] = useState(false);
    const [themeLimit, setThemeLimit] = useState(PAGE);
    useEffect(() => setThemeLimit(PAGE), [query, sort, category, status, mode]);

    const refreshLock = useRef(false);
    const refresh = async () => {
        if (refreshLock.current) return;
        refreshLock.current = true;
        setThemesLoading(true);
        setThemesError("");
        try {
            setThemes(await VencordNative.themes.getThemesList());
        } catch (error) {
            setThemesError(error instanceof Error ? error.message : String(error));
        } finally {
            refreshLock.current = false;
            setThemesLoading(false);
        }
    };
    useEffect(() => {
        void refresh();
    }, []);
    const [storeAttempt, setStoreAttempt] = useState(0);
    useEffect(() => {
        if (mode !== "browse" || store || storeError) return;
        let active = true;
        fetchStore().then(
            data => { if (active) setStore(data); },
            error => { if (active) setStoreError(String(error?.message ?? error)); }
        );
        return () => { active = false; };
    }, [mode, store, storeError, storeAttempt]);

    const isOn = (f: string) => settings.enabledThemes.includes(f);
    const setOn = (f: string, on: boolean) => {
        settings.enabledThemes = on ? [...new Set([...settings.enabledThemes, f])] : settings.enabledThemes.filter(x => x !== f);
        if (on) void allowThemeSources(f).catch(error => showToast({ text: "Couldn’t check theme asset permissions", variant: "critical" } as any));
    };
    const linkOn = (url: string) => settings.enabledThemeLinks.includes(url);
    const setLinkOn = (url: string, on: boolean) => {
        settings.enabledThemeLinks = on ? [...new Set([...settings.enabledThemeLinks, url])] : settings.enabledThemeLinks.filter(x => x !== url);
    };
    const [busy, setBusy] = useState<string | null>(null);
    const operationLock = useRef(false);
    const installedFiles = new Set((themes ?? []).map(t => t.fileName));
    const install = async (t: StoreTheme) => {
        if (operationLock.current || busy !== null) return;
        operationLock.current = true;
        setBusy(t.file_name);
        try {
            const source = safeThemeDownloadUrl(t.latest_source_url);
            if (!source) throw new Error("Theme downloads must use HTTPS from raw.githubusercontent.com.");
            if (!safeThemeFileName(t.file_name)) {
                throw new Error("The theme filename is not safe.");
            }
            await Native.installTheme(source, t.file_name);
            await refresh();
            setOn(t.file_name, true);
        } catch (e) {
            const reason = e instanceof Error ? e.message : String(e);
            showToast({ text: "Couldn't install " + t.name + (reason ? ": " + reason.slice(0, 160) : ""), variant: "critical" } as any);
        } finally { operationLock.current = false; setBusy(null); }
    };
    const uninstall = async (fileName: string) => {
        if (operationLock.current || busy !== null) return;
        operationLock.current = true;
        setBusy(fileName);
        try {
            await Native.uninstallTheme(fileName);
            settings.enabledThemes = settings.enabledThemes.filter(theme => theme !== fileName);
            await refresh();
        } catch (error) {
            const reason = error instanceof Error ? error.message : String(error);
            showToast({ text: "Couldn’t remove " + fileName + (reason ? ": " + reason.slice(0, 160) : ""), variant: "critical" } as any);
        } finally {
            operationLock.current = false;
            setBusy(null);
        }
    };
    const removeLink = (url: string) => {
        settings.themeLinks = settings.themeLinks.filter(x => x !== url);
        setLinkOn(url, false);
    };

    const q = query.trim().toLowerCase();
    const match = (...v: (string | undefined)[]) => !q || v.some(x => x?.toLowerCase().includes(q));
    const installed: Row[] = [
        ...(themes ?? []).map(t => ({
            key: t.fileName, name: t.name, author: t.author, description: t.description, version: t.version,
            on: isOn(t.fileName), set: (on: boolean) => setOn(t.fileName, on),
            remove: () => uninstall(t.fileName)
        })),
        ...settings.themeLinks.map(url => ({
            key: url, name: linkName(url), author: undefined, version: undefined, description: url,
            on: linkOn(url), set: (on: boolean) => setLinkOn(url, on), remove: () => removeLink(url)
        }))
    ]
        .filter(r => (status === "all" || r.on === (status === "enabled")) && match(r.name, r.author, r.description))
        .sort((a, b) => sort === "enabled" ? Number(b.on) - Number(a.on) || a.name.localeCompare(b.name) : a.name.localeCompare(b.name));

    const categories = uniqueTags((store ?? []).map(theme => theme.tags));
    const browse = (store ?? [])
        .filter(t => (category === "all" || t.tags.includes(category)) && match(t.name, t.author.display_name, t.description, ...t.tags))
        .sort((a, b) => sort === "enabled" ? b.downloads - a.downloads || a.name.localeCompare(b.name) : a.name.localeCompare(b.name));

    const count = mode === "installed" ? installed.length : browse.length;
    const visibleBrowse = browse.slice(0, themeLimit);
    const retryStore = () => {
        storeCache = null;
        setStore(null);
        setStoreError("");
        setStoreAttempt(attempt => attempt + 1);
    };

    const clearFilters = () => {
        setQuery("");
        setCategory("all");
        setStatus("all");
        setSort("name");
    };

    return (
        <SettingsTab>
            <AddonHeader title="Themes" count={count} query={query} setQuery={setQuery} />
            <div className={cl("controls")}>
                <div className={cl("basic")}>
                    <div className={cl("modes")}>
                        <button type="button" className={cl("mode", { "mode-on": mode === "installed" })} aria-pressed={mode === "installed"} onClick={() => setMode("installed")}>Installed</button>
                        <button type="button" className={cl("mode", { "mode-on": mode === "browse" })} aria-pressed={mode === "browse"} onClick={() => setMode("browse")}>Browse</button>
                    </div>
                    {!IS_WEB && (
                        <button type="button" className={cl("icon-btn")} title="Open themes folder" aria-label="Open themes folder" onClick={() => VencordNative.themes.openFolder()}><FolderIcon width={20} height={20} /></button>
                    )}
                    <button type="button" className={cl("icon-btn")} title="Reload themes" aria-label="Reload themes" disabled={themesLoading || busy !== null} onClick={refresh}><RefreshIcon /></button>
                    <button type="button" className={cl("icon-btn")} title="Theme links and advanced options" aria-label="Theme links and advanced options" onClick={() => openSettingsTabModal(ThemesTab)}><LinkIcon /></button>
                </div>
                <div className={cl("advanced")}>
                    {mode === "installed" && <label className={cl("select")}>
                        Status:
                        <select value={status} onChange={e => setStatus(e.currentTarget.value as typeof status)}>
                            <option value="all">All</option>
                            <option value="enabled">Enabled</option>
                            <option value="disabled">Disabled</option>
                        </select>
                    </label>}
                    {mode === "browse" && <label className={cl("select")}>
                        Category:
                        <select value={category} onChange={e => setCategory(e.currentTarget.value)}>
                            <option value="all">All</option>
                            {categories.map(tag => <option key={tag} value={tag}>{tag}</option>)}
                        </select>
                    </label>}
                    <label className={cl("select")}>
                        Sort by:
                        <select value={sort} onChange={e => setSort(e.currentTarget.value as Sort)}>
                            <option value="name">Name</option>
                            <option value="enabled">{mode === "browse" ? "Most downloaded" : "Enabled first"}</option>
                        </select>
                    </label>
                    <div className={cl("views")}>
                        <button type="button" className={cl("view", { "view-on": !grid })} title="List view" aria-pressed={!grid} onClick={() => setGrid(false)}><ListIcon /></button>
                        <button type="button" className={cl("view", { "view-on": grid })} title="Grid view" aria-pressed={grid} onClick={() => setGrid(true)}><GridIcon /></button>
                    </div>
                </div>
            </div>

            {mode === "installed" && (themesError
                ? <div className={cl("empty")}>Couldn't load installed themes: {themesError} <button className={cl("install")} onClick={() => void refresh()}>Retry</button></div>
                : themesLoading && themes === null
                    ? <div className={cl("empty")}>Loading installed themes…</div>
                    : installed.length === 0
                        ? (
                            <div className={cl("empty")}>
                                {q || status !== "all"
                                    ? <>No installed themes match your filters. <button className={cl("install")} onClick={clearFilters}>Clear filters</button></>
                                    : <>No themes yet. Open <b>Browse</b> to install one, or put <code>.theme.css</code> files in your themes folder.</>}
                            </div>
                        )
                        : (
                            <div className={cl("list", { grid })}>
                                {installed.map(r => (
                                    <AddonCard
                                key={r.key}
                                name={r.name}
                                author={r.author}
                                description={r.description}
                                enabled={r.on}
                                setEnabled={r.set}
                                footer={(r.version || r.remove) && (
                                    <div className={cl("card-foot")}>
                                        <span className={cl("version")}>{r.version ? "v" + r.version : ""}</span>
                                        {r.remove && <button type="button" className={cl("remove")} aria-label={`Remove ${r.name}`} disabled={busy !== null} onClick={r.remove}>{busy === r.key ? "Removing…" : "Remove"}</button>}
                                    </div>
                                )}
                            />
                        ))}
                    </div>
                ))}

            {mode === "browse" && (storeError
                ? <div className={cl("empty")}>Unable to load the theme store: {storeError} <button className={cl("install")} onClick={retryStore}>Retry</button></div>
                : !store
                    ? <div className={cl("empty")}>Loading themes…</div>
                    : browse.length === 0
                        ? <div className={cl("empty")}>No themes match your filters. {(q || category !== "all") && <button className={cl("install")} onClick={clearFilters}>Clear filters</button>}</div>
                        : (
                            <div className={cl("store", { "store-list": !grid })}>
                            {visibleBrowse.map(t => {
                                const have = installedFiles.has(t.file_name);
                                const source = safeHttpsUrl(t.latest_source_url);
                                const thumbnail = safeThemeThumbnail(t.thumbnail_url);
                                return (
                                    <div key={t.id} className={cl("store-card")}>
                                        <div className={cl("thumb")}>
                                            {thumbnail && <img src={thumbnail} alt="" loading="lazy" referrerPolicy="no-referrer" />}
                                        </div>
                                        <div className={cl("store-body")}>
                                            <div className={cl("store-name")}>{t.name}<span className={cl("version")}>v{t.version}</span></div>
                                            <div className={cl("store-author")}>by {t.author.display_name}</div>
                                            {t.tags.length > 0 && <div className={cl("store-tags")}>{t.tags.slice(0, 3).map(tag => <span key={tag} className={cl("store-tag")}>{tag}</span>)}</div>}
                                            <div className={cl("store-desc")}>{t.description}</div>
                                            <div className={cl("store-foot")}>
                                                <span className={cl("store-stats")}>{t.downloads.toLocaleString()} downloads · {t.likes} likes</span>
                                                {source && <a className={cl("source")} href={source} target="_blank" rel="noopener noreferrer" aria-label={`Open the source for ${t.name} in a new tab`}>Source</a>}
                                                <button
                                                    type="button"
                                                    className={cl("install", { installed: have })}
                                                    aria-label={have ? `Remove ${t.name}` : `Install ${t.name}`}
                                                    disabled={busy !== null}
                                                    onClick={() => have ? uninstall(t.file_name) : install(t)}
                                                >
                                                    {busy === t.file_name ? have ? "Removing…" : "Installing…" : have ? "Remove" : "Install"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ))}
            {mode === "browse" && browse.length > themeLimit && <LoadMore onVisible={() => setThemeLimit(limit => limit + PAGE)} />}
        </SettingsTab>
    );
}
