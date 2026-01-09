export interface FileItem {
    id: string;
    name: string;
    type: 'folder' | 'image' | 'pdf' | 'doc';
    thumbnail?: string;
}
