import { Notice } from 'obsidian';
import { CopyMode } from '../types';

export async function copyToClipboard(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (error) {
        console.error('Failed to copy to clipboard:', error);
        return false;
    }
}

export function showCopySuccess(fileCount: number, mode: CopyMode, linkedCount?: number): void {
    let message = `Copied ${fileCount} file${fileCount !== 1 ? 's' : ''}`;
    if (mode === 'recursiveWithLinks' && linkedCount && linkedCount > 0) {
        message += ` + ${linkedCount} linked file${linkedCount !== 1 ? 's' : ''}`;
    }
    message += ' to clipboard';
    new Notice(message);
}

export function showCopyError(message: string): void {
    new Notice(`Copy failed: ${message}`);
}
