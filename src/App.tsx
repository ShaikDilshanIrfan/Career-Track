import { useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { About } from './pages/About';
import { AddApplication } from './pages/AddApplication';
import { Applications } from './pages/Applications';
import { Dashboard } from './pages/Dashboard';
import { EditApplication } from './pages/EditApplication';

function getPageMeta(pathname: string): {
  title: string;
  description: string;
  showAddButton: boolean;
} {
  if (pathname === '/') {
    return {
      title: 'Dashboard',
      description: 'Track your applications, recruitment stages, and recent activity.',
      showAddButton: true,
    };
  }
  if (pathname === '/applications') {
    return {
      title: 'My Applications',
      description: 'Search, filter, sort, and manage all submitted job applications.',
      showAddButton: true,
    };
  }
  if (pathname === '/add') {
    return {
      title: 'Add Application',
      description: 'Log a new internship or full-time job application.',
      showAddButton: false,
    };
  }
  if (pathname.startsWith('/edit/')) {
    return {
      title: 'Edit Application',
      description: 'Update job role details, interview status, or notes.',
      showAddButton: false,
    };
  }
  return {
    title: 'About & API',
    description: 'MERN architecture overview, REST endpoints, and database setup.',
    showAddButton: true,
  };
}

function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const meta = getPageMeta(location.pathname);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <Header
          title={meta.title}
          description={meta.description}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          showAddButton={meta.showAddButton}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/applications" element={<Applications />} />
            <Route path="/add" element={<AddApplication />} />
            <Route path="/edit/:id" element={<EditApplication />} />
            <Route path="/about" element={<About />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
