// src/App.tsx
import { AppRoutes } from './routes';
import { ToastViewport } from '@components/toast/ToastViewport';

function App() {
  return (
    <>
      <AppRoutes />
      <ToastViewport />
    </>
  );
}

export default App;

