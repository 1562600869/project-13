import React, { useState } from 'react';
import { CountrySelector, Country } from './CountrySelector';

const App: React.FC = () => {
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: 20,
    }}>
      <div style={{
        background: '#fff',
        borderRadius: 16,
        padding: '40px 48px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        maxWidth: 420,
        width: '100%',
      }}>
        <h1 style={{
          margin: '0 0 8px',
          fontSize: 24,
          fontWeight: 700,
          color: '#1d2939',
        }}>
          Country Selector
        </h1>
        <p style={{
          margin: '0 0 24px',
          fontSize: 14,
          color: '#667085',
        }}>
          Search and select a country from the list
        </p>

        <CountrySelector
          onSelect={(country) => setSelectedCountry(country)}
          placeholder="Choose a country..."
        />

        {selectedCountry && (
          <div style={{
            marginTop: 24,
            padding: '16px',
            background: '#f9fafb',
            borderRadius: 10,
            border: '1px solid #e4e7ec',
          }}>
            <div style={{ fontSize: 13, color: '#667085', marginBottom: 8, fontWeight: 500 }}>
              Selected Country
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 36 }}>{selectedCountry.flag}</span>
              <div>
                <div style={{ fontSize: 16, fontWeight: 600, color: '#1d2939' }}>
                  {selectedCountry.name}
                </div>
                <div style={{ fontSize: 13, color: '#98a2b3' }}>
                  Code: {selectedCountry.code}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
