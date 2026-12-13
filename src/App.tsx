import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ToastProvider } from './hooks/useToast';
import { BookDetail } from './pages/BookDetail';
import { BookForm } from './pages/BookForm';
import { Dictionary } from './pages/Dictionary';
import { Library } from './pages/Library';
import { Scan } from './pages/Scan';
import { Settings } from './pages/Settings';
import { Words } from './pages/Words';

export function App() {
  return (
    <ToastProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Library />} />
            <Route path="/book/new" element={<BookForm />} />
            <Route path="/book/:id/edit" element={<BookForm />} />
            <Route path="/book/:id" element={<BookDetail />} />
            <Route path="/dictionary" element={<Dictionary />} />
            <Route path="/scan" element={<Scan />} />
            <Route path="/words" element={<Words />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </ToastProvider>
  );
}

export default App;
