import { LayoutDashboard, FileText, Cpu, ChevronRight, ChevronLeft, LogOut } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

interface AdminSidebarProps {
    isSidebarOpen: boolean;
    isSidebarCollapsed: boolean;
    setIsSidebarCollapsed: (collapsed: boolean) => void;
    handleLogout: () => void;
}

const AdminSidebar = ({ isSidebarOpen, isSidebarCollapsed, setIsSidebarCollapsed, handleLogout }: AdminSidebarProps) => {
    const location = useLocation();
    const navigate = useNavigate();

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/admin/dashboard' },
        { icon: FileText, label: 'Blog Posts', path: '/admin/all-blog-posts' },
        { icon: Cpu, label: 'LLM Config', path: '/admin/llm-config' },
    ];

    const effectiveCollapsed = isSidebarCollapsed && !isSidebarOpen;

    return (
        <aside className={`fixed inset-y-0 left-0 z-50 ${effectiveCollapsed ? 'lg:w-20' : 'lg:w-64'} w-64 bg-brand-beige border-r border-brand-primary transform transition-all duration-300 lg:sticky lg:top-0 lg:h-[100dvh] lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="flex flex-col h-full">
                <div className={`flex items-center ${effectiveCollapsed ? 'justify-center px-3' : 'justify-between px-3'} h-14 md:h-16 bg-[#FFF0E5] shrink-0 transition-all mb-3`}>
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 md:w-9 md:h-9 bg-brand-accent rounded-xl flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(111,154,78,0.2)] shrink-0 text-sm">
                            {localStorage.getItem('admin_username')?.charAt(0).toUpperCase() || 'A'}
                        </div>
                        {!effectiveCollapsed && (
                            <span className="text-base font-bold tracking-tight whitespace-nowrap truncate text-brand-dark">{localStorage.getItem('admin_username') || 'Admin'}</span>
                        )}
                    </div>
                    <button
                        onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                        className="hidden lg:flex p-1 hover:bg-brand-dark/5 rounded-lg text-brand-dark/40 hover:text-brand-dark transition-colors ml-1 cursor-pointer"
                    >
                        {isSidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                    </button>
                </div>

                <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
                    {menuItems.map((item, idx) => {
                        const isActive = location.pathname === item.path || (location.state?.from === 'dashboard' && item.path === '/admin/dashboard') || (location.state?.from === 'all-blog-posts' && item.path === '/admin/all-blog-posts');
                        return (
                            <button
                                key={idx}
                                onClick={() => navigate(item.path)}
                                className={`w-full flex items-center ${effectiveCollapsed ? 'justify-center' : 'gap-3 px-4'} py-3 rounded-xl font-bold text-sm transition-all duration-300 cursor-pointer ${isActive ? 'bg-[#FFF0E5] text-brand-accent border border-[#E85D04]/30 shadow-xs' : 'text-brand-primary hover:bg-brand-light/50 hover:text-brand-dark'}`}
                                title={effectiveCollapsed ? item.label : ''}
                            >
                                <item.icon size={20} className="shrink-0" />
                                {!effectiveCollapsed && <span className="whitespace-nowrap">{item.label}</span>}
                            </button>
                        );
                    })}
                </nav>

                <div className="px-4 mt-auto pb-8 border-t border-brand-dark/5 pt-4">
                    <button
                        onClick={handleLogout}
                        className={`w-full flex items-center ${effectiveCollapsed ? 'justify-center' : 'gap-3 px-4'} py-3 text-red-500 hover:bg-red-500/10 rounded-xl font-medium transition-all cursor-pointer`}
                        title={effectiveCollapsed ? 'Logout' : ''}
                    >
                        <LogOut size={20} className="shrink-0" />
                        {!effectiveCollapsed && <span className="whitespace-nowrap">Logout</span>}
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default AdminSidebar;
