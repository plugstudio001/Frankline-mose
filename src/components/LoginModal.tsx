import React, { useState } from 'react';
import { auth, googleProvider } from '../firebase';
import { signInWithPopup } from 'firebase/auth';
import { X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithPopup(auth, googleProvider);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to login with Google');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 z-[90] backdrop-blur-sm"
          />
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-black border-2 border-white z-[100] p-8"
          >
            <button onClick={onClose} className="absolute top-4 right-4 hover:text-accent">
              <X size={24} />
            </button>

            <h2 className="text-4xl anime-text mb-8 text-center">OWNER LOGIN</h2>

            <div className="space-y-6">
              <p className="text-center text-gray-400 text-sm uppercase tracking-widest">
                Sign in to access the admin dashboard
              </p>

              {error && <p className="text-accent text-xs font-bold uppercase tracking-tight text-center">{error}</p>}

              <button 
                disabled={loading}
                onClick={handleGoogleLogin}
                className="w-full bg-white text-black py-4 font-bold uppercase tracking-widest hover:bg-accent hover:text-white transition-all shadow-[4px_4px_0px_var(--accent)] disabled:opacity-50 flex items-center justify-center gap-3"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
                {loading ? 'AUTHENTICATING...' : 'CONTINUE WITH GOOGLE'}
              </button>
            </div>

            <p className="mt-8 text-center text-[10px] text-gray-600 uppercase tracking-widest">
              Authorized personnel only. Access is monitored.
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
