import { useState } from "react";
import { 
  Plus, 
  Trash2, 
  Calculator, 
  RotateCcw, 
  Leaf, 
  Zap, 
  Activity, 
  Droplets, 
  Wheat, 
  Dna, 
  Info,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { FoodInput, NutritionResult } from "./types";
import { analyzeFood } from "./services/geminiService";

export default function App() {
  const [inputs, setInputs] = useState<FoodInput[]>([
    { id: crypto.randomUUID(), name: "", quantity: "" }
  ]);
  const [results, setResults] = useState<NutritionResult[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Analyzing ingredients...");
  const [error, setError] = useState<string | null>(null);

  const loadingMessages = [
    "Analyzing ingredients...",
    "Calculating macronutrients...",
    "Fetching vitamin data...",
    "Estimating amino acids...",
    "Finalizing nutritional profile...",
  ];

  const addInput = () => {
    setInputs([...inputs, { id: crypto.randomUUID(), name: "", quantity: "" }]);
  };

  const removeInput = (id: string) => {
    if (inputs.length > 1) {
      setInputs(inputs.filter(input => input.id !== id));
    }
  };

  const updateInput = (id: string, field: keyof FoodInput, value: string) => {
    setInputs(inputs.map(input => 
      input.id === id ? { ...input, [field]: value } : input
    ));
  };

  const clearInputs = () => {
    setInputs([{ id: crypto.randomUUID(), name: "", quantity: "" }]);
    setResults(null);
    setError(null);
  };

  const handleCalculate = async () => {
    const validInputs = inputs.filter(i => i.name.trim() !== "");
    if (validInputs.length === 0) {
      setError("Please enter at least one food item.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResults(null);

    // Cycle through loading messages
    let messageIndex = 0;
    const interval = setInterval(() => {
      messageIndex = (messageIndex + 1) % loadingMessages.length;
      setLoadingMessage(loadingMessages[messageIndex]);
    }, 1500);

    try {
      const data = await analyzeFood(validInputs);
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      clearInterval(interval);
      setIsLoading(false);
    }
  };

  const totalCalories = results?.reduce((acc, curr) => acc + curr.calories, 0) || 0;
  const totalProtein = results?.reduce((acc, curr) => acc + curr.protein, 0) || 0;
  const totalFat = results?.reduce((acc, curr) => acc + curr.fat, 0) || 0;
  const totalCarbs = results?.reduce((acc, curr) => acc + curr.carbs, 0) || 0;

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="py-12 text-center">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm font-semibold mb-4"
        >
          <Leaf className="w-4 h-4" />
          NutriAI Calculator
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900"
        >
          Know Your <span className="text-emerald-600">Nutrition</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-4 text-slate-500 max-w-md mx-auto px-4"
        >
          Enter your food and quantity to get a detailed AI-powered nutritional breakdown.
        </motion.p>
      </header>

      <main className="max-w-2xl mx-auto px-4 pb-24">
        {/* Input Section */}
        <section className="bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-xl shadow-emerald-900/5 mb-12">
          <div className="space-y-4 mb-8">
            <AnimatePresence mode="popLayout">
              {inputs.map((input, index) => (
                <motion.div 
                  key={input.id}
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="flex flex-col md:flex-row gap-3 items-start md:items-center"
                >
                  <div className="flex-1 w-full">
                    <input 
                      type="text"
                      placeholder="Food name (e.g., Avocado)"
                      value={input.name}
                      onChange={(e) => updateInput(input.id, "name", e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                    />
                  </div>
                  <div className="w-full md:w-32">
                    <input 
                      type="text"
                      placeholder="Qty (e.g., 100g)"
                      value={input.quantity}
                      onChange={(e) => updateInput(input.id, "quantity", e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
                    />
                  </div>
                  {inputs.length > 1 && (
                    <button 
                      onClick={() => removeInput(input.id)}
                      className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="flex flex-wrap gap-3">
            <button 
              onClick={addInput}
              className="flex items-center gap-2 px-4 py-2 text-emerald-600 font-medium hover:bg-emerald-50 rounded-xl transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add Food
            </button>
            <button 
              onClick={clearInputs}
              className="flex items-center gap-2 px-4 py-2 text-slate-500 font-medium hover:bg-slate-50 rounded-xl transition-colors ml-auto"
            >
              <RotateCcw className="w-4 h-4" />
              Clear
            </button>
          </div>

          <button 
            onClick={handleCalculate}
            disabled={isLoading}
            className="w-full mt-8 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2 group relative overflow-hidden"
          >
            {isLoading ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-3"
              >
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm font-medium">{loadingMessage}</span>
              </motion.div>
            ) : (
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span>Calculate Nutrition</span>
              </div>
            )}
            
            {isLoading && (
              <motion.div 
                className="absolute inset-0 bg-emerald-500/20"
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              />
            )}
          </button>

          {error && (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 text-center text-red-500 text-sm font-medium"
            >
              {error}
            </motion.p>
          )}
        </section>

        {/* Results Section */}
        <AnimatePresence>
          {results && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              {/* Total Summary Card */}
              <div className="bg-emerald-900 text-white rounded-3xl p-8 shadow-2xl shadow-emerald-900/20">
                <h2 className="text-emerald-300 text-sm font-bold uppercase tracking-widest mb-6">Total Intake Summary</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-emerald-400 mb-1">
                      <Zap className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase">Calories</span>
                    </div>
                    <p className="text-3xl font-bold">{totalCalories.toLocaleString()}</p>
                    <p className="text-xs text-emerald-400/60">kcal</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-emerald-400 mb-1">
                      <Activity className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase">Protein</span>
                    </div>
                    <p className="text-3xl font-bold">{totalProtein.toFixed(1)}</p>
                    <p className="text-xs text-emerald-400/60">grams</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-emerald-400 mb-1">
                      <Droplets className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase">Fat</span>
                    </div>
                    <p className="text-3xl font-bold">{totalFat.toFixed(1)}</p>
                    <p className="text-xs text-emerald-400/60">grams</p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-emerald-400 mb-1">
                      <Wheat className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase">Carbs</span>
                    </div>
                    <p className="text-3xl font-bold">{totalCarbs.toFixed(1)}</p>
                    <p className="text-xs text-emerald-400/60">grams</p>
                  </div>
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="space-y-6">
                {results.map((item, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white border border-slate-100 rounded-3xl p-6 md:p-8 shadow-sm"
                  >
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 capitalize">{item.foodName}</h3>
                        <p className="text-slate-500 text-sm">{item.quantity}</p>
                      </div>
                      <div className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-sm font-bold">
                        {item.calories} kcal
                      </div>
                    </div>

                    <p className="text-slate-600 text-sm mb-8 leading-relaxed italic">
                      "{item.summary}"
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* Vitamins & Minerals */}
                      <div>
                        <h4 className="flex items-center gap-2 text-slate-900 font-bold mb-4 text-sm uppercase tracking-wider">
                          <Info className="w-4 h-4 text-emerald-500" />
                          Vitamins & Minerals
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {item.vitamins.map((v, i) => (
                            <span key={i} className="px-3 py-1 bg-slate-50 text-slate-600 rounded-lg text-xs font-medium border border-slate-100">
                              <span className="font-bold text-emerald-600 mr-1">{v.name}:</span> {v.value}
                            </span>
                          ))}
                          {item.additionalNutrients.map((n, i) => (
                            <span key={i} className="px-3 py-1 bg-slate-50 text-slate-600 rounded-lg text-xs font-medium border border-slate-100">
                              <span className="font-bold text-emerald-600 mr-1">{n.name}:</span> {n.value}{n.unit}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Amino Acids */}
                      <div>
                        <h4 className="flex items-center gap-2 text-slate-900 font-bold mb-4 text-sm uppercase tracking-wider">
                          <Dna className="w-4 h-4 text-emerald-500" />
                          Amino Acids
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {item.aminoAcids.length > 0 ? (
                            item.aminoAcids.map((a, i) => (
                              <span key={i} className="px-3 py-1 bg-emerald-50/50 text-emerald-700 rounded-lg text-xs font-medium border border-emerald-100/50">
                                {a.name}: {a.value}
                              </span>
                            ))
                          ) : (
                            <span className="text-slate-400 text-xs italic">Standard profile for this food group.</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-100 text-center text-slate-400 text-sm">
        <p>© {new Date().getFullYear()} NutriAI. Powered by Gemini AI.</p>
      </footer>
    </div>
  );
}
