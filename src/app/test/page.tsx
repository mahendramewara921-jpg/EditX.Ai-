"use client";

export default function TestPage() {
  const testHF = async () => {
    try {
      console.log('[TEST] Starting HuggingFace test...');
      
      const res = await fetch('/api/test-generate');
      const data = await res.json();
      
      console.log('[TEST] Result:', data);
      
      if (data.success) {
        alert('✅ HuggingFace working! Check console for details.');
      } else {
        alert(`❌ Error: ${data.error}`);
      }
    } catch (err) {
      console.error('[TEST] Failed:', err);
      alert(`❌ Network error: ${err}`);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>HuggingFace API Test</h1>
      <button 
        onClick={testHF}
        style={{ 
          padding: '10px 20px', 
          fontSize: '16px', 
          backgroundColor: '#007bff', 
          color: 'white', 
          border: 'none', 
          borderRadius: '5px',
          cursor: 'pointer'
        }}
      >
        🧪 Test HuggingFace API
      </button>
      
      <div style={{ marginTop: '20px', fontSize: '14px', color: '#666' }}>
        <p><strong>Current Key:</strong> hf_vjucN...</p>
        <p><strong>Model:</strong> Animagine-XL-3.1 (Anime)</p>
        <p><strong>Expected:</strong> Should generate sunset image</p>
        <p><strong>Check console for detailed logs</strong></p>
      </div>
    </div>
  );
}