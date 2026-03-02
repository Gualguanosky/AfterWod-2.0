
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyDSlR2MIiE3TweOnsQrM-WsfcVn7K8rw8c",
    authDomain: "afterwod-96330.firebaseapp.com",
    projectId: "afterwod-96330",
    storageBucket: "afterwod-96330.firebasestorage.app",
    messagingSenderId: "682312230077",
    appId: "1:682312230077:web:a7ad77e0b063e04c2f43d4"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

async function testLogin() {
    try {
        console.log("Testing login for vanessa@afterwod.com...");
        await signInWithEmailAndPassword(auth, "vanessa@afterwod.com", "vane12345");
        console.log("✅ Login successful in script!");
    } catch (e) {
        console.log("❌ Login failed in script!");
        console.log("Error Code:", e.code);
        console.log("Error Message:", e.message);
    }
}

testLogin();
