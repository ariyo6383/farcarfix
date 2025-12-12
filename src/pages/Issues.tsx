import { Layout } from "@/components/layout/Layout";
import { IssuesDatabase } from "@/components/IssuesDatabase";
import { motion } from "framer-motion";
import { Database, AlertCircle } from "lucide-react";

export default function Issues() {
  return (
    <Layout>
      <div className="min-h-screen bg-gradient-subtle pt-20">
        {/* Header Section */}
        <section className="py-12 bg-gradient-hero">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center max-w-3xl mx-auto"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-foreground/10 text-primary-foreground text-sm font-medium mb-6">
                <Database className="w-4 h-4" />
                Comprehensive Vehicle Issues Database
              </div>
              
              <h1 className="text-4xl md:text-5xl font-extrabold text-primary-foreground leading-tight mb-6">
                Browse Common{" "}
                <span className="text-primary-foreground/90">Car Problems</span>
              </h1>
              
              <p className="text-lg text-primary-foreground/80 mb-8">
                Search through our extensive database of vehicle issues, causes, and step-by-step repair solutions. Find exactly what you need to get back on the road.
              </p>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary-foreground mb-1">50+</div>
                  <div className="text-sm text-primary-foreground/70">Common Issues</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary-foreground mb-1">200+</div>
                  <div className="text-sm text-primary-foreground/70">Repair Steps</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary-foreground mb-1">100%</div>
                  <div className="text-sm text-primary-foreground/70">Free Access</div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Info Banner */}
        <section className="py-6 bg-primary/5 border-y border-primary/10">
          <div className="container mx-auto px-4">
            <div className="flex items-start gap-3 max-w-4xl mx-auto">
              <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div className="text-sm text-muted-foreground">
                <strong className="text-foreground">How to use:</strong> Browse or search for your car problem below. Click on any issue to view detailed diagnosis with step-by-step repair instructions. If you can't find your specific problem, try our AI-powered diagnosis tool.
              </div>
            </div>
          </div>
        </section>

        {/* Issues Database Component */}
        <IssuesDatabase />
      </div>
    </Layout>
  );
}
