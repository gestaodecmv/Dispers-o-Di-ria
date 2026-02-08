
import React from 'react';
import { LayoutDashboard, ClipboardList, History, Settings } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Contagem', icon: ClipboardList },
    { path: '/history', label: 'Histórico', icon: History },
    { path: '/products', label: 'Produtos', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-orange-500 text-white flex flex-col shadow-xl">
        <div className="p-6 bg-red-600">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <LayoutDashboard size={24} />
            INV MASTER
          </h1>
          <p className="text-xs opacity-80">Gestão de Inventário</p>
        </div>
        
        <nav className="flex-1 mt-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-6 py-4 transition-colors ${
                  isActive ? 'bg-red-700 font-bold' : 'hover:bg-orange-600'
                }`}
              >
                <Icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        
        <div className="p-6 text-xs opacity-60">
          v1.2.0 - 2024
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
