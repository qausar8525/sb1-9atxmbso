import { MapPin, Phone, Mail, MessageCircle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-gray-900 text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-bold mb-4">Winstrends</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Trend setting styles for everyone. Your one-stop shop for premium fashion and accessories in Ghana.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4">Contact Us</h3>
            <div className="space-y-3 text-sm">
              <a href="tel:+233597420184" className="flex items-center text-gray-400 hover:text-white transition-colors">
                <Phone className="w-4 h-4 mr-2" />
                +233 597 420 184
              </a>
              <a href="tel:+233263676160" className="flex items-center text-gray-400 hover:text-white transition-colors">
                <Phone className="w-4 h-4 mr-2" />
                +233 263 676 160
              </a>
              <a
                href="https://wa.me/233597420184"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center text-gray-400 hover:text-white transition-colors"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                WhatsApp
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4">Store Location</h3>
            <div className="text-gray-400 text-sm space-y-2">
              <div className="flex items-start">
                <MapPin className="w-4 h-4 mr-2 mt-1 flex-shrink-0" />
                <span>Kumasi-Bohyen Opposite Nayas</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4">Categories</h3>
            <div className="space-y-2 text-sm text-gray-400">
              <div>Heels</div>
              <div>Bags</div>
              <div>Sneakers</div>
              <div>Men Slippers</div>
              <div>Men Shoes</div>
              <div>Ladies Dresses</div>
              <div>Men's Outfit</div>
              <div>Perfumes</div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} Winstrends. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
