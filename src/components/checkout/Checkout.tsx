import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { CreditCard, Smartphone, Building, MessageCircle, CheckCircle } from 'lucide-react';

interface CheckoutProps {
  onNavigate: (page: string) => void;
  onUpdateCartCount: (count: number) => void;
}

interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    base_price: number;
    wholesale_min: number;
    wholesale_max: number;
    wholesale_price: number | null;
    biglots_min: number;
    biglots_price: number | null;
    discount_percentage: number;
  };
}

export function Checkout({ onNavigate, onUpdateCartCount }: CheckoutProps) {
  const { user, profile } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const [formData, setFormData] = useState({
    customerName: profile?.full_name || '',
    customerPhone: profile?.phone || '',
    customerEmail: user?.email || '',
    customerLocation: profile?.location || '',
    deliveryNote: '',
    customizeInstruction: '',
    shortNote: '',
    paymentMethod: '' as 'visa' | 'mtn_momo' | 'bank' | 'whatsapp' | '',
  });

  const [siteSettings, setSiteSettings] = useState({
    deliveryFee: 0,
    vatPercentage: 0,
    taxPercentage: 0,
    whatsappNumber: '+233597420184',
    mtnMomoNumber: '0597420184',
    mtnMomoName: 'A-Winstrends Ventures',
    bankName: 'Ecobank',
    bankAccountNumber: '1441002681927',
    bankAccountName: 'Alice Frimpong',
  });

  useEffect(() => {
    loadCart();
    loadSiteSettings();
  }, []);

  const loadCart = async () => {
    try {
      const { data, error } = await supabase
        .from('cart')
        .select(`
          *,
          product:products(
            id,
            name,
            base_price,
            wholesale_min,
            wholesale_max,
            wholesale_price,
            biglots_min,
            biglots_price,
            discount_percentage
          )
        `)
        .eq('user_id', user!.id);

      if (error) throw error;
      setCartItems(data || []);
    } catch (error) {
      console.error('Error loading cart:', error);
    }
  };

  const loadSiteSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('key, value');

      if (error) throw error;

      const settings: Record<string, string> = {};
      data?.forEach(setting => {
        settings[setting.key] = setting.value;
      });

      setSiteSettings({
        deliveryFee: parseFloat(settings['delivery_fee'] || '0'),
        vatPercentage: parseFloat(settings['vat_percentage'] || '0'),
        taxPercentage: parseFloat(settings['tax_percentage'] || '0'),
        whatsappNumber: settings['whatsapp_number'] || '+233597420184',
        mtnMomoNumber: settings['mtn_momo_number'] || '0597420184',
        mtnMomoName: settings['mtn_momo_name'] || 'A-Winstrends Ventures',
        bankName: settings['bank_name'] || 'Ecobank',
        bankAccountNumber: settings['bank_account_number'] || '1441002681927',
        bankAccountName: settings['bank_account_name'] || 'Alice Frimpong',
      });
    } catch (error) {
      console.error('Error loading site settings:', error);
    }
  };

  const calculatePrice = (item: CartItem) => {
    const { base_price, wholesale_min, wholesale_max, wholesale_price, biglots_min, biglots_price, discount_percentage } = item.product;
    let price = base_price;

    if (item.quantity >= biglots_min && biglots_price) {
      price = biglots_price;
    } else if (item.quantity >= wholesale_min && item.quantity <= wholesale_max && wholesale_price) {
      price = wholesale_price;
    }

    return price * (1 - discount_percentage / 100);
  };

  const subtotal = cartItems.reduce((sum, item) => {
    return sum + calculatePrice(item) * item.quantity;
  }, 0);

  const vat = subtotal * (siteSettings.vatPercentage / 100);
  const tax = subtotal * (siteSettings.taxPercentage / 100);
  const total = subtotal + siteSettings.deliveryFee + vat + tax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const orderNumber = `WIN-${Date.now()}`;

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([
          {
            user_id: user!.id,
            order_number: orderNumber,
            customer_name: formData.customerName,
            customer_phone: formData.customerPhone,
            customer_email: formData.customerEmail,
            customer_location: formData.customerLocation,
            delivery_note: formData.deliveryNote,
            customize_instruction: formData.customizeInstruction,
            short_note: formData.shortNote,
            subtotal,
            delivery_fee: siteSettings.deliveryFee,
            vat,
            tax,
            discount: 0,
            total_amount: total,
            payment_method: formData.paymentMethod,
            payment_status: 'pending',
            order_status: 'pending',
          },
        ])
        .select()
        .single();

      if (orderError) throw orderError;

      const orderItems = cartItems.map((item) => ({
        order_id: order.id,
        product_id: item.product_id,
        product_name: item.product.name,
        quantity: item.quantity,
        unit_price: calculatePrice(item),
        total_price: calculatePrice(item) * item.quantity,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      for (const item of cartItems) {
        const { error: stockError } = await supabase
          .from('products')
          .update({
            stock_quantity: item.product.id,
          })
          .eq('id', item.product_id);

        if (stockError) console.error('Error updating stock:', stockError);
      }

      const { error: clearCartError } = await supabase
        .from('cart')
        .delete()
        .eq('user_id', user!.id);

      if (clearCartError) throw clearCartError;

      setOrderPlaced(true);
      onUpdateCartCount(0);
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Order Placed Successfully!</h2>
          <p className="text-gray-600 mb-6">
            Thank you for your order. We will contact you shortly to confirm your purchase.
          </p>
          {formData.paymentMethod === 'whatsapp' && (
            <a
              href={`https://wa.me/${siteSettings.whatsappNumber.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors mb-4"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Continue to WhatsApp
            </a>
          )}
          <div className="mt-6">
            <button
              onClick={() => onNavigate('orders')}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors mr-4"
            >
              View My Orders
            </button>
            <button
              onClick={() => onNavigate('home')}
              className="bg-gray-200 text-gray-700 px-8 py-3 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
          <button
            onClick={() => onNavigate('home')}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Customer Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.customerPhone}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.customerEmail}
                  onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Delivery Location *
                </label>
                <input
                  type="text"
                  required
                  value={formData.customerLocation}
                  onChange={(e) => setFormData({ ...formData, customerLocation: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your delivery address"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Additional Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Delivery Note
                </label>
                <textarea
                  value={formData.deliveryNote}
                  onChange={(e) => setFormData({ ...formData, deliveryNote: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={2}
                  placeholder="Any special delivery instructions"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Customize Instruction
                </label>
                <textarea
                  value={formData.customizeInstruction}
                  onChange={(e) => setFormData({ ...formData, customizeInstruction: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={2}
                  placeholder="Any customization requests"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Short Note
                </label>
                <textarea
                  value={formData.shortNote}
                  onChange={(e) => setFormData({ ...formData, shortNote: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={2}
                  placeholder="Additional notes"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Payment Method *</h2>
            <div className="space-y-3">
              <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="visa"
                  required
                  checked={formData.paymentMethod === 'visa'}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as any })}
                  className="w-4 h-4 text-blue-600"
                />
                <CreditCard className="w-5 h-5 ml-3 mr-2 text-gray-600" />
                <span className="font-medium">Visa Card</span>
              </label>

              <label className="flex items-start p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="mtn_momo"
                  required
                  checked={formData.paymentMethod === 'mtn_momo'}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as any })}
                  className="w-4 h-4 text-blue-600 mt-1"
                />
                <div className="ml-3">
                  <div className="flex items-center">
                    <Smartphone className="w-5 h-5 mr-2 text-gray-600" />
                    <span className="font-medium">MTN Mobile Money</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {siteSettings.mtnMomoNumber} - {siteSettings.mtnMomoName}
                  </p>
                </div>
              </label>

              <label className="flex items-start p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="bank"
                  required
                  checked={formData.paymentMethod === 'bank'}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as any })}
                  className="w-4 h-4 text-blue-600 mt-1"
                />
                <div className="ml-3">
                  <div className="flex items-center">
                    <Building className="w-5 h-5 mr-2 text-gray-600" />
                    <span className="font-medium">Bank Transfer</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {siteSettings.bankName} - {siteSettings.bankAccountNumber}<br />
                    {siteSettings.bankAccountName}
                  </p>
                </div>
              </label>

              <label className="flex items-center p-4 border-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="whatsapp"
                  required
                  checked={formData.paymentMethod === 'whatsapp'}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as any })}
                  className="w-4 h-4 text-blue-600"
                />
                <MessageCircle className="w-5 h-5 ml-3 mr-2 text-gray-600" />
                <span className="font-medium">WhatsApp Payment Query</span>
              </label>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Order Summary</h2>

            <div className="space-y-2 mb-4">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {item.product.name} x{item.quantity}
                  </span>
                  <span className="font-medium">
                    GHC {(calculatePrice(item) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-4 border-t">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-semibold">GHC {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Delivery Fee</span>
                <span className="font-semibold">GHC {siteSettings.deliveryFee.toFixed(2)}</span>
              </div>
              {siteSettings.vatPercentage > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">VAT ({siteSettings.vatPercentage}%)</span>
                  <span className="font-semibold">GHC {vat.toFixed(2)}</span>
                </div>
              )}
              {siteSettings.taxPercentage > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax ({siteSettings.taxPercentage}%)</span>
                  <span className="font-semibold">GHC {tax.toFixed(2)}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between text-lg font-bold pt-4 border-t mt-4">
              <span>Total</span>
              <span className="text-blue-600">GHC {total.toFixed(2)}</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-6 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400"
            >
              {loading ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
