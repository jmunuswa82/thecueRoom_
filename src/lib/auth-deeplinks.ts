
'use client';
import { openAuthModal } from '@/components/auth-modal';
import { 
    getAuth, 
    isSignInWithEmailLink, 
    signInWithEmailLink, 
    checkActionCode,
    applyActionCode,
    Auth
} from 'firebase/auth';

// Helper to ensure auth is ready
const getAuthInstance = (): Promise<Auth> => {
    return new Promise((resolve) => {
        const auth = getAuth();
        if (auth.currentUser !== undefined) {
            resolve(auth);
        } else {
            const unsubscribe = auth.onAuthStateChanged(() => {
                unsubscribe();
                resolve(auth);
            });
        }
    });
};

export const handleAuthAction = async (params: { [key: string]: string | string[] | undefined }) => {
  const mode = params['mode'] as string;
  const oobCode = params['oobCode'] as string;

  if (!mode || !oobCode) return;
  
  const auth = await getAuthInstance();

  try {
    switch (mode) {
      case 'resetPassword': {
        // Verify the code is valid before opening the modal.
        // This pre-loads the user's email, improving the UX.
        await checkActionCode(auth, oobCode);
        openAuthModal('forgot', oobCode);
        break;
      }
      case 'verifyEmail': {
        await applyActionCode(auth, oobCode);
        // The user's email is now verified. 
        // We can show a toast or message. For now, an alert is fine.
        alert('Email verified successfully! You can now sign in.');
        // Optionally, redirect to the dashboard if they are now fully authenticated
        if (auth.currentUser) {
            // router.push('/dashboard'); // if you have access to router
        }
        break;
      }
      case 'signIn': {
        if (isSignInWithEmailLink(auth, window.location.href)) {
          let email = window.localStorage.getItem('emailForSignIn');
          if (!email) {
            email = window.prompt('Please provide your email for confirmation');
          }
          if(email) {
            await signInWithEmailLink(auth, email, window.location.href);
            window.localStorage.removeItem('emailForSignIn');
          }
        }
        break;
      }
      default:
        // Unknown mode, do nothing.
        break;
    }
  } catch (error) {
    console.error("Error handling auth action:", error);
    // Open the modal with a specific error message if possible
    openAuthModal('signin');
  }
};
