import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, setDoc, writeBatch, query } from 'firebase/firestore';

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

async function migrateToBranches() {
    console.log("Starting Branch Migration...");

    const mainBranchId = "sede-principal";
    const branchRef = doc(db, 'branches', mainBranchId);
    await setDoc(branchRef, {
        name: "Sede Principal",
        address: "Calle Principal #123",
        createdAt: new Date().toISOString()
    });
    console.log("Default branch created: Sede Principal");

    const collectionsToMigrate = [
        'products',
        'customers',
        'sales',
        'payments',
        'purchases',
        'recipes',
        'users'
    ];

    for (const collName of collectionsToMigrate) {
        console.log(`Migrating collection: ${collName}...`);
        const snapshot = await getDocs(collection(db, collName));

        let batch = writeBatch(db);
        let count = 0;
        let total = 0;

        for (const d of snapshot.docs) {
            const data = d.data();
            if (!data.branchId) {
                batch.update(d.ref, { branchId: mainBranchId });
                count++;
                total++;
            }

            if (count >= 400) {
                await batch.commit();
                batch = writeBatch(db);
                count = 0;
                console.log(`  Committed batch for ${collName}`);
            }
        }

        if (count > 0) {
            await batch.commit();
        }
        console.log(`  Finished ${collName}. Total updated: ${total}`);
    }

    console.log("Migration Complete! Please delete this script after verification.");
    process.exit(0);
}

migrateToBranches().catch((e) => {
    console.error(e);
    process.exit(1);
});
