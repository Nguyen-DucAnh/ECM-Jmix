import { useUploadFileMutation } from '../../features/files/fileApi';
import type { FolderDto } from '../../types/folder';
import { useAuth } from 'react-oidc-context';

export const useFolderUpload = (folder: FolderDto) => {
  const [uploadFile, { isLoading }] = useUploadFileMutation();
  const auth = useAuth();

  const upload = async (file: File) => {
    if (!folder.sourceStorageId) {
      throw new Error('sourceStorageId không được tìm thấy trong folder object')
    }
    
    const username = auth.user?.profile?.preferred_username || 
                     auth.user?.profile?.name || 
                     '';
    
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folderId', folder.id);
    formData.append('sourceStorageId', folder.sourceStorageId);
    formData.append('username', username);
    
    await uploadFile(formData).unwrap();
  };

  return {
    upload,
    isUploading: isLoading,
  };
};
