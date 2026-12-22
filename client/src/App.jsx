import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import HomePage from "./pages/HomePage.jsx";
import CarsPage from "./pages/CarsPage.jsx";
import CarDetailsPage from "./pages/CarDetailsPage.jsx";
import CarFormPage from "./pages/CarFormPage.jsx";
import BrandsPage from "./pages/BrandsPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import MyCarsPage from "./pages/MyCarsPage.jsx";
import { AuthProvider, RequireAuth } from "./auth.jsx";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <main className="main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/cars" element={<CarsPage />} />
            <Route path="/cars/new" element={<RequireAuth><CarFormPage /></RequireAuth>} />
            <Route path="/my-cars" element={<RequireAuth><MyCarsPage /></RequireAuth>} />
            <Route path="/cars/:id" element={<CarDetailsPage />} />
            <Route path="/cars/:id/edit" element={<RequireAuth><CarFormPage /></RequireAuth>} />
            <Route path="/brands" element={<BrandsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
        <Footer />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
