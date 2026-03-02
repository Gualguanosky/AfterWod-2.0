import React from 'react';
import { TrendingUp, TrendingDown, Activity, Users as UsersIcon, MessageCircle, AlertCircle, Heart, Star, Sparkles, TrendingUp as Up, TrendingDown as Down, Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import LoadingSpinner from './LoadingSpinner';

const Dashboard = () => {
    const { getFinancialSummary, customers, sales, products, loading, currentBranch } = useStore();
    const { totalSales, totalPurchases, clientStats } = getFinancialSummary();

    const debtors = customers.filter(u => (u.balance || 0) > 0).sort((a, b) => b.balance - a.balance);

    const profit = totalSales - totalPurchases;

    if (loading) return <LoadingSpinner message="Cargando panel de control..." />;

    return (
        <div className="p-6 md:p-10 space-y-8 animate-fade-in">
            {/* Header Secion */}
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
                <div className="space-y-1">
                    <h2 className="text-4xl md:text-5xl font-header font-black uppercase tracking-tighter text-white">
                        ¡Hola, <span className="text-[var(--accent-color)]">Afterwod</span>!
                    </h2>
                    <p className="text-text-secondary font-medium tracking-wide flex items-center gap-2">
                        <Sparkles size={16} className="text-[var(--accent-color)]" />
                        Aquí tienes el resumen de {currentBranch?.name || 'tu sede'}
                    </p>
                </div>
                <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
                    <div className="w-2 h-2 rounded-full bg-[var(--success-color)] animate-pulse shadow-[0_0_8px_var(--success-color)]"></div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-text-secondary">Sistema en Vivo</span>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Sales Card */}
                <div className="afterwod-card p-1 !bg-transparent border-none">
                    <div className="h-full bg-gradient-to-br from-[#FF0072] to-[#7B2CBF] rounded-[22px] p-6 flex items-center justify-between shadow-xl shadow-[#FF0072]/20 group hover:scale-[1.02] transition-transform">
                        <div className="space-y-1">
                            <p className="text-white/70 text-xs font-bold uppercase tracking-widest">Ventas del Mes</p>
                            <p className="text-3xl md:text-4xl font-header text-white">${(totalSales || 0).toFixed(2)}</p>
                            <div className="flex items-center gap-1 text-white/50 text-[10px] font-bold">
                                <Up size={12} /> +12% vs ayer
                            </div>
                        </div>
                        <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md">
                            <Activity size={28} className="text-white" />
                        </div>
                    </div>
                </div>

                {/* Expenses Card */}
                <div className="afterwod-card p-1 !bg-transparent border-none">
                    <div className="h-full bg-gradient-to-br from-[#00F5D4] to-[#0096C7] rounded-[22px] p-6 flex items-center justify-between shadow-xl shadow-[#00F5D4]/20 group hover:scale-[1.02] transition-transform">
                        <div className="space-y-1">
                            <p className="text-white/70 text-xs font-bold uppercase tracking-widest">Inversión Stock</p>
                            <p className="text-3xl md:text-4xl font-header text-white">${(totalPurchases || 0).toFixed(2)}</p>
                            <div className="flex items-center gap-1 text-white/50 text-[10px] font-bold">
                                <Down size={12} /> Estable
                            </div>
                        </div>
                        <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md">
                            <Package size={28} className="text-white" />
                        </div>
                    </div>
                </div>

                {/* Profit Card */}
                <div className="afterwod-card p-1 !bg-transparent border-none">
                    <div className="h-full bg-gradient-to-br from-[#FEE440] to-[#FF4D6D] rounded-[22px] p-6 flex items-center justify-between shadow-xl shadow-[#FF4D6D]/20 group hover:scale-[1.02] transition-transform">
                        <div className="space-y-1">
                            <p className="text-white/70 text-xs font-bold uppercase tracking-widest">Balance Neto</p>
                            <p className="text-3xl md:text-4xl font-header text-white">${(profit || 0).toFixed(2)}</p>
                            <div className="flex items-center gap-1 text-white/50 text-[10px] font-bold">
                                <Star size={12} strokeWidth={3} /> Excelente
                            </div>
                        </div>
                        <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md">
                            <TrendingUp size={28} className="text-white" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Debtors Section */}
                <div className="lg:col-span-2 afterwod-card !p-8 border-white/5 bg-white/[0.02]">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-2xl font-header uppercase flex items-center gap-3">
                            <div className="p-2 bg-[var(--accent-color)]/20 rounded-xl">
                                <AlertCircle className="text-[var(--accent-color)]" size={24} />
                            </div>
                            Control de Deudores
                        </h3>
                        <div className="px-4 py-1.5 bg-[var(--accent-color)]/10 text-[var(--accent-color)] text-xs rounded-full border border-[var(--accent-color)]/20 font-bold uppercase tracking-wider">
                            {debtors.length} Pendientes
                        </div>
                    </div>

                    <div className="space-y-4 max-h-[500px] overflow-auto pr-2 custom-scrollbar">
                        {debtors.map(u => (
                            <div key={u.id} className="flex flex-col md:flex-row md:items-center justify-between p-5 bg-white/[0.03] rounded-3xl border border-white/5 hover:border-[var(--accent-color)]/30 hover:bg-white/[0.05] transition-all group">
                                <div className="flex items-center gap-4 mb-4 md:mb-0">
                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[var(--accent-color)] to-[#7B2CBF] flex items-center justify-center font-header text-white font-extrabold text-xl shadow-lg shadow-[var(--accent-color)]/20 shadow-pink-500/10">
                                        {u.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="space-y-0.5">
                                        <p className="font-header font-bold text-base uppercase tracking-wide text-white group-hover:text-[var(--accent-color)] transition-colors">{u.name}</p>
                                        <p className="text-[11px] text-text-secondary font-bold flex items-center gap-1 tracking-widest uppercase">
                                            {u.phone || 'Sin contacto'}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between md:justify-end gap-8">
                                    <div className="text-right">
                                        <p className="text-[10px] text-text-secondary uppercase font-bold tracking-widest opacity-60 mb-0.5">Saldo Pendiente</p>
                                        <p className="text-2xl font-header text-[var(--accent-color)]">${(u.balance || 0).toFixed(2)}</p>
                                    </div>
                                    <button
                                        onClick={() => {
                                            const message = `*RECORDATORIO - AFTERWOD* 💅\n\nHola *${u.name}*, esperamos que estés bien. Tienes un saldo pendiente de *$${u.balance.toFixed(2)}*.\n\n¡Te esperamos pronto! ✨`;
                                            const url = `https://wa.me/${(u.phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
                                            window.open(url, '_blank');
                                        }}
                                        disabled={!u.phone}
                                        className={`flex items-center justify-center gap-2 w-12 h-12 md:w-auto md:px-6 rounded-2xl font-bold text-xs transition-all ${u.phone ? 'bg-[#25D366] text-black hover:scale-110 active:scale-95 shadow-xl shadow-green-500/20' : 'bg-white/5 text-text-secondary cursor-not-allowed grayscale opacity-30'}`}
                                    >
                                        <MessageCircle size={20} />
                                        <span className="hidden md:inline uppercase tracking-widest">Recordar</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                        {debtors.length === 0 && (
                            <div className="py-20 text-center space-y-4 bg-white/[0.02] rounded-[40px] border border-dashed border-white/10">
                                <div className="w-20 h-20 bg-success-color/10 rounded-full flex items-center justify-center mx-auto text-success-color">
                                    <Heart size={40} fill="currentColor" />
                                </div>
                                <p className="text-text-secondary font-header uppercase tracking-widest text-sm">¡Todos los clientes están al día!</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Side Content */}
                <div className="space-y-8">
                    {/* Top Clients */}
                    <div className="afterwod-card !p-8 border-white/5 bg-white/[0.02] h-fit">
                        <div className="flex items-center gap-3 mb-8 border-b border-white/5 pb-5">
                            <Star className="text-[var(--accent-color)]" size={20} fill="currentColor" />
                            <h3 className="text-lg font-header uppercase tracking-wider font-bold">Top Clientes</h3>
                        </div>
                        <div className="space-y-5">
                            {(clientStats || []).slice(0, 4).map((stat, idx) => (
                                <div key={stat.id} className="flex justify-between items-center p-4 rounded-3xl bg-white/[0.03] hover:bg-white/[0.06] transition-all border border-transparent hover:border-white/5 group">
                                    <div className="flex items-center gap-3">
                                        <div className="text-[10px] font-bold text-text-secondary w-5">0{idx + 1}</div>
                                        <span className="font-header font-bold text-sm uppercase truncate max-w-[120px]">{stat.name}</span>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-header text-lg text-white font-black">${(stat.totalBought || 0).toFixed(0)}</p>
                                        <p className="text-[9px] font-bold text-[var(--accent-color)] uppercase tracking-tighter">Fiel</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Branding Card */}
                    <div className="afterwod-card flex flex-col justify-center items-center text-center p-10 bg-gradient-to-tr from-[#FF7EB3]/10 to-[#7B2CBF]/10 border-[var(--accent-color)]/20 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--accent-color)] opacity-[0.05] blur-[40px] -translate-y-1/2 translate-x-1/2 rounded-full group-hover:opacity-10 transition-opacity"></div>
                        <img src="logo.png" alt="Logo" className="w-24 opacity-60 mb-6 drop-shadow-[0_0_15px_rgba(255,126,179,0.3)] transition-transform duration-700 group-hover:scale-110" />
                        <h3 className="text-2xl font-header text-white font-black uppercase tracking-widest italic group-hover:text-[var(--accent-color)] transition-colors">
                            Afterwod
                        </h3>
                        <p className="text-text-secondary text-xs mt-3 font-bold uppercase tracking-widest opacity-60 px-6 leading-relaxed">
                            Potenciando tu negocio con estilo y eficiencia.
                        </p>

                        <a
                            href="#"
                            className="mt-8 flex items-center gap-2 text-[10px] font-black tracking-[0.2em] text-[var(--accent-color)] hover:text-white transition-all uppercase"
                        >
                            <span>Designed with ❤️ by Gualguanosky</span>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
