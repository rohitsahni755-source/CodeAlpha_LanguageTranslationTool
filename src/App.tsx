import Background from './components/Background';
import Header from './components/Header';
import TranslatorPanel from './components/TranslatorPanel';
import Footer from './components/Footer';
import { useTheme } from './hooks/useTheme';

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="relative min-h-screen flex flex-col">
      <Background theme={theme} />
      <div className="relative z-10 flex-1 flex flex-col">
        <Header theme={theme} toggleTheme={toggleTheme} />
        <main className="flex-1">
          <TranslatorPanel theme={theme} />
        </main>
        <Footer theme={theme} />
      </div>
    </div>
  );
}
