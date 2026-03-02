
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, setDoc, deleteDoc, doc } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyDSlR2MIiE3TweOnsQrM-WsfcVn7K8rw8c",
    authDomain: "afterwod-96330.firebaseapp.com",
    projectId: "afterwod-96330",
    storageBucket: "afterwod-96330.firebasestorage.app",
    messagingSenderId: "682312230077",
    appId: "1:682312230077:web:a7ad77e0b063e04c2f43d4"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function migrateData() {
    const usersCol = collection(db, 'users');
    const snapshot = await getDocs(usersCol);

    const admins = ['alejandro', 'vanessa'];

    console.log(`Found ${snapshot.docs.length} total users.`);

    for (const userDoc of snapshot.docs) {
        const data = userDoc.data();
        const id = userDoc.id;

        // If it's an admin, skip migration
        if (admins.includes(id.toLowerCase())) {
            console.log(`Skipping admin: ${id}`);
            continue;
        }

        // Skip if it looks like an admin (has a role field)
        if (data.role === 'ADMIN') {
            console.log(`Skipping role-based admin: ${data.name || id}`);
            continue;
        }

        console.log(`Migrating client: ${data.name || id}...`);

        // 1. Copy to customers
        await setDoc(doc(db, 'customers', id), {
            ...data,
            balance: data.balance || 0,
            migratedAt: new Date().toISOString()
        });

        // 2. Delete from users
        await deleteDoc(doc(db, 'users', id));

        console.log(`✅ Successfully moved ${id}`);
    }
}

migrateData().then(() => console.log("Migration finished."));
