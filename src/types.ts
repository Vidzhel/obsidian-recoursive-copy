import { TFile } from 'obsidian';

// Represents the nested folder structure for JSON output
export interface FolderStructure {
    [key: string]: FolderStructure | string;
}

// Output for "copy with links" mode
export interface CopyWithLinksResult {
    content: FolderStructure;
    linkedFiles: Record<string, string>;
}

// Collected file data before building JSON
export interface CollectedFile {
    relativePath: string;
    content: string;
    file: TFile;
}

// Parsed link information
export interface ParsedLink {
    original: string;
    target: string;
    alias?: string;
}

// Copy mode
export type CopyMode = 'recursive' | 'recursiveWithLinks';
