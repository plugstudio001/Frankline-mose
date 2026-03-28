import { ThumbsUp, Plus, Zap } from 'lucide-react';
import { Product } from '../types';
import { motion } from 'motion/react';
import { useState, useEffect } from 'react';

interface ProductCardProps {
  key?: string | number;
  product: Product;
  onRate: (id: string) => void;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onViewDetails: (product: Product) => void;
}

export default function ProductCard({ product, onRate, onAddToCart, onBuyNow, onViewDetails }: ProductCardProps) {
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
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
      return () => clearInterval(timer);
    }
  }, [product.flashSale]);

  const discountedPrice = product.flashSale 
    ? product.price * (1 - product.flashSale.discountPercentage / 100) 
    : product.price;

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="anime-card bg-black overflow-hidden flex flex-col h-full relative"
    >
      {product.flashSale && timeLeft !== 'EXPIRED' && (
        <div className="absolute top-2 left-2 z-10 bg-accent text-white px-2 py-1 text-[10px] font-bold flex items-center gap-1 shadow-[2px_2px_0px_#000]">
          <Zap size={10} fill="currentColor" />
          FLASH SALE: {product.flashSale.discountPercentage}% OFF | {timeLeft}
        </div>
      )}

      <div 
        className="aspect-[3/4] overflow-hidden cursor-pointer relative group"
        onClick={() => onViewDetails(product)}
      >
        <img 
          src={product.imageUrl} 
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="bg-white text-black px-4 py-2 font-bold text-sm uppercase tracking-widest">
            View Details
          </span>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-display font-bold text-lg uppercase tracking-tight leading-tight">
            {product.name}
          </h3>
          <button 
            onClick={() => onRate(product.id)}
            className="flex items-center gap-1 text-gray-400 hover:text-accent transition-colors"
          >
            <ThumbsUp size={16} />
            <span className="text-xs font-bold">{product.ratingCount || 0}</span>
          </button>
        </div>

        <p className="text-gray-400 text-xs line-clamp-2 mb-4 flex-grow">
          {product.description}
        </p>

        <div className="flex justify-between items-end mt-auto mb-4">
          <div className="flex flex-col">
            <span className="text-xs uppercase text-gray-500 font-bold tracking-widest">Price</span>
            <div className="flex items-center gap-2">
              <span className="text-xl font-anime text-accent tracking-wider">
                KSH {discountedPrice.toLocaleString()}
              </span>
              {product.flashSale && (
                <span className="text-xs text-gray-600 line-through">
                  KSH {product.price.toLocaleString()}
                </span>
              )}
            </div>
          </div>
          <button 
            onClick={() => onAddToCart(product)}
            className="bg-white text-black p-2 hover:bg-accent hover:text-white transition-all"
          >
            <Plus size={20} />
          </button>
        </div>

        <button 
          onClick={() => onBuyNow(product)}
          className="w-full bg-white text-black py-2 text-xs font-bold uppercase tracking-widest hover:bg-accent hover:text-white transition-all shadow-[4px_4px_0px_var(--accent)]"
        >
          BUY NOW
        </button>
      </div>
    </motion.div>
  );
}
