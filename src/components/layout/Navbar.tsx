import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Car, Phone, Home, Stethoscope, Wrench, Info, Mail, X, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const navLinks = [
  { name: "Home", path: "/", icon: Home },
  { name: "Diagnosis", path: "/diagnosis", icon: Stethoscope },
  { name: "Issues Database", path: "/issues", icon: Database },
  { name: "Get Mechanic", path: "/mechanic", icon: Wrench },
  { name: "About", path: "/about", icon: Info },
  { name: "Contact", path: "/contact", icon: Mail },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Menu Button & Logo */}
          <div className="flex items-center gap-3">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <button className="p-2 rounded-lg hover:bg-muted transition-colors">
                  <Menu className="w-6 h-6" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-gradient-hero flex items-center justify-center shadow-md">
                      <Car className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <span className="text-xl font-bold">
                      Far<span className="text-primary">Car</span>Fix
                    </span>
                  </SheetTitle>
                </SheetHeader>
                
                <div className="mt-8 flex flex-col gap-2">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setIsOpen(false)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                          location.pathname === link.path
                            ? "text-primary bg-primary/10"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted"
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        {link.name}
                      </Link>
                    );
                  })}
                  
                  <div className="mt-4 pt-4 border-t border-border">
                    <Button variant="emergency" className="w-full" asChild>
                      <Link to="/mechanic" onClick={() => setIsOpen(false)}>
                        <Phone className="w-4 h-4 mr-2" />
                        Emergency Help
                      </Link>
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-hero flex items-center justify-center shadow-md">
                <Car className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold text-foreground">
                Far<span className="text-primary">Car</span>Fix
              </span>
            </Link>
          </div>

          {/* CTA Button - Desktop */}
          <div className="flex items-center gap-3">
            <Button variant="emergency" size="sm" asChild className="hidden sm:flex">
              <Link to="/mechanic" className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                Emergency Help
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}
