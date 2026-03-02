import React, { useState, useEffect, useRef } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Calculator,
    Package,
    History,
    BarChart3,
    Menu,
    X,
    LogOut,
    Wallet,
    Database,
    MapPin,
    Users,
    Heart,
    Sparkles,
    UserCircle,
    ChevronDown,
    Lock,
    Settings,
    Shield
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ChangePasswordModal from '../components/ChangePasswordModal';

export default function DashboardLayout() {
    const { currentBranch } = useStore();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const { logout, currentUser } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const dropdownRef = useRef(null);

    // Close mobile menu on route change
    useEffect(() => {
        setIsMobileMenuOpen(false);
        setIsProfileOpen(false);
    }, [location]);

    // Close profile dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error("Failed to log out", error);
        }
    };

    // Main navigation items (Basic operations)
    const navItems = [
        { path: '/', label: 'Inicio', icon: BarChart3 },
        { path: '/sales', label: 'Ventas', icon: Calculator },
        { path: '/inventory', label: 'Stock', icon: Package },
        { path: '/cartera', label: 'Cartera', icon: Wallet },
        { path: '/users', label: 'Clientes', icon: Heart },
        { path: '/history', label: 'Historial', icon: History },
        { path: '/backup', label: 'Respaldo', icon: Database },
    ];

    // Admin-only items (Moved to Profile Dropdown)
    const adminActions = [
        { path: '/staff', label: 'Gestionar Equipo', icon: Users },
        { path: '/branches', label: 'Gestionar Sedes', icon: MapPin },
    ];

    return (
        <div className="min-h-screen bg-[var(--bg-color)] text-[var(--text-color)] font-body flex flex-col overflow-hidden">
            {/* Top Navigation Bar */}
            <header className="sticky top-0 left-0 right-0 h-20 bg-[var(--sidebar-color)]/80 backdrop-blur-xl border-b border-[var(--border-color)] z-50 px-4 md:px-8 flex items-center justify-between shadow-xl shadow-black/20">
                {/* Logo Section */}
                <div className="flex items-center gap-3 shrink-0">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[var(--accent-color)] to-[#7B2CBF] flex items-center justify-center p-2 shadow-lg shadow-[var(--accent-color)]/20 rotate-3">
                        <Sparkles className="text-white" size={20} />
                    </div>
                    <div className="flex flex-col">
                        <span className="font-header text-xl font-black tracking-tighter text-white leading-none">AFTERWOD</span>
                        {currentBranch && (
                            <span className="text-[9px] uppercase font-bold text-[var(--accent-color)] tracking-widest mt-0.5 flex items-center gap-1 opacity-80">
                                <MapPin size={8} /> {currentBranch.name}
                            </span>
                        )}
                    </div>
                </div>

                {/* Desktop Menu - Center */}
                <nav className="hidden lg:flex items-center gap-1 bg-white/[0.03] p-1.5 rounded-[20px] border border-white/5 mx-6 overflow-x-auto no-scrollbar">
                    {navItems.map(item => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `
                                flex items-center gap-2 px-4 py-2.5 rounded-2xl transition-all duration-300 whitespace-nowrap group
                                ${isActive
                                    ? 'bg-gradient-to-r from-[var(--accent-color)]/20 to-transparent text-[var(--accent-color)] font-bold border-b-2 border-[var(--accent-color)] shadow-[0_4px_12px_rgba(255,126,179,0.1)]'
                                    : 'text-text-secondary hover:text-white hover:bg-white/5'
                                }
                            `}
                        >
                            <item.icon size={18} className="shrink-0" />
                            <span className="text-xs uppercase tracking-widest leading-none">{item.label}</span>
                        </NavLink>
                    ))}
                </nav>

                {/* Desktop User Info & Actions - Right */}
                <div className="hidden md:flex items-center gap-4 shrink-0 relative" ref={dropdownRef}>
                    <button
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                        className={`
                            flex items-center gap-3 pl-4 pr-2 py-1.5 rounded-full transition-all border
                            ${isProfileOpen
                                ? 'bg-[var(--accent-color)]/10 border-[var(--accent-color)]/30'
                                : 'bg-white/5 border-white/10 hover:border-[var(--accent-color)]/50'
                            }
                        `}
                    >
                        <div className="flex flex-col text-right">
                            <p className="text-xs font-bold text-white uppercase tracking-tight leading-none truncate max-w-[100px]">
                                {currentUser?.name || 'Usuario'}
                            </p>
                            <p className="text-[10px] text-[var(--accent-color)] font-black uppercase tracking-wider opacity-70 leading-none mt-1">
                                {currentUser?.role}
                            </p>
                        </div>
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[var(--accent-color)] to-[#7B2CBF] flex items-center justify-center p-0.5 shadow-lg shadow-[var(--accent-color)]/10">
                            <div className="w-full h-full rounded-full bg-[var(--sidebar-color)] flex items-center justify-center">
                                <UserCircle size={24} className="text-[var(--accent-color)]" />
                            </div>
                        </div>
                        <ChevronDown size={14} className={`text-text-secondary transition-transform duration-300 ${isProfileOpen ? 'rotate-180 text-[var(--accent-color)]' : ''}`} />
                    </button>

                    {/* Profile Dropdown Menu */}
                    {isProfileOpen && (
                        <div className="absolute top-full right-0 mt-3 w-64 bg-[var(--sidebar-color)]/95 backdrop-blur-xl border border-[var(--border-color)] rounded-[24px] shadow-2xl p-2 animate-slide-up animate-fade-in z-[60]">
                            <div className="p-4 border-b border-white/5 mb-2">
                                <p className="text-[10px] text-text-secondary uppercase font-bold tracking-widest mb-1">Tu Cuenta</p>
                                <p className="text-sm font-bold text-white truncate">{currentUser?.email}</p>
                            </div>

                            <div className="space-y-1">
                                <button
                                    onClick={() => { setIsPasswordModalOpen(true); setIsProfileOpen(false); }}
                                    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-text-secondary hover:text-white hover:bg-white/5 transition-all group"
                                >
                                    <div className="p-2 rounded-xl bg-white/5 group-hover:bg-[var(--accent-color)]/10 group-hover:text-[var(--accent-color)]">
                                        <Lock size={16} />
                                    </div>
                                    <span className="text-xs font-bold uppercase tracking-widest">Seguridad</span>
                                </button>

                                {currentUser?.role === 'ADMIN' && (
                                    <>
                                        <div className="px-4 py-2 mt-2">
                                            <p className="text-[9px] text-[var(--accent-color)] uppercase font-black tracking-[0.2em] opacity-80 flex items-center gap-2">
                                                <Shield size={10} /> Panel Administrativo
                                            </p>
                                        </div>
                                        {adminActions.map(action => (
                                            <NavLink
                                                key={action.path}
                                                to={action.path}
                                                className="flex items-center gap-3 px-4 py-3 rounded-2xl text-text-secondary hover:text-white hover:bg-white/5 transition-all group"
                                            >
                                                <div className="p-2 rounded-xl bg-white/5 group-hover:bg-[var(--accent-color)]/10 group-hover:text-[var(--accent-color)]">
                                                    <action.icon size={16} />
                                                </div>
                                                <span className="text-xs font-bold uppercase tracking-widest">{action.label}</span>
                                            </NavLink>
                                        ))}
                                    </>
                                )}
                            </div>

                            <div className="mt-2 pt-2 border-t border-white/5">
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl text-[var(--danger-color)] hover:bg-[var(--danger-color)]/10 transition-all font-bold uppercase text-[10px] tracking-[0.2em]"
                                >
                                    <div className="p-2 rounded-xl bg-[var(--danger-color)]/10">
                                        <LogOut size={16} />
                                    </div>
                                    Cerrar Sesión
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Toggle */}
                <div className="flex items-center gap-2 lg:hidden">
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="p-2.5 rounded-2xl bg-white/5 border border-white/10 text-[var(--accent-color)] hover:bg-white/10 transition-all"
                    >
                        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 top-20 z-40 lg:hidden animate-fade-in">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-xl" onClick={() => setIsMobileMenuOpen(false)} />
                    <nav className="relative bg-[var(--sidebar-color)] border-b border-[var(--border-color)] p-6 space-y-2 animate-slide-up shadow-2xl overflow-y-auto max-h-[calc(100vh-80px)]">
                        {navItems.map(item => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) => `
                                    flex items-center gap-4 px-5 py-4 rounded-2xl transition-all
                                    ${isActive
                                        ? 'bg-[var(--accent-color)]/10 text-[var(--accent-color)] font-bold border-l-4 border-[var(--accent-color)]'
                                        : 'text-text-secondary bg-white/5'
                                    }
                                `}
                            >
                                <item.icon size={22} />
                                <span className="font-header uppercase tracking-widest text-sm">{item.label}</span>
                            </NavLink>
                        ))}

                        <div className="grid grid-cols-1 gap-3 mt-6 pt-6 border-t border-white/5">
                            <div className="bg-white/5 rounded-2xl p-4 flex items-center justify-between">
                                <div className="flex flex-col">
                                    <p className="text-[10px] text-text-secondary uppercase font-bold tracking-widest">Usuario</p>
                                    <p className="text-sm font-header font-bold text-white">{currentUser?.name}</p>
                                </div>
                                <span className="text-[10px] px-2 py-1 bg-[var(--accent-color)]/20 text-[var(--accent-color)] rounded-lg font-black uppercase tracking-widest">{currentUser?.role}</span>
                            </div>

                            <button
                                onClick={() => { setIsPasswordModalOpen(true); setIsMobileMenuOpen(false); }}
                                className="bg-white/10 rounded-2xl p-4 flex items-center gap-3 text-white font-bold text-xs uppercase tracking-widest"
                            >
                                <Lock size={18} className="text-[var(--accent-color)]" /> Cambiar Contraseña
                            </button>

                            {currentUser?.role === 'ADMIN' && (
                                <div className="space-y-2">
                                    <p className="text-[10px] text-[var(--accent-color)] font-black uppercase tracking-[0.2em] px-2 mb-1">Administración</p>
                                    {adminActions.map(action => (
                                        <NavLink
                                            key={action.path}
                                            to={action.path}
                                            className="bg-white/10 rounded-2xl p-4 flex items-center gap-3 text-white font-bold text-xs uppercase tracking-widest"
                                        >
                                            <action.icon size={18} className="text-[var(--accent-color)]" /> {action.label}
                                        </NavLink>
                                    ))}
                                </div>
                            )}

                            <button
                                onClick={handleLogout}
                                className="bg-[var(--danger-color)]/20 rounded-2xl p-4 flex items-center justify-center gap-3 text-[var(--danger-color)] font-bold text-sm uppercase tracking-widest border border-[var(--danger-color)]/20 shadow-lg shadow-red-500/10 mt-4"
                            >
                                <LogOut size={20} /> Cerrar Sesión
                            </button>
                        </div>
                    </nav>
                </div>
            )}

            {/* Content Area */}
            <main className="flex-1 overflow-auto bg-gradient-to-br from-transparent to-[rgba(123,44,191,0.05)] relative">
                {/* Visual Glows */}
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[var(--accent-color)] opacity-[0.03] blur-[120px] rounded-full pointer-events-none translate-x-1/3 -translate-y-1/3"></div>
                <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-[#7B2CBF] opacity-[0.03] blur-[100px] rounded-full pointer-events-none"></div>

                <div className="max-w-[1400px] mx-auto min-h-full">
                    <Outlet />
                </div>
            </main>

            {/* Password Modal */}
            <ChangePasswordModal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
            />
        </div>
    );
}
