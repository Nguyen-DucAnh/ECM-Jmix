import React from 'react';
import { useEffect, useRef, useState } from 'react';
import {
    MdAdd,
    MdDevices,
    MdPeopleOutline,
    MdAccessTime,
    MdStarOutline,
    MdDeleteOutline,
    MdCloudQueue
} from 'react-icons/md';
import { NavLink } from 'react-router-dom';
import '../../styles/Sidebar.css';
import { toast } from 'react-hot-toast';
import { NewMenu } from '../layout/menu/NewMenu';

export const Sidebar: React.FC = () => {
    const [showNewMenu, setShowNewMenu] = useState(false);
    const newBtnRef = useRef<HTMLDivElement>(null);

    // đóng menu khi click ra ngoài
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                newBtnRef.current &&
                !newBtnRef.current.contains(e.target as Node)
            ) {
                setShowNewMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <aside className="sidebar">
            <div className="new-btn-container" ref={newBtnRef}>
                <button
                    className="new-btn"
                    onClick={() => setShowNewMenu(!showNewMenu)}
                >
                    <MdAdd size={24} />
                    <span className="new-text">New</span>
                </button>

                {showNewMenu && (
                    <NewMenu
                        onCreateFolder={() => toast.success('Mở hộp thoại tạo thư mục')}
                        onUploadFile={() => toast.success('Mở hộp thoại tải tệp')}
                        onUploadFolder={() => toast.success('Mở hộp thoại tải thư mục')}
                    />
                )}
            </div>

            <nav className="nav-menu">
                <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <MdCloudQueue size={20} />
                    <span>My Drive</span>
                </NavLink>

                <NavLink to="/computers" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <MdDevices size={20} />
                    <span>Computers</span>
                </NavLink>

                <NavLink to="/shared-with-me" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <MdPeopleOutline size={20} />
                    <span>Shared with me</span>
                </NavLink>

                <NavLink to="/recent" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <MdAccessTime size={20} />
                    <span>Recent</span>
                </NavLink>

                <NavLink to="/starred" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <MdStarOutline size={20} />
                    <span>Starred</span>
                </NavLink>

                <NavLink to="/trash" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                    <MdDeleteOutline size={20} />
                    <span>Trash</span>
                </NavLink>
            </nav>

            <div className="spacer"></div>

            <div className="storage-section">
                <div className="storage-text">Storage</div>
                <div className="progress-bar">
                    <div className="progress-fill" style={{ width: '60%', backgroundColor: '#185ABC' }}></div>
                </div>
                <div className="storage-text">9.1 GB of 15 GB used</div>
            </div>
        </aside>
    );
};
