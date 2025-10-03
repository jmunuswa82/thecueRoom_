
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  confirmPasswordReset,
  verifyPasswordResetCode,
  FirebaseError
} from 'firebase/auth';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { OtpInput } from './otp-input';
import { verifyArtistAction } from '@/app/actions/auth-actions';
import { useRouter } from 'next/navigation';
import Logo from '@/components/logo';

type AuthView = 'signin' | 'signup' | 'forgot' | 'onboarding' | 'verification';

let modalRoot: HTMLElement | null = null;
let openModalFn: (view?: AuthView, code?: string) => void = () => {};

export function openAuthModal(view: AuthView = 'signin', code?: string) {
  openModalFn(view, code);
}

// Inline SVGs for iconography
const ArrowRightIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
  </svg>
);
const LinkIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M10 13a5 5 0 0 0 7-7l3-3m-8 9a5 5 0 0 1-7 7l-3 3" /></svg>
);
const CheckCircleIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-success"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" /></svg>
);
const InfoIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" /></svg>
);
const LockIcon = () => (
  <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25-2.25v6.75a2.25 2.25 0 0 0 2.25 2.25z" /></svg>
);
const SpinnerIcon = () => (
    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
);
const BroadcastGlyph = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 12.6111V11.3889C4 8.64797 4 7.2775 4.93853 6.33897C5.87705 5.40045 7.2475 5.40045 9.98842 5.40045M14.0116 5.40045C16.7525 5.40045 18.1229 5.40045 19.0615 6.33897C20 7.2775 20 8.64797 20 11.3889V12.6111M12 4V19M8 20H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
const GridGlyph = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 6H6V8H8V6Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M16 6H18V8H16V6Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M16 16H18V18H16V16Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 16H6V18H8V16Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M9 12H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M12 9V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
const SparklesGlyph = () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2.5L13.1876 5.61201L14.5 2.5L15.8124 5.61201L17 2.5L15.6876 7.61201L17.5 10.5L14.5 9.18799L12 10.5L9.5 9.18799L6.5 10.5L8.3124 7.61201L7 2.5L8.1876 5.61201L9.5 2.5L10.8124 5.61201L12 2.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /><path d="M12 21.5L13.1876 18.388L14.5 21.5L15.8124 18.388L17 21.5L15.6876 16.388L17.5 13.5L14.5 14.812L12 13.5L9.5 14.812L6.5 13.5L8.3124 16.388L7 21.5L8.1876 18.388L9.5 21.5L10.8124 18.388L12 21.5Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" /></svg>


const getFirebaseErrorMessage = (error: any): string => {
    if (error instanceof FirebaseError) {
        switch (error.code) {
            case 'auth/invalid-email':
                return 'The email address is not valid.';
            case 'auth/user-disabled':
                return 'This user account has been disabled.';
            case 'auth/user-not-found':
                return 'No user found with this email.';
            case 'auth/wrong-password':
                return 'Incorrect password. Please try again.';
            case 'auth/email-already-in-use':
                return 'This email is already in use by another account.';
            case 'auth/weak-password':
                return 'The password is too weak. It must be at least 6 characters long.';
             case 'auth/invalid-action-code':
                return 'The verification code is invalid or has expired. Please try again.';
            default:
                return error.message || 'An unexpected error occurred. Please try again.';
        }
    }
    return 'An unexpected error occurred. Please try again.';
};


export default function AuthModalContainer() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeView, setActiveView] = useState<AuthView>('signin');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [oobCode, setOobCode] = useState<string | null>(null);

  // Form state for sign-up
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [artistName, setArtistName] = useState('');
  const [region, setRegion] = useState('');
  const [primaryGenre, setPrimaryGenre] = useState('');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // Onboarding state
  const [socialUrl, setSocialUrl] = useState('');
  const [userIdForOnboarding, setUserIdForOnboarding] = useState('');

  const modalRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  openModalFn = (view: AuthView = 'signin', code?: string) => {
    setIsOpen(true);
    setActiveView(view);
    setError('');
    setSuccess('');
    if (code) setOobCode(code);
    else setOobCode(null);
  };

  useEffect(() => {
    modalRoot = document.getElementById('modal-root');
    if (!modalRoot) {
      modalRoot = document.createElement('div');
      modalRoot.id = 'modal-root';
      document.body.appendChild(modalRoot);
    }

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);
  
  const closeModal = () => {
    if (loading) return;
    setIsOpen(false);
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const auth = getAuth();
      await signInWithEmailAndPassword(auth, email, password);
      closeModal();
      router.push('/dashboard');
    } catch (err: any) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToTerms) {
        setError("You must agree to the terms and privacy policy.");
        return;
    }
    setLoading(true);
    setError('');
    try {
      const auth = getAuth();
      const firestore = getFirestore();
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(firestore, 'users', user.uid), {
        firstName,
        lastName,
        artistName,
        email,
        region,
        primaryGenre,
        createdAt: serverTimestamp(),
        verified: false,
        submittedLink: '',
        verificationStatus: 'unsubmitted',
      });
      
      // Don't await this, let it happen in the background
      sendEmailVerification(user, {
        url: `${window.location.origin}/?mode=verifyEmail`
      });

      // Redirect immediately to the dashboard
      closeModal();
      router.push('/dashboard');

    } catch (err: any) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
        const auth = getAuth();
        await sendPasswordResetEmail(auth, email, {
            url: `${window.location.origin}/?mode=resetPassword`
        });
        setSuccess('Password reset link sent to your email.');
    } catch (err: any) {
        setError(getFirebaseErrorMessage(err));
    } finally {
        setLoading(false);
    }
  };
  
  const handleVerifyResetCode = async (code: string) => {
    setLoading(true);
    setError('');
    try {
        const auth = getAuth();
        // This just verifies the code is valid.
        await verifyPasswordResetCode(auth, code); 
        setOobCode(code);
        setSuccess("Code verified. Please enter a new password.");
    } catch (error: any) {
        setError(getFirebaseErrorMessage(error));
    } finally {
        setLoading(false);
    }
  };

  const handleConfirmNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oobCode) {
        setError("No reset code provided.");
        return;
    }
    setLoading(true);
    setError('');
    try {
        const auth = getAuth();
        await confirmPasswordReset(auth, oobCode, password);
        setSuccess("Password has been reset. You can now sign in.");
        setActiveView('signin');
        setPassword('');
    } catch (error: any) {
        setError(getFirebaseErrorMessage(error));
    } finally {
        setLoading(false);
    }
  }


  const handleOnboardingSubmit = async () => {
    if (!socialUrl) {
      setError("Please provide a social URL.");
      return;
    }
    setLoading(true);
    setError('');
    try {
      const firestore = getFirestore();
      await setDoc(doc(firestore, 'users', userIdForOnboarding), {
        submittedLink: socialUrl,
        verificationStatus: 'queued',
      }, { merge: true });
      
      // Non-blocking AI verification
      verifyArtistAction({ userId: userIdForOnboarding, displayName: artistName, socialUrl });

      setActiveView('verification');
    } catch (err: any) {
      setError(getFirebaseErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };


  const renderContent = () => {
    switch (activeView) {
      case 'signup':
        return (
          <SignUpView
            setters={{ setFirstName, setLastName, setArtistName, setEmail, setPassword, setRegion, setPrimaryGenre, setAgreedToTerms }}
            onSubmit={handleSignUp}
            loading={loading}
            error={error}
          />
        );
      case 'forgot':
        return (
          <ForgotView 
            email={email}
            setEmail={setEmail}
            onSubmitEmail={handlePasswordReset}
            onVerifyCode={handleVerifyResetCode}
            onSubmitNewPassword={handleConfirmNewPassword}
            password={password}
            setPassword={setPassword}
            loading={loading}
            error={error}
            success={success}
            showNewPasswordForm={!!oobCode}
          />
        );
      case 'onboarding':
        return (
          <OnboardingView 
            socialUrl={socialUrl}
            setSocialUrl={setSocialUrl}
            onSubmit={handleOnboardingSubmit}
            loading={loading}
            error={error}
          />
        );
      case 'verification':
        return <VerificationView submittedLink={socialUrl} />;
      case 'signin':
      default:
        return (
          <SignInView
            email={email}
            password={password}
            setEmail={setEmail}
            setPassword={setPassword}
            onSubmit={handleSignIn}
            loading={loading}
            error={error}
            onForgotPassword={() => setActiveView('forgot')}
          />
        );
    }
  };
  
  if (!isOpen) return null;

  return createPortal(
    <div className="auth-modal-backdrop" onClick={closeModal}>
      <div
        ref={modalRef}
        className="auth-modal-container"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        data-view={activeView}
      >
        <div className="auth-modal-header">
          <div className="auth-title">
            {activeView === 'signin' && (
              <div className="flex items-center gap-2">
                <Logo className="h-6 w-6" />
                <span>Sign in to TheCueRoom</span>
              </div>
            )}
            {activeView === 'signup' && (
              <div className="flex items-center gap-2">
                <Logo className="h-6 w-6" />
                <span>Create your account</span>
              </div>
            )}
            {activeView === 'forgot' && 'Reset your password'}
            {activeView === 'onboarding' && 'Complete Your Profile'}
            {activeView === 'verification' && 'Verification Submitted'}
          </div>
          <div className="auth-tabs">
            {['signin', 'signup', 'forgot'].includes(activeView) && (
              <>
                <button
                  className={`auth-tab-button ${activeView === 'signin' ? 'active' : ''}`}
                  onClick={() => setActiveView('signin')}
                >
                  Sign In
                </button>
                <button
                  className={`auth-tab-button ${activeView === 'signup' ? 'active' : ''}`}
                  onClick={() => setActiveView('signup')}
                >
                  Sign Up
                </button>
                <button
                  className={`auth-tab-button ${activeView === 'forgot' ? 'active' : ''}`}
                  onClick={() => setActiveView('forgot')}
                >
                  Forgot
                </button>
              </>
            )}
             {activeView === 'verification' && <span className="text-sm text-muted">Auto-review in progress...</span>}
          </div>
        </div>

        {renderContent()}
      </div>
    </div>,
    modalRoot!
  );
}

const RightRail = ({ view }: { view: AuthView }) => {
    if (view === 'signin') {
        return (
            <div className="auth-right-rail">
                <h4>Community Intel</h4>
                <p className='auth-help-text' style={{marginBottom:'1rem'}}>Genre + region filters to surface underground techno/house stories. Verified sources only.</p>
                
                <ul className="auth-rail-list">
                    <li>
                        <div className='flex items-center gap-2'>
                           <BroadcastGlyph /> Gig Radar
                        </div>
                        <span className="auth-chip">India</span>
                    </li>
                     <li>
                        <div className='flex items-center gap-2'>
                           <GridGlyph /> Verified Profile
                        </div>
                        <span className="auth-chip">Artist</span>
                    </li>
                     <li>
                        <div className='flex items-center gap-2'>
                           <SparklesGlyph /> AI Art
                        </div>
                        <span className="auth-chip">Generator</span>
                    </li>
                </ul>

                <div className="mt-6">
                    <h4>What happens next?</h4>
                    <p className='auth-help-text'>After you press Sign In, we authenticate and route you to the News interface with your filters remembered. If password reset, we’ll send a 6-digit code and prompt you to enter it.</p>
                </div>
            </div>
        )
    }

    if (view === 'signup') {
        return (
            <div className="auth-right-rail">
                <h4>Why join TheCueRoom?</h4>
                <ul className="list-disc pl-5 mb-4 space-y-2 text-sm">
                    <li><strong className='text-text'>Generate AI Cover Art:</strong> Train models on your vibe and generate assets in minutes.</li>
                    <li><strong className='text-text'>Build an EPK:</strong> Export a professional Electronic Press Kit for promoters.</li>
                    <li><strong className='text-text'>Find Gigs:</strong> Tap into a private radar of underground rooms and events.</li>
                    <li><strong className='text-text'>Get Verified:</strong> A real-name identity layer for the underground scene.</li>
                </ul>
                <h4>What you’ll see next</h4>
                 <ul className="list-disc pl-5 mb-4 space-y-1">
                    <li>One-step artist verification.</li>
                    <li>The main dashboard & feed.</li>
                    <li>Access to AI tools & downloads.</li>
                </ul>
            </div>
        )
    }

    if (view === 'onboarding' || view === 'verification') {
        return (
             <div className="auth-right-rail">
                <h4>Your Dashboard Awaits</h4>
                <p className='auth-help-text' style={{marginBottom:'1rem'}}>Once verified, you'll unlock the full toolset to create, manage, and share your work.</p>
                
                <ul className="auth-rail-list">
                    <li>
                        <div className='flex items-center gap-2'>
                           <SparklesGlyph /> AI Studio
                        </div>
                        <span className="auth-chip">Cover Art</span>
                    </li>
                     <li>
                        <div className='flex items-center gap-2'>
                           <BroadcastGlyph /> Gig Radar
                        </div>
                        <span className="auth-chip">Promoters</span>
                    </li>
                     <li>
                        <div className='flex items-center gap-2'>
                           <GridGlyph /> EPK Builder
                        </div>
                        <span className="auth-chip">PDF Export</span>
                    </li>
                </ul>
            </div>
        )
    }
    
    return null;
}


const SignInView = ({ email, password, setEmail, setPassword, onSubmit, loading, error, onForgotPassword }: any) => (
  <div className="auth-grid">
    <div className="auth-content">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="auth-label" htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required className="auth-input" placeholder="you@email.com" />
        </div>
        <div>
          <label className="auth-label" htmlFor="password">Password</label>
          <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required className="auth-input" placeholder="••••••••" />
          <button type="button" onClick={onForgotPassword} className="text-xs text-text-muted hover:text-primary mt-1">Forgot password?</button>
        </div>
         {error && <p className="auth-error-inline" role="alert">{error}</p>}
        <div className="flex items-center gap-4">
          <button type="submit" className="auth-button-primary" disabled={loading}>
            {loading && <SpinnerIcon />}
            <ArrowRightIcon />
            <span>Sign In</span>
          </button>
          <button type="button" className="auth-button-secondary" onClick={() => openModalFn()}>Back</button>
        </div>
      </form>
      <div className="auth-footer-notice">
        <InfoIcon />
        <span>New: Artist profiles are AI-verified after sign-up to keep the community real.</span>
      </div>
    </div>
    <RightRail view="signin" />
  </div>
);

const SignUpView = ({ setters, onSubmit, loading, error }: any) => {
    const { setFirstName, setLastName, setArtistName, setEmail, setPassword, setRegion, setPrimaryGenre, setAgreedToTerms } = setters;
    return (
        <div className="auth-grid">
            <div className="auth-content">
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="auth-label" htmlFor="firstName">First name</label>
                            <input id="firstName" onChange={e => setFirstName(e.target.value)} required className="auth-input" placeholder="Your first name" />
                        </div>
                        <div>
                            <label className="auth-label" htmlFor="lastName">Last name</label>
                            <input id="lastName" onChange={e => setLastName(e.target.value)} required className="auth-input" placeholder="Your last name" />
                        </div>
                    </div>
                    <div>
                        <label className="auth-label" htmlFor="artistName">Artist / Project name</label>
                        <input id="artistName" onChange={e => setArtistName(e.target.value)} required className="auth-input" placeholder="e.g., 'Signal Flow'" />
                    </div>
                     <div>
                        <label className="auth-label" htmlFor="signup-email">Email</label>
                        <input id="signup-email" type="email" onChange={e => setEmail(e.target.value)} required className="auth-input" placeholder="you@email.com" />
                    </div>
                     <div>
                        <label className="auth-label" htmlFor="signup-password">Password</label>
                        <input id="signup-password" type="password" onChange={e => setPassword(e.target.value)} required className="auth-input" placeholder="••••••••" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="auth-label" htmlFor="region">Region</label>
                            <select id="region" onChange={e => setRegion(e.target.value)} required className="auth-select">
                                <option value="">Select region...</option>
                                <option>North America</option>
                                <option>Europe</option>
                                <option>Asia</option>
                                <option>South America</option>
                                <option>Africa</option>
                                <option>Australia</option>
                            </select>
                        </div>
                        <div>
                            <label className="auth-label" htmlFor="genre">Primary genre</label>
                            <select id="genre" onChange={e => setPrimaryGenre(e.target.value)} required className="auth-select">
                                <option value="">Choose genre...</option>
                                <option>Techno</option>
                                <option>House</option>
                                <option>Minimal</option>
                                <option>Leftfield</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <input type="checkbox" id="terms" onChange={e => setAgreedToTerms(e.target.checked)} className="auth-checkbox" />
                        <label htmlFor="terms" className="text-xs">I agree to Terms and Privacy</label>
                    </div>
                    {error && <p className="auth-error-inline" role="alert">{error}</p>}
                    <div className="flex items-center gap-4">
                        <button type="submit" className="auth-button-primary" disabled={loading}>
                           {loading && <SpinnerIcon />}
                            <ArrowRightIcon />
                            <span>Register</span>
                        </button>
                        <button type="button" className="auth-button-secondary" onClick={() => openModalFn()}>Cancel</button>
                    </div>
                </form>
                 <div className="auth-footer-notice">
                    <InfoIcon />
                    <span>Our AI will verify your artist profile post-registration to keep the community high-signal and curated.</span>
                </div>
            </div>
             <RightRail view="signup" />
        </div>
    );
};

const ForgotView = ({ email, setEmail, onSubmitEmail, onVerifyCode, onSubmitNewPassword, password, setPassword, loading, error, success, showNewPasswordForm }: any) => (
    <div className="auth-grid">
        <div className="auth-content">
            {!showNewPasswordForm ? (
                <>
                    <form onSubmit={onSubmitEmail} className="space-y-4">
                        <label className="auth-label" htmlFor="reset-email">Email</label>
                        <p className="auth-help-text">We’ll send a reset link to your inbox.</p>
                        <input id="reset-email" type="email" value={email} onChange={e => setEmail(e.target.value)} required className="auth-input" placeholder="you@email.com" />
                        <div className="flex items-center gap-4">
                            <button type="submit" className="auth-button-primary" disabled={loading}>
                                {loading && <SpinnerIcon />}
                                <LockIcon />
                                <span>Send reset code</span>
                            </button>
                             <button type="button" className="auth-button-secondary" onClick={() => openModalFn('signin')}>Back</button>
                        </div>
                    </form>

                    <div className="auth-separator"><span>Or verify with code</span></div>

                    <div>
                        <OtpInput onComplete={onVerifyCode} />
                    </div>
                </>
            ) : (
                <form onSubmit={onSubmitNewPassword} className="space-y-4">
                    <label className="auth-label" htmlFor="new-password">New Password</label>
                     <input id="new-password" type="password" value={password} onChange={e => setPassword(e.target.value)} required className="auth-input" placeholder="Enter a new password" />
                     <button type="submit" className="auth-button-primary" disabled={loading}>
                        {loading && <SpinnerIcon />}
                        <CheckCircleIcon />
                        <span>Verify code</span>
                    </button>
                </form>
            )}
            
            {error && <p className="auth-error-inline" role="alert">{error}</p>}
            {success && <p className="auth-success-inline" role="alert">{success}</p>}

             <div className="auth-footer-notice mt-6">
                <InfoIcon />
                <span>Tip: Check spam for "TheCueRoom" if you don’t see the email.</span>
            </div>
        </div>
         <RightRail view="forgot" />
    </div>
);

const OnboardingView = ({ socialUrl, setSocialUrl, onSubmit, loading, error }: any) => (
  <div className="auth-grid">
    <div className="auth-content">
        <p className="text-sm text-text-muted mb-4">Step 2 of 2: Artist verification to access the dashboard.</p>
        <div className="space-y-4">
            <div>
                 <label className="auth-label">Paste any social/profile URL</label>
                 <p className="auth-help-text">e.g., Instagram, SoundCloud, Spotify, Bandcamp, Beatport, Mixcloud, etc.</p>
                <div className="relative mt-2">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <LinkIcon />
                    </div>
                    <input value={socialUrl} onChange={e => setSocialUrl(e.target.value)} placeholder="https://soundcloud.com/your-artist" className="auth-input pl-10" />
                </div>
            </div>
             <ol className="space-y-2 text-sm text-text-muted pl-5 list-decimal">
                <li>
                    <strong>Add one link for auto-detect.</strong><br/>
                    We’ll detect the network and run AI checks on engagement, releases and identity signals.
                </li>
                 <li>
                    <strong>Submit for verification.</strong><br/>
                    Review typically completes within minutes.
                </li>
            </ol>

            {error && <p className="auth-error-inline">{error}</p>}
            
            <div className="flex items-center gap-4 pt-4">
                <button className="auth-button-secondary" onClick={() => openModalFn('signup')}>Back</button>
                <button className="auth-button-secondary">Save & Continue Later</button>
                <button className="auth-button-primary" onClick={onSubmit} disabled={loading}>
                    {loading && <SpinnerIcon />}
                    Submit for Verification
                </button>
            </div>
        </div>
    </div>
     <RightRail view="onboarding" />
  </div>
);


const VerificationView = ({ submittedLink }: { submittedLink: string }) => {
    const router = useRouter();
    return (
      <div className="auth-grid">
        <div className="auth-content">
            <div className="space-y-4">
                <ol className="space-y-3">
                    <li className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-border text-background flex items-center justify-center font-bold text-xs">1</div>
                        <div>
                            <h3 className="font-semibold">Signal scan</h3>
                            <p className="text-sm text-text-muted">Releases, engagement, and identity markers are evaluated.</p>
                        </div>
                    </li>
                     <li className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-border text-background flex items-center justify-center font-bold text-xs">2</div>
                        <div>
                            <h3 className="font-semibold">Manual spot-check</h3>
                            <p className="text-sm text-text-muted">A curator may glance over edge cases.</p>
                        </div>
                    </li>
                     <li className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-border text-background flex items-center justify-center font-bold text-xs">3</div>
                        <div>
                            <h3 className="font-semibold">Access unlock</h3>
                            <p className="text-sm text-text-muted">You’ll be notified and redirected to the dashboard.</p>
                        </div>
                    </li>
                </ol>
                <div>
                    <label className="auth-label">Submitted link</label>
                    <input readOnly value={submittedLink} className="auth-input bg-elevation" />
                </div>
                <div>
                     <label className="auth-label">Verification progress</label>
                     <div className="w-full bg-border rounded-full h-1.5 mt-2">
                        <div className="bg-primary h-1.5 rounded-full" style={{width: '100%'}}></div>
                    </div>
                </div>
                <div className="p-4 rounded-lg bg-success/10 text-success-foreground flex items-center gap-3">
                    <CheckCircleIcon />
                    <span>Verified — Your profile is now verified. You can proceed to onboarding.</span>
                </div>
                 <div className="flex justify-end pt-4">
                    <button className="auth-button-primary" onClick={() => router.push('/dashboard')}>
                        Goto Dashboard
                    </button>
                </div>
            </div>
        </div>
         <RightRail view="verification" />
      </div>
    );
};
