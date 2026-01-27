import '../../../../styles/FileContextMenu.css'
import {
  MdOpenInNew,
  MdDownload,
  MdEdit,
  MdContentCopy,
  MdShare,
  MdInfo,
  MdDelete
} from 'react-icons/md'
import { useLazyDownloadFileQuery } from '../../../../features/files/fileApi'
import type { FileDto } from '../../../../types/file'
import { toast } from 'react-hot-toast'

interface Props {
  x: number
  y: number
  file: FileDto
  onClose: () => void
  onOpen?: (file: FileDto) => void
  onShare?: (file: FileDto) => void
}

export const FileContextMenu: React.FC<Props> = ({
  x,
  y,
  file,
  onClose,
  onOpen,
  onShare,
}) => {
  const [downloadFile, { isFetching: isDownloading }] =
    useLazyDownloadFileQuery()

  const handleDownload = async () => {
    try {
      const { blob, filename } = await downloadFile(file.id).unwrap();

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;

      document.body.appendChild(a);
      a.click();

      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      onClose();
    } catch {
      toast.error('Tải xuống thất bại');
    }
  };


  return (
    <>
      <div className="menu-overlay" onClick={onClose} />

      <div
        className="context-menu"
        style={{ top: y, left: x }}
      >
        <div
          className="menu-item"
          onClick={() => {
            onOpen?.(file)
            onClose()
          }}
        >
          <MdOpenInNew /> Open with
        </div>

        <div
          className={`menu-item ${isDownloading ? 'disabled' : ''}`}
          onClick={isDownloading ? undefined : handleDownload}
        >
          <MdDownload />
          {isDownloading ? 'Downloading...' : 'Download'}
        </div>

        <div className="menu-item">
          <MdEdit /> Rename
        </div>

        <div className="menu-item">
          <MdContentCopy /> Make a copy
        </div>

        <div className="menu-divider" />

        <div
          className="menu-item"
          onClick={() => {
            onShare?.(file)
            onClose()
          }}
        >
          <MdShare /> Share
        </div>

        <div className="menu-item">
          <MdInfo /> File information
        </div>

        <div className="menu-divider" />

        <div className="menu-item danger">
          <MdDelete /> Move to bin
        </div>
      </div>
    </>
  )
}
