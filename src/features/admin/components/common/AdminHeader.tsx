import { Menu, X, Search } from 'lucide-react';

interface AdminHeaderProps {
    isSidebarOpen: boolean;
    setIsSidebarOpen: (open: boolean) => void;
    title: string;
    searchQuery: string;
    handleSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    searchPlaceholder: string;
}

const AdminHeader = ({ isSidebarOpen, setIsSidebarOpen, title, searchQuery, handleSearchChange, searchPlaceholder }: AdminHeaderProps) => {
    return (
        <header className="h-14 md:h-16 bg-brand-light/95 backdrop-blur-md flex items-center justify-between gap-2 px-4 md:px-6 shrink-0 sticky top-0 z-30 border-b border-brand-dark/5">
            <div className="flex items-center gap-3 min-w-0">
                <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden p-1.5 -ml-1.5 text-brand-dark/60 hover:text-brand-dark transition-colors cursor-pointer">
                    {isSidebarOpen ? <X size={22} /> : <Menu size={22} />}
                </button>
                <h1 className="text-base sm:text-xl font-bold truncate">{title}</h1>
            </div>

            <div className="flex items-center gap-3 shrink-0">
                <div className="relative hidden sm:block">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-dark/30" size={16} />
                    <input
                        type="text"
                        placeholder={searchPlaceholder}
                        value={searchQuery}
                        onChange={handleSearchChange}
                        className="bg-white border border-brand-dark/10 rounded-xl py-1.5 md:py-2 pl-9 pr-4 text-sm w-48 lg:w-64 focus:outline-none focus:border-brand-accent/50 transition-all font-medium text-brand-dark"
                    />
                </div>
                <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-brand-accent/20 border border-brand-accent/40 flex items-center justify-center text-brand-accent font-bold text-sm">
                    {localStorage.getItem('admin_username')?.charAt(0) || 'A'}
                </div>
            </div>
        </header>
    );
};

export default AdminHeader;
