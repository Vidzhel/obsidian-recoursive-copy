import { App, Menu, TAbstractFile, TFile, TFolder, Plugin } from 'obsidian';
import { CopyMode } from '../types';

export function registerFolderContextMenu(
    plugin: Plugin,
    app: App,
    onFolderCopy: (folder: TFolder, mode: CopyMode) => Promise<void>,
    onFileCopy: (file: TFile) => Promise<void>
): void {
    plugin.registerEvent(
        app.workspace.on('file-menu', (menu: Menu, file: TAbstractFile) => {
            if (file instanceof TFolder) {
                menu.addItem((item) => {
                    item
                        .setTitle('Copy recursive')
                        .setIcon('copy')
                        .onClick(() => onFolderCopy(file, 'recursive'));
                });

                menu.addItem((item) => {
                    item
                        .setTitle('Copy recursive with links')
                        .setIcon('link')
                        .onClick(() => onFolderCopy(file, 'recursiveWithLinks'));
                });
            } else if (file instanceof TFile) {
                menu.addItem((item) => {
                    item
                        .setTitle('Copy with links')
                        .setIcon('link')
                        .onClick(() => onFileCopy(file));
                });
            }
        })
    );
}
