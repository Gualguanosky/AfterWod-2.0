import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../services/firebase';
import {
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
    updatePassword as firebaseUpdatePassword
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                // Get additional user data from Firestore (role, name, etc.)
                // The username is the part before @afterwod.com
                const username = user.email.split('@')[0];
                try {
                    const userDoc = await getDoc(doc(db, 'users', username));
                    if (userDoc.exists()) {
                        const data = userDoc.data();
                        setCurrentUser({
                            uid: user.uid,
                            email: user.email,
                            username: username,
                            role: data.role || (username === 'admin' ? 'ADMIN' : 'VENDEDOR'),
                            ...data
                        });
                    } else {
                        // Fallback if doc doesn't exist
                        setCurrentUser({
                            uid: user.uid,
                            email: user.email,
                            username: username,
                            role: username === 'admin' ? 'ADMIN' : 'VENDEDOR'
                        });
                    }
                } catch (error) {
                    console.error("Error fetching user profile:", error);
                    setCurrentUser(user);
                }
            } else {
                setCurrentUser(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    async function login(username, password) {
        // Convert username to a internal email format for Firebase Auth
        const email = `${username.toLowerCase().trim()}@afterwod.com`;
        try {
            const result = await signInWithEmailAndPassword(auth, email, password);
            return result.user;
        } catch (error) {
            console.error("Login error:", error);
            let message = "Error al iniciar sesión";
            if (error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
                message = "Usuario o contraseña incorrectos";
            }
            throw new Error(message);
        }
    }

    function logout() {
        return signOut(auth);
    }

    function updatePassword(newPassword) {
        if (!auth.currentUser) throw new Error("No hay usuario autenticado");
        return firebaseUpdatePassword(auth.currentUser, newPassword);
    }

    const value = {
        currentUser,
        login,
        logout,
        updatePassword
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}
