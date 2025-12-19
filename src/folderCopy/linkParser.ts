import { App, TFile } from 'obsidian';
import { ParsedLink } from '../types';

// Regex for wiki-style links: [[target]] or [[target|alias]] or [[target#heading]]
const WIKI_LINK_REGEX = /\[\[([^\]|#]+)(?:#[^\]|]*)?\|?([^\]]*)\]\]/g;

export function parseWikiLinks(content: string): ParsedLink[] {
    const links: ParsedLink[] = [];
    const regex = new RegExp(WIKI_LINK_REGEX.source, WIKI_LINK_REGEX.flags);

    // Use matchAll instead of exec loop
    for (const match of content.matchAll(regex)) {
        const target = match[1];
        if (!target) continue;
        links.push({
            original: match[0],
            target: target.trim(),
            alias: match[2] || undefined
        });
    }

    return links;
}

export function resolveLink(app: App, linkTarget: string, sourcePath: string): TFile | null {
    const resolved = app.metadataCache.getFirstLinkpathDest(linkTarget, sourcePath);
    return resolved instanceof TFile ? resolved : null;
}

export async function collectLinkedFiles(
    app: App,
    files: { content: string; file: TFile }[],
    excludePaths: Set<string>
): Promise<Map<string, string>> {
    const linkedFiles = new Map<string, string>();

    for (const { content, file } of files) {
        const links = parseWikiLinks(content);

        for (const link of links) {
            const resolved = resolveLink(app, link.target, file.path);

            if (resolved && !excludePaths.has(resolved.path) && !linkedFiles.has(resolved.path)) {
                try {
                    const linkedContent = await app.vault.cachedRead(resolved);
                    linkedFiles.set(resolved.path, linkedContent);
                } catch (error) {
                    console.warn(`Failed to read linked file: ${resolved.path}`, error);
                }
            }
        }
    }

    return linkedFiles;
}
