import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  where,
  getDocs,
  writeBatch,
  increment
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from './AuthContext';

const StoreContext = createContext();

export const StoreProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [users, setUsers] = useState([]); // Keep users for admin info
  const [branches, setBranches] = useState([]);
  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [payments, setPayments] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- Real-time Listeners ---
  useEffect(() => {
    if (!currentUser?.branchId) return;

    const bId = currentUser.branchId;

    const unsubBranches = onSnapshot(collection(db, 'branches'), (snapshot) => {
      const b = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setBranches(b);
    });

    const unsubProducts = onSnapshot(
      query(collection(db, 'products'), where('branchId', '==', bId)),
      (snapshot) => {
        const p = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setProducts(p);
      }
    );

    const unsubCustomers = onSnapshot(
      query(collection(db, 'customers'), where('branchId', '==', bId)),
      (snapshot) => {
        const c = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setCustomers(c);
      }
    );

    const unsubUsers = onSnapshot(
      query(collection(db, 'users'), where('branchId', '==', bId)),
      (snapshot) => {
        const u = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setUsers(u);
      }
    );

    // OPTIMIZATION: Limit to last 30 days to save Reads on free tier
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const itemsQuery = query(
      collection(db, 'sales'),
      where('branchId', '==', bId),
      where('saleDate', '>=', thirtyDaysAgo.toISOString()),
      orderBy('saleDate', 'desc')
    );
    const unsubSales = onSnapshot(itemsQuery, (snapshot) => {
      const s = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setSales(s);
    });

    const purQuery = query(
      collection(db, 'purchases'),
      where('branchId', '==', bId),
      orderBy('date', 'desc')
    );
    const unsubPurchases = onSnapshot(purQuery, (snapshot) => {
      const p = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setPurchases(p);
    });

    const payQuery = query(
      collection(db, 'payments'),
      where('branchId', '==', bId),
      orderBy('paymentDate', 'desc')
    );
    const unsubPayments = onSnapshot(payQuery, (snapshot) => {
      const p = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setPayments(p);
    });

    const unsubRecipes = onSnapshot(
      query(collection(db, 'recipes'), where('branchId', '==', bId)),
      (snapshot) => {
        const r = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setRecipes(r);
      }
    );

    // Cleanup
    return () => {
      unsubBranches();
      unsubProducts();
      unsubCustomers();
      unsubUsers();
      unsubSales();
      unsubPurchases();
      unsubPayments();
      unsubRecipes();
    };
  }, [currentUser]);

  useEffect(() => {
    if (products.length || customers.length) setLoading(false);
    // Timeout fallback in case DB is empty initially
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, [products, customers]);

  // --- Product Logic ---
  const addProduct = async (name, price, stock, category = "", type = "PRODUCTO SIMPLE", unit = "unid", costPrice = 0) => {
    if (!currentUser?.branchId) return;
    try {
      const docRef = await addDoc(collection(db, 'products'), {
        name,
        branchId: currentUser.branchId,
        price: parseFloat(price) || 0,
        costPrice: parseFloat(costPrice) || 0,
        stock: parseFloat(stock) || 0,
        category,
        type,
        unit
      });
      return docRef.id;
    } catch (e) {
      console.error("Error adding product: ", e);
    }
  };

  const updateProduct = async (id, name, price, stock, category = "", type = "PRODUCTO SIMPLE", unit = "unid", costPrice = 0) => {
    try {
      const productRef = doc(db, 'products', String(id));
      await updateDoc(productRef, {
        name,
        price: parseFloat(price) || 0,
        costPrice: parseFloat(costPrice) || 0,
        stock: parseFloat(stock) || 0,
        category,
        type,
        unit
      });
    } catch (e) {
      console.error("Error updating product: ", e);
      alert("Error al editar el producto: " + e.message);
    }
  };

  const deleteProduct = async (id) => {
    try {
      await deleteDoc(doc(db, 'products', String(id)));

      // Also delete associated recipes
      const associatedRecipes = recipes.filter(r => String(r.productId) === String(id));
      for (const r of associatedRecipes) {
        await deleteDoc(doc(db, 'recipes', String(r.id)));
      }
    } catch (e) {
      console.error("Error deleting product: ", e);
    }
  };

  // --- Customer Logic (Formerly User Logic) ---
  const addCustomer = async (name, phone) => {
    if (!currentUser?.branchId) return;
    await addDoc(collection(db, 'customers'), {
      name,
      phone,
      branchId: currentUser.branchId,
      balance: 0,
      createdAt: new Date().toISOString()
    });
  };

  const deleteCustomer = async (id) => {
    await deleteDoc(doc(db, 'customers', String(id)));
  };

  const updateCustomer = async (id, name, phone) => {
    try {
      const cRef = doc(db, 'customers', String(id));
      await updateDoc(cRef, {
        name,
        phone
      });
    } catch (e) {
      console.error("Error updating customer: ", e);
    }
  };

  // --- Staff / Admin Logic ---
  const addStaff = async (username, name, role = "VENDEDOR") => {
    if (!currentUser?.branchId) return;
    const userRef = doc(db, 'users', String(username).toLowerCase().trim());
    await setDoc(userRef, {
      name,
      role,
      branchId: currentUser.branchId,
      createdAt: new Date().toISOString()
    });
  };

  const deleteStaff = async (username) => {
    await deleteDoc(doc(db, 'users', String(username)));
  };

  // --- Recipe Logic ---
  const addRecipeItem = async (productId, ingredientId, quantity) => {
    if (!currentUser?.branchId) return;
    await addDoc(collection(db, 'recipes'), {
      productId,
      ingredientId,
      branchId: currentUser.branchId,
      quantity: parseFloat(quantity)
    });
  };

  const deleteRecipe = async (productId) => {
    const toDelete = recipes.filter(r => String(r.productId) === String(productId));
    const batch = writeBatch(db);
    toDelete.forEach(r => {
      batch.delete(doc(db, 'recipes', String(r.id)));
    });
    await batch.commit();
  };

  // --- Purchase Logic ---
  const recordPurchase = async (productId, quantity, costPrice) => {
    const qty = parseFloat(quantity);
    const cost = parseFloat(costPrice);

    // Update Stock
    const product = products.find(p => p.id === productId);
    if (product) {
      const productRef = doc(db, 'products', productId);
      let newPrice = product.price;

      // If INSUMO, update unit/price average
      if (product.type === "INSUMO" && qty > 0) {
        newPrice = cost / qty;
      }

      await updateDoc(productRef, {
        stock: (product.stock || 0) + qty,
        price: newPrice
      });
    }

    // Record Purchase
    await addDoc(collection(db, 'purchases'), {
      productId,
      branchId: currentUser.branchId,
      quantity: qty,
      costPrice: cost,
      date: new Date().toISOString()
    });
  };


  // --- Sale Logic ---
  const recordSale = async (productId, quantity, totalPrice, userId = null, method = "Efectivo", extras = [], guestName = "") => {
    const qty = parseFloat(quantity);
    const total = parseFloat(totalPrice);
    const batch = writeBatch(db);

    const deductions = new Map();

    const traverse = (pid, q) => {
      const pidStr = String(pid).trim();
      const productRecipes = recipes.filter(r => String(r.productId).trim() === pidStr);

      if (productRecipes.length > 0) {
        productRecipes.forEach(item => {
          const itemMultiplier = parseFloat(item.quantity) || 0;
          const ingredientId = String(item.ingredientId).trim();
          traverse(ingredientId, itemMultiplier * q);
        });
      } else {
        const current = deductions.get(pidStr) || 0;
        deductions.set(pidStr, current + q);
      }
    };

    // Base product deductions
    traverse(productId, qty);

    // Extras deductions (1 unit per extra)
    extras.forEach(extraId => {
      const eidStr = String(extraId).trim();
      const current = deductions.get(eidStr) || 0;
      deductions.set(eidStr, current + 1);
    });

    deductions.forEach((dQty, pid) => {
      const pRef = doc(db, 'products', pid);
      batch.update(pRef, { stock: increment(-dQty) });
    });

    const saleRef = doc(collection(db, 'sales'));
    batch.set(saleRef, {
      productId,
      branchId: currentUser.branchId,
      quantity: qty,
      totalPrice: total,
      userId, // This is actually the customerId
      method,
      saleDate: new Date().toISOString(),
      extras, // Store extras for history
      guestName: guestName || ""
    });

    if (userId && method === "Fiado") {
      const customer = customers.find(u => String(u.id) === String(userId));
      if (customer) {
        const cRef = doc(db, 'customers', userId);
        batch.update(cRef, { balance: (customer.balance || 0) + total });
      }
    }

    await batch.commit();
  };

  const deleteSale = async (id) => {
    const sale = sales.find(s => String(s.id) === String(id));
    if (!sale) return;

    const batch = writeBatch(db);

    const traverseRevert = (pid, q) => {
      const productRecipes = recipes.filter(r => String(r.productId) === String(pid));
      if (productRecipes.length > 0) {
        productRecipes.forEach(item => {
          const multiplier = Number(item.quantity) || 1;
          traverseRevert(item.ingredientId, multiplier * q);
        });
      } else {
        const pRef = doc(db, 'products', String(pid));
        batch.update(pRef, { stock: increment(q) });
      }
    };
    traverseRevert(sale.productId, sale.quantity);

    if (sale.userId) {
      const customer = customers.find(u => String(u.id) === String(sale.userId));
      if (customer) {
        const cRef = doc(db, 'customers', sale.userId);
        batch.update(cRef, { balance: (customer.balance || 0) - (sale.totalPrice || 0) });
      }
    }

    batch.delete(doc(db, 'sales', id));
    await batch.commit();
  };

  // --- Payment Logic ---
  const recordPayment = async (userId, amount, method) => {
    const val = parseFloat(amount);
    const batch = writeBatch(db);

    const customer = customers.find(u => String(u.id) === String(userId));
    if (customer) {
      const cRef = doc(db, 'customers', userId);
      batch.update(cRef, { balance: (customer.balance || 0) - val });
    }

    const payRef = doc(collection(db, 'payments'));
    batch.set(payRef, {
      userId, // customerId
      branchId: currentUser.branchId,
      amount: val,
      method,
      paymentDate: new Date().toISOString()
    });

    await batch.commit();
  };

  const deletePayment = async (id) => {
    const payment = payments.find(p => String(p.id) === String(id));
    if (!payment) return;

    const batch = writeBatch(db);

    if (payment.userId) {
      const customer = customers.find(u => String(u.id) === String(payment.userId));
      if (customer) {
        const cRef = doc(db, 'customers', payment.userId);
        batch.update(cRef, { balance: (customer.balance || 0) + (payment.amount || 0) });
      }
    }

    batch.delete(doc(db, 'payments', id));
    await batch.commit();
  };

  // --- Aggregate Logic ---
  const getFinancialSummary = () => {
    const totalSales = sales.reduce((acc, s) => acc + (s.totalPrice || 0), 0);
    const totalPurchases = purchases.reduce((acc, p) => acc + (p.costPrice || 0), 0);
    const clientStats = customers.map(u => {
      const clientSales = sales.filter(s => String(s.userId) === String(u.id)).reduce((acc, s) => acc + (s.totalPrice || 0), 0);
      return { id: u.id, name: u.name, totalBought: clientSales, balance: u.balance };
    });
    return { totalSales, totalPurchases, clientStats };
  };

  const getCombinedHistory = () => {
    const sMapped = sales.map(s => ({
      id: s.id,
      type: 'VENTA',
      detail: products.find(p => String(p.id) === String(s.productId))?.name || 'Desconocido',
      info: s.quantity.toString(),
      amount: s.totalPrice,
      date: s.saleDate
    }));

    const pMapped = payments.map(p => ({
      id: p.id,
      type: 'PAGO',
      detail: customers.find(u => String(u.id) === String(p.userId))?.name || 'Desconocido',
      info: p.method,
      amount: p.amount,
      date: p.paymentDate
    }));

    return [...sMapped, ...pMapped].sort((a, b) => new Date(b.date) - new Date(a.date));
  };

  const restoreFromBackup = async (data) => {
    const { products, customers, sales, payments, purchases, recipes } = data;

    const restoreCollection = async (collName, items, transform) => {
      if (!items || items.length === 0) return;

      let batch = writeBatch(db);
      let count = 0;

      for (const rawItem of items) {
        const item = transform ? transform(rawItem) : rawItem;
        const itemRef = doc(db, collName, String(item.id));

        // Remove id from the data to be stored, but we use it as the document reference
        const { id, ...dataToStore } = item;
        batch.set(itemRef, dataToStore);

        count++;
        if (count >= 400) { // Firestore limit is 500, we stay safe at 400
          await batch.commit();
          batch = writeBatch(db);
          count = 0;
        }
      }

      if (count > 0) {
        await batch.commit();
      }
    };

    try {
      setLoading(true);

      // Products
      await restoreCollection('products', products, (p) => ({
        id: p.ID,
        name: p.Nombre,
        price: parseFloat(p.Precio) || 0,
        stock: parseFloat(p.Stock) || 0,
        category: p.Categoría || "",
        type: p.Tipo || "PRODUCTO SIMPLE",
        unit: p.Unidad || "unid"
      }));

      // Customers
      await restoreCollection('customers', customers, (c) => ({
        id: c.ID,
        name: c.Nombre,
        phone: c.Teléfono === 'N/A' ? '' : c.Teléfono,
        balance: parseFloat(c.Saldo_Deuda) || 0,
        createdAt: c.Creado || new Date().toISOString()
      }));

      // Sales
      await restoreCollection('sales', sales, (s) => ({
        id: s.ID,
        saleDate: s.Fecha,
        productId: s.Producto_ID,
        quantity: parseFloat(s.Cantidad) || 0,
        totalPrice: parseFloat(s.Total) || 0,
        userId: s.Cliente_ID === 'Anónimo' ? null : s.Cliente_ID,
        method: s.Método
      }));

      // Payments
      await restoreCollection('payments', payments, (p) => ({
        id: p.ID,
        paymentDate: p.Fecha,
        userId: p.Cliente_ID,
        amount: parseFloat(p.Monto) || 0,
        method: p.Método
      }));

      // Purchases
      await restoreCollection('purchases', purchases, (p) => ({
        id: p.ID,
        date: p.Fecha,
        productId: p.Producto_ID,
        quantity: parseFloat(p.Cantidad) || 0,
        costPrice: parseFloat(p.Costo_Total) || 0
      }));

      // Recipes
      await restoreCollection('recipes', recipes, (r) => ({
        id: r.ID,
        productId: r.Producto_ID,
        ingredientId: r.Insumo_ID,
        quantity: parseFloat(r.Cantidad_Necesaria) || 0
      }));

      return true;
    } catch (e) {
      console.error("Critical error during restoration: ", e);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  return (
    <StoreContext.Provider value={{
      loading,
      products, addProduct, updateProduct, deleteProduct,
      customers, addCustomer, updateCustomer, deleteCustomer,
      users, addStaff, deleteStaff, // Admins / Workers
      branches,
      currentBranch: branches.find(b => b.id === currentUser?.branchId),
      recipes, addRecipeItem, deleteRecipe,
      sales, recordSale, deleteSale,
      purchases, recordPurchase,
      payments, recordPayment, deletePayment,
      getFinancialSummary, getCombinedHistory,
      restoreFromBackup
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
