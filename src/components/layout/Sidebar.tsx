import React from 'react';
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
import './Sidebar.css';

export const Sidebar: React.FC = () => {
    return (
        <aside className="sidebar">
            <div className="new-btn-container">
                <button className="new-btn">
                    <MdAdd size={24} color="#1F1F1F" />
                    <span className="new-text">New</span>
                </button>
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
