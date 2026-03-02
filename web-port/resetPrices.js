
import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, updateDoc, doc } from "firebase/firestore";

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

async function resetPrices() {
    const productsCol = collection(db, 'products');
    const snapshot = await getDocs(productsCol);

    console.log(`Found ${snapshot.docs.length} total products to reset.`);

    for (const productDoc of snapshot.docs) {
        const id = productDoc.id;
        const data = productDoc.data();

        console.log(`Resetting price for: ${data.name || id}...`);

        await updateDoc(doc(db, 'products', id), {
            price: 0,
            priceResetAt: new Date().toISOString()
        });

        console.log(`✅ Successfully reset ${id}`);
    }
}

resetPrices().then(() => console.log("Price reset finished.")).catch(err => console.error("Reset failed:", err));
