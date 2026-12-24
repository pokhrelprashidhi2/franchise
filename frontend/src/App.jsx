
import Home from './Home.jsx';
import Dashboard from './Dashboard.jsx';
import Login from './Login.jsx';
import Register from './Register.jsx';
import Apply from './Apply.jsx';
import Admin from './Admin.jsx';

function App() {
  const path = window.location.pathname;

  switch (path) {
    case '/':
      return <Home />;
    case '/login':
      return <Login />;
    case '/register':
      return <Register />;
    case '/dashboard':
      return <Dashboard />;
    case '/apply':
      return <Apply />;
    case '/admin-dashboard':
      return <Admin />;
    default:
      return <Home />;
  }
}

export default App;
