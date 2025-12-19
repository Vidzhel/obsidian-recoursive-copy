import { Notice, Plugin, TFile, TFolder } from 'obsidian';
import { DEFAULT_SETTINGS, FolderCopySettings, FolderCopySettingTab } from "./settings";
import { CopyMode } from './types';
import {
    registerFolderContextMenu,
    collectFilesRecursively,
    collectLinkedFiles,
    buildNestedStructure,
    buildOutputWithLinks,
    buildSimpleOutput,
    buildFileWithLinks,
    formatOutput,
    copyToClipboard,
    showCopySuccess,
    showCopyError
} from './folderCopy';

export default class FolderCopyPlugin extends Plugin {
    settings: FolderCopySettings;

    async onload() {
        await this.loadSettings();

        // Register context menus for folders and files
        registerFolderContextMenu(
            this,
            this.app,
            this.handleFolderCopy.bind(this),
            this.handleFileCopy.bind(this)
        );

        // Settings tab
        this.addSettingTab(new FolderCopySettingTab(this.app, this));
    }

    async handleFolderCopy(folder: TFolder, mode: CopyMode): Promise<void> {
        try {
            // Collect all files recursively
            const files = await collectFilesRecursively(this.app, folder, folder.path);

            if (files.length === 0) {
                new Notice('No files found in folder');
                return;
            }

            // Build nested structure
            const structure = buildNestedStructure(files);

            let output: string;
            let linkedCount = 0;

            if (mode === 'recursiveWithLinks') {
                // Collect linked files
                const excludePaths = new Set(files.map(f => f.file.path));
                const linkedFiles = await collectLinkedFiles(
                    this.app,
                    files.map(f => ({ content: f.content, file: f.file })),
                    excludePaths
                );

                linkedCount = linkedFiles.size;
                const result = buildOutputWithLinks(folder.name, structure, linkedFiles);
                output = formatOutput(result);
            } else {
                const result = buildSimpleOutput(folder.name, structure);
                output = formatOutput(result);
            }

            // Copy to clipboard
            const success = await copyToClipboard(output);

            if (success) {
                showCopySuccess(files.length, mode, linkedCount);
            } else {
                showCopyError('Could not access clipboard');
            }
        } catch (error) {
            console.error('Folder copy error:', error);
            showCopyError(error instanceof Error ? error.message : 'Unknown error');
        }
    }

    async handleFileCopy(file: TFile): Promise<void> {
        try {
            // Read file content
            const content = await this.app.vault.cachedRead(file);

            // Collect linked files
            const excludePaths = new Set([file.path]);
            const linkedFiles = await collectLinkedFiles(
                this.app,
                [{ content, file }],
                excludePaths
            );

            // Build output with links appended
            const output = buildFileWithLinks(content, linkedFiles);

            // Copy to clipboard
            const success = await copyToClipboard(output);

            if (success) {
                const linkedCount = linkedFiles.size;
                if (linkedCount > 0) {
                    new Notice(`Copied file + ${linkedCount} linked file${linkedCount !== 1 ? 's' : ''} to clipboard`);
                } else {
                    new Notice('Copied file to clipboard');
                }
            } else {
                showCopyError('Could not access clipboard');
            }
        } catch (error) {
            console.error('File copy error:', error);
            showCopyError(error instanceof Error ? error.message : 'Unknown error');
        }
    }

    onunload() {
        // Cleanup handled automatically by registerEvent
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<FolderCopySettings>);
    }

    async saveSettings() {
        await this.saveData(this.settings);
    }
}
