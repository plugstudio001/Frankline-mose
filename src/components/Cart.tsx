import { X, Trash2, Plus, Minus } from 'lucide-react';
import { CartItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onCheckout: () => void;
}

export default function Cart({ isOpen, onClose, items, onUpdateQuantity, onRemove, onCheckout }: CartProps) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 z-[60] backdrop-blur-sm"
          />
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-black border-l-2 border-white z-[70] flex flex-col"
          >
            <div className="p-6 border-b border-white/10 flex justify-between items-center">
              <h2 className="text-3xl anime-text">YOUR CART</h2>
              <button onClick={onClose} className="p-2 hover:text-accent">
                <X size={24} />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto p-6 space-y-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-4">
                  <p className="text-xl font-display uppercase tracking-widest">Cart is empty</p>
                  <button 
                    onClick={onClose}
                    className="border border-white/20 px-6 py-2 hover:border-white transition-colors"
                  >
                    START SHOPPING
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-4 border-b border-white/5 pb-6">
                    <div className="w-20 h-24 bg-gray-900 border border-white/10 overflow-hidden">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <div className="flex-grow">
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold uppercase text-sm tracking-tight">{item.name}</h3>
                        <button onClick={() => onRemove(item.id)} className="text-gray-500 hover:text-accent">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mb-2">
                        {item.selectedSize && `Size: ${item.selectedSize}`} 
                        {item.selectedColor && ` | Color: ${item.selectedColor}`}
                      </p>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center border border-white/20">
                          <button 
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="p-1 hover:bg-white/10"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="px-3 text-xs font-bold">{item.quantity}</span>
                          <button 
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="p-1 hover:bg-white/10"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <span className="font-anime text-accent">KSH {(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-white/10 space-y-4">
                <div className="flex justify-between items-end">
                  <span className="text-sm uppercase tracking-widest text-gray-500 font-bold">Total</span>
                  <span className="text-3xl font-anime text-white">KSH {total.toLocaleString()}</span>
                </div>
                <button 
                  onClick={onCheckout}
                  className="w-full bg-white text-black py-4 font-bold uppercase tracking-widest hover:bg-accent hover:text-white transition-all shadow-[4px_4px_0px_var(--accent)]"
                >
                  Checkout Now
                </button>
                <div className="flex justify-center gap-4 opacity-50 grayscale hover:grayscale-0 transition-all">
                  <img src="https://img.icons8.com/color/48/000000/paypal.png" alt="PayPal" className="h-6" />
                  <img src="https://img.icons8.com/color/48/000000/visa.png" alt="Visa" className="h-6" />
                  <img src="https://img.icons8.com/color/48/000000/mastercard.png" alt="Mastercard" className="h-6" />
                  <img src="https://img.icons8.com/color/48/000000/stripe.png" alt="Stripe" className="h-6" />
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
