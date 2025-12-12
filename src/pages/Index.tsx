import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Wrench, MapPin, Clock, Shield, Zap, ChevronRight, CheckCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { IssuesDatabase } from "@/components/IssuesDatabase";
import CardNav from "@/components/CardNav";
import heroImage from "@/assets/hero-illustration.png";

const features = [
  {
    icon: Zap,
    title: "Instant Diagnosis",
    description: "Describe your problem and get AI-powered diagnosis within seconds.",
  },
  {
    icon: Wrench,
    title: "Step-by-Step Guides",
    description: "Visual repair guides with images to help you fix common issues yourself.",
  },
  {
    icon: MapPin,
    title: "Real-Time Mechanic",
    description: "Can't fix it? Get a verified mechanic dispatched to your location.",
  },
  {
    icon: Clock,
    title: "24/7 Availability",
    description: "Round-the-clock support for emergencies, wherever you are.",
  },
];

const stats = [
  { value: "50K+", label: "Problems Solved" },
  { value: "98%", label: "Success Rate" },
  { value: "15min", label: "Avg Response" },
  { value: "4.9★", label: "User Rating" },
];

const commonProblems = [
  "Car won't start",
  "Engine overheating",
  "Flat tire",
  "Battery dead",
  "Check engine light",
  "Brakes squeaking",
];

const cardNavItems = [
  {
    label: "Services",
    bgColor: "#3B82F6",
    textColor: "#fff",
    links: [
      { label: "Instant Diagnosis", href: "/diagnosis", ariaLabel: "Go to Diagnosis" },
      { label: "Issues Database", href: "/issues", ariaLabel: "Browse Issues Database" },
      { label: "Get Mechanic", href: "/mechanic", ariaLabel: "Request Mechanic" }
    ]
  },
  {
    label: "About",
    bgColor: "#8B5CF6",
    textColor: "#fff",
    links: [
      { label: "About Us", href: "/about", ariaLabel: "About FarCarFix" },
      { label: "How It Works", href: "/#how-it-works", ariaLabel: "How It Works" }
    ]
  },
  {
    label: "Contact",
    bgColor: "#EC4899",
    textColor: "#fff",
    links: [
      { label: "Contact Us", href: "/contact", ariaLabel: "Contact Us" },
      { label: "Emergency Help", href: "/mechanic", ariaLabel: "Emergency Help" }
    ]
  }
];

export default function Index() {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/diagnosis?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleQuickProblem = (problem: string) => {
    navigate(`/diagnosis?q=${encodeURIComponent(problem)}`);
  };

  return (
    <>
      {/* CardNav - Positioned above Layout */}
      <CardNav
        items={cardNavItems}
        baseColor="#ffffff"
        menuColor="#000000"
        buttonBgColor="#3B82F6"
        buttonTextColor="#ffffff"
      />
      
      <Layout hideNavbar>
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-subtle pt-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
        
        <div className="container mx-auto px-4 py-16 lg:py-24">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <Shield className="w-4 h-4" />
                Trusted by 50,000+ drivers
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-6">
                Your Roadside{" "}
                <span className="text-gradient">Problem Solver</span>
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0">
                Stuck with a car problem? Get instant diagnosis, step-by-step repair guides, and real-time mechanic assistance — all in one place.
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="max-w-xl mx-auto lg:mx-0 mb-6">
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Describe your car problem..."
                      className="w-full h-14 pl-12 pr-4 rounded-2xl border-2 border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all"
                    />
                  </div>
                  <Button type="submit" variant="hero" size="lg" className="h-14 px-8 whitespace-nowrap">
                    Find Solution
                  </Button>
                </div>
              </form>

              {/* Quick Problems */}
              <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                {commonProblems.slice(0, 4).map((problem) => (
                  <button
                    key={problem}
                    onClick={() => handleQuickProblem(problem)}
                    className="px-3 py-1.5 rounded-lg bg-muted text-muted-foreground text-sm hover:bg-primary/10 hover:text-primary transition-all"
                  >
                    {problem}
                  </button>
                ))}
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center lg:justify-start">
                <Button variant="emergency" size="xl" asChild>
                  <Link to="/mechanic">
                    <Phone className="w-5 h-5" />
                    Get Mechanic Now
                  </Link>
                </Button>
              </div>
            </motion.div>

            {/* Hero Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-hero rounded-3xl blur-3xl opacity-20 scale-110" />
                <img
                  src={heroImage}
                  alt="Car breakdown assistance illustration"
                  className="relative rounded-3xl shadow-2xl w-full"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-gradient-hero">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="text-3xl md:text-4xl font-bold text-primary-foreground mb-1">
                  {stat.value}
                </div>
                <div className="text-primary-foreground/70 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              How FarCarFix{" "}
              <span className="text-gradient">Helps You</span>
            </h2>
            <p className="text-muted-foreground text-lg">
              From instant diagnosis to professional mechanic dispatch, we've got you covered every step of the way.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                  <feature.icon className="w-7 h-7 text-primary group-hover:text-primary-foreground transition-colors" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Three Steps to{" "}
              <span className="text-gradient">Get Back on the Road</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: "1", title: "Describe Your Problem", desc: "Type or speak your car issue into our smart search." },
              { step: "2", title: "Get Instant Solution", desc: "Receive AI-powered diagnosis with visual repair guides." },
              { step: "3", title: "Fix or Get Help", desc: "Follow the guide or request a mechanic if needed." },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.15 }}
                viewport={{ once: true }}
                className="relative text-center"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-hero text-primary-foreground text-2xl font-bold flex items-center justify-center mx-auto mb-4 shadow-lg">
                  {item.step}
                </div>
                {index < 2 && (
                  <ChevronRight className="hidden md:block absolute top-8 -right-4 w-8 h-8 text-primary/30" />
                )}
                <h3 className="text-xl font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Issues Database Section */}
      <IssuesDatabase />

      {/* CTA Section */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-hero p-8 md:p-12 lg:p-16 text-center"
          >
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
            
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary-foreground mb-4">
                Stranded Right Now?
              </h2>
              <p className="text-primary-foreground/80 text-lg mb-8">
                Don't wait. Get instant help from our verified mechanics who are ready to assist you 24/7.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="emergency" size="xl" asChild className="bg-destructive hover:bg-destructive/90">
                  <Link to="/mechanic">
                    <Phone className="w-5 h-5" />
                    Get Emergency Help
                  </Link>
                </Button>
                <Button variant="heroOutline" size="xl" asChild>
                  <Link to="/diagnosis">
                    Try Self-Diagnosis First
                  </Link>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
    </>
  );
}
