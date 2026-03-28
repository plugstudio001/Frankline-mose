import { X, ThumbsUp, ShoppingBag, Zap, MessageSquare, Send } from 'lucide-react';
import { Product, Comment } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect, FormEvent } from 'react';
import { db, auth } from '../firebase';
import { collection, query, where, onSnapshot, addDoc, orderBy } from 'firebase/firestore';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size?: string, color?: string) => void;
  onBuyNow: (product: Product, size?: string, color?: string) => void;
  onRate: (id: string) => void;
  allProducts: Product[];
}

export default function ProductModal({ product, onClose, onAddToCart, onBuyNow, onRate, allProducts }: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    if (!product) return;

    const q = query(
      collection(db, 'comments'), 
      where('productId', '==', product.id),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment)));
    });

    if (product.flashSale) {
      const timer = setInterval(() => {
        const now = new Date().getTime();
        const expiry = new Date(product.flashSale!.expiresAt).getTime();
        const diff = expiry - now;
        if (diff <= 0) {
          setTimeLeft('EXPIRED');
          clearInterval(timer);
        } else {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const secs = Math.floor((diff % (1000 * 60)) / 1000);
          setTimeLeft(`${hours}h ${mins}m ${secs}s`);
        }
      }, 1000);
      return () => {
        unsubscribe();
        clearInterval(timer);
      };
    }

    return () => unsubscribe();
  }, [product]);

  const handleAddComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !product || !auth.currentUser) return;

    try {
      await addDoc(collection(db, 'comments'), {
        productId: product.id,
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName || auth.currentUser.email?.split('@')[0] || 'Anonymous',
        text: newComment,
        createdAt: new Date().toISOString()
      });
      setNewComment('');
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  if (!product) return null;

  const discountedPrice = product.flashSale 
    ? product.price * (1 - product.flashSale.discountPercentage / 100) 
    : product.price;

  const relatedProducts = allProducts.filter(p => 
    product.relatedProductIds?.includes(p.id) || 
    (p.category === product.category && p.id !== product.id)
  ).slice(0, 3);

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/90 z-[80] backdrop-blur-md flex items-center justify-center p-4 md:p-12"
      >
        <motion.div 
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="bg-black border-2 border-white w-full max-w-6xl max-h-full overflow-y-auto relative grid grid-cols-1 md:grid-cols-2"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-black border border-white/20 hover:border-white transition-all"
          >
            <X size={24} />
          </button>

          <div className="bg-gray-900 sticky top-0 md:h-full">
            <img 
              src={product.imageUrl} 
              alt={product.name} 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="p-8 md:p-12 flex flex-col">
            <div className="mb-8">
              {product.flashSale && timeLeft !== 'EXPIRED' && (
                <div className="bg-accent text-white px-3 py-1 text-xs font-bold inline-flex items-center gap-2 mb-4 shadow-[4px_4px_0px_#000]">
                  <Zap size={14} fill="currentColor" />
                  FLASH SALE: {product.flashSale.discountPercentage}% OFF | ENDS IN {timeLeft}
                </div>
              )}
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-4xl md:text-5xl font-display font-bold uppercase tracking-tighter leading-none">
                  {product.name}
                </h2>
                <button 
                  onClick={() => onRate(product.id)}
                  className="flex items-center gap-2 text-gray-400 hover:text-accent transition-all group"
                >
                  <ThumbsUp size={24} className="group-hover:scale-125 transition-transform" />
                  <span className="font-bold">{product.ratingCount || 0}</span>
                </button>
              </div>
              <div className="flex items-baseline gap-4">
                <p className="text-3xl font-anime text-accent tracking-widest">
                  KSH {discountedPrice.toLocaleString()}
                </p>
                {product.flashSale && (
                  <p className="text-xl text-gray-600 line-through font-anime">
                    KSH {product.price.toLocaleString()}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-8 mb-12">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-gray-500 mb-4">Description</h3>
                <p className="text-gray-300 leading-relaxed">
                  {product.description || "No description available for this premium piece."}
                </p>
              </div>

              {product.sizes && product.sizes.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-gray-500 mb-4">Select Size</h3>
                  <div className="flex flex-wrap gap-3">
                    {product.sizes.map((size) => (
                      <button 
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-6 py-2 border-2 font-bold transition-all ${
                          selectedSize === size 
                            ? 'bg-white text-black border-white' 
                            : 'border-white/20 text-white hover:border-white'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button 
                  onClick={() => onAddToCart(product, selectedSize, selectedColor)}
                  className="bg-white text-black py-4 font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-4 hover:bg-gray-200 transition-all border-2 border-white"
                >
                  Add to Cart
                </button>
                <button 
                  onClick={() => onBuyNow(product, selectedSize, selectedColor)}
                  className="bg-accent text-white py-4 font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-4 hover:bg-white hover:text-black transition-all shadow-[4px_4px_0px_#fff]"
                >
                  BUY NOW
                </button>
              </div>
            </div>

            {/* Related Items */}
            {relatedProducts.length > 0 && (
              <div className="border-t border-white/10 pt-8 mb-12">
                <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-gray-500 mb-6">
                  Complete the look with matching shoes and accessories
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  {relatedProducts.map(p => (
                    <div key={p.id} className="group cursor-pointer" onClick={() => { onClose(); /* Logic to open this one */ }}>
                      <div className="aspect-square bg-gray-900 border border-white/10 overflow-hidden mb-2">
                        <img src={p.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform" referrerPolicy="no-referrer" />
                      </div>
                      <p className="text-[10px] font-bold uppercase truncate">{p.name}</p>
                      <p className="text-[10px] text-accent font-anime">KSH {p.price.toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Comments Section */}
            <div className="border-t border-white/10 pt-8">
              <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-gray-500 mb-6 flex items-center gap-2">
                <MessageSquare size={14} /> Customer Feedback
              </h3>
              
              <form onSubmit={handleAddComment} className="mb-8 flex gap-2">
                <input 
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder={auth.currentUser ? "Add a comment..." : "Sign in to comment"}
                  disabled={!auth.currentUser}
                  className="flex-grow bg-white/5 border border-white/20 px-4 py-2 text-sm focus:border-accent outline-none"
                />
                <button 
                  type="submit"
                  disabled={!auth.currentUser || !newComment.trim()}
                  className="bg-white text-black p-2 hover:bg-accent hover:text-white transition-all disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
              </form>

              <div className="space-y-6">
                {comments.length === 0 ? (
                  <p className="text-xs text-gray-600 italic">No feedback yet. Be the first to comment!</p>
                ) : (
                  comments.map(comment => (
                    <div key={comment.id} className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold uppercase text-accent tracking-widest">{comment.userName}</span>
                        <span className="text-[10px] text-gray-600">{new Date(comment.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-sm text-gray-300 leading-snug">{comment.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
