const firebaseConfig = {
  apiKey: "AIzaSyAR5RglSX3M3-FBBB-zbgnbeVh4kkdm3J0",
  authDomain: "elite-chat-online.firebaseapp.com",
  databaseURL: "https://elite-chat-online-default-rtdb.firebaseio.com",
  projectId: "elite-chat-online",
  storageBucket: "elite-chat-online.firebasestorage.app",
  messagingSenderId: "971554000127",
  appId: "1:971554000127:web:84c1ed883e761bf5cb90ca"
};

// تهيئة التطبيق وقاعدة البيانات والمصادقة
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();
