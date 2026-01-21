import React, { useState, useRef, useEffect } from 'react';
import { MdSearch, MdTune, MdHelpOutline, MdSettings, MdApps, MdLogout } from 'react-icons/md';
import { useAuth } from "react-oidc-context";
import { useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import logo from '../../assets/logo.png';
import { stringToColor } from '../../utils/colorUtils';
import './Header.css';

export const Header: React.FC = () => {
    const auth = useAuth();
    const dispatch = useDispatch();
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    const handleLogout = () => {
        dispatch(logout());
        auth.removeUser();
        auth.signoutRedirect();
    };

    const userInitial = auth.user?.profile?.preferred_username?.[0]?.toUpperCase()
        || auth.user?.profile?.name?.[0]?.toUpperCase()
        || 'U';

    const userName = auth.user?.profile?.name || auth.user?.profile?.preferred_username || "User";
    const userEmail = auth.user?.profile?.email || "";
    const userColor = stringToColor(userEmail || userName);

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setShowProfileMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    return (
        <header className="header">
            <div className="header-left">
                <div className="logo-area">
                    <img
                        src={logo}
                        alt="ECM-Drive Logo"
                        className="logo-icon"
                    />
                    <span>ECM-Drive</span>
                </div>
            </div>

            <div className="header-center">
                <div className="search-bar">
                    <MdSearch size={24} color="#444746" />
                    <input
                        type="text"
                        placeholder="Search in Drive"
                        className="search-input"
                    />
                    <button className="icon-btn">
                        <MdTune size={24} />
                    </button>
                </div>
            </div>

            <div className="header-right">
                <button className="icon-btn"><MdHelpOutline size={24} /></button>
                <button className="icon-btn"><MdSettings size={24} /></button>
                <button className="icon-btn"><MdApps size={24} /></button>

                <div className="profile-container" ref={menuRef}>
                    <div
                        className="avatar"
                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                        title={userName}
                        style={{ backgroundColor: userColor }}
                    >
                        {userInitial}
                    </div>

                    {showProfileMenu && (
                        <div className="profile-menu">
                            <div className="user-info">
                                <div className="user-name">{userName}</div>
                                {userEmail && <div className="user-email">{userEmail}</div>}
                            </div>
                            <div className="menu-divider"></div>
                            <button className="menu-item" onClick={handleLogout}>
                                <MdLogout size={20} />
                                <span>Sign out</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};
