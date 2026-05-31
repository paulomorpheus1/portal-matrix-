import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./lib/auth";
import { RequireAuth } from "./components/RequireAuth";
import { Landing } from "./pages/Landing";
import { Login } from "./pages/Login";
import { AdminPanel } from "./pages/AdminPanel";
import { ClientArea } from "./pages/ClientArea";
import { NovoCliente } from "./pages/NovoCliente";
import { PlanoUnna } from "./pages/PlanoUnna";
import { JarvisTerminal } from "./pages/JarvisTerminal";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Públicas */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          {/* Admin - protegido */}
          <Route path="/admin" element={<RequireAuth role="admin"><AdminPanel /></RequireAuth>} />
          <Route path="/jarvis" element={<RequireAuth role="admin"><JarvisTerminal /></RequireAuth>} />
          <Route path="/novo-cliente" element={<RequireAuth role="admin"><NovoCliente /></RequireAuth>} />
          <Route path="/plano/unna" element={<RequireAuth><PlanoUnna /></RequireAuth>} />

          {/* Cliente - protegido, isolado por slug */}
          <Route path="/cliente/:slug" element={<RequireAuth><ClientArea /></RequireAuth>} />

          {/* Fallback */}
          <Route path="*" element={<Landing />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
