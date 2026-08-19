import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import './index.css';

// Guard against external browser extension injection errors (e.g. MetaMask, Phantom, Grammarly)
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    const msg = typeof reason === 'string' ? reason : reason?.message || '';
    if (
      msg.includes('MetaMask') ||
      msg.includes('ethereum') ||
      msg.includes('solana') ||
      msg.includes('Extension') ||
      msg.includes('chrome-extension') ||
      msg.includes('moz-extension')
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
      console.info('[RouteWise] Suppressed non-application browser extension rejection:', msg);
    }
  });

  window.addEventListener('error', (event) => {
    const msg = event.message || '';
    if (
      msg.includes('MetaMask') ||
      msg.includes('ethereum') ||
      msg.includes('solana') ||
      msg.includes('Extension')
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
      console.info('[RouteWise] Suppressed non-application browser extension error:', msg);
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
