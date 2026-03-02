import React, { useState } from 'react';
import { ShoppingCart, User, CreditCard, Banknote, Trash2, Search, ArrowRight, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import LoadingSpinner from './LoadingSpinner';

const SalesView = () => {
    const { products, customers, recordSale, loading } = useStore();
    const [searchTerm, setSearchTerm] = useState('');
    const [cart, setCart] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('Efectivo');
    const [guestName, setGuestName] = useState('');
    const [activeTab, setActiveTab] = useState('products'); // 'products' or 'cart'
    const [extraModal, setExtraModal] = useState({ isOpen: false, cartIndex: null });

    // Only sellable products
    const filteredProducts = products.filter(p =>
        p.type !== 'INSUMO' &&
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const availableExtras = products.filter(p => p.type === 'INSUMO');

    const addToCart = (product) => {
        const timestamp = Date.now(); // Unique ID for each entry to allow multiple of same product with different extras
        setCart([...cart, { ...product, qty: 1, extras: [], cartId: timestamp }]);
    };

    const addExtraToItem = (itemCartId, extra) => {
        setCart(cart.map(item => {
            if (item.cartId === itemCartId) {
                return { ...item, extras: [...item.extras, extra] };
            }
            return item;
        }));
    };

    const removeExtraFromItem = (itemCartId, extraId) => {
        setCart(cart.map(item => {
            if (item.cartId === itemCartId) {
                return { ...item, extras: item.extras.filter(e => e.id !== extraId) };
            }
            return item;
        }));
    };

    const updateQty = (cartId, delta) => {
        setCart(cart.map(item => {
            if (item.cartId === cartId) {
                const newQty = Math.max(1, item.qty + delta);
                return { ...item, qty: newQty };
            }
            return item;
        }));
    };

    const removeFromCart = (cartId) => {
        setCart(cart.filter(item => item.cartId !== cartId));
    };

    const cartTotal = cart.reduce((acc, item) => {
        const price = Number(item.price) || 0;
        const qty = Number(item.qty) || 0;
        const extrasPrice = item.extras.reduce((sum, extra) => sum + (Number(extra.price) || 0), 0);
        return acc + ((price + extrasPrice) * qty);
    }, 0);

    const handleFinishSale = async () => {
        if (cart.length === 0) {
            alert('El carrito está vacío. Agrega productos para registrar la venta.');
            return;
        }
        if (paymentMethod === 'Fiado' && !selectedUser) {
            alert('ℹ️ Para usar el método de pago FIADO (Cargar a cuenta), es obligatorio seleccionar un cliente de la lista.');
            return;
        }

        try {
            // Process all sales
            const promises = cart.map(item =>
                recordSale(item.id, item.qty, item.price * item.qty, selectedUser?.id, paymentMethod, item.extras.map(e => e.id), guestName)
            );

            await Promise.all(promises);

            // Construct WhatsApp message if customer has phone
            if (selectedUser && selectedUser.phone) {
                const itemsText = cart.map(item => {
                    const extrasText = item.extras.length > 0 ? ` (+${item.extras.map(e => e.name).join(', ')})` : '';
                    return `- ${item.name}${extrasText} x${item.qty}`;
                }).join('\n');
                const statusText = paymentMethod === 'Fiado' ? '*PENDIENTE (FIADO)* 📝' : `*PAGADO (${paymentMethod.toUpperCase()})* ✅`;
                const message = `*AFTERWOD* 🪖\n\n¡Hola *${selectedUser.name}*! Gracias por tu compra.\n\n*Detalle:*\n${itemsText}\n\n*Total:* $${cartTotal.toFixed(2)}\n*Estado:* ${statusText}\n\n_Sistema de Gestión Afterwod_`;

                const encodedMessage = encodeURIComponent(message);
                const whatsappUrl = `https://wa.me/${selectedUser.phone.replace(/\D/g, '')}?text=${encodedMessage}`;

                if (window.confirm('Venta registrada con éxito. ¿Deseas enviar el recibo por WhatsApp al cliente?')) {
                    window.open(whatsappUrl, '_blank');
                }
            } else {
                alert('Venta registrada con éxito');
            }

            setCart([]);
            setSelectedUser(null);
            setGuestName('');
            setActiveTab('products');
        } catch (error) {
            console.error(error);
            alert('Error al registrar la venta');
        }
    };

    if (loading) return <LoadingSpinner message="Cargando productos..." />;

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] md:h-[calc(100vh-2rem)] overflow-hidden">
            {/* Context/Tab Switcher for Mobile */}
            <div className="md:hidden flex border-b border-border-color bg-card-bg">
                <button
                    onClick={() => setActiveTab('products')}
                    className={`flex-1 p-3 text-center font-header uppercase tracking-wider text-sm ${activeTab === 'products' ? 'text-accent-color border-b-2 border-accent-color' : 'text-text-secondary'}`}
                >
                    Productos
                </button>
                <button
                    onClick={() => setActiveTab('cart')}
                    className={`flex-1 p-3 text-center font-header uppercase tracking-wider text-sm ${activeTab === 'cart' ? 'text-accent-color border-b-2 border-accent-color' : 'text-text-secondary'}`}
                >
                    Carrito ({cart.length})
                </button>
            </div>

            <div className="flex-1 overflow-hidden relative">
                <div className="absolute inset-0 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Product Selection */}
                    <div className={`lg:col-span-2 flex flex-col gap-6 overflow-hidden h-full ${activeTab !== 'products' ? 'hidden lg:flex' : 'flex'}`}>
                        <div className="afterwod-card flex-1 flex flex-col overflow-hidden">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4 md:mb-6">
                                <div className="flex items-center gap-4">
                                    <h3 className="text-lg md:text-xl font-header uppercase">Productos / Combos</h3>
                                </div>
                                <div className="relative w-full md:w-64">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" size={16} />
                                    <input
                                        type="text"
                                        placeholder="Buscar..."
                                        className="afterwod-input py-2 pl-9 md:pl-10 text-sm"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 overflow-auto pb-20 md:pb-4">
                                {filteredProducts.map(p => (
                                    <button
                                        key={p.id}
                                        onClick={() => addToCart(p)}
                                        className="afterwod-card hover:border-accent-color p-4 text-left transition-all active:scale-95 group relative overflow-hidden"
                                    >
                                        <div className="absolute top-0 right-0 p-1 px-2 bg-accent-color/10 text-accent-color text-[9px] font-bold">
                                            {p.type.split(' ')[1] || 'SIMPLE'}
                                        </div>
                                        <p className="font-semibold mb-1 truncate pr-6 text-sm md:text-base">{p.name}</p>
                                        <p className="text-lg font-header text-accent-color">${(p.price || 0).toFixed(2)}</p>
                                        <p className="text-xs text-text-secondary">Stock: {p.stock}</p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Cart & Checkout */}
                    <div className={`afterwod-card flex-col h-full bg-sidebar-color overflow-hidden ${activeTab !== 'cart' ? 'hidden lg:flex' : 'flex'}`}>
                        <div className="flex items-center gap-2 mb-4 md:mb-6 border-b border-border-color pb-4">
                            <ShoppingCart className="text-accent-color" size={24} />
                            <h3 className="text-lg md:text-xl font-header uppercase">Carrito de Venta</h3>
                        </div>

                        <div className="flex-1 overflow-y-auto mb-6 space-y-3 min-h-0 pr-2 custom-scrollbar">
                            {cart.map((item, idx) => (
                                <div key={item.cartId} className="afterwod-card bg-white/5 p-3 rounded border-border-color/50">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <p className="font-semibold text-sm">{item.name}</p>
                                            <p className="text-xs text-text-secondary">{item.qty} x ${(item.price || 0).toFixed(2)}</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-header text-accent-color mr-2">${((item.price || 0) * item.qty).toFixed(2)}</span>

                                            <div className="flex items-center gap-1 bg-white/10 rounded overflow-hidden">
                                                <button onClick={() => updateQty(item.cartId, -1)} className="px-2 py-1 text-text-secondary hover:bg-white/20 hover:text-white transition-colors">-</button>
                                                <span className="text-xs font-bold w-4 text-center">{item.qty}</span>
                                                <button onClick={() => updateQty(item.cartId, 1)} className="px-2 py-1 text-text-secondary hover:bg-white/20 hover:text-white transition-colors">+</button>
                                            </div>

                                            <button
                                                onClick={() => removeFromCart(item.cartId)}
                                                className="text-danger-color p-1 hover:bg-danger-color/10 rounded ml-1"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Extras List */}
                                    <div className="space-y-1 mb-2">
                                        {item.extras.map(e => (
                                            <div key={e.id} className="flex justify-between items-center bg-accent-color/10 px-2 py-1 rounded text-[10px]">
                                                <span className="text-accent-color font-bold">+ {e.name}</span>
                                                <button onClick={() => removeExtraFromItem(item.cartId, e.id)} className="text-danger-color hover:underline">Quitar</button>
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        onClick={() => setExtraModal({ isOpen: true, cartIndex: idx })}
                                        className="text-[10px] font-bold uppercase py-1 px-2 border border-accent-color/30 text-accent-color rounded hover:bg-accent-color/10 w-full transition-all"
                                    >
                                        + AGREGAR EXTRAS / PERSONALIZAR
                                    </button>
                                </div>
                            ))}
                            {cart.length === 0 && (
                                <div className="h-full flex flex-col items-center justify-center opacity-20">
                                    <ShoppingCart size={48} className="mb-2" />
                                    <p>El carrito está vacío</p>
                                </div>
                            )}
                        </div>

                        <div className="mt-auto shrink-0 space-y-4 pt-4 border-t border-border-color">
                            {/* Payment Toggle */}
                            <div className="flex gap-1 p-1 bg-white/5 rounded-lg border border-border-color">
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('Efectivo')}
                                    className={`flex-1 py-3 px-1 rounded-md font-header text-[10px] sm:text-xs transition-all flex items-center justify-center gap-1 ${paymentMethod === 'Efectivo' ? 'bg-success-color text-black shadow-lg' : 'text-text-secondary hover:bg-white/5'}`}
                                >
                                    <Banknote size={14} /> EFECTIVO
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('Nequi')}
                                    className={`flex-1 py-3 px-1 rounded-md font-header text-[10px] sm:text-xs transition-all flex items-center justify-center gap-1 ${paymentMethod === 'Nequi' ? 'bg-[#6a0dad] text-white shadow-lg' : 'text-text-secondary hover:bg-white/5'}`}
                                >
                                    <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zM12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z" /><path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" /></svg>
                                    NEQUI
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setPaymentMethod('Fiado')}
                                    className={`flex-1 py-3 px-1 rounded-md font-header text-[10px] sm:text-xs transition-all flex items-center justify-center gap-1 ${paymentMethod === 'Fiado' ? 'bg-accent-color text-black shadow-lg' : 'text-text-secondary hover:bg-white/5'}`}
                                >
                                    <CreditCard size={14} /> FIADO
                                </button>
                            </div>

                            {/* User Selector (Available for both, required for Fiado) */}
                            <div className="space-y-2 animate-fade-in">
                                <label className="text-[10px] text-accent-color uppercase font-bold ml-1">
                                    {paymentMethod === 'Fiado' ? 'Cliente Obligatorio' : 'Cliente Opcional (Para WhatsApp)'}
                                </label>
                                <select
                                    className={`afterwod-input text-sm p-3 w-full ${paymentMethod === 'Fiado' ? 'border-accent-color' : 'border-border-color'}`}
                                    onChange={(e) => setSelectedUser(customers.find(u => String(u.id) === String(e.target.value)) || null)}
                                    value={selectedUser?.id || ""}
                                >
                                    <option value="">{paymentMethod === 'Fiado' ? '-- Selecciona un Cliente --' : '-- Sin Cliente (Venta Anónima) --'}</option>
                                    {customers.map(u => (
                                        <option key={u.id} value={u.id}>🪖 {u.name} {u.phone ? '📞' : ''}</option>
                                    ))}
                                </select>

                                {!selectedUser && paymentMethod !== 'Fiado' && (
                                    <input
                                        type="text"
                                        placeholder="Nombre (Opcional - sin registrar)"
                                        className="afterwod-input text-sm p-3 w-full animate-fade-in mt-2"
                                        value={guestName}
                                        onChange={(e) => setGuestName(e.target.value)}
                                        maxLength={50}
                                    />
                                )}

                                {selectedUser && (
                                    <div className={`p-2 rounded text-[11px] text-center border ${paymentMethod === 'Fiado' ? 'bg-accent-color/10 border-accent-color/20' : 'bg-success-color/10 border-success-color/20'}`}>
                                        {paymentMethod === 'Fiado' ?
                                            `Venta cargada a la cuenta de ${selectedUser.name}` :
                                            `Se enviará recibo a ${selectedUser.name}`}
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between items-center bg-white/5 p-3 rounded-lg">
                                <span className="text-text-secondary font-bold uppercase text-[10px]">Total a Cobrar</span>
                                <span className="text-3xl font-header text-accent-color">${(cartTotal || 0).toFixed(2)}</span>
                            </div>

                            <button
                                onClick={handleFinishSale}
                                className={`afterwod-btn w-full py-4 text-lg font-header flex items-center justify-center gap-2 ${paymentMethod === 'Fiado' && !selectedUser ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
                            >
                                {paymentMethod === 'Fiado' ? <CreditCard size={20} /> : <Banknote size={20} />}
                                {paymentMethod === 'Fiado' ? 'CARGAR A CUENTA' : `COBRAR (${paymentMethod.toUpperCase()})`}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Extra Selection Modal */}
                {extraModal.isOpen && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
                        <div className="afterwod-card w-full max-w-sm border-accent-color/50 shadow-2xl">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-header uppercase text-accent-color">Agregar Extras</h3>
                                <button onClick={() => setExtraModal({ isOpen: false, cartIndex: null })} className="text-text-secondary hover:text-white">✕</button>
                            </div>

                            <p className="text-xs mb-4 text-text-secondary italic">Selecciona los insumos para: <b>{cart[extraModal.cartIndex]?.name}</b></p>

                            <div className="space-y-2 max-h-64 overflow-auto pr-2 mb-6">
                                {availableExtras.map(ex => {
                                    const isSelected = cart[extraModal.cartIndex]?.extras.some(e => e.id === ex.id);
                                    return (
                                        <button
                                            key={ex.id}
                                            disabled={isSelected}
                                            onClick={() => {
                                                addExtraToItem(cart[extraModal.cartIndex].cartId, ex);
                                                setExtraModal({ isOpen: false, cartIndex: null });
                                            }}
                                            className={`w-full p-4 rounded-lg flex justify-between items-center transition-all border ${isSelected ? 'bg-white/5 border-white/5 opacity-50 cursor-not-allowed' : 'bg-card-bg border-border-color hover:border-accent-color shadow-md active:scale-[0.98]'}`}
                                        >
                                            <div className="text-left">
                                                <p className="font-bold text-sm uppercase mb-1">{ex.name}</p>
                                                <p className="text-[10px] text-text-secondary uppercase">Disponible: {ex.stock} {ex.unit}</p>
                                            </div>
                                            <div className="bg-accent-color/10 p-2 rounded-full text-accent-color">
                                                <Plus size={16} />
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <button
                                onClick={() => setExtraModal({ isOpen: false, cartIndex: null })}
                                className="afterwod-btn w-full py-3 font-header"
                            >
                                CERRAR
                            </button>
                        </div>
                    </div>
                )}


                {/* Floating Action Button for Mobile: Go to Cart */}
                {activeTab === 'products' && cart.length > 0 && (
                    <div className="lg:hidden absolute bottom-6 right-6 z-10">
                        <button
                            onClick={() => setActiveTab('cart')}
                            className="bg-accent-color text-black w-14 h-14 rounded-full shadow-lg flex items-center justify-center animate-bounce"
                        >
                            <ShoppingCart size={24} />
                            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-[var(--bg-color)]">
                                {cart.length}
                            </span>
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SalesView;
