/**
 * Command upload file
 * Map 1–1 với API backend
 */
export class UploadFileCommand {
    file: File;
    folderId: string;
    sourceStorageId: string;
    username: string;

    constructor(
        file: File,
        folderId: string,
        sourceStorageId: string,
        username: string
    ) {
        this.file = file;
        this.folderId = folderId;
        this.sourceStorageId = sourceStorageId;
        this.username = username;
    }

    toFormData(): FormData {
        const formData = new FormData();
        formData.append('file', this.file);
        formData.append('folderId', this.folderId);
        formData.append('sourceStorageId', this.sourceStorageId);
        formData.append('username', this.username);
        return formData;
    }
}
