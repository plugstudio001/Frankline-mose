import { motion } from 'motion/react';
import { ShoppingCart, User, LogOut } from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

interface HeaderProps {
  onCartOpen: () => void;
  onLoginOpen: () => void;
  user: any;
  cartCount: number;
}

export default function Header({ onCartOpen, onLoginOpen, user, cartCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full glass-panel py-4 px-6 flex justify-between items-center">
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="flex items-center"
      >
        <h1 className="text-4xl md:text-5xl anime-text text-white">
          TRENDY FASHION
        </h1>
      </motion.div>

      <div className="flex items-center gap-6">
        <button 
          onClick={onCartOpen}
          className="relative p-2 hover:text-accent transition-colors"
        >
          <ShoppingCart size={24} />
          {cartCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-accent text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-black">
              {cartCount}
            </span>
          )}
        </button>

        {user ? (
          <div className="flex items-center gap-4">
            <span className="text-sm hidden md:inline text-gray-400">{user.email}</span>
            <button 
              onClick={() => signOut(auth)}
              className="p-2 hover:text-accent transition-colors"
              title="Sign Out"
            >
              <LogOut size={24} />
            </button>
          </div>
        ) : (
          <button 
            onClick={onLoginOpen}
            className="p-2 hover:text-accent transition-colors"
          >
            <User size={24} />
          </button>
        )}
      </div>
    </header>
  );
}
