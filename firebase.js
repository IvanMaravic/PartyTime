import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCf6IOrhW-GE82a7ehAqBCJSw2i4BiNq44",
  authDomain: "partytime-3918f.firebaseapp.com",
  projectId: "partytime-3918f",
  storageBucket: "partytime-3918f.appspot.com",
  messagingSenderId: "635618166155",
  appId: "1:635618166155:web:5a06e3c9f5b4db17ac1b8e",
  measurementId: "G-PJWZV5V5JQ"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
} else {
  firebase.app(); // if already initialized, use that one
}

export const auth = firebase.auth();
export const firestore = firebase.firestore();
export { firebase };
