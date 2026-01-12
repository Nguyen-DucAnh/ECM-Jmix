import React, { useState } from 'react';
import './ShareDialog.css';
import { useShareWithUserMutation } from '../../features/share/shareApi';

interface ShareDialogProps {
    open: boolean;
    onClose: () => void;
    item: { id: string; name: string; type: 'file' | 'folder' };
}

export const ShareDialog: React.FC<ShareDialogProps> = ({ open, onClose, item }) => {
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<'READ' | 'MODIFY' | 'FULL'>('READ');
    const [shareWithUser] = useShareWithUserMutation();

    if (!open) return null;

    const handleShare = async () => {
        try {
            await shareWithUser({
                targetId: item.id,
                targetType: item.type === 'folder' ? 'FOLDER' : 'FILE',
                recipientUsername: email,
                permissionType: role,
            }).unwrap();
            setEmail('');
            onClose();
        } catch (err) {
            console.error('Share failed:', err);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="share-dialog" onClick={e => e.stopPropagation()}>
                <h2>Share "{item.name}"</h2>

                <div className="share-input-group">
                    <input
                        type="email"
                        placeholder="Add people and groups"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value as any)}
                    >
                        <option value="READ">Viewer</option>
                        <option value="MODIFY">Editor</option>
                        <option value="FULL">Owner</option>
                    </select>
                </div>

                <div className="dialog-actions">
                    <button className="btn-cancel" onClick={onClose}>Cancel</button>
                    <button className="btn-done" onClick={handleShare}>Done</button>
                </div>
            </div>
        </div>
    );
};
