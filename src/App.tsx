import { Nav } from './components/Nav';
import { Hero } from './components/Hero';
import { Work } from './components/Work';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { Experience } from './components/Experience';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { CaseStudy } from './components/CaseStudy';
import { useReveal } from './hooks/useReveal';
import { useCaseStudy } from './hooks/useCaseStudy';

export const App = () => {
  useReveal();
  const { open, openId, close } = useCaseStudy();

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Work onOpen={open} />
        <About />
        <Skills />
        <Experience />
        <Contact />
      </main>
      <Footer />
      <CaseStudy openId={openId} onClose={close} onOpen={open} />
    </>
  );
};
