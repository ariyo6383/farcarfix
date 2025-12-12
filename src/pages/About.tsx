import { motion } from "framer-motion";
import { Shield, Users, Zap, Award, Clock, Heart, CheckCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";

const values = [
  {
    icon: Shield,
    title: "Safety First",
    description: "Your safety is our top priority. We ensure all mechanics are verified and trained.",
  },
  {
    icon: Zap,
    title: "Instant Solutions",
    description: "Get immediate help with our AI-powered diagnosis system available 24/7.",
  },
  {
    icon: Heart,
    title: "Customer Care",
    description: "We treat every breakdown as an emergency because we know how stressful it can be.",
  },
  {
    icon: Award,
    title: "Quality Service",
    description: "Only the best mechanics with proven track records join our network.",
  },
];

const advantages = [
  "AI-powered instant diagnosis",
  "Visual step-by-step repair guides",
  "Verified professional mechanics",
  "Real-time tracking & ETA",
  "Transparent pricing",
  "24/7 emergency support",
  "Nationwide coverage",
  "Satisfaction guaranteed",
];

const stats = [
  { value: "50K+", label: "Drivers Helped" },
  { value: "500+", label: "Verified Mechanics" },
  { value: "98%", label: "Success Rate" },
  { value: "24/7", label: "Availability" },
];

export default function About() {
  return (
    <Layout>
      {/* Hero */}
      <section className="relative py-20 lg:py-28 bg-gradient-subtle overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
        
        <div className="container mx-auto px-4 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Users className="w-4 h-4" />
              About FarCarFix
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-foreground leading-tight mb-6">
              Your Trusted{" "}
              <span className="text-gradient">Road Companion</span>
            </h1>
            
            <p className="text-lg text-muted-foreground leading-relaxed">
              FarCarFix was born from a simple idea: no one should feel helpless when their car breaks down. 
              We combine cutting-edge technology with human expertise to get you back on the road safely and quickly.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                Our <span className="text-gradient">Mission</span>
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed mb-6">
                We're on a mission to eliminate the stress and uncertainty of vehicle breakdowns. 
                By providing instant, accurate diagnoses and connecting drivers with skilled mechanics, 
                we're revolutionizing roadside assistance for the modern age.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Whether it's a simple fix you can handle yourself or a complex issue requiring professional help, 
                FarCarFix ensures you're never stranded alone. Our platform empowers drivers with knowledge 
                and connects them with help when needed.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 gap-4"
            >
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className="bg-card rounded-2xl border border-border p-6 text-center hover:shadow-lg hover:border-primary/30 transition-all"
                >
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-2">{stat.value}</div>
                  <div className="text-muted-foreground text-sm">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              What We <span className="text-gradient">Stand For</span>
            </h2>
            <p className="text-muted-foreground text-lg">
              Our core values guide everything we do, from building our platform to serving our customers.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-card rounded-2xl border border-border p-6 hover:shadow-lg hover:border-primary/30 transition-all group"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary group-hover:scale-110 transition-all">
                  <value.icon className="w-7 h-7 text-primary group-hover:text-primary-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{value.title}</h3>
                <p className="text-muted-foreground text-sm">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                Why Choose{" "}
                <span className="text-gradient">FarCarFix?</span>
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                We're not just another roadside assistance app. We're your complete vehicle breakdown solution 
                that puts you in control while ensuring expert help is always a tap away.
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                {advantages.map((advantage, index) => (
                  <motion.div
                    key={advantage}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    viewport={{ once: true }}
                    className="flex items-center gap-3"
                  >
                    <CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
                    <span className="text-foreground">{advantage}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-hero rounded-3xl blur-3xl opacity-20 scale-110" />
              <div className="relative bg-gradient-hero rounded-3xl p-8 lg:p-12 text-primary-foreground">
                <Clock className="w-12 h-12 mb-6" />
                <h3 className="text-2xl font-bold mb-4">Available When You Need Us Most</h3>
                <p className="text-primary-foreground/80 mb-6">
                  Car troubles don't follow a schedule, and neither do we. Our platform and mechanics 
                  are available around the clock, every day of the year.
                </p>
                <Button variant="heroOutline" size="lg" asChild>
                  <Link to="/mechanic">
                    Get Help Now
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-hero">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Ready to Experience Better Roadside Assistance?
            </h2>
            <p className="text-primary-foreground/80 text-lg mb-8">
              Join thousands of drivers who trust FarCarFix for instant solutions and reliable mechanic support.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="heroOutline" size="xl" asChild className="bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                <Link to="/diagnosis">
                  Try Diagnosis
                </Link>
              </Button>
              <Button variant="heroOutline" size="xl" asChild>
                <Link to="/contact">
                  Contact Us
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
