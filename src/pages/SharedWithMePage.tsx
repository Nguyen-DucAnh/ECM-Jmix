import React, { useState } from 'react';
import { useGetSharedWithMeQuery } from '../features/share/shareApi';
import { useLazyDownloadFileQuery } from '../features/files/fileApi';
import {
    MdPerson,
    MdGridView,
    MdList,
    MdInfoOutline
} from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import './SharedWithMePage.css';
import { FilterBar } from '../components/filters/FilterBar';
import { TYPE_OPTIONS, getDateRangeOptions, getIconForType } from '../utils/fileTypeUtils';

export const SharedWithMePage: React.FC = () => {
    const navigate = useNavigate();
    const { data: sharedItems, isLoading, error } = useGetSharedWithMeQuery();
    const [triggerDownload] = useLazyDownloadFileQuery();
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('grid');

    // Sort/Filter State
    const [sortKey, setSortKey] = useState<'people' | 'modified'>('modified');
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

    // Filter State
    const [selectedType, setSelectedType] = useState<string | null>(null);
    const [selectedPeople, setSelectedPeople] = useState<string[]>([]);
    const [selectedDateRange, setSelectedDateRange] = useState<string | null>(null);

    const dateRangeOptions = getDateRangeOptions();

    // Derived People Options (Unique Owners)
    const peopleOptions = React.useMemo(() => {
        if (!sharedItems) return [];
        const owners = new Set(sharedItems.map(item => item.owner).filter(Boolean));
        return Array.from(owners).sort();
    }, [sharedItems]);

    const handleItemClick = async (item: any) => {
        if (item.type === 'FOLDER') {
            navigate(`/folder/${item.id}`);
        } else {
            console.log("Previewing", item);
        }
    };

    // Custom icon function with context support for SharedWithMePage
    const getIconForTypeWithContext = (type: string, size: number = 24, context: 'icon' | 'preview' = 'icon') => {
        // For preview context, use default colors from utility
        // For icon context, use the same
        return getIconForType(type, size);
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

            <div style={{ padding: '0 16px' }}>
                <FilterBar
                    typeOptions={TYPE_OPTIONS}
                    dateRangeOptions={dateRangeOptions}
                    peopleOptions={peopleOptions}
                    selectedType={selectedType}
                    selectedPeople={selectedPeople}
                    selectedDateRange={selectedDateRange}
                    onTypeChange={setSelectedType}
                    onPeopleChange={setSelectedPeople}
                    onDateRangeChange={setSelectedDateRange}
                    getIconForType={getIconForType}
                />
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
                                        onClick={() => handleItemClick(item)}>

                                        {viewMode === 'grid' ? (
                                            // Grid Card View
                                            <div className="card-content">
                                                <div className="card-header">
                                                    <div className="file-icon">
                                                        {getIconForTypeWithContext(item.type, 20, 'icon')}
                                                    </div>
                                                    <span className="file-name">{item.name}</span>
                                                    <div className="card-menu">
                                                        <span>&#8942;</span>
                                                    </div>
                                                </div>
                                                <div className="card-preview">
                                                    {getIconForTypeWithContext(item.type, 135, 'preview')}
                                                </div>

                                            </div>
                                        ) : (
                                            // List Row View (Simplified)
                                            <>
                                                <div className="col-name">
                                                    {getIconForTypeWithContext(item.type, 24, 'icon')}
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
        </main>
    );
};

export default SharedWithMePage;
