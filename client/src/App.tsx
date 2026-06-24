import Home from './pages/home';
import StyleGuide from './pages/styleguide';

function App() {
  // Lightweight routing: no router is installed, so resolve the page from the
  // URL. `/styleguide` (or `#styleguide`) renders the design-system reference.
  const path = window.location.pathname.replace(/\/+$/, '');
  const isStyleGuide =
    path.endsWith('/styleguide') || window.location.hash === '#styleguide';

  return isStyleGuide ? <StyleGuide /> : <Home />;
}

export default App;
