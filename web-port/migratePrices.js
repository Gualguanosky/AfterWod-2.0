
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

async function migratePrices() {
    const productsCol = collection(db, 'products');
    const snapshot = await getDocs(productsCol);

    console.log(`Found ${snapshot.docs.length} total products.`);

    for (const productDoc of snapshot.docs) {
        const data = productDoc.data();
        const id = productDoc.id;

        const currentPrice = data.price || 0;
        const currentCostPrice = data.costPrice || 0;

        console.log(`Checking product: ${data.name || id} (Price: ${currentPrice}, CostPrice: ${currentCostPrice})`);

        // Update if costPrice is 0 or missing
        if (currentCostPrice === 0) {
            console.log(`Moving price ${currentPrice} to costPrice for ${data.name || id}...`);
            await updateDoc(doc(db, 'products', id), {
                costPrice: currentPrice,
                migratedCostAt: new Date().toISOString()
            });
            console.log(`✅ Successfully updated ${id}`);
        } else {
            console.log(`Skipping ${id}, costPrice already set.`);
        }
    }
}

migratePrices().then(() => console.log("Price migration finished.")).catch(err => console.error("Migration failed:", err));
