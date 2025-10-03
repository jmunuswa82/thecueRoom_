'use server';

import { getApps, initializeApp, cert, applicationDefault } from "firebase-admin/app";
import { getStorage } from "firebase-admin/storage";

export function ensureAdmin() {
  if (!getApps().length) {
    initializeApp({
      credential: process.env.GOOGLE_APPLICATION_CREDENTIALS
        ? cert(JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS))
        : applicationDefault(),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    });
  }
  return { storage: getStorage().bucket(process.env.FIREBASE_STORAGE_BUCKET) };
}
