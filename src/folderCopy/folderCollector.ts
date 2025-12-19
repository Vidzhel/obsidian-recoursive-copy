import { App, TFile, TFolder } from 'obsidian';
import { CollectedFile } from '../types';

export async function collectFilesRecursively(
    app: App,
    folder: TFolder,
    rootPath: string
): Promise<CollectedFile[]> {
    const collected: CollectedFile[] = [];

    async function traverse(currentFolder: TFolder): Promise<void> {
        for (const child of currentFolder.children) {
            if (child instanceof TFolder) {
                await traverse(child);
            } else if (child instanceof TFile) {
                try {
                    const content = await app.vault.cachedRead(child);
                    // Calculate relative path from root folder
                    const relativePath = rootPath
                        ? child.path.substring(rootPath.length + 1)
                        : child.path;
                    collected.push({
                        relativePath,
                        content,
                        file: child
                    });
                } catch (error) {
                    console.warn(`Failed to read file: ${child.path}`, error);
                }
            }
        }
    }

    await traverse(folder);
    return collected;
}
