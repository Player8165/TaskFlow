import { useEffect, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { googleLogin, facebookLogin } from '../../features/auth/authSlice';

let fbInitialized = false;

export default function SocialAuthButtons() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [fbReady, setFbReady] = useState(false);
  const [fbLoading, setFbLoading] = useState(false);
  const [fbError, setFbError] = useState('');

  // Load Facebook JS SDK once
  useEffect(() => {
    const appId = import.meta.env.VITE_FACEBOOK_APP_ID;
    if (!appId) {
      setFbError('Facebook App ID is missing. Check VITE_FACEBOOK_APP_ID in frontend/.env.');
      return;
    }

    const initFB = () => {
      if (!window.FB) return;
      if (!fbInitialized) {
        window.FB.init({
          appId,
          cookie: true,
          xfbml: false,
          version: 'v21.0',
        });
        fbInitialized = true;
      }
      setFbError('');
      setFbReady(true);
    };

    if (window.FB) {
      initFB();
      return;
    }

    window.fbAsyncInit = initFB;

    const scriptId = 'facebook-jssdk';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://connect.facebook.net/en_US/sdk.js';
      script.async = true;
      script.defer = true;
      script.onerror = () => {
        setFbError(
          'Failed to load Facebook SDK. Disable any ad/tracker blocker and try again.'
        );
      };
      document.body.appendChild(script);
    }
  }, []);

  const handleGoogleSuccess = async (credentialResponse) => {
    const result = await dispatch(googleLogin(credentialResponse.credential));
    if (googleLogin.fulfilled.match(result)) {
      toast.success('Signed in with Google');
      navigate('/dashboard');
    } else {
      toast.error(result.payload?.message || 'Google login failed');
    }
  };

  const handleFacebookClick = () => {
    if (fbLoading) return;

    if (fbError) {
      toast.error(fbError);
      return;
    }

    if (!window.FB || !fbReady) {
      toast.error('Facebook SDK is still loading. Please try again in a moment.');
      return;
    }

    setFbLoading(true);
    try {
      window.FB.login(
        (response) => {
          if (response?.authResponse?.accessToken) {
            dispatch(facebookLogin(response.authResponse.accessToken))
              .then((result) => {
                if (facebookLogin.fulfilled.match(result)) {
                  toast.success('Signed in with Facebook');
                  navigate('/dashboard');
                } else {
                  toast.error(result.payload?.message || 'Facebook login failed');
                }
              })
              .finally(() => setFbLoading(false));
          } else {
            setFbLoading(false);
            toast.error('Facebook login was cancelled.');
          }
        },
        { scope: 'public_profile,email' }
      );
    } catch (err) {
      setFbLoading(false);
      console.error('Facebook login error:', err);
      toast.error(
        err?.message ||
          'Facebook login popup could not open. Note: FB.login requires HTTPS in most browsers.'
      );
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2 text-slate-400">Or continue with</span>
        </div>
      </div>

      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => toast.error('Google Sign-In failed')}
          width="350"
          text="continue_with"
        />
      </div>

      <button
        type="button"
        onClick={handleFacebookClick}
        disabled={fbLoading}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1877F2] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#166FE5] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
      >
        <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
        </svg>
        {fbLoading ? 'Connecting to Facebook...' : 'Continue with Facebook'}
      </button>
    </div>
  );
}