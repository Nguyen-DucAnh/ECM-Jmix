export interface Folder {
  id: string;
  name: string;
  parentId?: string | null;
  storage?: string | null;
}

export interface FolderDto extends Folder {
  sourceStorageId: string;
}
