// frontend/firebase.js
import { initializeApp } from
"https://www.gstatic.com/firebasejs/9.20.0/firebase-app.js";

import { getDatabase } from
"https://www.gstatic.com/firebasejs/9.20.0/firebase-database.js";

import { getAuth } from
"https://www.gstatic.com/firebasejs/9.20.0/firebase-auth.js";

const firebaseConfig = {

apiKey: "AIzaSyA7cCzN9iWlvW3j8zF1pRYk17iLxC7f7e8",
authDomain: "weekly-report-system-5a6ee.firebaseapp.com",
databaseURL: "https://weeklyreportsys-5e6ec-default-rtdb.firebaseio.com/",
projectId: "weekly-report-system-5a6ee"

};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
export const auth = getAuth(app);













//import { initializeApp } from "https://www.gstatic.com/firebasejs/9.20.0/firebase-app.js";
//import { getDatabase } from "https://www.gstatic.com/firebasejs/9.20.0/firebase-database.js";

// Your teammate provides these
//const firebaseConfig = {
 // apiKey: "AIzaSyA7cCzN9iWlvW3j8zF1pRYk17iLxC7f7e8",
 // authDomain: "weekly-report-system-5a6ee.firebaseapp.com",
 // projectId: "weekly-report-system-5a6ee",
 // storageBucket: "weekly-report-system-5a6ee.firebasestorage.app",
 // messagingSenderId: "162338711176",
 // appId: "1:162338711176:web:442330fe47ebd52c76213d",
  //measurementId: "G-MZDS25N943"
//};

//const app = initializeApp(firebaseConfig);
//export const db = getDatabase(app);