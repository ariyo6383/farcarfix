import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, Clock, Star, User, MessageSquare, X, CheckCircle, Car, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";

const availableMechanics = [
  {
    id: 1,
    name: "Mike Johnson",
    rating: 4.9,
    reviews: 234,
    specialty: "General Repairs",
    eta: "12 mins",
    distance: "2.3 miles",
    avatar: "MJ",
    status: "available",
  },
  {
    id: 2,
    name: "Sarah Chen",
    rating: 4.8,
    reviews: 189,
    specialty: "Electrical Systems",
    eta: "18 mins",
    distance: "3.1 miles",
    avatar: "SC",
    status: "available",
  },
  {
    id: 3,
    name: "Carlos Rodriguez",
    rating: 4.9,
    reviews: 312,
    specialty: "Engine Specialist",
    eta: "25 mins",
    distance: "4.5 miles",
    avatar: "CR",
    status: "busy",
  },
];

export default function Mechanic() {
  const [selectedMechanic, setSelectedMechanic] = useState<typeof availableMechanics[0] | null>(null);
  const [requestSent, setRequestSent] = useState(false);
  const [location, setLocation] = useState("");

  const handleRequestMechanic = (mechanic: typeof availableMechanics[0]) => {
    setSelectedMechanic(mechanic);
    setTimeout(() => setRequestSent(true), 1500);
  };

  const handleCancel = () => {
    setSelectedMechanic(null);
    setRequestSent(false);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-subtle py-12">
        <div className="container mx-auto px-4">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-destructive/10 text-destructive text-sm font-medium mb-4 emergency-pulse">
              <Phone className="w-4 h-4" />
              24/7 Emergency Service
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Get a <span className="text-gradient">Mechanic</span> Now
            </h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Verified professionals ready to help you. Average response time under 15 minutes.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Map Section */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="relative"
            >
              {/* Location Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-foreground mb-2">Your Location</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Enter your location or use GPS"
                    className="w-full h-12 pl-12 pr-32 rounded-xl border-2 border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-all"
                  />
                  <Button variant="secondary" size="sm" className="absolute right-2 top-1/2 -translate-y-1/2">
                    <Navigation className="w-4 h-4 mr-1" />
                    Use GPS
                  </Button>
                </div>
              </div>

              {/* Map Placeholder */}
              <div className="relative h-[400px] rounded-2xl overflow-hidden border-2 border-border bg-muted">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <MapPin className="w-10 h-10 text-primary" />
                    </div>
                    <p className="text-muted-foreground">Interactive map showing nearby mechanics</p>
                    <p className="text-sm text-muted-foreground/70 mt-1">3 mechanics within 5 miles</p>
                  </div>
                </div>
                
                {/* Mechanic markers */}
                <div className="absolute top-1/4 left-1/3 w-8 h-8 rounded-full bg-success text-success-foreground flex items-center justify-center text-xs font-bold shadow-lg animate-pulse">
                  MJ
                </div>
                <div className="absolute top-1/2 right-1/4 w-8 h-8 rounded-full bg-success text-success-foreground flex items-center justify-center text-xs font-bold shadow-lg">
                  SC
                </div>
                <div className="absolute bottom-1/3 left-1/2 w-8 h-8 rounded-full bg-warning text-warning-foreground flex items-center justify-center text-xs font-bold shadow-lg">
                  CR
                </div>
                
                {/* Your location */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-primary border-4 border-primary-foreground shadow-lg" />
              </div>
            </motion.div>

            {/* Mechanics List */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              <h2 className="text-xl font-bold text-foreground mb-4">Available Mechanics</h2>
              
              {availableMechanics.map((mechanic, index) => (
                <motion.div
                  key={mechanic.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    mechanic.status === "available"
                      ? "border-border bg-card hover:border-primary/30 hover:shadow-lg cursor-pointer"
                      : "border-border/50 bg-muted/30 opacity-60"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-lg font-bold ${
                      mechanic.status === "available"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}>
                      {mechanic.avatar}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground">{mechanic.name}</h3>
                        {mechanic.status === "available" && (
                          <span className="w-2 h-2 rounded-full bg-success" />
                        )}
                      </div>
                      
                      <div className="flex items-center gap-3 text-sm text-muted-foreground mb-2">
                        <span className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-warning fill-warning" />
                          {mechanic.rating} ({mechanic.reviews})
                        </span>
                        <span>{mechanic.specialty}</span>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm">
                        <span className="flex items-center gap-1 text-primary font-medium">
                          <Clock className="w-4 h-4" />
                          ETA: {mechanic.eta}
                        </span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          {mechanic.distance}
                        </span>
                      </div>
                    </div>
                    
                    <Button
                      variant={mechanic.status === "available" ? "default" : "secondary"}
                      disabled={mechanic.status !== "available"}
                      onClick={() => mechanic.status === "available" && handleRequestMechanic(mechanic)}
                    >
                      {mechanic.status === "available" ? "Request" : "Busy"}
                    </Button>
                  </div>
                </motion.div>
              ))}

              {/* Emergency Call */}
              <div className="mt-6 p-6 rounded-2xl bg-destructive/10 border-2 border-destructive/30">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-destructive flex items-center justify-center">
                    <Phone className="w-7 h-7 text-destructive-foreground" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-1">Need Immediate Help?</h3>
                    <p className="text-sm text-muted-foreground">Call our 24/7 emergency hotline</p>
                  </div>
                  <Button variant="emergency" size="lg">
                    1-800-FAR-FIX
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Request Modal */}
      {selectedMechanic && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-foreground/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-card rounded-2xl shadow-2xl max-w-md w-full p-6 relative"
          >
            <button
              onClick={handleCancel}
              className="absolute top-4 right-4 p-2 rounded-lg hover:bg-muted transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {!requestSent ? (
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <div className="w-10 h-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Contacting {selectedMechanic.name}</h3>
                <p className="text-muted-foreground">Please wait while we connect you...</p>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-10 h-10 text-success" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Request Confirmed!</h3>
                <p className="text-muted-foreground mb-6">
                  {selectedMechanic.name} is on the way
                </p>

                <div className="bg-muted rounded-xl p-4 mb-6 text-left">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center font-bold">
                      {selectedMechanic.avatar}
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{selectedMechanic.name}</h4>
                      <p className="text-sm text-muted-foreground">{selectedMechanic.specialty}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      <span>ETA: {selectedMechanic.eta}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-warning" />
                      <span>{selectedMechanic.rating} rating</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={handleCancel}>
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Message
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={handleCancel}>
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </Layout>
  );
}
