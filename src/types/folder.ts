export interface FolderDto {
  id: string;
  name: string;
  parentId?: string | null;
  storage?: string | null;
}
