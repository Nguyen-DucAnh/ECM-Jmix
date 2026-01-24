import React from 'react';
import {
  MdFolder,
  MdInsertDriveFile,
  MdDescription,
  MdTableChart,
  MdSlideshow,
  MdPictureAsPdf,
  MdImage,
  MdMovie,
  MdAudiotrack,
  MdCode,
  MdTextSnippet
} from 'react-icons/md';

/**
 * Get file type from extension
 */
export const getFileType = (extension?: string): string => {
  if (!extension) return 'FILE';
  const ext = extension.toLowerCase();
  if (['doc', 'docx'].includes(ext)) return 'DOCUMENT';
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'SPREADSHEET';
  if (['ppt', 'pptx'].includes(ext)) return 'PRESENTATION';
  if (ext === 'pdf') return 'PDF';
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext)) return 'IMAGE';
  if (['mp4', 'avi', 'mov', 'wmv', 'flv'].includes(ext)) return 'VIDEO';
  if (['mp3', 'wav', 'flac', 'aac'].includes(ext)) return 'AUDIO';
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return 'ZIP';
  if (['txt', 'md', 'rtf'].includes(ext)) return 'TEXT';
  if (['js', 'ts', 'jsx', 'tsx', 'py', 'java', 'cpp', 'c', 'html', 'css'].includes(ext)) return 'CODE';
  return 'FILE';
};

/**
 * Get icon for file type
 */
export const getIconForType = (type: string, size: number = 24): React.ReactNode => {
  const colors: Record<string, string> = {
    FOLDER: '#5f6368',
    DOCUMENT: '#4285F4',
    SPREADSHEET: '#0F9D58',
    PRESENTATION: '#F4B400',
    PDF: '#DB4437',
    IMAGE: '#DB4437',
    VIDEO: '#DB4437',
    AUDIO: '#00ACC1',
    ZIP: '#5f6368',
    TEXT: '#5f6368',
    CODE: '#5f6368',
    FILE: '#1a73e8'
  };

  const color = colors[type] || '#1a73e8';

  switch (type) {
    case 'FOLDER': return <MdFolder size={size} color={color} />;
    case 'DOCUMENT': return <MdDescription size={size} color={color} />;
    case 'SPREADSHEET': return <MdTableChart size={size} color={color} />;
    case 'PRESENTATION': return <MdSlideshow size={size} color={color} />;
    case 'PDF': return <MdPictureAsPdf size={size} color={color} />;
    case 'IMAGE': return <MdImage size={size} color={color} />;
    case 'VIDEO': return <MdMovie size={size} color={color} />;
    case 'AUDIO': return <MdAudiotrack size={size} color={color} />;
    case 'TEXT': return <MdTextSnippet size={size} color={color} />;
    case 'CODE': return <MdCode size={size} color={color} />;
    default: return <MdInsertDriveFile size={size} color={color} />;
  }
};

/**
 * Type options for filter
 */
export const TYPE_OPTIONS = [
  { label: 'Folders', type: 'FOLDER' },
  { label: 'Documents', type: 'DOCUMENT' },
  { label: 'Spreadsheets', type: 'SPREADSHEET' },
  { label: 'Presentations', type: 'PRESENTATION' },
  { label: 'PDFs', type: 'PDF' },
  { label: 'Photos & images', type: 'IMAGE' },
  { label: 'Videos', type: 'VIDEO' },
  { label: 'Audio', type: 'AUDIO' },
  { label: 'Archives (zip)', type: 'ZIP' },
  { label: 'Code', type: 'CODE' },
  { label: 'Text', type: 'TEXT' },
];

/**
 * Date range options for filter
 */
export const getDateRangeOptions = () => [
  { label: 'Today', id: 'today' },
  { label: 'Last 7 days', id: 'last7' },
  { label: 'Last 30 days', id: 'last30' },
  { label: `This year (${new Date().getFullYear()})`, id: 'thisYear' },
  { label: `Last year (${new Date().getFullYear() - 1})`, id: 'lastYear' }
];
