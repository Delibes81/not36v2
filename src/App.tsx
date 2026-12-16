import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Hero from './components/sections/Hero';
import Services from './components/sections/Services';
import About from './components/sections/About';
import Team from './components/sections/Team';
import Gallery from './components/sections/Gallery';
import Contact from './components/sections/Contact';
import NotaryCV from './components/pages/NotaryCV';
import PrivacyPolicy from './components/pages/PrivacyPolicy';
import WhatsAppButton from './components/ui/WhatsAppButton';
import LinksPage from './components/pages/LinksPage';

const LINKS_PATHS = ['/enlaces', '/links'];

const HomePage = () => {
  useEffect(() => {
    const handleNavClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'A' && target.getAttribute('href')?.startsWith('#')) {
        e.preventDefault();
        const id = target.getAttribute('href')?.slice(1);
        const element = document.getElementById(id || '');
        if (element) {
          element.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }
      }
    };

    document.addEventListener('click', handleNavClick);
    return () => document.removeEventListener('click', handleNavClick);
  }, []);

  return (
    <>
      <Hero />
      <About />
      <Services />
      <Team />
      <Gallery />
      <Contact />
    </>
  );
};
const Layout = () => {
  const { pathname } = useLocation();

  // Página de enlaces de contacto: pantalla independiente, sin encabezado ni pie
  if (LINKS_PATHS.includes(pathname.replace(/\/$/, ''))) {
    return <LinksPage />;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/notario" element={<NotaryCV />} />
          <Route path="/aviso-de-privacidad" element={<PrivacyPolicy />} />
        </Routes>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

function App() {
  return (
    <Router>
      <Layout />
    </Router>
  );
}

export default App;
