import { MotionConfig } from 'framer-motion';
import { CVPage } from '@/pages/CVPage';
import { ThemeProvider } from '@/hooks/useTheme';
import { ProfileProvider } from '@/contexts/ProfileContext';
import { useReducedMotionPreference } from '@/utils/motionPreference';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@/styles/tokens.css';
import '@/styles/globals.css';
import '@/styles/components.css';
import '@/styles/sections.css';
import '@/styles/modal.css';
import '@/styles/animations.css';
import '@/styles/responsive.css';

function App() {
  const reducedMotion = useReducedMotionPreference();

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
      <ThemeProvider>
        <ProfileProvider>
          <CVPage />
        </ProfileProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
