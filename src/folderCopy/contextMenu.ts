import { App, Menu, TAbstractFile, TFolder, Plugin } from 'obsidian';
import { CopyMode } from '../types';

export function registerFolderContextMenu(
    plugin: Plugin,
    app: App,
    onCopy: (folder: TFolder, mode: CopyMode) => Promise<void>
): void {
    plugin.registerEvent(
        app.workspace.on('file-menu', (menu: Menu, file: TAbstractFile) => {
            // Only add menu items for folders
            if (!(file instanceof TFolder)) {
                return;
            }

            menu.addItem((item) => {
                item
                    .setTitle('Copy recursive')
                    .setIcon('copy')
                    .onClick(() => onCopy(file, 'recursive'));
            });

            menu.addItem((item) => {
                item
                    .setTitle('Copy recursive with links')
                    .setIcon('link')
                    .onClick(() => onCopy(file, 'recursiveWithLinks'));
            });
        })
    );
}
