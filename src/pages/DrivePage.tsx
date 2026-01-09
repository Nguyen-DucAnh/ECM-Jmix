import React from 'react';
import { useParams } from 'react-router-dom';
import { FileView } from '../features/drive/FileView';

const DrivePage: React.FC = () => {
    const { folderId } = useParams<{ folderId: string }>();
    return <FileView folderId={folderId} />;
};

export default DrivePage;
