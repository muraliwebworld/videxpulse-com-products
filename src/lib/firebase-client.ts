'use client';

export interface FirebaseWebConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  messagingSenderId?: string;
}

interface FirebaseCompatAuth {
  signInWithPopup: (provider: unknown) => Promise<{
    user: {
      uid: string;
      email: string | null;
      displayName: string | null;
      photoURL: string | null;
      getIdToken: () => Promise<string>;
    } | null;
  }>;
}

interface FirebaseCompatGlobal {
  apps: unknown[];
  initializeApp: (cfg: FirebaseWebConfig) => unknown;
  auth: (() => FirebaseCompatAuth) & {
    GoogleAuthProvider: new () => unknown;
  };
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

export async function signInWithGoogleFirebase(config: FirebaseWebConfig) {
  await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
  await loadScript('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js');

  const fb = (window as unknown as { firebase?: FirebaseCompatGlobal }).firebase;
  if (!fb) {
    throw new Error('Firebase SDK failed to initialize.');
  }
  if (!fb.apps || fb.apps.length === 0) {
    fb.initializeApp(config);
  }

  const provider = new fb.auth.GoogleAuthProvider();
  const result = await fb.auth().signInWithPopup(provider);
  if (!result.user) {
    throw new Error('Google sign-in was cancelled.');
  }
  const idToken = await result.user.getIdToken();
  return {
    idToken,
    uid: result.user.uid,
    email: result.user.email || '',
    name: result.user.displayName || '',
    photoURL: result.user.photoURL || '',
  };
}
