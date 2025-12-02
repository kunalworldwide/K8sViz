import React, { useState } from 'react';
import { Concept, Flashcard } from '../types';
import { BookOpen, AlertTriangle, Lightbulb, GraduationCap, ChevronRight, RotateCw, BrainCircuit } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ConceptCardProps {
  concept: Concept;
}

const FlashcardView = ({ flashcards }: { flashcards: Flashcard[] }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);

    const handleNext = () => {
        setIsFlipped(false);
        setTimeout(() => setCurrentIndex((prev) => (prev + 1) % flashcards.length), 300);
    };

    const currentCard = flashcards[currentIndex];

    return (
        <div className="flex flex-col h-full bg-slate-800/50 rounded-xl border border-slate-700 p-6 relative">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-slate-200 font-semibold flex items-center gap-2">
                    <BrainCircuit size={18} className="text-pink-500" />
                    Knowledge Check
                </h3>
                <span className="text-xs font-mono text-slate-500">
                    {currentIndex + 1} / {flashcards.length}
                </span>
            </div>

            <div className="flex-1 perspective-1000 relative min-h-[200px]">
                <motion.div
                    className="relative w-full h-full cursor-pointer transition-transform duration-500"
                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                    transition={{ duration: 0.6, type: "spring", stiffness: 260, damping: 20 }}
                    onClick={() => setIsFlipped(!isFlipped)}
                    style={{ transformStyle: 'preserve-3d' }}
                >
                    {/* Front (Question) */}
                    <div 
                        className="absolute inset-0 bg-slate-900 border border-slate-600 rounded-xl p-8 flex flex-col items-center justify-center text-center shadow-xl"
                        style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                    >
                        <span className="text-xs text-slate-500 uppercase tracking-widest mb-4 font-bold">Question</span>
                        <p className="text-lg font-medium text-slate-100 leading-relaxed">{currentCard.question}</p>
                        <span className="absolute bottom-4 text-[10px] text-slate-600 flex items-center gap-1">
                            <RotateCw size={10} /> Click to flip
                        </span>
                    </div>

                    {/* Back (Answer) */}
                    <div 
                        className="absolute inset-0 bg-gradient-to-br from-indigo-900 to-slate-900 border border-indigo-500/50 rounded-xl p-8 flex flex-col items-center justify-center text-center shadow-xl"
                        style={{ 
                            transform: 'rotateY(180deg)', 
                            backfaceVisibility: 'hidden', 
                            WebkitBackfaceVisibility: 'hidden' 
                        }}
                    >
                         <span className="text-xs text-indigo-400 uppercase tracking-widest mb-4 font-bold">Answer</span>
                        <p className="text-lg font-medium text-white leading-relaxed">{currentCard.answer}</p>
                    </div>
                </motion.div>
            </div>

            <div className="mt-4 flex justify-end">
                <button 
                    onClick={handleNext}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm text-white transition-colors border border-slate-600"
                >
                    Next Card <ChevronRight size={14} />
                </button>
            </div>
        </div>
    );
};

const ConceptCard: React.FC<ConceptCardProps> = ({ concept }) => {
  const [activeTab, setActiveTab] = useState<'learn' | 'practice'>('learn');

  return (
    <div className="bg-slate-900 border-t border-slate-800 flex flex-col h-full">
      {/* Header Tabs */}
      <div className="flex border-b border-slate-800 px-6">
        <button
            onClick={() => setActiveTab('learn')}
            className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'learn' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
        >
            <BookOpen size={16} /> Learn
        </button>
        {concept.flashcards && concept.flashcards.length > 0 && (
            <button
                onClick={() => setActiveTab('practice')}
                className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'practice' ? 'border-pink-500 text-pink-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
            >
                <GraduationCap size={16} /> Practice
            </button>
        )}
      </div>

      <div className="p-6 overflow-y-auto flex-1">
        <AnimatePresence mode="wait">
            {activeTab === 'learn' ? (
                <motion.div 
                    key="learn"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex flex-col md:flex-row gap-8 h-full"
                >
                    <div className="flex-1 max-w-3xl">
                        <div className="flex items-center space-x-3 mb-4">
                        <div className={`p-2 rounded-lg bg-slate-800 ${concept.color}`}>
                            <BookOpen size={20} />
                        </div>
                        <h2 className={`text-xl font-bold ${concept.color}`}>{concept.title}</h2>
                        </div>
                        
                        <p className="text-lg text-slate-200 mb-6 leading-relaxed">
                            {concept.oneLiner}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center">
                                        <Lightbulb size={12} className="mr-2 text-yellow-500"/> Why it exists
                                    </h3>
                                    <p className="text-sm text-slate-300 leading-relaxed">{concept.why}</p>
                                </div>
                                <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                        Visual Analogy
                                    </h3>
                                    <p className="text-sm text-slate-300 italic">"{concept.analogy}"</p>
                                </div>
                            </div>

                            <div className="bg-slate-800/30 rounded-lg p-4 border border-slate-700/50 h-fit">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center">
                                    <AlertTriangle size={12} className="mr-2 text-orange-500"/> Key Details
                                </h3>
                                <ul className="text-sm text-slate-400 space-y-2 list-disc list-inside">
                                    <li><code className="text-slate-200 bg-slate-800 px-1 rounded text-xs">apiVersion</code>: Version of the schema</li>
                                    <li><code className="text-slate-200 bg-slate-800 px-1 rounded text-xs">kind</code>: Type of resource</li>
                                    <li><code className="text-slate-200 bg-slate-800 px-1 rounded text-xs">metadata</code>: Name, labels</li>
                                </ul>
                                <div className="mt-4 pt-4 border-t border-slate-700/50">
                                    <div className="text-xs text-slate-500 mb-2">Try running this command:</div>
                                    <code className="block bg-slate-950 p-2 rounded text-green-400 font-mono text-xs border border-slate-800 select-all">
                                        kubectl explain {concept.id}
                                    </code>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            ) : (
                <motion.div
                    key="practice"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="h-full max-w-2xl mx-auto"
                >
                    {concept.flashcards && <FlashcardView flashcards={concept.flashcards} />}
                </motion.div>
            )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ConceptCard;
