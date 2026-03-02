import React, { useState } from 'react';
import { X, Lock, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ChangePasswordModal({ isOpen, onClose }) {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const { updatePassword } = useAuth();

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (newPassword !== confirmPassword) {
            return setError('Las contraseñas no coinciden');
        }

        if (newPassword.length < 6) {
            return setError('La contraseña debe tener al menos 6 caracteres');
        }

        try {
            setLoading(true);
            await updatePassword(newPassword);
            setSuccess(true);
            setTimeout(() => {
                onClose();
                setSuccess(false);
                setNewPassword('');
                setConfirmPassword('');
            }, 2000);
        } catch (err) {
            console.error(err);
            setError('Error al actualizar la contraseña. Es posible que debas cerrar sesión e ingresar de nuevo para esta acción segura.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="afterwod-card w-full max-w-md relative overflow-hidden bg-[var(--sidebar-color)]/95 backdrop-blur-2xl border-white/10 shadow-2xl animate-slide-up">
                {/* Background Glow */}
                <div className="absolute top-0 left-0 w-32 h-32 bg-[var(--accent-color)] opacity-[0.05] blur-[40px] -translate-x-1/2 -translate-y-1/2 rounded-full"></div>

                <div className="flex justify-between items-center mb-6 relative z-10">
                    <h3 className="text-xl font-header font-black uppercase tracking-tight text-white flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-[var(--accent-color)]/20 text-[var(--accent-color)]">
                            <Lock size={20} />
                        </div>
                        Actualizar Seguridad
                    </h3>
                    <button onClick={onClose} className="text-text-secondary hover:text-white transition-colors p-1">
                        <X size={24} />
                    </button>
                </div>

                {success ? (
                    <div className="py-12 text-center space-y-4 animate-fade-in relative z-10">
                        <div className="w-16 h-16 bg-[var(--success-color)]/20 text-[var(--success-color)] rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/20">
                            <CheckCircle2 size={40} />
                        </div>
                        <h4 className="text-lg font-bold text-white uppercase tracking-widest">¡Contraseña Actualizada!</h4>
                        <p className="text-text-secondary text-sm">Tu seguridad ha sido reforzada con éxito.</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-center gap-3 text-red-400 text-xs animate-slide-up">
                                <AlertCircle size={18} className="shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-text-secondary text-[10px] font-bold uppercase tracking-[0.2em] ml-1">Nueva Contraseña</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="afterwod-input pr-12 text-sm"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    placeholder="Mínimo 6 caracteres"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-[var(--accent-color)]"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2 text-sm">
                            <label className="text-text-secondary text-[10px] font-bold uppercase tracking-[0.2em] ml-1">Confirmar Contraseña</label>
                            <input
                                type={showPassword ? "text" : "password"}
                                className="afterwod-input text-sm"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                placeholder="Repite la contraseña"
                            />
                        </div>

                        <div className="pt-4 flex gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 afterwod-btn-secondary py-4 text-xs tracking-widest uppercase border-white/5 hover:border-white/10"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 afterwod-btn py-4 text-xs tracking-widest uppercase shadow-pink-500/20"
                            >
                                {loading ? 'Guardando...' : 'Cambiar Ahora'}
                            </button>
                        </div>
                    </form>
                )}

                <div className="mt-8 text-center border-t border-white/5 pt-6">
                    <p className="text-[9px] text-text-secondary uppercase font-bold tracking-[0.2em]"> Seguridad por Afterwod Vault</p>
                </div>
            </div>
        </div>
    );
}
