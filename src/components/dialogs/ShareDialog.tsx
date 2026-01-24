
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import './ShareDialog.css';
import { MdClose, MdHelpOutline, MdSettings, MdLink, MdArrowBack, MdArrowDropDown, MdLockOutline, MdCheck } from 'react-icons/md';
import { useShareWithUserMutation, useSearchUsersQuery, useGetPermissionsQuery, useUnshareUserMutation } from '../../features/share/shareApi';
import { useAuth } from 'react-oidc-context';
import { stringToColor } from '../../utils/colorUtils';

interface ShareDialogProps {
    open: boolean;
    onClose: () => void;
    item: { id: string; name: string; type: 'file' | 'folder' };
}

type ShareStage = 'INITIAL' | 'MESSAGE';

export const ShareDialog: React.FC<ShareDialogProps> = ({ open, onClose, item }) => {
    const auth = useAuth();
    const [stage, setStage] = useState<ShareStage>('INITIAL');
    const [searchTerm, setSearchTerm] = useState('');
    const [recipients, setRecipients] = useState<{ username: string; email: string }[]>([]);
    const [role, setRole] = useState<'READ' | 'MODIFY' | 'FULL'>('MODIFY');
    const [message, setMessage] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [suggestionIndex, setSuggestionIndex] = useState(0);
    const [showRoleMenu, setShowRoleMenu] = useState(false);

    const [notify, setNotify] = useState(true);
    const [activeDropdownUser, setActiveDropdownUser] = useState<string | null>(null);
    const [dropdownPos, setDropdownPos] = useState<{ top: number, left: number } | null>(null);

    const [shareWithUser, { isLoading: isSharing }] = useShareWithUserMutation();
    const [unshareUser] = useUnshareUserMutation();
    const [sendSuccess, setSendSuccess] = useState(false);

    // Fetch permissions
    const { data: permissionList, isLoading: isLoadingPermissions } = useGetPermissionsQuery(
        {
            targetId: item.id,
            targetType: item.type === 'folder' ? 'FOLDER' : 'FILE'
        },
        {
            skip: !open || stage !== 'INITIAL' // Only fetch in initial stage or when open
        }
    );

    // Search for users based on search term
    const { data: searchResults, isFetching: isSearching } = useSearchUsersQuery(searchTerm, {
        skip: !searchTerm.trim() || searchTerm.length < 2
    });

    const suggestions = searchResults || [];

    useEffect(() => {
        if (open) {
            setStage('INITIAL');
            setSearchTerm('');
            setRecipients([]);
            setMessage('');
            setShowSuggestions(false);
            setSendSuccess(false);
            setNotify(true);
            setActiveDropdownUser(null);
        }
    }, [open]);

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            // Check if click is inside the portal dropdown or the trigger
            const target = event.target as Element;
            if (activeDropdownUser &&
                !target.closest('.role-dropdown-container') &&
                !target.closest('.role-menu-dropdown')) {
                setActiveDropdownUser(null);
                setDropdownPos(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        // Also close on scroll to prevent detached popup
        window.addEventListener('scroll', () => { setActiveDropdownUser(null); }, true);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('scroll', () => { setActiveDropdownUser(null); }, true);
        };
    }, [activeDropdownUser]);

    if (!open) return null;

    const handleShare = async () => {
        if (recipients.length === 0) return;
        try {
            // Sharing with the first recipient for now as backend might only support one at a time
            // If backend supports multiple, we should loop or batch.
            for (const recipient of recipients) {
                await shareWithUser({
                    targetId: item.id,
                    targetType: item.type === 'folder' ? 'FOLDER' : 'FILE',
                    recipientUsername: recipient.username,
                    permissionType: role,
                }).unwrap();
            }

            setSendSuccess(true);
            setTimeout(() => {
                onClose();
            }, 1000);
        } catch (err) {
            console.error('Share failed:', err);
            alert('Có lỗi xảy ra khi chia sẻ. Vui lòng thử lại.');
        }
    };

    const handleEmailSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchTerm.trim() && !recipients.find(r => r.username === searchTerm)) {
            // If it looks like an email but not in suggestions, we could add it? 
            // For now, only from suggestions.
        }
    };

    const handleSuggestionClick = (user: { username: string; email: string }) => {
        if (!recipients.find(r => r.username === user.username)) {
            setRecipients([...recipients, user]);
        }
        setSearchTerm('');
        setShowSuggestions(false);
        setStage('MESSAGE');
    };

    const removeRecipient = (username: string) => {
        const newRecipients = recipients.filter(r => r.username !== username);
        setRecipients(newRecipients);
        if (newRecipients.length === 0) {
            setStage('INITIAL');
        }
    };

    const handleRoleChange = async (username: string, newRole: 'READ' | 'MODIFY' | 'FULL' | 'REMOVE') => {
        if (newRole === 'REMOVE') {
            try {
                await unshareUser({
                    targetId: item.id,
                    targetType: item.type === 'folder' ? 'FOLDER' : 'FILE',
                    recipientUsername: username
                }).unwrap();
            } catch (err) {
                console.error("Failed to unshare", err);
            }
        } else {
            try {
                await shareWithUser({
                    targetId: item.id,
                    targetType: item.type === 'folder' ? 'FOLDER' : 'FILE',
                    recipientUsername: username,
                    permissionType: newRole,
                }).unwrap();
            } catch (err) {
                console.error("Failed to change role", err);
            }
        }
        setActiveDropdownUser(null);
        setDropdownPos(null);
    };

    const renderPermissionItem = (p: any) => {
        const isOwner = p.isOwner;
        const currentRole = p.permissionType === 'FULL' || p.permissionType === 'MODIFY' ? 'MODIFY' : 'READ';
        const isDropdownOpen = activeDropdownUser === p.username;

        return (
            <div className="user-access-item" key={p.username}>
                <div
                    className="user-avatar"
                    style={{ backgroundColor: stringToColor(p.email || p.username || "User") }}
                >
                    {p.username?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="user-details">
                    <div className="user-name">
                        {p.fullName || p.username} {p.username === auth.user?.profile?.preferred_username ? "(you)" : ""}
                    </div>
                    <div className="user-email">{p.email}</div>
                </div>
                {isOwner ? (
                    <div className="user-role owner">Owner</div>
                ) : (
                    <div className="role-dropdown-container">
                        <div
                            className="role-trigger"
                            onClick={(e) => {
                                e.stopPropagation();
                                if (isDropdownOpen) {
                                    setActiveDropdownUser(null);
                                    setDropdownPos(null);
                                } else {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    setDropdownPos({
                                        top: rect.bottom,
                                        left: rect.right - 280
                                    });
                                    setActiveDropdownUser(p.username);
                                }
                            }}
                        >
                            <span className="current-role-label">
                                {currentRole === 'READ' ? 'Viewer' : 'Editor'}
                            </span>
                            <MdArrowDropDown className="role-arrow" />
                        </div>

                        {isDropdownOpen && dropdownPos && ReactDOM.createPortal(
                            <div
                                className="role-menu-dropdown fixed-dropdown"
                                style={{
                                    top: dropdownPos.top + 5,
                                    left: dropdownPos.left,
                                    position: 'fixed',
                                    zIndex: 9999
                                }}
                            >
                                <div className="role-menu-item" onClick={() => handleRoleChange(p.username, 'READ')}>
                                    <div className="check-icon">{currentRole === 'READ' && <MdCheck />}</div>
                                    <div className="role-label">Viewer</div>
                                </div>
                                <div className="role-menu-item disabled">
                                    <div className="check-icon"></div>
                                    <div className="role-label">Commenter</div>
                                </div>
                                <div className="role-menu-item" onClick={() => handleRoleChange(p.username, 'MODIFY')}>
                                    <div className="check-icon">{currentRole === 'MODIFY' && <MdCheck />}</div>
                                    <div className="role-label">Editor</div>
                                </div>
                                <div className="role-menu-divider"></div>
                                <div className="role-menu-item disabled">
                                    <div className="check-icon"></div>
                                    <div className="role-label">Add expiry</div>
                                </div>
                                <div className="role-menu-item disabled">
                                    <div className="check-icon"></div>
                                    <div className="role-label">Transfer ownership</div>
                                </div>
                                <div className="role-menu-divider"></div>
                                <div className="role-menu-item" onClick={() => handleRoleChange(p.username, 'REMOVE')}>
                                    <div className="check-icon"></div>
                                    <div className="role-label">Remove access</div>
                                </div>
                            </div>,
                            document.body
                        )}
                    </div>
                )}
            </div>
        );
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!showSuggestions || suggestions.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSuggestionIndex(prev => (prev + 1) % suggestions.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSuggestionIndex(prev => (prev - 1 + suggestions.length) % suggestions.length);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            handleSuggestionClick(suggestions[suggestionIndex]);
        } else if (e.key === 'Escape') {
            setShowSuggestions(false);
        }
    };

    const renderPopup1 = () => (
        <div className="share-popup stage-1">
            <div className="share-header">
                <div className="header-title">
                    <h2>Share "{item.name}"</h2>
                </div>
                <div className="header-actions">
                    <MdHelpOutline className="header-icon" />
                    <MdSettings className="header-icon" />
                </div>
            </div>

            <form className="search-box-container" onSubmit={handleEmailSubmit}>
                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Add people, groups, spaces and calendar events"
                        value={searchTerm}
                        onChange={(e) => {
                            const val = e.target.value;
                            setSearchTerm(val);
                            setShowSuggestions(val.trim().length > 0);
                            setSuggestionIndex(0);
                        }}
                        onFocus={() => setShowSuggestions(searchTerm.trim().length > 0)}
                        onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                        onKeyDown={handleKeyDown}
                        autoFocus
                    />
                    {showSuggestions && (suggestions.length > 0 || isSearching) && (
                        <div className="suggestions-list">
                            {isSearching ? (
                                <div className="suggestion-loading">Đang tìm kiếm...</div>
                            ) : (
                                suggestions.map((s, i) => (
                                    <div
                                        key={s.username}
                                        className={`suggestion-item ${i === suggestionIndex ? 'active' : ''}`}
                                        onMouseDown={(e) => e.preventDefault()} // Prevent blur before click
                                        onClick={() => handleSuggestionClick(s)}
                                    >
                                        <div
                                            className="suggestion-avatar"
                                            style={{ backgroundColor: stringToColor(s.email || s.username) }}
                                        >
                                            {s.username[0].toUpperCase()}
                                        </div>
                                        <div className="suggestion-info">
                                            <div className="suggestion-name">{s.username}</div>
                                            <div className="suggestion-sub">{s.email}</div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </form>

            <div className="access-section">
                <h3>People with access</h3>
                <div className="access-list-container">
                    {isLoadingPermissions ? (
                        <div className="loading-permissions">Loading...</div>
                    ) : (
                        permissionList
                            ?.slice()
                            .sort((a, b) => {
                                // Owner always first
                                if (a.isOwner && !b.isOwner) return -1;
                                if (!a.isOwner && b.isOwner) return 1;
                                // Then sort alphabetically by name
                                const nameA = a.fullName || a.username || '';
                                const nameB = b.fullName || b.username || '';
                                return nameA.localeCompare(nameB);
                            })
                            .map(p => renderPermissionItem(p))
                    )}
                </div>
            </div>

            <div className="access-section">
                <h3>General access</h3>
                <div className="general-access-item">
                    <div className="access-icon-container">
                        <MdLockOutline size={20} />
                    </div>
                    <div className="access-details">
                        <div className="access-title">
                            Restricted <MdArrowDropDown />
                        </div>
                        <div className="access-description">Only people with access can open with the link</div>
                    </div>
                </div>
            </div>

            <div className="share-footer">
                <button className="btn-link" onClick={() => console.log('Link copied')}>
                    <MdLink size={20} /> Copy link
                </button>
                <button className="btn-done" onClick={onClose}>Done</button>
            </div>
        </div>
    );

    const renderPopup2 = () => (
        <div className="share-popup stage-2">
            <div className="share-header">
                <div className="header-title">
                    <MdArrowBack className="back-btn" onClick={() => setStage('INITIAL')} />
                    <h2>Share "{item.name}"</h2>
                </div>
                <div className="header-actions">
                    <MdHelpOutline className="header-icon" />
                    <MdSettings className="header-icon" />
                </div>
            </div>

            <div className="share-main-v2">
                <div className="recipient-row-v2">
                    <div className="search-and-chips">
                        <div className="chips-container">
                            {recipients.map(r => (
                                <div key={r.username} className="chip-v2">
                                    <div className="chip-avatar-v2" style={{ backgroundColor: stringToColor(r.email || r.username) }}>
                                        {r.username[0].toUpperCase()}
                                    </div>
                                    <span className="chip-label-v2">{r.email || r.username}</span>
                                    <MdClose className="chip-remove" onClick={() => removeRecipient(r.username)} />
                                </div>
                            ))}
                        </div>
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => {
                                const val = e.target.value;
                                setSearchTerm(val);
                                setShowSuggestions(val.trim().length > 0);
                            }}
                            onFocus={() => setShowSuggestions(searchTerm.trim().length > 0)}
                            onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                        />
                        {showSuggestions && suggestions.length > 0 && (
                            <div className="suggestions-list low">
                                {suggestions.map(s => (
                                    <div key={s.username} className="suggestion-item" onClick={() => handleSuggestionClick(s)}>
                                        <div className="suggestion-avatar" style={{ backgroundColor: stringToColor(s.email || s.username) }}>{s.username[0].toUpperCase()}</div>
                                        <div className="suggestion-info">
                                            <div className="suggestion-name">{s.username}</div>
                                            <div className="suggestion-sub">{s.email}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="role-selector-container">
                        <button className="role-btn-v2" onClick={() => setShowRoleMenu(!showRoleMenu)}>
                            {role === 'READ' ? 'Viewer' : role === 'MODIFY' ? 'Editor' : 'Owner'} <MdArrowDropDown />
                        </button>
                        {showRoleMenu && (
                            <div className="role-menu-v2">
                                <div className={`role-menu-item ${role === 'READ' ? 'selected' : ''}`} onClick={() => { setRole('READ'); setShowRoleMenu(false); }}>Viewer</div>
                                <div className="role-menu-item">Commenter</div>
                                <div className={`role-menu-item ${role === 'MODIFY' ? 'selected' : ''}`} onClick={() => { setRole('MODIFY'); setShowRoleMenu(false); }}>Editor</div>
                                <div className="role-menu-divider"></div>
                                <div className="role-menu-item">Add expiry</div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="notify-section">
                    <label className="checkbox-container">
                        <input type="checkbox" checked={notify} onChange={() => setNotify(!notify)} />
                        <span className="checkmark"></span>
                        Notify people
                    </label>
                </div>

                <div className="message-container-v2">
                    <textarea
                        placeholder="Message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />
                </div>
            </div>

            <div className="share-footer-v2">
                <div className="footer-left">
                    <button className="icon-btn-v2" onClick={() => console.log('Link copied')}>
                        <MdLink size={24} />
                    </button>
                </div>
                <div className="footer-right">
                    <button className="btn-secondary" onClick={onClose}>Cancel</button>
                    <button
                        className={`btn-primary ${sendSuccess ? 'success' : ''}`}
                        onClick={handleShare}
                        disabled={isSharing || sendSuccess || recipients.length === 0}
                    >
                        {isSharing ? 'Sending...' : sendSuccess ? 'Sent!' : 'Send'}
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="share-dialog-new" onClick={e => e.stopPropagation()}>
                {stage === 'INITIAL' ? renderPopup1() : renderPopup2()}
            </div>
        </div>
    );
};
