// Dev-only entry for demo.html (not part of the production build: vite.config.ts only builds index.html).
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import { ToastProvider } from '../components/motion/ToastProvider';
import MotionDemo from './MotionDemo';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <MotionDemo />
    </ToastProvider>
  </StrictMode>,
);
