import React, { useState } from 'react';
import { MapPin, Plus, Store, Navigation, Calendar } from 'lucide-react';
import { db } from '../services/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { useStore } from '../context/StoreContext';

export default function BranchesView() {
    const { branches, loading } = useStore();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', address: '' });

    const handleAddBranch = async (e) => {
        e.preventDefault();
        try {
            await addDoc(collection(db, 'branches'), {
                ...formData,
                createdAt: new Date().toISOString()
            });
            setIsModalOpen(false);
            setFormData({ name: '', address: '' });
        } catch (error) {
            console.error(error);
            alert("Error al crear sucursal");
        }
    };

    return (
        <div className="p-4 md:p-10 max-w-6xl mx-auto space-y-10 animate-fade-in">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl md:text-4xl font-header uppercase tracking-tighter flex items-center gap-3 text-[var(--accent-color)]">
                        <MapPin size={36} />
                        Gestión de Sucursales
                    </h2>
                    <p className="text-[var(--text-secondary)] mt-2">Administra las ubicaciones físicas de Afterwod.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="afterwod-btn flex items-center gap-2 px-6 py-3"
                >
                    <Plus size={20} /> NUEVA SUCURSAL
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {branches.map(branch => (
                    <div key={branch.id} className="afterwod-card bg-[var(--sidebar-color)] p-6 space-y-4 border-white/5 hover:border-[var(--accent-color)]/30 transition-all group">
                        <div className="flex justify-between items-start">
                            <div className="p-3 bg-[var(--accent-color)]/10 rounded-xl group-hover:bg-[var(--accent-color)]/20 transition-colors">
                                <Store className="text-[var(--accent-color)]" size={24} />
                            </div>
                            <span className="text-[10px] bg-white/5 px-2 py-1 rounded-full text-[var(--text-secondary)] font-bold">ACTIVA</span>
                        </div>

                        <div>
                            <h3 className="text-xl font-header uppercase tracking-wider text-white">{branch.name}</h3>
                            <div className="flex items-center gap-2 text-[var(--text-secondary)] text-sm mt-1">
                                <Navigation size={14} className="text-[var(--accent-color)]" />
                                <span>{branch.address}</span>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[10px] text-[var(--text-secondary)] uppercase font-bold tracking-widest">
                            <div className="flex items-center gap-1">
                                <Calendar size={12} />
                                {new Date(branch.createdAt).toLocaleDateString()}
                            </div>
                            <span className="text-[var(--accent-color)] opacity-0 group-hover:opacity-100 transition-opacity">Ver Detalles →</span>
                        </div>
                    </div>
                ))}

                {branches.length === 0 && !loading && (
                    <div className="col-span-full py-20 text-center border-2 border-dashed border-white/5 rounded-3xl">
                        <MapPin size={48} className="mx-auto text-white/10 mb-4" />
                        <p className="text-[var(--text-secondary)]">No hay sucursales registradas.</p>
                    </div>
                )}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="afterwod-card bg-[var(--sidebar-color)] w-full max-w-md p-8 animate-slide-up border-[var(--accent-color)]/20 shadow-[0_0_50px_rgba(var(--accent-color-rgb),0.1)]">
                        <h3 className="text-2xl font-header uppercase mb-6 text-center text-[var(--accent-color)]">Registrar Sede</h3>
                        <form onSubmit={handleAddBranch} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-[var(--text-secondary)] uppercase">Nombre de la Sede</label>
                                <input
                                    required
                                    type="text"
                                    placeholder="Ej: Sede Norte, Sucursal Cali..."
                                    className="afterwod-input w-full"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-[var(--text-secondary)] uppercase">Dirección</label>
                                <input
                                    required
                                    type="text"
                                    placeholder="Calle 123 # 45 - 67"
                                    className="afterwod-input w-full"
                                    value={formData.address}
                                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-3 rounded-xl border border-white/10 hover:bg-white/5 text-[var(--text-secondary)] font-bold transition-all"
                                >
                                    CANCELAR
                                </button>
                                <button
                                    type="submit"
                                    className="flex-[2] afterwod-btn py-3 font-header"
                                >
                                    GUARDAR SEDE
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
