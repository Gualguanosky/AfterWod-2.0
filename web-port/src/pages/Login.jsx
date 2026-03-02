import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff, LogIn, AlertCircle, Sparkles, Heart } from 'lucide-react';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            setError('');
            setLoading(true);
            await login(username, password);
            navigate('/');
        } catch (err) {
            console.error(err);
            setError(err.message || 'Credenciales incorrectas. Verifique usuario y contraseña.');
        }
        setLoading(false);
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-[var(--bg-color)] relative overflow-hidden font-body p-4">
            {/* Girly Background Orbs */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-[var(--accent-color)] opacity-[0.05] blur-[100px] rounded-full pointer-events-none -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-[#7B2CBF] opacity-[0.05] blur-[100px] rounded-full pointer-events-none translate-x-1/2 translate-y-1/2"></div>

            <div className="w-full max-w-[440px] p-10 afterwod-card relative z-10 animate-fade-in shadow-2xl border-white/5 bg-white/[0.03]">

                {/* Header Icon */}
                <div className="flex justify-center mb-8 relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-[var(--accent-color)] blur-[50px] opacity-20 rounded-full animate-pulse"></div>
                    <div className="relative">
                        <div className="w-24 h-24 bg-gradient-to-tr from-[var(--accent-color)] to-[#7B2CBF] rounded-3xl flex items-center justify-center shadow-xl shadow-[var(--accent-color)]/20 p-5 rotate-3 hover:rotate-0 transition-transform duration-500">
                            <Sparkles className="text-white w-full h-full" />
                        </div>
                        <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/10 shadow-lg">
                            <Heart className="text-[var(--accent-color)] fill-[var(--accent-color)]" size={20} />
                        </div>
                    </div>
                </div>

                {/* Title */}
                <div className="text-center mb-10">
                    <h2 className="text-3xl font-header font-extrabold text-white tracking-tight uppercase">
                        AFTERWOD <span className="text-[var(--accent-color)]">APP</span>
                    </h2>
                    <p className="text-text-secondary text-sm mt-2 font-medium tracking-wide">PANEL DE GESTIÓN ADMINISTRATIVA</p>
                </div>

                {error && (
                    <div className="mb-8 bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-center gap-3 text-red-400 text-sm animate-slide-up">
                        <AlertCircle size={20} />
                        <span className="font-semibold">{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* User/Email Input */}
                    <div className="space-y-2">
                        <label className="text-text-secondary text-xs font-bold uppercase tracking-widest ml-1">Usuario</label>
                        <input
                            type="text"
                            className="afterwod-input text-lg px-5 py-4"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            placeholder="Tu usuario Afterwod"
                        />
                    </div>

                    {/* Password Input */}
                    <div className="space-y-2">
                        <label className="text-text-secondary text-xs font-bold uppercase tracking-widest ml-1">Contraseña</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                className="afterwod-input text-lg px-5 py-4 pr-14"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-5 top-1/2 -translate-y-1/2 text-text-secondary hover:text-[var(--accent-color)] transition-colors"
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    {/* Button */}
                    <button
                        disabled={loading}
                        className="w-full afterwod-btn py-5 mt-4 group"
                        type="submit"
                    >
                        {loading ? 'Accediendo...' : 'Ingresar al Sistema'}
                        {!loading && <LogIn size={20} className="inline ml-2 group-hover:translate-x-1 transition-transform" />}
                    </button>
                </form>

                {/* Footer */}
                <div className="mt-12 text-center">
                    <div className="pt-8 border-t border-white/5">
                        <p className="text-text-secondary text-[10px] font-bold uppercase tracking-[0.2em]">
                            Developed by Afterwd · v2.0
                        </p>
                        <a
                            href="#"
                            className="mt-4 flex items-center justify-center gap-2 text-[10px] font-bold text-[var(--accent-color)] hover:text-white transition-all uppercase tracking-widest"
                        >
                            <span>Designed with ❤️ by Gualguanosky</span>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
