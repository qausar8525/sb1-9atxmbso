import { ShoppingCart, User, LogOut, Menu, Phone, MapPin, MessageCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

interface HeaderProps {
  onNavigate: (page: string) => void;
  cartCount: number;
}

export function Header({ onNavigate, cartCount }: HeaderProps) {
  const { user, isAdmin, signOut } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('+233597420184');

  useEffect(() => {
    loadWhatsAppNumber();
  }, []);

  const loadWhatsAppNumber = async () => {
    const { data } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'whatsapp_number')
      .maybeSingle();

    if (data) setWhatsappNumber(data.value);
  };

  const handleSignOut = async () => {
    await signOut();
    onNavigate('home');
  };

  const categories = [
    'Heels', 'Bags', 'Sneakers', 'Men Slippers',
    'Men Shoes', 'Ladies Dresses', "Men's Outfit", 'Perfumes'
  ];

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-2">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center text-sm">
          <div className="flex items-center space-x-4">
            <a href="tel:+233597420184" className="flex items-center hover:text-blue-200 transition-colors">
              <Phone className="w-4 h-4 mr-1" />
              +233 597 420 184
            </a>
            <span className="hidden md:flex items-center">
              <MapPin className="w-4 h-4 mr-1" />
              Kumasi-Bohyen Opposite Nayas
            </span>
          </div>
          <a
            href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center hover:text-blue-200 transition-colors"
          >
            <MessageCircle className="w-4 h-4 mr-1" />
            Chat on WhatsApp
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center space-x-3"
          >
            <img
              src="/IMG_20260403_070921.jpg"
              alt="Winstrends Logo"
              className="h-12 w-auto"
            />
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Winstrends</h1>
              <p className="text-xs text-gray-600">Trend setting styles for everyone</p>
            </div>
          </button>

          <div className="hidden md:flex items-center space-x-6">
            {isAdmin && (
              <button
                onClick={() => onNavigate('admin')}
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
              >
                Admin Dashboard
              </button>
            )}
            {user && !isAdmin && (
              <button
                onClick={() => onNavigate('orders')}
                className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
              >
                My Orders
              </button>
            )}
            <button
              onClick={() => onNavigate('cart')}
              className="relative text-gray-700 hover:text-blue-600 transition-colors"
            >
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors"
                >
                  <User className="w-6 h-6" />
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2">
                    <button
                      onClick={handleSignOut}
                      className="w-full px-4 py-2 text-left text-gray-700 hover:bg-gray-100 flex items-center"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => onNavigate('auth')}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Sign In
              </button>
            )}
          </div>

          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="md:hidden text-gray-700"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        <nav className="hidden md:flex items-center space-x-6 mt-4 border-t pt-4">
          <button
            onClick={() => onNavigate('home')}
            className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
          >
            All Products
          </button>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => onNavigate(`category-${category}`)}
              className="text-gray-700 hover:text-blue-600 transition-colors whitespace-nowrap"
            >
              {category}
            </button>
          ))}
        </nav>

        {showMobileMenu && (
          <div className="md:hidden mt-4 border-t pt-4 space-y-2">
            {isAdmin && (
              <button
                onClick={() => { onNavigate('admin'); setShowMobileMenu(false); }}
                className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
              >
                Admin Dashboard
              </button>
            )}
            {user && !isAdmin && (
              <button
                onClick={() => { onNavigate('orders'); setShowMobileMenu(false); }}
                className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
              >
                My Orders
              </button>
            )}
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => { onNavigate(`category-${category}`); setShowMobileMenu(false); }}
                className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
              >
                {category}
              </button>
            ))}
            {user ? (
              <button
                onClick={handleSignOut}
                className="block w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100 rounded"
              >
                Sign Out
              </button>
            ) : (
              <button
                onClick={() => { onNavigate('auth'); setShowMobileMenu(false); }}
                className="block w-full text-left px-4 py-2 text-blue-600 hover:bg-gray-100 rounded"
              >
                Sign In
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
