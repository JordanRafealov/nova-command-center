import Background from './components/Background.jsx';
import Nav from './components/Nav.jsx';
import Hero from './components/Hero.jsx';
import Kpis from './components/Kpis.jsx';
import Dashboard from './components/Dashboard.jsx';
import Bento from './components/Bento.jsx';
import Pricing from './components/Pricing.jsx';
import Faq from './components/Faq.jsx';
import Cta from './components/Cta.jsx';
import Footer from './components/Footer.jsx';
import { LiveProvider } from './lib/live.jsx';

export default function App() {
  return (
    <LiveProvider>
      <Background />
      <Nav />
      <main>
        <Hero />
        <Kpis />
        <Dashboard />
        <Bento />
        <Pricing />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </LiveProvider>
  );
}
