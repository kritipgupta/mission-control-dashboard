import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ApodPage } from './pages/ApodPage';
import { MarsRoverPage } from './pages/MarsRoverPage';
import { NeoPage } from './pages/NeoPage';
import { FavoritesPage } from './pages/FavoritesPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<ApodPage />} />
          <Route path="/rover" element={<MarsRoverPage />} />
          <Route path="/neo" element={<NeoPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
