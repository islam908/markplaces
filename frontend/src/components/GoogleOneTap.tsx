import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { extractErrorMessage } from '@/lib/api';

/**
 * Google One Tap — shows the small "Sign in with Google" prompt
 * at the top-right corner of the page for unauthenticated users.
 *
 * Uses the Google Identity Services `google.accounts.id` API which
 * returns a JWT credential that we decode client-side and send to
 * the existing `/auth/google` backend endpoint.
 */
const GoogleOneTap = () => {
  const { isAuthenticated, isLoading, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const initializedRef = useRef(false);

  useEffect(() => {
    // Don't show if already logged in or still loading auth state
    if (isAuthenticated || isLoading) return;

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return;

    // Avoid double-initialization in StrictMode
    if (initializedRef.current) return;
    initializedRef.current = true;

    const handleCredentialResponse = async (response: any) => {
      try {
        // Reset viewport in case Google prompt shifted it on mobile
        window.scrollTo(0, 0);
        // Decode the JWT payload (base64url → JSON)
        const payload = JSON.parse(
          atob(response.credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')),
        );

        await loginWithGoogle({
          google_id: payload.sub,
          email: payload.email,
          name: payload.name,
          avatar: payload.picture,
        });

        toast({ title: 'تم تسجيل الدخول', description: 'مرحباً بك!' });
        navigate('/');
      } catch (error) {
        toast({
          title: 'خطأ',
          description: extractErrorMessage(error),
          variant: 'destructive',
        });
      }
    };

    // Load Google Identity Services script if not already loaded
    const loadAndInit = () => {
      const google = (window as any).google;
      if (google?.accounts?.id) {
        google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredentialResponse,
          auto_select: true,       // auto-sign-in for returning users
          cancel_on_tap_outside: true,
          context: 'signin',
          itp_support: true,
        });
        google.accounts.id.prompt();
        return;
      }

      // Script not loaded yet — load it
      if (!document.querySelector('script[src*="accounts.google.com/gsi/client"]')) {
        const script = document.createElement('script');
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        script.onload = () => {
          const g = (window as any).google;
          if (g?.accounts?.id) {
            g.accounts.id.initialize({
              client_id: clientId,
              callback: handleCredentialResponse,
              auto_select: true,
              cancel_on_tap_outside: true,
              context: 'signin',
              itp_support: true,
            });
            g.accounts.id.prompt();
          }
        };
        document.head.appendChild(script);
      }
    };

    // Small delay to let auth state settle
    const timer = setTimeout(loadAndInit, 500);
    return () => {
      clearTimeout(timer);
      initializedRef.current = false;
    };
  }, [isAuthenticated, isLoading, loginWithGoogle, navigate, toast]);

  // This component renders nothing — it only triggers the One Tap prompt
  return null;
};

export default GoogleOneTap;
