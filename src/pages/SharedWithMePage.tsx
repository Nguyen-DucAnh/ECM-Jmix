import React, { useState } from 'react';
import { useGetSharedWithMeQuery } from '../features/share/shareApi';
import {
    MdFolder,
    MdInsertDriveFile,
    MdPerson,
    MdGridView,
    MdList,
    MdInfoOutline,
    MdArrowDropDown,
    MdDescription, // Doc
    MdTableChart, // Sheet
    MdSlideshow, // Slide
    MdPictureAsPdf, // PDF
    MdImage, // Image
    MdMovie, // Video
    MdAudiotrack, // Audio
    MdCode, // Code
    MdTextSnippet, // Text
    MdSearch,
    MdCheck,
    MdOpenInNew,
    MdFileDownload
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import './SharedWithMePage.css';
import { FilePreviewDialog } from '../components/dialogs/FilePreviewDialog';
import { ContextMenu } from '../components/ui/ContextMenu';


interface FilterChip {
    id: string;
    label: string;
    hasDropdown?: boolean;
}

// FILTER_CHIPS removed as per lint warnings

export const SharedWithMePage: React.FC = () => {
    const navigate = useNavigate();
    const { data: sharedItems, isLoading, error } = useGetSharedWithMeQuery();
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('grid');

    // Sort/Filter State
    const [sortKey, setSortKey] = useState<'people' | 'modified'>('modified');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

    // Dropdown & Filter State
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const [selectedType, setSelectedType] = useState<string | null>(null);

    // People Filter State
    const [peopleSearchTerm, setPeopleSearchTerm] = useState('');
    const [selectedPeople, setSelectedPeople] = useState<string[]>([]); // Allow multi-select logic, though UI might be single select for now

    // Modified Filter State
    const [selectedDateRange, setSelectedDateRange] = useState<string | null>(null);

    const [previewFile, setPreviewFile] = useState<{ id: string; name: string; extension: string } | null>(null);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [contextMenu, setContextMenu] = useState<{ x: number, y: number, items: any[] } | null>(null);

    const typeOptions = [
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

    const dateRangeOptions = [
        { label: 'Today', id: 'today' },
        { label: 'Last 7 days', id: 'last7' },
        { label: 'Last 30 days', id: 'last30' },
        { label: `This year (${new Date().getFullYear()})`, id: 'thisYear' },
        { label: `Last year (${new Date().getFullYear() - 1})`, id: 'lastYear' }
    ];

    // Derived People Options (Unique Owners)
    const peopleOptions = React.useMemo(() => {
        if (!sharedItems) return [];
        const owners = new Set(sharedItems.map(item => item.owner).filter(Boolean));
        return Array.from(owners).sort();
    }, [sharedItems]);

    const handleItemClick = (item: any) => {
        if (item.type === 'FOLDER') {
            navigate(`/folder/${item.id}`);
        } else {
            setPreviewFile({ id: item.id, name: item.name, extension: item.extension });
            setPreviewOpen(true);
        }
    };

    const handleContextMenu = (e: React.MouseEvent, item: any) => {
        e.preventDefault();
        e.stopPropagation();

        if (item.type === 'FOLDER') return; // For now only context menu for files

        const menuItems = [
            {
                label: 'Mở',
                icon: <MdOpenInNew size={20} />,
                onClick: () => {
                    setPreviewFile({ id: item.id, name: item.name, extension: item.extension });
                    setPreviewOpen(true);
                }
            },
            {
                label: 'Tải xuống',
                icon: <MdFileDownload size={20} />,
                onClick: () => {
                    const link = document.createElement('a');
                    link.href = `http://localhost:8080/api/files/${item.id}/download`;
                    link.setAttribute('download', item.name);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }
            }
        ];

        setContextMenu({
            x: e.clientX,
            y: e.clientY,
            items: menuItems
        });
    };

    const handleChipClick = (id: string) => {
        if (activeDropdown === id) {
            setActiveDropdown(null);
        } else {
            setActiveDropdown(id);
            // Reset search term when opening people dropdown
            if (id === 'people') setPeopleSearchTerm('');
        }
    };

    const handleTypeSelect = (type: string | null) => {
        setSelectedType(type);
        setActiveDropdown(null);
    };

    const handlePeopleSelect = (person: string) => {
        // Simple toggle for single select behavior as per typical drive checkmark behavior, or multi. 
        // Let's implement single select for simplicity to match the prompt's implied simple filter, 
        // or toggle if already selected.
        if (selectedPeople.includes(person)) {
            setSelectedPeople([]);
        } else {
            setSelectedPeople([person]);
        }
        setActiveDropdown(null);
    };

    const handleDateSelect = (rangeId: string | null) => {
        setSelectedDateRange(rangeId);
        setActiveDropdown(null);
    };

    const getIconForType = (type: string, size: number = 24, context: 'icon' | 'preview') => {
        const color = context === 'preview' ? undefined :
            (type === 'FOLDER' ? '#5f6368' : '#1a73e8');

        const colors: Record<string, string> = {
            FOLDER: '#5f6368',
            DOCUMENT: '#4285F4', SPREADSHEET: '#0F9D58', PRESENTATION: '#F4B400',
            PDF: '#DB4437', IMAGE: '#DB4437', VIDEO: '#DB4437', AUDIO: '#00ACC1',
            ZIP: '#5f6368', TEXT: '#5f6368', CODE: '#5f6368', FILE: '#1a73e8'
        };

        const finalColor = context === 'preview' ? colors[type] || '#1a73e8' : colors[type] || color;

        switch (type) {
            case 'FOLDER': return <MdFolder size={size} color={finalColor} />;
            case 'DOCUMENT': return <MdDescription size={size} color={finalColor} />;
            case 'SPREADSHEET': return <MdTableChart size={size} color={finalColor} />;
            case 'PRESENTATION': return <MdSlideshow size={size} color={finalColor} />;
            case 'PDF': return <MdPictureAsPdf size={size} color={finalColor} />;
            case 'IMAGE': return <MdImage size={size} color={finalColor} />;
            case 'VIDEO': return <MdMovie size={size} color={finalColor} />;
            case 'AUDIO': return <MdAudiotrack size={size} color={finalColor} />;
            case 'TEXT': return <MdTextSnippet size={size} color={finalColor} />;
            case 'CODE': return <MdCode size={size} color={finalColor} />;
            default: return <MdInsertDriveFile size={size} color={finalColor} />;
        }
    };

    const groupItemsByDate = (items: any[]): [string, any[]][] => {
        const groups: Record<string, any[]> = {
            'Today': [], 'Yesterday': [], 'Last week': [], 'Last month': [], 'Earlier': []
        };

        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const yesterday = new Date(today - 86400000).getTime();
        const lastWeek = new Date(today - 7 * 86400000).getTime();
        const lastMonth = new Date(today - 30 * 86400000).getTime();

        items.forEach(item => {
            const date = item.sharedDate ? new Date(item.sharedDate).getTime() : 0;
            if (date >= today) groups['Today'].push(item);
            else if (date >= yesterday) groups['Yesterday'].push(item);
            else if (date >= lastWeek) groups['Last week'].push(item);
            else if (date >= lastMonth) groups['Last month'].push(item);
            else groups['Earlier'].push(item);
        });

        return Object.entries(groups).filter(([_, list]) => list.length > 0);
    };

    const getProcessedItems = (): [string, any[]][] => {
        if (!sharedItems) return [];
        let items = [...sharedItems];

        // 1. Filter by Type
        if (selectedType) {
            items = items.filter(item => item.type === selectedType);
        }

        // 2. Filter by People
        if (selectedPeople.length > 0) {
            items = items.filter(item => selectedPeople.includes(item.owner));
        }

        // 3. Filter by Date Range
        if (selectedDateRange) {
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

            items = items.filter(item => {
                const date = item.sharedDate ? new Date(item.sharedDate).getTime() : 0;
                switch (selectedDateRange) {
                    case 'today': return date >= today;
                    case 'last7': return date >= today - 7 * 86400000;
                    case 'last30': return date >= today - 30 * 86400000;
                    case 'thisYear': return new Date(date).getFullYear() === now.getFullYear();
                    case 'lastYear': return new Date(date).getFullYear() === now.getFullYear() - 1;
                    default: return true;
                }
            });
        }

        // 4. Sort
        if (sortKey === 'people') {
            items.sort((a, b) => (a.owner || '').localeCompare(b.owner || ''));
        } else {
            items.sort((a, b) => new Date(b.sharedDate).getTime() - new Date(a.sharedDate).getTime());
        }

        if ((sortKey === 'modified' && sortDirection === 'asc') ||
            (sortKey === 'people' && sortDirection === 'desc')) {
            items.reverse();
        }

        // 5. Grouping logic
        // Only group if sorting by modified AND no type/people/date filters are active
        const isFiltering = selectedType || selectedPeople.length > 0 || selectedDateRange;
        if (sortKey === 'modified' && !isFiltering) {
            return groupItemsByDate(items);
        } else {
            return [['All items', items]];
        }
    };

    if (isLoading) return <div className="loading">Loading shared items...</div>;
    if (error) return <div className="error">Error loading shared items.</div>;

    const groupedItems = getProcessedItems();

    return (
        <main className="shared-page">
            <div className="view-header">
                <h1 className="view-title">Shared with me</h1>
                <div className="header-actions">
                    <button className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>
                        <MdList size={20} />
                    </button>
                    <button className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>
                        <MdGridView size={20} />
                    </button>
                    <button className="info-btn">
                        <MdInfoOutline size={20} />
                    </button>
                </div>
            </div>

            <div className="filter-bar">
                {/* Type Filter */}
                <div className="filter-chip-wrapper">
                    <button
                        className={`filter-chip ${activeDropdown === 'type' || selectedType ? 'active' : ''}`}
                        onClick={() => handleChipClick('type')}>
                        {selectedType ? typeOptions.find(t => t.type === selectedType)?.label : 'Type'}
                        <MdArrowDropDown size={18} />
                    </button>
                    {activeDropdown === 'type' && (
                        <div className="dropdown-menu">
                            <div className="dropdown-item" onClick={() => handleTypeSelect(null)}>
                                <span style={{ width: 24 }}></span> All types
                            </div>
                            {typeOptions.map(opt => (
                                <div key={opt.type} className="dropdown-item" onClick={() => handleTypeSelect(opt.type)}>
                                    <span className="dropdown-icon">{getIconForType(opt.type, 20, 'icon')}</span>
                                    {opt.label}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* People Filter */}
                <div className="filter-chip-wrapper">
                    <button
                        className={`filter-chip ${activeDropdown === 'people' || selectedPeople.length > 0 ? 'active' : ''}`}
                        onClick={() => handleChipClick('people')}>
                        {selectedPeople.length > 0 ? (selectedPeople.length === 1 ? selectedPeople[0] : `${selectedPeople.length} people`) : 'People'}
                        <MdArrowDropDown size={18} />
                    </button>
                    {activeDropdown === 'people' && (
                        <div className="dropdown-menu people-dropdown">
                            <div className="dropdown-search">
                                <MdSearch size={20} color="#5f6368" />
                                <input
                                    type="text"
                                    placeholder="Search for people and groups"
                                    value={peopleSearchTerm}
                                    onChange={(e) => setPeopleSearchTerm(e.target.value)}
                                    autoFocus
                                />
                            </div>
                            <div className="dropdown-content-scroll">
                                {peopleOptions
                                    .filter(p => p.toLowerCase().includes(peopleSearchTerm.toLowerCase()))
                                    .map(person => (
                                        <div key={person} className="dropdown-item" onClick={() => handlePeopleSelect(person)}>
                                            <div className="avatar-small" style={{ marginRight: 12, width: 24, height: 24, fontSize: 12 }}>
                                                {person.charAt(0).toUpperCase()}
                                            </div>
                                            <div style={{ flex: 1 }}>{person}</div>
                                            {selectedPeople.includes(person) && <MdCheck size={20} style={{ color: '#1a73e8' }} />}
                                        </div>
                                    ))}
                                {peopleOptions.length === 0 && <div className="dropdown-item disabled">No people found</div>}
                            </div>
                        </div>
                    )}
                </div>

                {/* Modified Filter */}
                <div className="filter-chip-wrapper">
                    <button
                        className={`filter-chip ${activeDropdown === 'modified' || selectedDateRange ? 'active' : ''}`}
                        onClick={() => handleChipClick('modified')}>
                        {selectedDateRange ? dateRangeOptions.find(d => d.id === selectedDateRange)?.label : 'Modified'}
                        <MdArrowDropDown size={18} />
                    </button>
                    {activeDropdown === 'modified' && (
                        <div className="dropdown-menu">
                            <div className="dropdown-item" onClick={() => handleDateSelect(null)}>
                                <span style={{ width: 24 }}></span> Any time
                            </div>
                            {dateRangeOptions.map(opt => (
                                <div key={opt.id} className="dropdown-item" onClick={() => handleDateSelect(opt.id)}>
                                    <span style={{ width: 24, display: 'flex', justifyContent: 'center' }}>
                                        {selectedDateRange === opt.id && <MdCheck size={20} style={{ color: '#1a73e8' }} />}
                                    </span>
                                    {opt.label}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {!sharedItems || sharedItems.length === 0 ? (
                <div className="empty-state">
                    <MdPerson size={80} color="#dadce0" />
                    <h2>Nothing shared yet</h2>
                    <p>Files and folders shared with you will appear here</p>
                </div>
            ) : (
                <div className="content-area">
                    {/* Render Groups */}
                    {groupedItems.map(([label, items]) => (
                        <div key={label} className="time-group">
                            <h3 className="group-title">{label}</h3>
                            <div className={`items-container ${viewMode}`}>
                                {items.map((item) => (
                                    <div key={item.id}
                                        className={`drive-item ${viewMode}`}
                                        onClick={() => item.type === 'FOLDER' ? navigate(`/folder/${item.id}`) : null}
                                        onDoubleClick={() => handleItemClick(item)}
                                        onContextMenu={(e) => handleContextMenu(e, item)}
                                    >

                                        {viewMode === 'grid' ? (
                                            // Grid Card View
                                            <div className="card-content">
                                                <div className="card-header">
                                                    <div className="file-icon">
                                                        {getIconForType(item.type, 20, 'icon')}
                                                    </div>
                                                    <span className="file-name">{item.name}</span>
                                                    <div className="card-menu">
                                                        <span>&#8942;</span>
                                                    </div>
                                                </div>
                                                <div className="card-preview">
                                                    {getIconForType(item.type, 135, 'preview')}
                                                </div>

                                            </div>
                                        ) : (
                                            // List Row View (Simplified)
                                            <>
                                                <div className="col-name">
                                                    {getIconForType(item.type, 24, 'icon')}
                                                    <span>{item.name}</span>
                                                </div>
                                                <div className="col-owner"><div className="avatar-small">{(item.owner || 'U').charAt(0).toUpperCase()}</div> {item.owner}</div>
                                                <div className="col-date">{item.sharedDate ? new Date(item.sharedDate).toLocaleDateString() : 'N/A'}</div>
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {previewOpen && previewFile && (
                <FilePreviewDialog
                    open={previewOpen}
                    file={previewFile}
                    onClose={() => setPreviewOpen(false)}
                />
            )}
            {contextMenu && (
                <ContextMenu
                    x={contextMenu.x}
                    y={contextMenu.y}
                    items={contextMenu.items}
                    onClose={() => setContextMenu(null)}
                />
            )}
        </main>
    );
};

export default SharedWithMePage;
