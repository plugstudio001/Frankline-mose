import { useState, useEffect } from 'react';
import { auth, db } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, doc, updateDoc, increment, getDoc, addDoc } from 'firebase/firestore';
import { Product, CartItem, UserProfile } from './types';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import Cart from './components/Cart';
import Footer from './components/Footer';
import LoginModal from './components/LoginModal';
import AdminPanel from './components/AdminPanel';
import { motion } from 'motion/react';
import { LayoutGrid, Settings, Truck, RefreshCcw, Zap } from 'lucide-react';

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  useEffect(() => {
    // Randomize accent color on each view
    const colors = ['#ff0055', '#00ffcc', '#ffcc00', '#9900ff', '#00ff00', '#ff6600', '#0066ff'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    document.documentElement.style.setProperty('--accent', randomColor);

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          setUserProfile(userDoc.data() as UserProfile);
        } else {
          if (currentUser.email === "franklinemose19@gmail.com") {
            setUserProfile({ uid: currentUser.uid, email: currentUser.email!, role: 'admin' });
          } else {
            setUserProfile({ uid: currentUser.uid, email: currentUser.email!, role: 'customer' });
          }
        }
      } else {
        setUserProfile(null);
      }
    });

    const unsubscribeProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      const prods = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      setProducts(prods);
    });

    return () => {
      unsubscribeAuth();
      unsubscribeProducts();
    };
  }, []);

  const addToCart = (product: Product, size?: string, color?: string) => {
    const discountedPrice = product.flashSale 
      ? product.price * (1 - product.flashSale.discountPercentage / 100) 
      : product.price;

    setCart(prev => {
      const existing = prev.find(item => item.id === product.id && item.selectedSize === size && item.selectedColor === color);
      if (existing) {
        return prev.map(item => 
          (item.id === product.id && item.selectedSize === size && item.selectedColor === color) 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { ...product, price: discountedPrice, quantity: 1, selectedSize: size, selectedColor: color }];
    });
    setIsCartOpen(true);
    setSelectedProduct(null);
  };

  const buyNow = (product: Product, size?: string, color?: string) => {
    addToCart(product, size, color);
    setIsCartOpen(true);
  };

  const updateCartQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => 
      item.id === id ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item
    ));
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const rateProduct = async (productId: string) => {
    try {
      await updateDoc(doc(db, 'products', productId), {
        ratingCount: increment(1)
      });
    } catch (error) {
      console.error("Error rating product:", error);
    }
  };

  const handleCheckout = async () => {
    if (!user) {
      setIsLoginOpen(true);
      return;
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
    try {
      await addDoc(collection(db, 'sales'), {
        userId: user.uid,
        userEmail: user.email,
        items: cart,
        totalAmount: total,
        status: 'completed',
        createdAt: new Date().toISOString()
      });
      setCart([]);
      setIsCartOpen(false);
      alert("Purchase Successful! Free door-to-door delivery initiated.");
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Checkout failed. Please try again.");
    }
  };

  const categories = ['All', 'Men', 'Women', 'Accessories'];
  const filteredProducts = activeCategory === 'All' 
    ? products 
    : products.filter(p => p.category === activeCategory);

  const isAdmin = userProfile?.role === 'admin';

  return (
    <div className="min-h-screen flex flex-col bg-black selection:bg-accent selection:text-white">
      {/* Promotions Banner */}
      <div className="bg-accent text-white py-2 px-4 text-center overflow-hidden whitespace-nowrap">
        <motion.div 
          animate={{ x: [1000, -1000] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="inline-block font-bold text-xs uppercase tracking-[0.3em]"
        >
          🔥 FLASH SALE ACTIVE! UP TO 50% OFF ON SELECTED ITEMS 🔥 FREE DOOR TO DOOR DELIVERY ON ALL ORDERS 🔥 SEASONAL OFFERS LIVE NOW 🔥
        </motion.div>
      </div>

      <Header 
        onCartOpen={() => setIsCartOpen(true)} 
        onLoginOpen={() => setIsLoginOpen(true)}
        user={user}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
      />

      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative h-[80vh] flex items-center justify-center overflow-hidden border-b-2 border-white/10">
          <div className="absolute inset-0 z-0">
            <img 
              src="https://picsum.photos/seed/fashion/1920/1080?blur=2" 
              className="w-full h-full object-cover opacity-40"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/60" />
          </div>
          
          <div className="relative z-10 text-center space-y-8 px-6">
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center gap-2 bg-accent text-white px-4 py-1 text-xs font-bold uppercase tracking-widest mb-6 shadow-[4px_4px_0px_#000]">
                <Zap size={14} fill="currentColor" /> Limited Time Offers
              </div>
              <h2 className="text-6xl md:text-9xl anime-text mb-4">TRENDY DROPS</h2>
              <p className="text-xl md:text-2xl font-display font-light tracking-[0.4em] uppercase text-gray-300">
                Seasonal Promotions Live
              </p>
            </motion.div>
            
            <button 
              onClick={() => {
                const el = document.getElementById('store');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="bg-white text-black px-12 py-4 font-bold uppercase tracking-widest hover:bg-accent hover:text-white transition-all shadow-[8px_8px_0px_var(--accent)]"
            >
              Shop Now
            </button>
          </div>
        </section>

        {/* Policies Section */}
        <section className="bg-white/5 border-b border-white/10 py-12 px-6">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="flex items-center gap-6">
              <div className="p-4 bg-accent/20 border border-accent rounded-full">
                <Truck className="text-accent" size={32} />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl uppercase tracking-tight">Free Door-to-Door Delivery</h3>
                <p className="text-gray-400 text-sm">We deliver your style straight to your doorstep at no extra cost.</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="p-4 bg-white/10 border border-white/20 rounded-full">
                <RefreshCcw className="text-white" size={32} />
              </div>
              <div>
                <h3 className="font-display font-bold text-xl uppercase tracking-tight">Hassle-Free Refunds</h3>
                <p className="text-gray-400 text-sm">Refunds available if the wrong product is sold, provided it's in original condition.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Categories & Products */}
        <section id="store" className="max-w-7xl mx-auto py-24 px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-accent">
                <LayoutGrid size={20} />
                <span className="text-xs font-bold uppercase tracking-[0.3em]">Browse Store</span>
              </div>
              <h2 className="text-5xl md:text-7xl font-display font-bold uppercase tracking-tighter leading-none">
                OUR COLLECTIONS
              </h2>
            </div>
            
            <div className="flex gap-4 overflow-x-auto pb-4 md:pb-0 w-full md:w-auto">
              {categories.map(cat => (
                <button 
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-8 py-3 font-bold uppercase tracking-widest transition-all border-2 ${
                    activeCategory === cat 
                      ? 'bg-white text-black border-white' 
                      : 'border-white/10 text-gray-500 hover:border-white/40 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="py-32 text-center border-2 border-dashed border-white/10">
              <p className="text-2xl font-display uppercase tracking-widest text-gray-600">No products found in this category</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredProducts.map(product => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onRate={rateProduct}
                  onAddToCart={(p) => addToCart(p)}
                  onBuyNow={(p) => buyNow(p)}
                  onViewDetails={setSelectedProduct}
                />
              ))}
            </div>
          )}
        </section>

        {/* Admin Quick Access */}
        {isAdmin && (
          <div className="fixed bottom-8 left-8 z-50">
            <button 
              onClick={() => setIsAdminPanelOpen(true)}
              className="bg-white text-black p-4 rounded-full shadow-2xl hover:bg-accent hover:text-white transition-all group"
            >
              <Settings className="group-hover:rotate-90 transition-transform duration-500" />
            </button>
          </div>
        )}
      </main>

      <Footer />

      <Cart 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={updateCartQuantity}
        onRemove={removeFromCart}
        onCheckout={handleCheckout}
      />

      <ProductModal 
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart}
        onBuyNow={buyNow}
        onRate={rateProduct}
        allProducts={products}
      />

      <LoginModal 
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
      />

      {isAdminPanelOpen && (
        <AdminPanel 
          products={products}
          onClose={() => setIsAdminPanelOpen(false)}
        />
      )}
    </div>
  );
}
