
import React, { useState, useEffect } from 'react';

const App = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const [apps, setApps] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [studyTime, setStudyTime] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isDndActive, setIsDndActive] = useState(false);
  const [lockedApps, setLockedApps] = useState({});

  // Use useEffect to load data from Chrome Storage on startup
  useEffect(() => {
    // Mock app data, will be replaced by real usage data in a full app
    const mockApps = [
      { id: '1', name: 'Instagram', usage: '2h 15m' },
      { id: '2', name: 'Facebook', usage: '1h 50m' },
      { id: '3', name: 'Twitter', usage: '1h 30m' },
      { id: '4', name: 'YouTube', usage: '3h 10m' },
      { id: '5', name: 'WhatsApp', usage: '50m' },
      { id: '6', name: 'Gmail', usage: '20m' },
      { id: '7', name: 'Spotify', usage: '1h 05m' },
      { id: '8', name: 'Reddit', usage: '45m' },
    ];
    setApps(mockApps);

    // Load DND status and study time from Chrome storage
    chrome.storage.local.get(['isDndActive', 'studyTime', 'lockedApps'], (result) => {
      if (result.isDndActive !== undefined) setIsDndActive(result.isDndActive);
      if (result.studyTime !== undefined) setStudyTime(result.studyTime);
      if (result.lockedApps !== undefined) setLockedApps(result.lockedApps);
    });
  }, []);

  // Use useEffect to save DND status and study time to Chrome storage whenever they change
  useEffect(() => {
    chrome.storage.local.set({ isDndActive, studyTime, lockedApps });
  }, [isDndActive, studyTime, lockedApps]);

  const toggleLockApp = (appId, durationInMinutes = 30) => {
    const now = new Date().getTime();
    if (lockedApps[appId] && lockedApps[appId].lockedUntil > now) {
      const newLockedApps = { ...lockedApps };
      delete newLockedApps[appId];
      setLockedApps(newLockedApps);
    } else {
      const lockedUntil = now + durationInMinutes * 60 * 1000;
      setLockedApps({ ...lockedApps, [appId]: { lockedUntil, duration: durationInMinutes } });
    }
  };

  const filteredApps = apps.filter(app =>
    app.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const HomePage = () => (
    <div className="flex flex-col items-center justify-center p-6 h-full text-center">
      <h1 className="text-3xl font-bold mb-8">Digital Detox</h1>
      <div className="w-full flex items-center justify-center mb-6">
        <input
          type="text"
          placeholder="Search for an app..."
          className="w-full max-w-sm p-3 bg-gray-800 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button
          onClick={() => setCurrentPage('usage')}
          className="ml-2 p-3 bg-blue-600 rounded-xl text-white hover:bg-blue-700 transition-colors"
        >
          <List size={24} />
        </button>
      </div>
      {searchQuery && (
        <div className="w-full max-w-sm bg-gray-800 rounded-xl p-4 mt-2">
          {filteredApps.length > 0 ? (
            filteredApps.map(app => (
              <div key={app.id} className="text-left text-white py-2 border-b border-gray-700 last:border-b-0">
                {app.name}
              </div>
            ))
          ) : (
            <div className="text-white">No apps found.</div>
          )}
        </div>
      )}
    </div>
  );

  const UsagePage = () => (
    <div className="p-6 h-full">
      <h1 className="text-3xl font-bold mb-6 text-center">Daily Usage</h1>
      <div className="space-y-4">
        {apps.map(app => (
          <div key={app.id} className="flex items-center justify-between p-4 bg-gray-800 rounded-xl shadow-lg">
            <span className="text-white text-lg">{app.name}</span>
            <span className="text-gray-400">{app.usage}</span>
          </div>
        ))}
      </div>
    </div>
  );

  const LockPage = () => (
    <div className="p-6 h-full">
      <h1 className="text-3xl font-bold mb-6 text-center">Lock Apps</h1>
      <p className="text-center text-gray-400 mb-6">Tap to lock or unlock an app for 30 minutes.</p>
      <div className="space-y-4">
        {apps.map(app => {
          const isLocked = lockedApps[app.id] && lockedApps[app.id].lockedUntil > new Date().getTime();
          return (
            <div key={app.id} className="flex items-center justify-between p-4 bg-gray-800 rounded-xl shadow-lg">
              <span className={`text-white text-lg ${isLocked ? 'line-through text-gray-500' : ''}`}>
                {app.name}
              </span>
              <button
                onClick={() => toggleLockApp(app.id)}
                className={`p-2 rounded-full transition-colors ${isLocked ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
              >
                <Lock size={20} className="text-white" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );

  const StudyPage = () => {
    useEffect(() => {
      let interval = null;
      if (isActive) {
        interval = setInterval(() => {
          setStudyTime(prevTime => prevTime + 1);
        }, 1000);
      } else if (!isActive && studyTime !== 0) {
        clearInterval(interval);
      }
      return () => clearInterval(interval);
    }, [isActive, studyTime]);

    const formatTime = (timeInSeconds) => {
      const minutes = Math.floor(timeInSeconds / 60);
      const seconds = timeInSeconds % 60;
      return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    };

    return (
      <div className="flex flex-col items-center justify-center p-6 h-full text-center">
        <h1 className="text-3xl font-bold mb-6">Study Session</h1>
        <div className="text-6xl font-mono my-8 p-8 bg-gray-800 rounded-2xl w-48 h-48 flex items-center justify-center">
          {formatTime(studyTime)}
        </div>
        <div className="flex space-x-4">
          <button
            onClick={() => setIsActive(!isActive)}
            className={`px-6 py-3 rounded-full text-white font-semibold transition-colors ${isActive ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}
          >
            {isActive ? 'Pause' : 'Start'}
          </button>
          <button
            onClick={() => {
              setIsActive(false);
              setStudyTime(0);
            }}
            className="px-6 py-3 rounded-full bg-gray-600 text-white font-semibold hover:bg-gray-700 transition-colors"
          >
            Reset
          </button>
        </div>
      </div>
    );
  };

  const DndPage = () => (
    <div className="flex flex-col items-center justify-center p-6 h-full text-center">
      <h1 className="text-3xl font-bold mb-6">Do Not Disturb</h1>
      <p className="text-gray-400 text-lg mb-8">Turn on DND mode to block notifications and focus.</p>
      <button
        onClick={() => setIsDndActive(!isDndActive)}
        className={`w-40 h-40 rounded-full flex items-center justify-center transition-all duration-300 ${isDndActive ? 'bg-purple-600' : 'bg-gray-800'}`}
      >
        <LucideReact.BellRing size={64} className={`transition-transform duration-300 ${isDndActive ? 'text-white' : 'text-gray-500'}`} />
      </button>
      <p className={`mt-4 text-xl font-bold ${isDndActive ? 'text-purple-400' : 'text-gray-400'}`}>
        {isDndActive ? 'DND is ON' : 'DND is OFF'}
      </p>
    </div>
  );

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'usage':
        return <UsagePage />;
      case 'lock':
        return <LockPage />;
      case 'study':
        return <StudyPage />;
      case 'dnd':
        return <DndPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="bg-gray-900 min-h-screen text-white font-sans flex flex-col items-center justify-between p-4">
      <div className="flex-grow w-full max-w-md bg-gray-950 rounded-3xl overflow-hidden shadow-2xl">
        {renderPage()}
      </div>
      <div className="fixed bottom-0 w-full max-w-md p-4 bg-gray-950 flex justify-around rounded-t-3xl shadow-2xl border-t border-gray-800">
        <button onClick={() => setCurrentPage('home')} className="flex flex-col items-center text-sm text-white focus:outline-none">
          <LucideReact.Home size={24} className={currentPage === 'home' ? 'text-blue-500' : 'text-gray-400'} />
          <span className={`mt-1 text-xs ${currentPage === 'home' ? 'text-blue-500' : 'text-gray-400'}`}>Home</span>
        </button>
        <button onClick={() => setCurrentPage('usage')} className="flex flex-col items-center text-sm text-white focus:outline-none">
          <LucideReact.List size={24} className={currentPage === 'usage' ? 'text-blue-500' : 'text-gray-400'} />
          <span className={`mt-1 text-xs ${currentPage === 'usage' ? 'text-blue-500' : 'text-gray-400'}`}>Usage</span>
        </button>
        <button onClick={() => setCurrentPage('lock')} className="flex flex-col items-center text-sm text-white focus:outline-none">
          <LucideReact.Lock size={24} className={currentPage === 'lock' ? 'text-blue-500' : 'text-gray-400'} />
          <span className={`mt-1 text-xs ${currentPage === 'lock' ? 'text-blue-500' : 'text-gray-400'}`}>Lock</span>
        </button>
        <button onClick={() => setCurrentPage('study')} className="flex flex-col items-center text-sm text-white focus:outline-none">
          <LucideReact.Book size={24} className={currentPage === 'study' ? 'text-blue-500' : 'text-gray-400'} />
          <span className={`mt-1 text-xs ${currentPage === 'study' ? 'text-blue-500' : 'text-gray-400'}`}>Study</span>
        </button>
        <button onClick={() => setCurrentPage('dnd')} className="flex flex-col items-center text-sm text-white focus:outline-none">
          <LucideReact.BellRing size={24} className={currentPage === 'dnd' ? 'text-blue-500' : 'text-gray-400'} />
          <span className={`mt-1 text-xs ${currentPage === 'dnd' ? 'text-blue-500' : 'text-gray-400'}`}>DND</span>
        </button>
      </div>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
