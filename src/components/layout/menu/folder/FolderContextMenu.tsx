import '../../../../styles/FolderContextMenu.css'
import {
  MdUpload,
  MdDriveFolderUpload,
  MdShare,
  MdInfo,
  MdDelete,
  MdEdit
} from 'react-icons/md'
import { useRef } from 'react'
import type { FolderDto } from '../../../../types/folder'
import { useFolderUpload } from '../../../../services/files/useFileUpload'
import { toast } from 'react-hot-toast'

interface Props {
  x: number
  y: number
  folder: FolderDto
  onClose: () => void
  onShare: (folder: FolderDto) => void
}

export const FolderContextMenu: React.FC<Props> = ({
  x,
  y,
  folder,
  onClose,
  onShare,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { upload, isUploading } = useFolderUpload(folder)

  const handleUploadClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    fileInputRef.current?.click()
  }

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0]
    if (!file) {
      onClose()
      return
    }

    try {
      await upload(file)
      toast.success('Tải lên thành công')
      onClose()
    } catch {
      toast.error('Bạn không có quyền upload hoặc upload thất bại')
      onClose()
    } finally {
      e.target.value = ''
    }
  }

  return (
    <>
      {/* Overlay */}
      <div className="menu-overlay" onClick={onClose} />

      {/* Context menu */}
      <div
        className="context-menu"
        style={{ top: y, left: x }}
        onClick={(e) => e.stopPropagation()} // Ngăn click trong menu đóng menu
      >
        {/* Upload */}
        <div className="menu-item" onClick={handleUploadClick}>
          <MdUpload /> Upload file

        </div>

        <div className="menu-item disabled">
          <MdDriveFolderUpload /> Upload folder
        </div>

        <div className="menu-divider" />

        {/* Actions */}
        <div className="menu-item">
          <MdEdit /> Rename
        </div>

        <div
          className="menu-item"
          onClick={() => onShare(folder)}
        >
          <MdShare /> Share
        </div>

        <div className="menu-item">
          <MdInfo /> Folder information
        </div>

        <div className="menu-divider" />

        {/* Danger zone */}
        <div className="menu-item danger">
          <MdDelete /> Move to bin
        </div>
      </div>


      <input
        ref={fileInputRef}
        type="file"
        hidden
        disabled={isUploading}
        onChange={handleFileChange}
        onClick={(e) => {
          e.stopPropagation()
        }}
      />
    </>
  )
}
