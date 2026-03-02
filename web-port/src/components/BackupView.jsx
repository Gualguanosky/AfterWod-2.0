import React, { useState } from 'react';
import { DownloadCloud, Shield, CheckCircle2, AlertCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import * as XLSX from 'xlsx';

const BackupView = () => {
    const {
        products,
        customers,
        sales,
        payments,
        purchases,
        recipes,
        restoreFromBackup,
        loading
    } = useStore();
    const [isExporting, setIsExporting] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [lastBackup, setLastBackup] = useState(null);

    const handleExport = () => {
        setIsExporting(true);
        try {
            // Prepare Data
            const productsSheet = products.map(p => ({
                ID: p.id, Nombre: p.name, Precio: p.price, Stock: p.stock,
                Categoría: p.category, Tipo: p.type, Unidad: p.unit
            }));
            const customersSheet = customers.map(c => ({
                ID: c.id, Nombre: c.name, Teléfono: c.phone || 'N/A',
                Saldo_Deuda: c.balance || 0, Creado: c.createdAt
            }));
            const salesSheet = sales.map(s => ({
                ID: s.id, Fecha: s.saleDate, Producto_ID: s.productId,
                Cantidad: s.quantity, Total: s.totalPrice, Cliente_ID: s.userId || 'Anónimo', Método: s.method
            }));
            const paymentsSheet = payments.map(p => ({
                ID: p.id, Fecha: p.paymentDate, Cliente_ID: p.userId, Monto: p.amount, Método: p.method
            }));
            const purchasesSheet = purchases.map(p => ({
                ID: p.id, Fecha: p.date, Producto_ID: p.productId, Cantidad: p.quantity, Costo_Total: p.costPrice
            }));
            const recipesSheet = recipes.map(r => ({
                ID: r.id, Producto_ID: r.productId, Insumo_ID: r.ingredientId, Cantidad_Necesaria: r.quantity
            }));

            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(productsSheet), "Productos");
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(customersSheet), "Clientes");
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(salesSheet), "Ventas");
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(paymentsSheet), "Pagos");
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(purchasesSheet), "Compras");
            XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(recipesSheet), "Recetas");

            const now = new Date();
            const timestamp = now.toISOString().split('T')[0] + "_" + now.getHours() + "-" + now.getMinutes();
            XLSX.writeFile(wb, `BACKUP_AFTERWOD_${timestamp}.xlsx`);
            setLastBackup(now.toLocaleString());
        } catch (error) {
            console.error(error);
            alert("Error al generar el export.");
        } finally {
            setIsExporting(false);
        }
    };

    const handleImport = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!window.confirm("⚠️ ADVERTENCIA: Estás a punto de restaurar datos. Esto actualizará los registros actuales por su ID. ¿Deseas continuar?")) {
            return;
        }

        setIsImporting(true);
        try {
            const data = await file.arrayBuffer();
            const workbook = XLSX.read(data);

            const getSheetData = (name) => {
                const sheet = workbook.Sheets[name];
                return sheet ? XLSX.utils.sheet_to_json(sheet) : [];
            };

            const backupData = {
                products: getSheetData("Productos"),
                customers: getSheetData("Clientes"),
                sales: getSheetData("Ventas"),
                payments: getSheetData("Pagos"),
                purchases: getSheetData("Compras"),
                recipes: getSheetData("Recetas")
            };

            await restoreFromBackup(backupData);
            alert("✅ Restauración completada con éxito. El sistema se ha actualizado.");
            window.location.reload(); // Refresh to ensure all context state is clean
        } catch (error) {
            console.error(error);
            alert("Error al importar el archivo. Verifica que sea un formato válido.");
        } finally {
            setIsImporting(false);
        }
    };

    return (
        <div className="p-4 md:p-10 max-w-4xl mx-auto space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                    <h2 className="text-3xl md:text-4xl font-header uppercase tracking-tighter flex items-center gap-3">
                        <Shield className="text-accent-color" size={36} />
                        Copia de Seguridad
                    </h2>
                    <p className="text-text-secondary mt-2">Gestión total de la base de datos (Descarga y Carga).</p>
                </div>
                <div className="bg-accent-color/5 border border-accent-color/20 p-3 rounded-lg text-center min-w-[150px]">
                    <p className="text-[10px] text-accent-color uppercase font-bold">Estado del Sistema</p>
                    <p className="text-success-color font-bold text-sm flex items-center justify-center gap-1">
                        <CheckCircle2 size={14} /> ONLINE
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Download Section */}
                <div className="afterwod-card bg-sidebar-color border-white/5 p-8 text-center space-y-6 flex flex-col justify-between">
                    <div className="space-y-4">
                        <DownloadCloud size={64} className="text-accent-color mx-auto" />
                        <h3 className="text-xl font-header uppercase tracking-wider">Descargar Info</h3>
                        <p className="text-text-secondary text-xs leading-relaxed">Genera un Excel con todos tus productos, clientes y transacciones actuales para guardarlo en tu equipo.</p>
                    </div>

                    <button
                        onClick={handleExport}
                        disabled={isExporting || loading}
                        className={`afterwod-btn w-full py-4 font-header flex items-center justify-center gap-2 ${isExporting ? 'opacity-50' : 'hover:scale-105'}`}
                    >
                        <DownloadCloud size={20} />
                        {isExporting ? 'GENERANDO...' : 'DESCARGAR EXCEL'}
                    </button>
                    {lastBackup && <p className="text-[10px] text-success-color font-bold italic">Última descarga: {lastBackup}</p>}
                </div>

                {/* Upload Section */}
                <div className="afterwod-card bg-sidebar-color border-accent-color/20 p-8 text-center space-y-6 flex flex-col justify-between">
                    <div className="space-y-4">
                        <Shield size={64} className="text-accent-color mx-auto" />
                        <h3 className="text-xl font-header uppercase tracking-wider">Subir Respaldo</h3>
                        <p className="text-text-secondary text-xs leading-relaxed">Selecciona un archivo .xlsx generado previamente para restaurar los datos al sistema.</p>
                    </div>

                    <div className="relative group">
                        <input
                            type="file"
                            accept=".xlsx"
                            onChange={handleImport}
                            disabled={isImporting || loading}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            title="Selecciona archivo Excel"
                        />
                        <button
                            className={`afterwod-btn w-full py-4 font-header flex items-center justify-center gap-2 bg-accent-color/10 border-accent-color/30 text-accent-color group-hover:bg-accent-color group-hover:text-black transition-all ${isImporting ? 'opacity-50' : ''}`}
                        >
                            <Shield size={20} />
                            {isImporting ? 'RESTAURANDO...' : 'SUBIR/RESTAURAR'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-2 opacity-50 grayscale scale-[0.98]">
                <div className="bg-white/5 p-4 rounded-xl text-center border border-white/5">
                    <p className="text-xl font-header text-accent-color">{products.length}</p>
                    <p className="text-[10px] text-text-secondary uppercase">Productos</p>
                </div>
                <div className="bg-white/5 p-4 rounded-xl text-center border border-white/5">
                    <p className="text-xl font-header text-accent-color">{customers.length}</p>
                    <p className="text-[10px] text-text-secondary uppercase">Clientes</p>
                </div>
                <div className="bg-white/5 p-4 rounded-xl text-center border border-white/5">
                    <p className="text-xl font-header text-accent-color">{sales.length}</p>
                    <p className="text-[10px] text-text-secondary uppercase">Ventas</p>
                </div>
                <div className="bg-white/5 p-4 rounded-xl text-center border border-white/5">
                    <p className="text-xl font-header text-accent-color">{payments.length}</p>
                    <p className="text-[10px] text-text-secondary uppercase">Pagos</p>
                </div>
            </div>

            <div className="flex gap-4 p-4 bg-danger-color/5 border border-danger-color/10 rounded-xl">
                <AlertCircle className="text-danger-color shrink-0" size={20} />
                <div className="text-xs text-text-secondary leading-normal">
                    <strong className="text-danger-color uppercase block mb-1 underline">Cuándo usar la restauración:</strong>
                    <ul className="list-disc ml-4 space-y-1">
                        <li>Si borraste accidentalmente un cliente o producto importante.</li>
                        <li>Si quieres revertir movimientos de ventas a un estado anterior.</li>
                        <li><strong>Nota:</strong> Los registros se identifican por su ID. No remuevas IDs del Excel si planeas restaurarlos.</li>
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default BackupView;
