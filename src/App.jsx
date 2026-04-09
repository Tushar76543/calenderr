import { useState, useEffect, useCallback } from 'react';
import './App.css';

// Theme handling
const THEME_KEY = 'calendarTheme';
const NOTES_KEY = 'calendarNotes';

// Date utility functions
const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

const formatDate = (date) => {
  if (!date) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const isSameDay = (d1, d2) => {
  return d1 && d2 && d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
};

const isAfter = (d1, d2) => {
  return d1 && d2 && d1.getTime() > d2.getTime();
};

const isToday = (date) => {
  const now = new Date();
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
};

const App = () => {
  const today = new Date();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [gridKey, setGridKey] = useState(0); // for fade-in animation

  // Theme state
  const [theme, setTheme] = useState(localStorage.getItem(THEME_KEY) || 'light');
  useEffect(() => {
    document.documentElement.className = theme === 'dark' ? 'dark-theme' : '';
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  // Notes state
  const [noteContent, setNoteContent] = useState('');
  const [savedData, setSavedData] = useState({});

  // Load saved data on mount
  useEffect(() => {
    const data = localStorage.getItem(NOTES_KEY);
    if (data) {
      try {
        setSavedData(JSON.parse(data));
      } catch {
        // corrupted data — ignore
      }
    }
  }, []);

  // Determine the key for the current selection context
  const getContextKey = useCallback(() => {
    if (startDate && endDate) {
      return `range_${formatDate(startDate)}_${formatDate(endDate)}`;
    } else if (startDate) {
      return `date_${formatDate(startDate)}`;
    } else {
      return `month_${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
    }
  }, [startDate, endDate, currentDate]);

  const currentContextKey = getContextKey();

  // Load note content when context changes
  useEffect(() => {
    setNoteContent(savedData[currentContextKey] || '');
  }, [currentContextKey, savedData]);

  // Check if a specific date has a note
  const dateHasNote = (day) => {
    const key = `date_${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return savedData[key] && savedData[key].trim().length > 0;
  };

  const handleSaveNote = () => {
    const newData = { ...savedData, [currentContextKey]: noteContent };
    // Remove empty notes to keep storage clean
    if (!noteContent.trim()) {
      delete newData[currentContextKey];
    }
    setSavedData(newData);
    localStorage.setItem(NOTES_KEY, JSON.stringify(newData));

    const btn = document.querySelector('.btn-save');
    if (btn) {
      btn.innerText = '✓ Saved!';
      setTimeout(() => (btn.innerText = 'Save Notes'), 1500);
    }
  };

  // Export notes as JSON file
  const handleExportNotes = () => {
    const dataStr = JSON.stringify(savedData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calendar_notes.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import notes from JSON file
  const handleImportNotes = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        const merged = { ...savedData, ...imported };
        setSavedData(merged);
        localStorage.setItem(NOTES_KEY, JSON.stringify(merged));
      } catch {
        console.error('Invalid JSON file');
      }
    };
    reader.readAsText(file);
    // Reset input so same file can be re-imported
    e.target.value = '';
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    setGridKey((k) => k + 1);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    setGridKey((k) => k + 1);
  };

  const handleGoToToday = () => {
    setCurrentDate(new Date());
    setStartDate(null);
    setEndDate(null);
    setGridKey((k) => k + 1);
  };

  const handleClearSelection = () => {
    setStartDate(null);
    setEndDate(null);
  };

  const handleDateClick = (day) => {
    const clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    clickedDate.setHours(0, 0, 0, 0);

    if (!startDate || (startDate && endDate)) {
      setStartDate(clickedDate);
      setEndDate(null);
    } else {
      if (isAfter(startDate, clickedDate)) {
        setEndDate(startDate);
        setStartDate(clickedDate);
      } else if (isSameDay(startDate, clickedDate)) {
        // Single click on same date — just select the date
        setEndDate(null);
      } else {
        setEndDate(clickedDate);
      }
    }
  };

  const getDayClass = (day) => {
    if (!day) return 'day-btn empty';

    const curr = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    curr.setHours(0, 0, 0, 0);

    const classes = ['day-btn'];

    if (isToday(curr)) classes.push('is-today');

    const isStart = isSameDay(curr, startDate);
    const isEnd = isSameDay(curr, endDate);

    if (isStart) classes.push('is-start');
    if (isEnd) classes.push('is-end');

    if (startDate && endDate && isAfter(curr, startDate) && isAfter(endDate, curr)) {
      classes.push('in-range');
    }

    if (dateHasNote(day)) classes.push('has-note');

    return classes.join(' ');
  };

  const renderGrid = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const days = [];
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    weekdays.forEach((day) => {
      days.push(
        <div key={`header-${day}`} className="weekday">
          {day}
        </div>
      );
    });

    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="day-btn-empty"></div>);
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(
        <button
          key={i}
          onClick={() => handleDateClick(i)}
          className={getDayClass(i)}
          aria-label={`${currentDate.toLocaleString('default', { month: 'long' })} ${i}${isToday(new Date(year, month, i)) ? ' (Today)' : ''}`}
        >
          <span className="day-number">{i}</span>
          {dateHasNote(i) && <span className="note-dot" aria-hidden="true"></span>}
        </button>
      );
    }

    return days;
  };

  const getContextTitle = () => {
    if (startDate && endDate) {
      return `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    } else if (startDate) {
      return startDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    } else {
      return `${currentDate.toLocaleString('default', { month: 'long' })} Memos`;
    }
  };

  // Check if we're viewing the current month
  const isCurrentMonth = currentDate.getFullYear() === today.getFullYear() && currentDate.getMonth() === today.getMonth();

  return (
    <div className="app-container">
      <div className="calendar-wrapper">
        {/* Theme Toggle */}
        <button
          className="theme-toggle"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          aria-label="Toggle dark/light theme"
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>

        {/* Left Panel: Hero Image & Branding */}
        <section className="hero-section">
          <img src="/hero.png" alt="Snowy mountain hiker" className="hero-image" />
          <div className="hero-overlay">
            <div className="hero-text">
              <h1>Explore<br />More.</h1>
              <p>Plan your next adventure.</p>
            </div>
          </div>
        </section>

        {/* Right Panel: Calendar + Notes */}
        <main className="main-content">
          {/* Month Navigation */}
          <header className="calendar-header">
            <div className="calendar-title-row">
              <h2>{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
              {!isCurrentMonth && (
                <button className="btn-today" onClick={handleGoToToday} aria-label="Go to today">
                  Today
                </button>
              )}
            </div>
            <div className="nav-buttons">
              {(startDate || endDate) && (
                <button className="btn-clear" onClick={handleClearSelection} aria-label="Clear date selection">
                  Clear
                </button>
              )}
              <button className="nav-btn" onClick={handlePrevMonth} aria-label="Previous Month">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
              </button>
              <button className="nav-btn" onClick={handleNextMonth} aria-label="Next Month">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
              </button>
            </div>
          </header>

          {/* Calendar Grid */}
          <div className="calendar-grid fade-in" key={gridKey} role="grid" aria-label="Calendar">
            {renderGrid()}
          </div>

          {/* Notes Workspace */}
          <section className="notes-section">
            <div className="notes-header">
              <h3>Notes</h3>
              <span className="notes-context">{getContextTitle()}</span>
            </div>

            <textarea
              className="notes-textarea"
              placeholder={`Write a note for ${getContextTitle().toLowerCase()}...`}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
            ></textarea>

            <div className="notes-actions">
              <button className="btn-export" onClick={handleExportNotes} aria-label="Export notes as JSON">
                Export
              </button>
              <input
                type="file"
                accept="application/json"
                onChange={handleImportNotes}
                style={{ display: 'none' }}
                id="import-input"
              />
              <label htmlFor="import-input" className="btn-import" aria-label="Import notes from JSON">
                Import
              </label>
              <button className="btn-save" onClick={handleSaveNote}>
                Save Notes
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default App;
