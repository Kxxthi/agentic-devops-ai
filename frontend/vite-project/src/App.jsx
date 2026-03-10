import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './components/Toast';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Pipelines from './pages/Pipelines';
import Failures from './pages/Failures';
import Analytics from './pages/Analytics';
import Automations from './pages/Automations';
import Assistant from './pages/Assistant';
import Settings from './pages/Settings';

function App() {
  return (
    <ToastProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/overview" element={<Dashboard />} />
            <Route path="/pipelines" element={<Pipelines />} />
            <Route path="/failures" element={<Failures />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/automations" element={<Automations />} />
            <Route path="/assistant" element={<Assistant />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </Layout>
      </Router>
    </ToastProvider>
  );
}

export default App;
