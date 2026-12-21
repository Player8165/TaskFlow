import { useEffect, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { googleLogin, facebookLogin } from '../../features/auth/authSlice';

const FB_STATE_KEY = 'fb_oauth_state';
const FB_REDIRECT_PATH = '/login';

export default function SocialAuthButtons() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [fbLoading, setFbLoading] = useState(false);
  const [googleWidth, setGoogleWidth] = useState('320');

  useEffect(() => {
    const updateWidth = () => {
      setGoogleWidth(window.innerWidth < 400 ? '250' : '320');
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Handle Facebook OAuth redirect callback (?code=...&state=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    const fbError = params.get('error');
    const fbErrorDesc = params.get('error_description');

    if (!code && !fbError) return;

    // Clean URL immediately so React StrictMode doesn't process a single-use code twice
    window.history.replaceState({}, '', window.location.pathname);

    const savedState = sessionStorage.getItem(FB_STATE_KEY);
    sessionStorage.removeItem(FB_STATE_KEY);

    if (fbError) {
      toast.error(fbErrorDesc || 'Facebook login was cancelled.');
      return;
    }

    if (!state || !savedState || state !== savedState) {
      toast.error('Facebook login verification failed. Please try again.');
      return;
    }

    const redirectUri = `${window.location.origin}${FB_REDIRECT_PATH}`;
    setFbLoading(true);
    const toastId = toast.loading('Completing Facebook sign-in...');
    dispatch(facebookLogin({ code, redirectUri }))
      .then((result) => {
        if (facebookLogin.fulfilled.match(result)) {
          toast.success('Signed in with Facebook', { id: toastId });
          navigate('/dashboard', { replace: true });
        } else {
          toast.error(result.payload?.message || 'Facebook login failed', { id: toastId });
        }
      })
      .finally(() => setFbLoading(false));
  }, [dispatch, navigate]);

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
    const appId = import.meta.env.VITE_FACEBOOK_APP_ID;
    if (!appId) {
      toast.error('Facebook App ID is missing. Check VITE_FACEBOOK_APP_ID.');
      return;
    }

    setFbLoading(true);
    const state =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    sessionStorage.setItem(FB_STATE_KEY, state);

    const redirectUri = `${window.location.origin}${FB_REDIRECT_PATH}`;
    const authUrl = new URL('https://www.facebook.com/v21.0/dialog/oauth');
    authUrl.searchParams.set('client_id', appId);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'public_profile,email');
    authUrl.searchParams.set('state', state);

    // Full-page OAuth redirect avoids Facebook JS SDK popup bugs (e.g. opening home.php)
    window.location.assign(authUrl.toString());
  };

  return (
    <div className="space-y-3">
      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-arctic" />
        </div>
        <div className="relative flex justify-center text-xs font-semibold uppercase tracking-wider">
          <span className="bg-white px-3 text-slate-500">Or continue with</span>
        </div>
      </div>

      <div className="flex w-full justify-center overflow-hidden">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => toast.error('Google Sign-In failed')}
          width={googleWidth}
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
        {fbLoading ? 'Redirecting to Facebook...' : 'Continue with Facebook'}
      </button>
    </div>
  );
}
