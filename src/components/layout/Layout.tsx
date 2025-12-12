import { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

interface LayoutProps {
  children: ReactNode;
  hideNavbar?: boolean;
}

export function Layout({ children, hideNavbar = false }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      {!hideNavbar && <Navbar />}
      <main className={`flex-1 ${!hideNavbar ? 'pt-16 lg:pt-20' : ''}`}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
