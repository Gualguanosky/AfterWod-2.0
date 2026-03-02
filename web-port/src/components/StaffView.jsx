import React, { useState } from 'react';
import { Users, UserPlus, Trash2, ShieldCheck, ShoppingBag, Eye, EyeOff } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import Modal from './Modal';
import LoadingSpinner from './LoadingSpinner';

const StaffView = () => {
    const { users, addStaff, deleteStaff, loading } = useStore();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        name: '',
        role: 'VENDEDOR',
        password: 'afterwod123' // Default password for placeholder
    });
    const [showPass, setShowPass] = useState(false);

    const handleAddStaff = async (e) => {
        e.preventDefault();
        try {
            await addStaff(formData.username, formData.name, formData.role);
            setIsModalOpen(false);
            setFormData({ username: '', name: '', role: 'VENDEDOR', password: 'afterwod123' });
            alert("Trabajador registrado con éxito.");
        } catch (error) {
            console.error(error);
            alert("Error al registrar trabajador.");
        }
    };

    if (loading) return <LoadingSpinner message="Cargando personal..." />;

    return (
        <div className="p-4 md:p-10 max-w-5xl mx-auto space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl md:text-4xl font-header uppercase tracking-tighter flex items-center gap-3 text-accent-color">
                        <Users size={36} />
                        Personal de Sede
                    </h2>
                    <p className="text-text-secondary mt-2">Gestiona el equipo de trabajo y sus permisos de acceso.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="afterwod-btn flex items-center gap-2 px-6 py-3"
                >
                    <UserPlus size={20} /> AGREGAR PERSONAL
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.map(staff => (
                    <div key={staff.id} className="afterwod-card bg-sidebar-color border-white/5 p-6 hover:border-accent-color/30 transition-all flex flex-col justify-between group">
                        <div className="space-y-4">
                            <div className="flex justify-between items-start">
                                <div className="p-3 bg-white/5 rounded-xl">
                                    {staff.role === 'ADMIN' ? (
                                        <ShieldCheck className="text-accent-color" size={24} />
                                    ) : (
                                        <ShoppingBag className="text-success-color" size={24} />
                                    )}
                                </div>
                                <button
                                    onClick={() => {
                                        if (window.confirm(`¿Seguro que deseas eliminar a ${staff.name}?`)) {
                                            deleteStaff(staff.id);
                                        }
                                    }}
                                    className="p-2 text-danger-color/50 hover:text-danger-color hover:bg-danger-color/10 rounded-lg transition-all"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div>
                                <h3 className="text-xl font-header uppercase tracking-wider text-white">{staff.name}</h3>
                                <p className="text-xs text-text-secondary font-mono">@{staff.id}</p>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${staff.role === 'ADMIN' ? 'bg-accent-color/20 text-accent-color' : 'bg-success-color/20 text-success-color'}`}>
                                    {staff.role === 'ADMIN' ? 'Administrador' : 'Vendedor'}
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-white/5 text-[10px] text-text-secondary uppercase font-bold tracking-widest flex items-center justify-between">
                            <span>Activo</span>
                            <span className="text-accent-color">Sede Actual</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Registrar Trabajador">
                <form onSubmit={handleAddStaff} className="space-y-6">
                    <div className="bg-accent-color/5 border border-accent-color/20 p-4 rounded-xl mb-4">
                        <p className="text-[10px] text-accent-color font-bold uppercase mb-1">Importante</p>
                        <p className="text-xs text-text-secondary leading-relaxed">
                            El usuario deberá iniciar sesión con: <span className="text-white font-mono">{formData.username || 'usuario'}@afterwod.com</span>
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-text-secondary uppercase">Nombre Completo</label>
                            <input
                                required
                                type="text"
                                className="afterwod-input w-full"
                                placeholder="Ej: Juan Pérez"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-text-secondary uppercase">Usuario (Login)</label>
                            <input
                                required
                                type="text"
                                className="afterwod-input w-full font-mono"
                                placeholder="ej: juan.perez"
                                value={formData.username}
                                onChange={e => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/\s/g, '') })}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-text-secondary uppercase">Rol de Acceso</label>
                            <div className="grid grid-cols-2 gap-4">
                                {['ADMIN', 'VENDEDOR'].map(r => (
                                    <button
                                        key={r}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, role: r })}
                                        className={`p-3 rounded-xl border font-header text-sm tracking-widest transition-all ${formData.role === r ? 'bg-accent-color text-black border-accent-color shadow-[0_0_15px_rgba(var(--accent-color-rgb),0.3)]' : 'border-white/10 hover:bg-white/5 text-text-secondary'}`}
                                    >
                                        {r}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2 opacity-50">
                            <label className="text-xs font-bold text-text-secondary uppercase flex justify-between">
                                Contraseña Temporal
                                <button type="button" onClick={() => setShowPass(!showPass)}>
                                    {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                            </label>
                            <input
                                readOnly
                                type={showPass ? "text" : "password"}
                                className="afterwod-input w-full cursor-not-allowed"
                                value={formData.password}
                            />
                        </div>
                    </div>

                    <div className="flex gap-3 pt-6 border-t border-white/5">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="flex-1 px-4 py-3 rounded-xl border border-white/10 hover:bg-white/5 text-text-secondary font-bold transition-all text-xs"
                        >
                            CANCELAR
                        </button>
                        <button
                            type="submit"
                            className="flex-[2] afterwod-btn py-3 font-header"
                        >
                            CREAR TRABAJADOR
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default StaffView;
