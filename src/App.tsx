import { useState } from 'react';
import { AppProvider } from './context/AppContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Report from './pages/Report';
import MapView from './pages/MapView';
import Volunteers from './pages/Volunteers';
import MyReports from './pages/MyReports';

type Page = 'home' | 'login' | 'report' | 'map' | 'volunteers' | 'myreports';

function AppContent() {
  const [page, setPage] = useState<Page>('home');

  const navigate = (p: string) => setPage(p as Page);

  const renderPage = () => {
    switch (page) {
      case 'home': return <Home onNavigate={navigate} />;
      case 'login': return <Login onNavigate={navigate} />;
      case 'report': return <Report onNavigate={navigate} />;
      case 'map': return <MapView onNavigate={navigate} />;
      case 'volunteers': return <Volunteers onNavigate={navigate} />;
      case 'myreports': return <MyReports onNavigate={navigate} />;
      default: return <Home onNavigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar currentPage={page} onNavigate={navigate} />
      <main>
        {renderPage()}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
