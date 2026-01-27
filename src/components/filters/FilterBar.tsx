import React, { useState, useEffect, useRef } from 'react';
import {
  MdArrowDropDown,
  MdSearch,
  MdCheck,
  MdFolder,
  MdInsertDriveFile,
  MdDescription,
  MdTableChart,
  MdSlideshow,
  MdPictureAsPdf,
  MdImage,
  MdMovie,
  MdAudiotrack,
  MdCode,
  MdTextSnippet
} from 'react-icons/md';
import '../../styles/FilterBar.css';

export interface TypeOption {
  label: string;
  type: string;
}

export interface DateRangeOption {
  label: string;
  id: string;
}

export interface FilterBarProps {
  typeOptions: TypeOption[];
  dateRangeOptions: DateRangeOption[];
  peopleOptions?: string[];
  selectedType: string | null;
  selectedPeople: string[];
  selectedDateRange: string | null;
  onTypeChange: (type: string | null) => void;
  onPeopleChange: (people: string[]) => void;
  onDateRangeChange: (rangeId: string | null) => void;
  getIconForType?: (type: string, size?: number) => React.ReactNode;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  typeOptions,
  dateRangeOptions,
  peopleOptions = [],
  selectedType,
  selectedPeople,
  selectedDateRange,
  onTypeChange,
  onPeopleChange,
  onDateRangeChange,
  getIconForType
}) => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [peopleSearchTerm, setPeopleSearchTerm] = useState('');
  const filterBarRef = useRef<HTMLDivElement>(null);

  // Default icon function if not provided
  const defaultGetIconForType = (type: string, size: number = 24) => {
    const colors: Record<string, string> = {
      FOLDER: '#5f6368',
      DOCUMENT: '#4285F4',
      SPREADSHEET: '#0F9D58',
      PRESENTATION: '#F4B400',
      PDF: '#DB4437',
      IMAGE: '#DB4437',
      VIDEO: '#DB4437',
      AUDIO: '#00ACC1',
      ZIP: '#5f6368',
      TEXT: '#5f6368',
      CODE: '#5f6368',
      FILE: '#1a73e8'
    };

    const color = colors[type] || '#1a73e8';

    switch (type) {
      case 'FOLDER': return <MdFolder size={size} color={color} />;
      case 'DOCUMENT': return <MdDescription size={size} color={color} />;
      case 'SPREADSHEET': return <MdTableChart size={size} color={color} />;
      case 'PRESENTATION': return <MdSlideshow size={size} color={color} />;
      case 'PDF': return <MdPictureAsPdf size={size} color={color} />;
      case 'IMAGE': return <MdImage size={size} color={color} />;
      case 'VIDEO': return <MdMovie size={size} color={color} />;
      case 'AUDIO': return <MdAudiotrack size={size} color={color} />;
      case 'TEXT': return <MdTextSnippet size={size} color={color} />;
      case 'CODE': return <MdCode size={size} color={color} />;
      default: return <MdInsertDriveFile size={size} color={color} />;
    }
  };

  const iconFunction = getIconForType || defaultGetIconForType;

  const handleChipClick = (id: string) => {
    if (activeDropdown === id) {
      setActiveDropdown(null);
    } else {
      setActiveDropdown(id);
      if (id === 'people') {
        setPeopleSearchTerm('');
      }
    }
  };

  const handleTypeSelect = (type: string | null) => {
    onTypeChange(type);
    setActiveDropdown(null);
  };

  const handlePeopleSelect = (person: string) => {
    if (selectedPeople.includes(person)) {
      onPeopleChange([]);
    } else {
      onPeopleChange([person]);
    }
    setActiveDropdown(null);
  };

  const handleDateSelect = (rangeId: string | null) => {
    onDateRangeChange(rangeId);
    setActiveDropdown(null);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterBarRef.current && !filterBarRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };

    if (activeDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeDropdown]);

  return (
    <div className="filter-bar" ref={filterBarRef}>
      {/* Type Filter */}
      <div className="filter-chip-wrapper">
        <button
          className={`filter-chip ${activeDropdown === 'type' || selectedType ? 'active' : ''}`}
          onClick={() => handleChipClick('type')}
        >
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
                <span className="dropdown-icon">{iconFunction(opt.type, 20)}</span>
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
          onClick={() => handleChipClick('people')}
        >
          {selectedPeople.length > 0
            ? selectedPeople.length === 1
              ? selectedPeople[0]
              : `${selectedPeople.length} people`
            : 'People'}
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
          onClick={() => handleChipClick('modified')}
        >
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
  );
};
