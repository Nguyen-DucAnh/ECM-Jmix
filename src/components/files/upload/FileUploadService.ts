import { UploadFileCommand } from './UploadFileCommand';
import { useUploadFileMutation } from '../../../features/files/fileApi';

export const useFileUploadService = () => {
    const [uploadFile, state] = useUploadFileMutation();

    const upload = async (command: UploadFileCommand) => {
        return uploadFile(command.toFormData()).unwrap();
    };

    return {
        upload,
        uploading: state.isLoading,
        error: state.error,
    };
};
