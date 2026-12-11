import { Menu, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

interface HeaderProps {
  title: string;
  description: string;
  onOpenMobileMenu: () => void;
  showAddButton?: boolean;
}

export function Header({
  title,
  description,
  onOpenMobileMenu,
  showAddButton = true,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 shrink-0"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900 truncate">
              {title}
            </h1>
            <p className="hidden sm:block text-xs text-slate-500 truncate">
              {description}
            </p>
          </div>
        </div>

        {showAddButton && (
          <Link
            to="/add"
            aria-label="Add Application"
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">Add</span>
            <span className="hidden sm:inline">Add Application</span>
          </Link>
        )}
      </div>
    </header>
  );
}
