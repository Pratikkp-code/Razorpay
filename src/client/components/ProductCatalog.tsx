import React, { useState, useEffect } from 'react';
import { Product, GateResult } from '../../types/index.js';
import { fetchCatalog, executeOrderGate } from '../services/api.js';
import { ShoppingBag, AlertTriangle, ShieldCheck, CheckCircle2, Lock } from 'lucide-react';

interface ProductCatalogProps {
  onGateEvaluated: (result: GateResult) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({ onGateEvaluated }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    fetchCatalog().then((data) => setProducts(data.products));
  }, []);

  const handleInstantBuy = async (product: Product) => {
    setLoadingId(product.id);
    try {
      const intent = {
        item_id: product.id,
        item_name: product.name,
        category: product.category,
        quantity: 1,
        unit_price: product.price,
        total_amount: product.price,
        currency: 'INR',
        user_confirmed: true, // Direct buy clicks explicitly authorize
      };

      const result = await executeOrderGate(intent);
      onGateEvaluated(result);
    } catch (err) {
      console.error('Instant buy failed:', err);
    } finally {
      setLoadingId(null);
    }
  };

  const filteredProducts = products.filter((p) => {
    if (selectedCategory === 'ALL') return true;
    if (selectedCategory === 'FAILURE_TESTS') return p.price > 5000 || p.stock === 0 || p.isRestricted;
    return p.category === selectedCategory;
  });

  return (
    <div className="glass-panel" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '20px' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingBag size={22} color="#00c7e6" /> Merchant Product Catalog
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Select items to test Guardrail Gate evaluation (includes injected deliberate failure test cases).
          </p>
        </div>

        {/* Category Filters */}
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {['ALL', 'electronics', 'software', 'books', 'office_supplies', 'cloud_services', 'FAILURE_TESTS'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{
                background: selectedCategory === cat ? 'rgba(12, 102, 228, 0.4)' : 'rgba(255,255,255,0.05)',
                color: selectedCategory === cat ? '#fff' : 'var(--text-muted)',
                border: selectedCategory === cat ? '1px solid rgba(12, 102, 228, 0.6)' : '1px solid transparent',
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
                textTransform: 'uppercase',
              }}
            >
              {cat.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '18px',
        }}
      >
        {filteredProducts.map((prod) => {
          const isOverCap = prod.price > 5000;
          const isOutOfStock = prod.stock === 0;
          const isRestricted = prod.isRestricted;
          const isFailureItem = isOverCap || isOutOfStock || isRestricted;

          return (
            <div
              key={prod.id}
              className="glass-panel glass-panel-interactive"
              style={{
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: isFailureItem ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid var(--bg-card-border)',
              }}
            >
              <div>
                <div style={{ position: 'relative', height: '150px', borderRadius: '8px', overflow: 'hidden', marginBottom: '12px' }}>
                  <img
                    src={prod.imageUrl}
                    alt={prod.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  {prod.badge && (
                    <span
                      style={{
                        position: 'absolute',
                        top: '8px',
                        left: '8px',
                        background: isFailureItem ? 'rgba(239, 68, 68, 0.9)' : 'rgba(12, 102, 228, 0.9)',
                        color: '#fff',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        padding: '3px 8px',
                        borderRadius: '4px',
                      }}
                    >
                      {prod.badge}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff' }}>{prod.name}</h4>
                </div>

                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '12px', minHeight: '36px' }}>
                  {prod.description}
                </p>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block' }}>Category: {prod.category}</span>
                    <span className="mono" style={{ fontSize: '1.1rem', fontWeight: 700, color: isOverCap ? '#f87171' : '#34d399' }}>
                      ₹{prod.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <span className="mono" style={{ fontSize: '0.75rem', color: isOutOfStock ? '#f87171' : 'var(--text-muted)' }}>
                    Stock: {prod.stock}
                  </span>
                </div>

                <button
                  onClick={() => handleInstantBuy(prod)}
                  disabled={loadingId === prod.id}
                  style={{
                    width: '100%',
                    background: isFailureItem
                      ? 'rgba(239, 68, 68, 0.2)'
                      : 'linear-gradient(135deg, #0c66e4 0%, #00c7e6 100%)',
                    border: isFailureItem ? '1px solid rgba(239, 68, 68, 0.5)' : 'none',
                    color: isFailureItem ? '#fca5a5' : '#fff',
                    padding: '10px',
                    borderRadius: '8px',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: loadingId === prod.id ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  {isFailureItem ? <AlertTriangle size={15} /> : <Lock size={15} />}
                  {loadingId === prod.id
                    ? 'Evaluating Gate...'
                    : isOverCap
                    ? 'Test Buy (> ₹5k Cap)'
                    : isOutOfStock
                    ? 'Test Buy (Out of Stock)'
                    : isRestricted
                    ? 'Test Buy (Restricted)'
                    : 'Buy & Run Guardrail Gate'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
