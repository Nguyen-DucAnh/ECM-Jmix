import { useUploadFileMutation } from '../../features/files/fileApi';
import type { FolderDto } from '../../types/folder';

export const useFolderUpload = (folder: FolderDto) => {
  const [uploadFile, { isLoading }] = useUploadFileMutation();

  const upload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folderId', folder.id);
    formData.append('sourceStorageId', folder.sourceStorageId);

    await uploadFile(formData).unwrap();
  };

  return {
    upload,
    isUploading: isLoading,
  };
};
