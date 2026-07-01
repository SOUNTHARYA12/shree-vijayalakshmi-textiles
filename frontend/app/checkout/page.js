'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useCartStore, useAuthStore } from '../../lib/store';
import { orderAPI, paymentAPI, userAPI, formatPrice } from '../../lib/api';
import toast from 'react-hot-toast';

const PAYMENT_METHODS = [
  { id: 'razorpay', label: 'Razorpay (Cards / UPI / NetBanking)', icon: '💳' },
  { id: 'cod', label: 'Cash on Delivery', icon: '💵' },
];

export default function CheckoutPage() {
  const { items, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const router = useRouter();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [couponCode, setCouponCode] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [placing, setPlacing] = useState(false);

  const [newAddress, setNewAddress] = useState({
    name: user?.name || '', mobile: '', addressLine1: '', addressLine2: '',
    city: '', state: '', pincode: '', landmark: '', type: 'Home', isDefault: false
  });

  useEffect(() => {
    if (!user) { router.push('/auth/login?redirect=/checkout'); return; }
    if (items.length === 0) { router.push('/cart'); return; }
    userAPI.getAddresses().then(r => {
      setAddresses(r.data.addresses);
      const def = r.data.addresses.find(a => a.isDefault) || r.data.addresses[0];
      if (def) setSelectedAddress(def);
    });
  }, [user, items]);

  const subtotal = items.reduce((sum, item) => {
    const price = item.product?.price || item.price;
    return sum + price * item.quantity;
  }, 0);
  const shipping = subtotal > 999 ? 0 : 99;
  const tax = Math.round(subtotal * 0.05);
  const couponDiscount = couponData?.discount || 0;
  const total = subtotal + shipping + tax - couponDiscount;

  const handleAddAddress = async () => {
    try {
      const { data } = await userAPI.addAddress(newAddress);
      setAddresses(data.addresses);
      setSelectedAddress(data.addresses[data.addresses.length - 1]);
      setShowAddForm(false);
      toast.success('Address saved');
    } catch {
      toast.error('Failed to save address');
    }
  };

  const handleApplyCoupon = async () => {
    try {
      const { data } = await paymentAPI.validateCoupon({ code: couponCode, amount: subtotal });
      setCouponData(data);
      toast.success(`Coupon applied! Save ${formatPrice(data.discount)}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    }
  };

  const loadRazorpay = () => new Promise(resolve => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { toast.error('Please select a delivery address'); return; }
    setPlacing(true);

    try {
      const orderPayload = {
        items: items.map(i => ({ product: i.product._id || i.product, quantity: i.quantity })),
        shippingAddress: selectedAddress,
        payment: { method: paymentMethod },
        couponCode: couponData?.coupon?.code || '',
      };

      const { data: orderData } = await orderAPI.create(orderPayload);
      const order = orderData.order;

      if (paymentMethod === 'cod') {
        clearCart();
        toast.success('Order placed successfully!');
        router.push(`/orders/${order._id}?success=true`);
        return;
      }

      // Razorpay flow
      const loaded = await loadRazorpay();
      if (!loaded) { toast.error('Payment gateway failed to load'); return; }

      const { data: rpData } = await paymentAPI.createRazorpay({ amount: total, orderId: order._id });

      const options = {
        key: rpData.key,
        amount: rpData.amount,
        currency: 'INR',
        name: 'Shree Vijayalakshmi Textiles',
        description: `Order #${order.orderNumber}`,
        order_id: rpData.razorpayOrderId,
        prefill: { name: user.name, email: user.email, contact: user.mobile },
        theme: { color: '#7B1C2E' },
        handler: async (response) => {
          try {
            await paymentAPI.verifyRazorpay({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              orderId: order._id,
            });
            clearCart();
            toast.success('Payment successful! Order confirmed.');
            router.push(`/orders/${order._id}?success=true`);
          } catch {
            toast.error('Payment verification failed. Contact support.');
          }
        },
        modal: { ondismiss: () => toast.error('Payment cancelled') }
      };

      new window.Razorpay(options).open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-serif font-bold text-maroon-800 mb-8">Checkout</h1>

        {/* Steps */}
        <div className="flex items-center gap-3 mb-8 text-sm">
          {['Cart', 'Address', 'Payment', 'Confirm'].map((step, i) => (
            <div key={step} className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${i <= 1 ? 'bg-maroon-800 text-white' : 'bg-gray-200 text-gray-500'}`}>{i + 1}</div>
              <span className={i <= 1 ? 'text-maroon-800 font-medium' : 'text-gray-400'}>{step}</span>
              {i < 3 && <span className="text-gray-300">→</span>}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Address + Payment */}
          <div className="lg:col-span-2 space-y-6">
            {/* Delivery Address */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-serif font-bold text-maroon-800 text-xl mb-5">Delivery Address</h2>

              <div className="space-y-3 mb-4">
                {addresses.map(addr => (
                  <label key={addr._id} className={`flex gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    selectedAddress?._id === addr._id ? 'border-maroon-800 bg-maroon-50' : 'border-gray-200 hover:border-maroon-200'
                  }`}>
                    <input type="radio" name="address" value={addr._id} checked={selectedAddress?._id === addr._id}
                      onChange={() => setSelectedAddress(addr)} className="mt-1 accent-maroon-800" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-800">{addr.name}</span>
                        <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full text-gray-500">{addr.type}</span>
                        {addr.isDefault && <span className="text-xs bg-maroon-100 px-2 py-0.5 rounded-full text-maroon-700">Default</span>}
                      </div>
                      <p className="text-sm text-gray-600">{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}</p>
                      <p className="text-sm text-gray-600">{addr.city}, {addr.state} - {addr.pincode}</p>
                      <p className="text-sm text-gray-500 mt-0.5">📞 {addr.mobile}</p>
                    </div>
                  </label>
                ))}
              </div>

              <button onClick={() => setShowAddForm(!showAddForm)} className="text-maroon-800 font-medium text-sm flex items-center gap-1 hover:gap-2 transition-all">
                <span className="text-xl">+</span> {showAddForm ? 'Cancel' : 'Add New Address'}
              </button>

              {showAddForm && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mt-5 grid grid-cols-2 gap-4 p-5 bg-gray-50 rounded-xl border border-gray-200">
                  {[
                    { key: 'name', placeholder: 'Full Name', span: 1 },
                    { key: 'mobile', placeholder: 'Mobile Number', span: 1 },
                    { key: 'addressLine1', placeholder: 'Address Line 1', span: 2 },
                    { key: 'addressLine2', placeholder: 'Address Line 2 (optional)', span: 2 },
                    { key: 'city', placeholder: 'City', span: 1 },
                    { key: 'state', placeholder: 'State', span: 1 },
                    { key: 'pincode', placeholder: 'Pincode', span: 1 },
                    { key: 'landmark', placeholder: 'Landmark (optional)', span: 1 },
                  ].map(f => (
                    <input key={f.key} placeholder={f.placeholder}
                      value={newAddress[f.key]}
                      onChange={e => setNewAddress(a => ({ ...a, [f.key]: e.target.value }))}
                      className={`input-field text-sm ${f.span === 2 ? 'col-span-2' : ''}`}
                    />
                  ))}
                  <div className="col-span-2 flex items-center gap-4">
                    <label className="text-sm text-gray-600 font-medium">Type:</label>
                    {['Home', 'Work', 'Other'].map(t => (
                      <label key={t} className="flex items-center gap-1 cursor-pointer">
                        <input type="radio" name="addrType" value={t} checked={newAddress.type === t} onChange={() => setNewAddress(a => ({ ...a, type: t }))} className="accent-maroon-800" />
                        <span className="text-sm">{t}</span>
                      </label>
                    ))}
                    <label className="ml-auto flex items-center gap-1 cursor-pointer">
                      <input type="checkbox" checked={newAddress.isDefault} onChange={e => setNewAddress(a => ({ ...a, isDefault: e.target.checked }))} className="accent-maroon-800" />
                      <span className="text-sm">Set as default</span>
                    </label>
                  </div>
                  <button onClick={handleAddAddress} className="col-span-2 btn-primary">Save Address</button>
                </motion.div>
              )}
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
              <h2 className="font-serif font-bold text-maroon-800 text-xl mb-5">Payment Method</h2>
              <div className="space-y-3">
                {PAYMENT_METHODS.map(pm => (
                  <label key={pm.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    paymentMethod === pm.id ? 'border-maroon-800 bg-maroon-50' : 'border-gray-200 hover:border-maroon-200'
                  }`}>
                    <input type="radio" name="payment" value={pm.id} checked={paymentMethod === pm.id}
                      onChange={() => setPaymentMethod(pm.id)} className="accent-maroon-800" />
                    <span className="text-xl">{pm.icon}</span>
                    <span className="font-medium text-gray-800 text-sm">{pm.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 sticky top-24">
              <h2 className="font-serif font-bold text-maroon-800 text-xl mb-5">Order Summary</h2>

              <div className="space-y-3 max-h-52 overflow-y-auto mb-5">
                {items.map(item => {
                  const p = item.product || {};
                  return (
                    <div key={p._id} className="flex gap-3 items-center">
                      <img src={p.images?.[0]?.url || ''} alt={p.name} className="w-12 h-14 object-cover rounded-lg flex-shrink-0 bg-gray-100" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-800 line-clamp-1">{p.name}</p>
                        <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                      </div>
                      <span className="text-sm font-semibold text-maroon-800">{formatPrice((p.price || item.price) * item.quantity)}</span>
                    </div>
                  );
                })}
              </div>

              {/* Coupon */}
              <div className="flex gap-2 mb-5">
                <input value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Coupon code" className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-maroon-800" />
                <button onClick={handleApplyCoupon} className="bg-maroon-800 text-white px-3 py-2 rounded-lg text-xs font-medium hover:bg-maroon-700">Apply</button>
              </div>

              <div className="space-y-2 text-sm border-t border-gray-100 pt-4 mb-4">
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                <div className="flex justify-between text-gray-600"><span>Shipping</span><span className={shipping === 0 ? 'text-green-600' : ''}>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
                <div className="flex justify-between text-gray-600"><span>GST (5%)</span><span>{formatPrice(tax)}</span></div>
                {couponDiscount > 0 && <div className="flex justify-between text-green-600 font-medium"><span>Coupon Discount</span><span>−{formatPrice(couponDiscount)}</span></div>}
              </div>

              <div className="flex justify-between font-bold text-lg mb-6 border-t pt-4">
                <span>Total</span>
                <span className="text-maroon-800">{formatPrice(total)}</span>
              </div>

              <button onClick={handlePlaceOrder} disabled={placing || !selectedAddress}
                className="btn-primary w-full text-base disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {placing ? 'Processing...' : paymentMethod === 'cod' ? 'Place Order' : `Pay ${formatPrice(total)}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
