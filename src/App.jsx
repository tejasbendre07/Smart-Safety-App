import { ShieldCheck } from 'lucide-react';
import SOSInterface from './components/SOSInterface';
import { useSafetyAPIs } from './hooks/useSafetyAPIs';

function App() {
  const safetyState = useSafetyAPIs();

  return (
    <>
      <header style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
        <ShieldCheck size={36} color="var(--primary-color)" />
        <h1 style={{ margin: 0, fontSize: '1.75rem' }}>WomenSafety</h1>
      </header>
      
      <main>
        <SOSInterface safetyState={safetyState} />
      </main>

      <footer style={{ marginTop: 'auto', padding: '2rem', opacity: 0.5, fontSize: '0.8rem' }}>
        <p>Aura Safety Ecosystem. Accessible Anywhere. Always Secure.</p>
        <p>Designed for immediate response and ultimate safety.</p>
      </footer>
    </>
  );
}

export default App;
