import React, { useState, useEffect } from 'react';
import './ShareDialog.css';
import { MdClose, MdHelpOutline, MdSettings, MdLink, MdArrowBack, MdArrowDropDown, MdLockOutline } from 'react-icons/md';
import { useShareWithUserMutation, useSearchUsersQuery } from '../../features/share/shareApi';

interface ShareDialogProps {
    open: boolean;
    onClose: () => void;
    item: { id: string; name: string; type: 'file' | 'folder' };
}

type ShareStage = 'INITIAL' | 'MESSAGE';

export const ShareDialog: React.FC<ShareDialogProps> = ({ open, onClose, item }) => {
    const [stage, setStage] = useState<ShareStage>('INITIAL');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<'READ' | 'MODIFY' | 'FULL'>('READ');
    const [message, setMessage] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [suggestionIndex, setSuggestionIndex] = useState(0);

    const [shareWithUser, { isLoading: isSharing }] = useShareWithUserMutation();
    const [sendSuccess, setSendSuccess] = useState(false);

    // Search for users based on email input
    const { data: searchResults, isFetching: isSearching } = useSearchUsersQuery(email, {
        skip: !email.trim() || email.length < 2
    });

    const suggestions = React.useMemo(() => {
        if (!searchResults) return [];
        return searchResults.map(u => u.username);
    }, [searchResults]);

    useEffect(() => {
        if (open) {
            setStage('INITIAL');
            setEmail('');
            setMessage('');
            setShowSuggestions(false);
            setSendSuccess(false);
        }
    }, [open]);

    if (!open) return null;

    const handleShare = async () => {
        try {
            await shareWithUser({
                targetId: item.id,
                targetType: item.type === 'folder' ? 'FOLDER' : 'FILE',
                recipientUsername: email,
                permissionType: role,
            }).unwrap();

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
        if (email.trim()) {
            setStage('MESSAGE');
        }
    };

    const handleSuggestionClick = (selectedEmail: string) => {
        setEmail(selectedEmail);
        setShowSuggestions(false);
        setStage('MESSAGE');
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
                        type="email"
                        placeholder="Add people, groups, spaces and calendar events"
                        value={email}
                        onChange={(e) => {
                            const val = e.target.value;
                            setEmail(val);
                            setShowSuggestions(val.trim().length > 0);
                            setSuggestionIndex(0);
                        }}
                        onFocus={() => setShowSuggestions(email.trim().length > 0)}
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
                                        key={s}
                                        className={`suggestion-item ${i === suggestionIndex ? 'active' : ''}`}
                                        onMouseDown={(e) => e.preventDefault()} // Prevent blur before click
                                        onClick={() => handleSuggestionClick(s)}
                                    >
                                        <div className="suggestion-avatar">{s[0].toUpperCase()}</div>
                                        <span className="suggestion-email">{s}</span>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </form>

            <div className="access-section">
                <h3>People with access</h3>
                <div className="user-access-item">
                    <div className="user-avatar owner">N</div>
                    <div className="user-details">
                        <div className="user-name">Nguyen Duc Anh (you)</div>
                        <div className="user-email">anhndhe182203@fpt.edu.vn</div>
                    </div>
                    <div className="user-role owner">Owner</div>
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

            <div className="recipient-row">
                <div className="recipient-chips">
                    <div className="chip">
                        <span className="chip-avatar">{email[0]?.toUpperCase()}</span>
                        <span className="chip-label">{email}</span>
                        <MdClose className="chip-remove" onClick={() => setStage('INITIAL')} />
                    </div>
                </div>
                <div className="role-dropdown">
                    <select value={role} onChange={(e) => setRole(e.target.value as any)}>
                        <option value="READ">Viewer</option>
                        <option value="MODIFY">Editor</option>
                        <option value="FULL">Owner</option>
                    </select>
                </div>
            </div>

            <div className="notify-checkbox">
                <label>
                    <input type="checkbox" defaultChecked /> Notify people
                </label>
            </div>

            <div className="message-container">
                <textarea
                    placeholder="Message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                />
            </div>

            <div className="share-footer">
                <button className="btn-link" onClick={() => console.log('Link copied')}>
                    <MdLink size={20} />
                </button>
                <div className="footer-actions">
                    <button className="btn-cancel" onClick={() => setStage('INITIAL')} disabled={isSharing}>Hủy</button>
                    <button
                        className={`btn-send ${sendSuccess ? 'success' : ''}`}
                        onClick={handleShare}
                        disabled={isSharing || sendSuccess}
                    >
                        {isSharing ? 'Đang gửi...' : sendSuccess ? 'Đã gửi!' : 'Gửi'}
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
