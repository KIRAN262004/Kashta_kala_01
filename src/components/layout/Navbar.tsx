import { NavLink } from 'react-router-dom';
import { Home, Image, Calculator, FileText, Briefcase, User } from 'lucide-react';
import { cn } from '../../lib/utils';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/catalog', icon: Image, label: 'Catalog' },
  { path: '/estimator', icon: Calculator, label: 'Estimator' },
  { path: '/quotes', icon: FileText, label: 'Quotes' },
  { path: '/portfolio', icon: Briefcase, label: 'Portfolio' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export default function Navbar() {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r h-screen fixed left-0 top-0">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-amber-900">Carpentry Pro</h1>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mt-1">Build. Design. Deliver.</p>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors",
                  isActive 
                    ? "bg-amber-50 text-amber-900 font-semibold" 
                    : "text-slate-600 hover:bg-slate-50"
                )
              }
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around p-2 z-50">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center gap-1 p-2 transition-colors",
                isActive ? "text-amber-900" : "text-slate-500"
              )
            }
          >
            <item.icon size={20} />
            <span className="text-[10px] uppercase font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>
      
      {/* Padding for desktop */}
      <div className="hidden md:block w-64 flex-shrink-0" />
    </>
  );
}
