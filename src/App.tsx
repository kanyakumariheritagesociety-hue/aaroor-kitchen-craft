import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navbar from "@/components/Navbar";
import ScrollToTop from "@/components/ScrollToTop";
import CookingLoader from "@/components/CookingLoader";
import Footer from "@/components/Footer";
import Index from "./pages/Index";
import Products from "./pages/Products";
import Sauce from "./pages/Sauce";
import Concept from "./pages/Concept";
import Export from "./pages/Export";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Brochure from "./pages/Brochure";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

interface AppShellProps {
  /** Wraps the pages in the browser's router, or in the build-time one. */
  children: (app: ReactNode) => ReactNode;
  helmetContext?: object;
}

export const AppShell = ({ children, helmetContext }: AppShellProps) => (
  <HelmetProvider context={helmetContext}>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      {children(
        <>
        <ScrollToTop />
        <CookingLoader />
        <Navbar />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<Sauce />} />
          <Route path="/concept" element={<Concept />} />
          <Route path="/export" element={<Export />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/brochure" element={<Brochure />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
        </>
      )}
    </TooltipProvider>
  </QueryClientProvider>
  </HelmetProvider>
);

const App = () => <AppShell>{(app) => <BrowserRouter>{app}</BrowserRouter>}</AppShell>;

export default App;
