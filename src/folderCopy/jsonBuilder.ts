import { FolderStructure, CopyWithLinksResult, CollectedFile } from '../types';

export function buildNestedStructure(files: CollectedFile[]): FolderStructure {
    const result: FolderStructure = {};

    for (const file of files) {
        const parts = file.relativePath.split('/');
        if (parts.length === 0) continue;

        let current: FolderStructure = result;

        // Navigate/create nested structure for all but last part
        for (let i = 0; i < parts.length - 1; i++) {
            const part = parts[i]!;
            if (!current[part] || typeof current[part] === 'string') {
                current[part] = {};
            }
            current = current[part];
        }

        // Set file content at leaf
        const fileName = parts[parts.length - 1]!;
        current[fileName] = file.content;
    }

    return result;
}

export function buildSimpleOutput(
    folderName: string,
    folderStructure: FolderStructure
): FolderStructure {
    return { [folderName]: folderStructure };
}

export function buildOutputWithLinks(
    folderName: string,
    folderStructure: FolderStructure,
    linkedFiles: Map<string, string>
): CopyWithLinksResult {
    return {
        content: { [folderName]: folderStructure },
        linkedFiles: Object.fromEntries(linkedFiles)
    };
}

export function formatOutput(data: FolderStructure | CopyWithLinksResult): string {
    return JSON.stringify(data, null, 2);
}

const LINK_DELIMITER = '\n\n---\n\n';

export function buildFileWithLinks(
    content: string,
    linkedFiles: Map<string, string>
): string {
    if (linkedFiles.size === 0) {
        return content;
    }

    const parts: string[] = [content];

    for (const [path, linkedContent] of linkedFiles) {
        parts.push(`# ${path}${LINK_DELIMITER}${linkedContent}`);
    }

    return parts.join(LINK_DELIMITER);
}
