import React, { useEffect, useRef } from 'react';
import './ContextMenu.css';

interface ContextMenuItem {
    label: string;
    icon?: React.ReactNode;
    onClick: () => void;
    divider?: boolean;
    shortcut?: string;
}

interface ContextMenuProps {
    x: number;
    y: number;
    items: ContextMenuItem[];
    onClose: () => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, items, onClose }) => {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose]);

    const [style, setStyle] = React.useState<React.CSSProperties>({ top: y, left: x, visibility: 'hidden' });

    React.useLayoutEffect(() => {
        if (menuRef.current) {
            const rect = menuRef.current.getBoundingClientRect();
            const winW = window.innerWidth;
            const winH = window.innerHeight;

            let newX = x;
            let newY = y;

            if (x + rect.width > winW) {
                newX = winW - rect.width - 10;
            }
            if (y + rect.height > winH) {
                newY = winH - rect.height - 10;
            }

            setStyle({
                top: newY,
                left: newX,
                visibility: 'visible'
            });
        }
    }, [x, y]);

    return (
        <div className="context-menu" ref={menuRef} style={style}>
            {items.map((item, index) => (
                <React.Fragment key={index}>
                    {item.divider && <div className="context-menu-divider" />}
                    <div className="context-menu-item" onClick={() => {
                        item.onClick();
                        onClose();
                    }}>
                        <div className="item-icon">{item.icon}</div>
                        <span className="item-label">{item.label}</span>
                        {item.shortcut && <span className="item-shortcut">{item.shortcut}</span>}
                    </div>
                </React.Fragment>
            ))}
        </div>
    );
};
