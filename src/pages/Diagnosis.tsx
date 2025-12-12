import { useState, useEffect, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, AlertTriangle, CheckCircle, ChevronRight, Wrench, Phone, ThumbsUp, ThumbsDown, Lightbulb, Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { getDiagnosisFromAI, type DiagnosisResponse } from "@/services/openai";

const problemDatabase: Record<string, {
  title: string;
  causes: string[];
  solution: { 
    step: number; 
    title: string; 
    description: string; 
    tip?: string;
    repairInfo?: {
      whyItHappens: string;
      howToFix: string;
      canDoYourself: boolean;
    };
  }[];
  severity: "low" | "medium" | "high";
}> = {
  "car won't start": {
    title: "Car Won't Start",
    causes: ["Dead battery", "Faulty starter motor", "Fuel system issue", "Ignition switch problem"],
    solution: [
      { 
        step: 1, 
        title: "Check the Battery", 
        description: "Look for corrosion on battery terminals. Clean white/green buildup with a wire brush.", 
        tip: "Turn on headlights - if dim or off, battery is likely dead.",
        repairInfo: {
          whyItHappens: "Battery terminals corrode over time due to acid fumes and moisture. Corrosion blocks electrical flow, preventing the car from starting even if the battery is good.",
          howToFix: "Mix baking soda with water. Pour over corroded terminals. Scrub with wire brush. Rinse with water. Dry completely. Apply petroleum jelly to prevent future corrosion.",
          canDoYourself: true
        }
      },
      { 
        step: 2, 
        title: "Jump Start Attempt", 
        description: "Connect jumper cables: Red to positive (+), Black to negative (-). Start the working car first, then yours.", 
        tip: "Wait 2-3 minutes before attempting to start.",
        repairInfo: {
          whyItHappens: "A weak or dead battery doesn't have enough power to turn the starter motor. Jump starting provides temporary power from another car's battery.",
          howToFix: "Connect cables in correct order: 1) Red to dead battery +, 2) Red to good battery +, 3) Black to good battery -, 4) Black to unpainted metal on dead car. Start good car, wait 2 min, start dead car.",
          canDoYourself: true
        }
      },
      { 
        step: 3, 
        title: "Listen for Sounds", 
        description: "Clicking = starter issue. Complete silence = electrical problem. Grinding = flywheel damage.",
        repairInfo: {
          whyItHappens: "Different sounds indicate different problems. Clicking means starter solenoid works but starter motor is weak. Silence means no power reaching starter. Grinding means starter gear isn't engaging properly.",
          howToFix: "Clicking: Battery likely weak, try jump start. Silence: Check battery connections and fuses. Grinding: Don't keep trying to start - this damages the flywheel. Call a mechanic.",
          canDoYourself: true
        }
      },
      { 
        step: 4, 
        title: "Check Fuel Level", 
        description: "Ensure you have enough fuel. Fuel gauge may be faulty - check with dipstick if possible.",
        repairInfo: {
          whyItHappens: "Fuel gauges can malfunction, showing incorrect readings. Running out of fuel is a common cause of no-start situations that's often overlooked.",
          howToFix: "Add at least 2 gallons of fuel. If gauge shows fuel but car won't start, fuel pump might be bad. Listen for humming sound from fuel tank when turning key to 'ON' position (don't start). No sound = bad fuel pump (needs mechanic).",
          canDoYourself: true
        }
      },
    ],
    severity: "medium",
  },
  "engine overheating": {
    title: "Engine Overheating",
    causes: ["Low coolant level", "Faulty thermostat", "Broken water pump", "Radiator blockage"],
    solution: [
      { 
        step: 1, 
        title: "Pull Over Safely", 
        description: "Turn on hazards and find a safe spot immediately. Turn off A/C and turn heater on full blast to draw heat away.", 
        tip: "DO NOT open the hood immediately - wait 15-20 minutes.",
        repairInfo: {
          whyItHappens: "Continuing to drive with an overheating engine can cause severe damage like warped cylinder heads or blown head gaskets. Turning on the heater helps draw heat away from the engine.",
          howToFix: "Pull over immediately when temperature gauge is in red zone. Turn off engine. Turn on hazard lights. Wait 15-20 minutes before opening hood. Never remove radiator cap when hot - it can spray boiling coolant.",
          canDoYourself: true
        }
      },
      { 
        step: 2, 
        title: "Check Coolant Level", 
        description: "Once cool, open the coolant reservoir (NOT radiator cap). Top up with coolant or water if low.",
        repairInfo: {
          whyItHappens: "Low coolant is the most common cause of overheating. Coolant absorbs heat from the engine and releases it through the radiator. Without enough coolant, the engine can't cool properly.",
          howToFix: "Wait until engine is completely cool. Check coolant reservoir (plastic tank near radiator). If low, add 50/50 mix of coolant and water. In emergency, use plain water. Check for leaks. If coolant keeps disappearing, you have a leak that needs repair.",
          canDoYourself: true
        }
      },
      { 
        step: 3, 
        title: "Look for Leaks", 
        description: "Check under the car for puddles. Green/orange fluid indicates coolant leak.",
        repairInfo: {
          whyItHappens: "Coolant leaks from damaged hoses, loose clamps, cracked radiator, or bad water pump. Even small leaks can cause overheating over time.",
          howToFix: "Look under car for puddles. Green, orange, or pink fluid is coolant. Check hoses for cracks or soft spots. Tighten loose clamps. Small hose leaks can be temporarily fixed with duct tape. Large leaks need mechanic. Don't drive if actively leaking.",
          canDoYourself: true
        }
      },
      { 
        step: 4, 
        title: "Inspect Radiator Fan", 
        description: "With engine running, check if fan spins. If not, there may be an electrical or fan motor issue.",
        repairInfo: {
          whyItHappens: "The radiator fan pulls air through the radiator to cool the coolant. If the fan doesn't work, coolant doesn't cool down, especially in traffic or at idle.",
          howToFix: "Start engine and let it warm up. Look at radiator fan (behind radiator). It should spin when engine gets hot. If it doesn't spin, check fuse first (easy fix). If fuse is good, fan motor or relay is bad (needs mechanic).",
          canDoYourself: false
        }
      },
    ],
    severity: "high",
  },
  "flat tire": {
    title: "Flat Tire",
    causes: ["Puncture from sharp object", "Valve stem leak", "Tire sidewall damage", "Worn tire"],
    solution: [
      { 
        step: 1, 
        title: "Find a Safe Location", 
        description: "Move to flat, stable ground away from traffic. Turn on hazard lights.", 
        tip: "Never change a tire on a slope or soft ground.",
        repairInfo: {
          whyItHappens: "Changing a tire on unstable ground or a slope is dangerous. The car can slip off the jack, causing serious injury or damage.",
          howToFix: "Drive slowly (under 20 mph) to find flat, stable ground away from traffic. Parking lot or wide shoulder is ideal. Turn on hazard lights. Put car in park and engage parking brake. Place wheel chocks or heavy rocks behind wheels.",
          canDoYourself: true
        }
      },
      { 
        step: 2, 
        title: "Gather Tools", 
        description: "Get spare tire, jack, and lug wrench from trunk. Check spare tire pressure.",
        repairInfo: {
          whyItHappens: "You need proper tools to safely change a tire. A flat spare tire is useless, so checking pressure first saves time.",
          howToFix: "Open trunk. Find spare tire (usually under trunk floor). Get jack and lug wrench (usually with spare). Press spare tire - should feel firm. If soft, you'll need roadside assistance or tire inflator. Most spares need 60 PSI.",
          canDoYourself: true
        }
      },
      { 
        step: 3, 
        title: "Loosen Lug Nuts", 
        description: "While tire is on ground, loosen nuts counterclockwise (don't remove yet).",
        repairInfo: {
          whyItHappens: "Lug nuts are very tight. Loosening them while tire is on ground prevents the wheel from spinning. Once car is jacked up, the wheel will spin if you try to loosen nuts.",
          howToFix: "Remove hubcap if present. Place lug wrench on nut. Push down hard counterclockwise (lefty-loosy). May need to use your body weight. Loosen each nut about 1/4 turn. Don't remove yet. If too tight, stand on wrench or use tire iron for leverage.",
          canDoYourself: true
        }
      },
      { 
        step: 4, 
        title: "Jack Up Vehicle", 
        description: "Place jack under frame near flat tire. Raise until tire is 6 inches off ground.",
        repairInfo: {
          whyItHappens: "The jack must be placed on the car's frame (strong metal), not on plastic or body panels. Wrong placement can damage the car or cause it to fall.",
          howToFix: "Look for jack point (notch or reinforced area) near flat tire. Check owner's manual for exact location. Place jack under jack point. Turn jack handle clockwise to raise. Lift until flat tire is 6 inches off ground. Never put any body part under car.",
          canDoYourself: true
        }
      },
      { 
        step: 5, 
        title: "Replace Tire", 
        description: "Remove lug nuts, replace tire, hand-tighten nuts in star pattern, lower car, fully tighten.",
        repairInfo: {
          whyItHappens: "Tightening lug nuts in a star pattern ensures even pressure on the wheel. This prevents warping and ensures the wheel is properly secured.",
          howToFix: "Remove loosened lug nuts. Pull flat tire off. Put spare tire on (align holes with bolts). Hand-tighten lug nuts in star pattern (opposite sides). Lower car completely. Use wrench to fully tighten nuts in star pattern. Don't over-tighten. Drive to tire shop soon - spare is temporary.",
          canDoYourself: true
        }
      },
    ],
    severity: "medium",
  },
  "battery dead": {
    title: "Dead Battery",
    causes: ["Lights left on", "Old battery", "Alternator failure", "Parasitic drain"],
    solution: [
      { 
        step: 1, 
        title: "Confirm Battery Issue", 
        description: "Turn the key - if you hear clicking or nothing, battery is likely dead.", 
        tip: "Dashboard lights dim or flickering also indicate low battery.",
        repairInfo: {
          whyItHappens: "Clicking sound means the battery has some charge but not enough to turn the starter motor. No sound at all means the battery is completely dead or there's a connection issue.",
          howToFix: "Check battery terminals for corrosion (white/green powder). Clean with a wire brush or baking soda solution. Tighten loose connections. If battery is old (3+ years), it may need replacement.",
          canDoYourself: true
        }
      },
      { 
        step: 2, 
        title: "Get Jump Cables", 
        description: "You'll need another vehicle and jumper cables. Position cars close but not touching.",
        repairInfo: {
          whyItHappens: "A dead battery needs external power to start. Jump starting provides temporary power from another car's battery to get your engine running.",
          howToFix: "Park the working car close enough so cables reach both batteries (usually 18 inches apart). Turn off both engines. Make sure cars don't touch each other.",
          canDoYourself: true
        }
      },
      { 
        step: 3, 
        title: "Connect Cables Correctly", 
        description: "Red to dead battery +, Red to good battery +, Black to good battery -, Black to metal ground on dead car.",
        repairInfo: {
          whyItHappens: "Correct cable connection is crucial for safety. Wrong connections can cause sparks, battery explosion, or damage to electrical systems.",
          howToFix: "1) Red cable to dead battery positive (+). 2) Other red to good battery positive (+). 3) Black cable to good battery negative (-). 4) Other black to unpainted metal on dead car (NOT battery). This order prevents sparks near battery.",
          canDoYourself: true
        }
      },
      { 
        step: 4, 
        title: "Start Vehicles", 
        description: "Start working car, wait 2 minutes, then try starting dead car. Let it run 15+ minutes to charge.",
        repairInfo: {
          whyItHappens: "The alternator in your car charges the battery while the engine runs. Running the car for 15+ minutes allows the alternator to put some charge back into the battery.",
          howToFix: "After jump starting, drive (don't just idle) for at least 15-20 minutes to recharge. If car dies again soon, the battery needs replacement or there's an alternator problem. Get it tested at an auto parts store (usually free).",
          canDoYourself: true
        }
      },
    ],
    severity: "low",
  },
  "check engine light": {
    title: "Check Engine Light On",
    causes: ["Loose gas cap", "Oxygen sensor fault", "Catalytic converter issue", "Mass airflow sensor"],
    solution: [
      { 
        step: 1, 
        title: "Check Gas Cap", 
        description: "Most common cause! Tighten or replace gas cap. Light may take a few drives to reset.", 
        tip: "Listen for a click when tightening - means it's sealed.",
        repairInfo: {
          whyItHappens: "A loose or damaged gas cap allows fuel vapors to escape. The car's computer detects this and triggers the check engine light. This is the #1 most common cause.",
          howToFix: "Remove gas cap completely. Check for cracks or damaged seal. Clean cap and opening. Put cap back on and turn until you hear 3 clicks. Drive for a few days - light should turn off. If cap is cracked, buy new one ($10-20).",
          canDoYourself: true
        }
      },
      { 
        step: 2, 
        title: "Note Any Symptoms", 
        description: "Is car running rough? Loss of power? Strange smells? This helps diagnosis.",
        repairInfo: {
          whyItHappens: "The check engine light can mean hundreds of different problems. Noting symptoms helps narrow down the cause and tells you how urgent it is.",
          howToFix: "Write down: Is engine running rough? Any strange noises? Loss of power? Worse gas mileage? Strange smells? Smoke from exhaust? This info helps mechanic diagnose faster and cheaper.",
          canDoYourself: true
        }
      },
      { 
        step: 3, 
        title: "Get Code Read", 
        description: "Visit auto parts store for free code reading. OBD2 scanner shows specific issue codes.",
        repairInfo: {
          whyItHappens: "The check engine light stores error codes that tell you exactly what triggered it. Reading these codes is the first step to diagnosis.",
          howToFix: "Drive to AutoZone, O'Reilly, or Advance Auto Parts. Ask for free code reading. They'll plug scanner into port under dashboard. Write down codes (like P0420). Google the code to learn what it means. Store may print explanation.",
          canDoYourself: true
        }
      },
      { 
        step: 4, 
        title: "Assess Urgency", 
        description: "Solid light = schedule service soon. Flashing light = serious issue, stop driving.",
        repairInfo: {
          whyItHappens: "A solid light means a problem was detected but it's not immediately dangerous. A flashing light means serious engine damage is occurring right now (like misfiring).",
          howToFix: "Solid light: Safe to drive, but schedule service within a week. Flashing light: STOP DRIVING IMMEDIATELY. Pull over safely. Call tow truck. Continuing to drive can cause expensive engine damage ($1000+).",
          canDoYourself: true
        }
      },
    ],
    severity: "medium",
  },
  "brakes squeaking": {
    title: "Squeaking Brakes",
    causes: ["Worn brake pads", "Dust/debris on rotors", "Glazed rotors", "Humidity/moisture"],
    solution: [
      { 
        step: 1, 
        title: "Identify the Sound", 
        description: "Squealing when braking = usually worn pads. Grinding = metal-on-metal (urgent!).", 
        tip: "Morning squeak that goes away is often just moisture.",
        repairInfo: {
          whyItHappens: "Different sounds mean different problems. Squealing is the wear indicator (metal tab) touching the rotor, warning you pads are low. Grinding means pads are completely gone and metal is scraping metal.",
          howToFix: "Light squealing: Schedule brake service within 2 weeks. Loud grinding: STOP DRIVING - you're damaging rotors ($$$). Morning squeak that goes away: Normal moisture, no action needed. Squeak when backing up: Usually normal.",
          canDoYourself: false
        }
      },
      { 
        step: 2, 
        title: "Visual Inspection", 
        description: "Look through wheel spokes. Brake pad should be at least 1/4 inch thick.",
        repairInfo: {
          whyItHappens: "Brake pads wear down over time from friction. When they get too thin (less than 1/4 inch), they need replacement before they damage the rotors.",
          howToFix: "Look through wheel spokes at brake pad (material pressed against shiny metal disc). Should be at least 1/4 inch thick. If thinner, schedule replacement soon. If you can't see pad, shine flashlight through wheel. Can't tell? Get free brake inspection at shop.",
          canDoYourself: true
        }
      },
      { 
        step: 3, 
        title: "Test Brake Feel", 
        description: "Soft/spongy pedal = possible fluid leak. Vibration = warped rotors.",
        repairInfo: {
          whyItHappens: "Brake pedal feel tells you about brake system health. Soft pedal means air in lines or fluid leak. Vibration means rotors are warped from heat. Both are safety issues.",
          howToFix: "Press brake pedal while parked. Should feel firm. Soft/spongy: Check brake fluid level (under hood). If low, you have a leak (URGENT - needs mechanic). Vibration when braking: Warped rotors need resurfacing or replacement (mechanic).",
          canDoYourself: true
        }
      },
      { 
        step: 4, 
        title: "Plan Replacement", 
        description: "If pads are thin, schedule replacement soon. Continued driving damages rotors.",
        repairInfo: {
          whyItHappens: "Waiting too long to replace brake pads causes the metal backing to grind against rotors. This damages rotors, turning a $150 pad job into a $400+ pad and rotor job.",
          howToFix: "If pads are thin or squealing, schedule brake service within 1-2 weeks. Don't wait for grinding sound. Brake job costs $100-200 per axle. If you wait and damage rotors, add $200-400 more. Get quotes from 2-3 shops.",
          canDoYourself: false
        }
      },
    ],
    severity: "medium",
  },
};

const commonProblems = [
  "Car won't start",
  "Engine overheating",
  "Flat tire",
  "Battery dead",
  "Check engine light",
  "Brakes squeaking",
];

const vehicleTypes = ["Car", "Truck", "SUV", "Van", "Motorcycle", "Bus"];

const companiesByType: Record<string, string[]> = {
  "Car": [
    "Toyota", "Honda", "Ford", "Chevrolet", "BMW", "Mercedes-Benz", 
    "Audi", "Volkswagen", "Nissan", "Hyundai", "Kia", "Mazda",
    "Subaru", "Tesla", "Lexus", "Volvo", "Porsche", "Jaguar", 
    "Mitsubishi", "Fiat", "Alfa Romeo", "Mini", "Peugeot", "Other"
  ],
  "Truck": [
    "Ford", "Chevrolet", "Ram", "GMC", "Toyota", "Nissan",
    "Dodge", "Isuzu", "Hino", "Freightliner", "Peterbilt", 
    "Kenworth", "Mack", "Volvo", "International", "Other"
  ],
  "SUV": [
    "Toyota", "Honda", "Ford", "Chevrolet", "Jeep", "Nissan",
    "Hyundai", "Kia", "Mazda", "Subaru", "BMW", "Mercedes-Benz",
    "Audi", "Lexus", "Land Rover", "Range Rover", "Cadillac",
    "GMC", "Dodge", "Volvo", "Porsche", "Acura", "Infiniti", "Other"
  ],
  "Van": [
    "Ford", "Chevrolet", "Mercedes-Benz", "Ram", "GMC", "Nissan",
    "Toyota", "Honda", "Dodge", "Volkswagen", "Chrysler", 
    "Freightliner", "Sprinter", "Transit", "Other"
  ],
  "Motorcycle": [
    "Harley-Davidson", "Honda", "Yamaha", "Kawasaki", "Suzuki",
    "Ducati", "BMW", "KTM", "Triumph", "Royal Enfield",
    "Indian", "Aprilia", "Husqvarna", "Benelli", "Other"
  ],
  "Bus": [
    "Mercedes-Benz", "Volvo", "MAN", "Scania", "Iveco",
    "Blue Bird", "Thomas Built", "IC Bus", "Gillig", "New Flyer",
    "Nova Bus", "Prevost", "Setra", "Van Hool", "Other"
  ]
};

export default function Diagnosis() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [vehicleCompany, setVehicleCompany] = useState("");
  const [activeProblem, setActiveProblem] = useState<string | null>(null);

  // Get filtered companies based on selected vehicle type
  const availableCompanies = vehicleType ? companiesByType[vehicleType] || [] : [];

  // Reset company when vehicle type changes
  const handleVehicleTypeChange = (type: string) => {
    setVehicleType(type);
    setVehicleCompany(""); // Reset company selection
  };
  const [showSolution, setShowSolution] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [solved, setSolved] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [aiDiagnosis, setAiDiagnosis] = useState<DiagnosisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [expandedRepairStep, setExpandedRepairStep] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q && q.trim()) {
      setQuery(q);
      handleSearch(q);
    }
  }, [searchParams]);

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery || !searchQuery.trim()) {
      return;
    }

    const normalizedQuery = searchQuery.toLowerCase().trim();
    
    // Reset states
    setShowSolution(false);
    setCurrentStep(0);
    setSolved(null);
    setError(null);
    setAiDiagnosis(null);
    setActiveProblem(null);
    
    // First check local database for common car problems
    const matchedProblem = Object.keys(problemDatabase).find(key => 
      normalizedQuery.includes(key) || key.includes(normalizedQuery)
    );
    
    if (matchedProblem) {
      setActiveProblem(matchedProblem);
      return;
    }
    
    // For everything else (car problems or any question), use AI
    setIsLoading(true);
    
    try {
      // Include vehicle info in the query if provided
      let enhancedQuery = searchQuery;
      if (vehicleType || vehicleCompany) {
        const vehicleInfo = [vehicleType, vehicleCompany].filter(Boolean).join(' ');
        enhancedQuery = `${vehicleInfo} - ${searchQuery}`;
      }
      
      console.log('Calling AI for:', enhancedQuery);
      const diagnosis = await getDiagnosisFromAI(enhancedQuery);
      console.log('AI response received:', diagnosis);
      
      if (diagnosis && diagnosis.title) {
        setAiDiagnosis(diagnosis);
        setActiveProblem('ai-diagnosis');
      } else {
        throw new Error('Invalid response from AI');
      }
    } catch (err: any) {
      console.error('Failed to get AI response:', err);
      const errorMessage = err?.message || 'Unable to get answer. Please try again.';
      setError(errorMessage);
      setActiveProblem(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadedImage) {
      handleImageDiagnosis();
    } else {
      handleSearch(query);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError('Please upload a valid image file (JPG, PNG, or WEBP)');
      return;
    }

    // Validate file size (10MB max)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setError('Image size must be less than 10MB');
      return;
    }

    setUploadedImage(file);
    setError(null);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleImageDiagnosis = async () => {
    if (!uploadedImage) return;

    // Reset states
    setShowSolution(false);
    setCurrentStep(0);
    setSolved(null);
    setIsLoading(true);
    setError(null);
    setActiveProblem(null);
    setAiDiagnosis(null);

    try {
      // Combine image context with text description if provided
      const prompt = query.trim() 
        ? `Car problem with image: "${query}"`
        : `Analyze car problem from uploaded image. Identify the issue and provide simple roadside solutions.`;

      console.log('Calling AI diagnosis with image context');
      const diagnosis = await getDiagnosisFromAI(prompt);
      console.log('AI diagnosis received:', diagnosis);
      
      if (diagnosis && diagnosis.title) {
        setAiDiagnosis(diagnosis);
        setActiveProblem('ai-diagnosis');
      } else {
        throw new Error('Invalid diagnosis response from AI');
      }
    } catch (err: any) {
      console.error('Failed to process image:', err);
      const errorMessage = err?.message || 'Unable to process image. Please try again.';
      setError(errorMessage);
      setActiveProblem(null);
    } finally {
      setIsLoading(false);
    }
  };

  const clearImage = () => {
    setUploadedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const problem = activeProblem === 'ai-diagnosis' 
    ? aiDiagnosis 
    : activeProblem 
    ? problemDatabase[activeProblem] 
    : null;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "text-destructive bg-destructive/10";
      case "medium": return "text-warning bg-warning/10";
      case "low": return "text-success bg-success/10";
      default: return "text-muted-foreground bg-muted";
    }
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-subtle py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Problem <span className="text-gradient">Diagnosis</span>
            </h1>
            <p className="text-muted-foreground">
              Describe your issue and get instant solutions with step-by-step guides.
            </p>
          </motion.div>

          {/* Search and Upload Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6"
          >
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Vehicle Selection Row */}
              <div className="flex gap-3">
                <select
                  value={vehicleType}
                  onChange={(e) => handleVehicleTypeChange(e.target.value)}
                  className="h-12 px-4 rounded-xl border-2 border-border bg-card text-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all"
                >
                  <option value="">Select Vehicle Type</option>
                  {vehicleTypes.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>

                <select
                  value={vehicleCompany}
                  onChange={(e) => setVehicleCompany(e.target.value)}
                  disabled={!vehicleType}
                  className="flex-1 h-12 px-4 rounded-xl border-2 border-border bg-card text-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">
                    {vehicleType ? "Select Company" : "Select vehicle type first"}
                  </option>
                  {availableCompanies.map((company) => (
                    <option key={company} value={company}>{company}</option>
                  ))}
                </select>
              </div>

              {/* Search and Action Row */}
              <div className="flex gap-3 items-start">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={uploadedImage ? "Add description (optional)" : "What's wrong with your car?"}
                    className="w-full h-14 pl-12 pr-4 rounded-2xl border-2 border-border bg-card text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 transition-all"
                  />
                </div>

                {/* Upload Image Button */}
                <div className="relative">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="image-upload"
                  />
                  <label
                    htmlFor="image-upload"
                    className="flex items-center justify-center w-14 h-14 rounded-2xl border-2 border-primary bg-primary/10 hover:bg-primary/20 cursor-pointer transition-all"
                  >
                    <Upload className="w-6 h-6 text-primary" />
                  </label>
                </div>

                {/* Diagnose Button */}
                <Button 
                  type="submit" 
                  variant="hero" 
                  size="lg"
                  disabled={!query.trim() && !uploadedImage}
                  className="h-14 px-8"
                >
                  Diagnose
                </Button>
              </div>
            </form>

            {/* Image Preview */}
            {imagePreview && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4 p-4 bg-card rounded-xl border-2 border-primary"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={imagePreview}
                    alt="Uploaded preview"
                    className="w-24 h-24 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-foreground">{uploadedImage?.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {uploadedImage && (uploadedImage.size / 1024).toFixed(2)} KB
                        </p>
                        <p className="text-xs text-success mt-1">✓ File validated and ready for diagnosis</p>
                      </div>
                      <button
                        onClick={clearImage}
                        className="p-2 hover:bg-muted rounded-lg transition-colors"
                      >
                        <X className="w-5 h-5 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Quick Problems */}
          <div className="flex flex-wrap gap-2 justify-center mb-10">
            {commonProblems.map((prob) => (
              <button
                key={prob}
                onClick={() => {
                  setQuery(prob);
                  handleSearch(prob);
                }}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeProblem === prob.toLowerCase()
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary"
                }`}
              >
                {prob}
              </button>
            ))}
          </div>

          {/* Loading State */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl border border-border p-8 text-center"
            >
              <Loader2 className="w-12 h-12 text-primary mx-auto mb-4 animate-spin" />
              <h3 className="text-xl font-bold text-foreground mb-2">Analyzing your problem...</h3>
              <p className="text-muted-foreground mb-2">
                Our AI is diagnosing the issue and preparing a solution for you.
              </p>
              <p className="text-xs text-muted-foreground/70">
                This may take a few seconds. If rate limited, we'll automatically retry.
              </p>
            </motion.div>
          )}

          {/* Error State */}
          {error && !isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-destructive/10 border-2 border-destructive rounded-2xl p-6 text-center"
            >
              <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-4" />
              <h3 className="text-xl font-bold text-foreground mb-2">Oops! Something went wrong</h3>
              <p className="text-muted-foreground mb-6">{error}</p>
              <Button variant="outline" onClick={() => setError(null)}>
                Try Again
              </Button>
            </motion.div>
          )}

          {/* Results */}
          <AnimatePresence mode="wait">
            {problem && !isLoading && (
              <motion.div
                key={activeProblem}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Problem Identified */}
                <div className="bg-card rounded-2xl border border-border p-6 shadow-lg">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-5 h-5 text-primary" />
                        <span className="text-sm text-muted-foreground">Problem Identified</span>
                      </div>
                      <h2 className="text-2xl font-bold text-foreground">{problem.title}</h2>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${getSeverityColor(problem.severity)}`}>
                      {problem.severity} severity
                    </span>
                  </div>

                  {/* Probable Causes */}
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-muted-foreground mb-3">Probable Causes:</h3>
                    <div className="flex flex-wrap gap-2">
                      {problem.causes.map((cause) => (
                        <span key={cause} className="px-3 py-1.5 bg-secondary text-secondary-foreground rounded-lg text-sm">
                          {cause}
                        </span>
                      ))}
                    </div>
                  </div>

                  {!showSolution ? (
                    <Button onClick={() => setShowSolution(true)} size="lg" className="w-full">
                      <Wrench className="w-4 h-4 mr-2" />
                      Show Solution Steps
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                        <Wrench className="w-5 h-5 text-primary" />
                        Step-by-Step Solution
                      </h3>

                      {problem.solution.map((step, index) => (
                        <motion.div
                          key={step.step}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            currentStep === index
                              ? "border-primary bg-primary/5"
                              : "border-border bg-muted/30 hover:border-primary/30"
                          }`}
                        >
                          <div 
                            className="flex items-start gap-4 cursor-pointer"
                            onClick={() => setCurrentStep(index)}
                          >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                              currentStep === index ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                            }`}>
                              {step.step}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-1">
                                <h4 className="font-semibold text-foreground">{step.title}</h4>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setExpandedRepairStep(expandedRepairStep === index ? null : index);
                                  }}
                                  className="flex items-center gap-1 px-3 py-1 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary text-xs font-medium transition-colors"
                                >
                                  <Wrench className="w-3.5 h-3.5" />
                                  Repair
                                </button>
                              </div>
                              <p className="text-muted-foreground text-sm">{step.description}</p>
                              {step.tip && (
                                <div className="mt-2 flex items-start gap-2 p-2 bg-warning/10 rounded-lg">
                                  <Lightbulb className="w-4 h-4 text-warning flex-shrink-0 mt-0.5" />
                                  <span className="text-xs text-warning">{step.tip}</span>
                                </div>
                              )}
                              
                              {/* Repair Information Expandable */}
                              {expandedRepairStep === index && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="mt-3 p-3 bg-card border border-primary/20 rounded-lg space-y-3"
                                >
                                  {step.repairInfo ? (
                                    <>
                                      <div>
                                        <h5 className="text-xs font-semibold text-primary mb-1 flex items-center gap-1">
                                          <AlertTriangle className="w-3.5 h-3.5" />
                                          Why This Happens:
                                        </h5>
                                        <p className="text-xs text-muted-foreground">{step.repairInfo.whyItHappens}</p>
                                      </div>
                                      
                                      <div>
                                        <h5 className="text-xs font-semibold text-primary mb-1 flex items-center gap-1">
                                          <Wrench className="w-3.5 h-3.5" />
                                          How to Fix:
                                        </h5>
                                        <p className="text-xs text-muted-foreground">{step.repairInfo.howToFix}</p>
                                      </div>
                                      
                                      <div className={`flex items-center gap-2 px-2 py-1.5 rounded-md ${
                                        step.repairInfo.canDoYourself 
                                          ? 'bg-success/10 text-success' 
                                          : 'bg-destructive/10 text-destructive'
                                      }`}>
                                        <CheckCircle className="w-3.5 h-3.5" />
                                        <span className="text-xs font-medium">
                                          {step.repairInfo.canDoYourself 
                                            ? 'You can do this yourself!' 
                                            : 'Requires professional help'}
                                        </span>
                                      </div>
                                    </>
                                  ) : (
                                    <div className="text-center py-2">
                                      <p className="text-xs text-muted-foreground mb-2">
                                        Follow the step description above. If the problem persists after completing this step, consider getting professional help.
                                      </p>
                                      <div className="flex items-center justify-center gap-2 px-2 py-1.5 rounded-md bg-primary/10 text-primary">
                                        <Phone className="w-3.5 h-3.5" />
                                        <span className="text-xs font-medium">
                                          Need help? Request a mechanic
                                        </span>
                                      </div>
                                    </div>
                                  )}
                                </motion.div>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Feedback Section */}
                {showSolution && solved === null && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-card rounded-2xl border border-border p-6 text-center"
                  >
                    <h3 className="text-lg font-semibold text-foreground mb-4">Did this solve your problem?</h3>
                    <div className="flex gap-4 justify-center">
                      <Button variant="success" size="lg" onClick={() => setSolved(true)}>
                        <ThumbsUp className="w-4 h-4 mr-2" />
                        Yes, it worked!
                      </Button>
                      <Button variant="destructive" size="lg" onClick={() => setSolved(false)}>
                        <ThumbsDown className="w-4 h-4 mr-2" />
                        No, I need help
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* Success */}
                {solved === true && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-success/10 border-2 border-success rounded-2xl p-6 text-center"
                  >
                    <CheckCircle className="w-12 h-12 text-success mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-success mb-2">Great news!</h3>
                    <p className="text-muted-foreground">
                      Glad we could help you get back on the road safely. Drive safe!
                    </p>
                  </motion.div>
                )}

                {/* Need Mechanic */}
                {solved === false && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-destructive/10 border-2 border-destructive rounded-2xl p-6 text-center"
                  >
                    <AlertTriangle className="w-12 h-12 text-destructive mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-foreground mb-2">Don't worry, help is on the way!</h3>
                    <p className="text-muted-foreground mb-6">
                      Our verified mechanics can come to your location and fix this for you.
                    </p>
                    <Button variant="emergency" size="xl" asChild>
                      <Link to="/mechanic">
                        <Phone className="w-5 h-5 mr-2" />
                        Request a Mechanic Now
                      </Link>
                    </Button>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* No Results */}
            {query && !problem && !isLoading && !error && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-card rounded-2xl border border-border p-8 text-center"
              >
                <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-bold text-foreground mb-2">No exact match found</h3>
                <p className="text-muted-foreground mb-6">
                  Try selecting one of the common problems above, or request direct mechanic assistance.
                </p>
                <Button variant="emergency" asChild>
                  <Link to="/mechanic">
                    <Phone className="w-4 h-4 mr-2" />
                    Get Mechanic Help
                  </Link>
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}
