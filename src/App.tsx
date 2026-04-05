import { useState, useEffect } from 'react';
import { BrainCircuit, BookOpen, Sparkles, SlidersHorizontal } from 'lucide-react';
import { parseProblemText, ParsedSchema, SAMPLE_PROBLEMS } from './lib/parser';
import { Visualizer } from './components/Visualizer';

function App() {
  const [text, setText] = useState(SAMPLE_PROBLEMS[0].text);
  const [schema, setSchema] = useState<ParsedSchema>(parseProblemText(SAMPLE_PROBLEMS[0].text));
  const [variables, setVariables] = useState<Record<string, number>>({});

  useEffect(() => {
    const newSchema = parseProblemText(text);
    setSchema(newSchema);
    
    // Initialize variables that don't exist yet, preserve existing
    const newVars: Record<string, number> = {};
    newSchema.variables.forEach(v => {
      newVars[v.id] = variables[v.id] !== undefined ? variables[v.id] : v.value;
    });
    setVariables(newVars);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  const handleVariableChange = (id: string, value: number) => {
    setVariables(prev => ({ ...prev, [id]: value }));
  };

  const loadSample = (sampleText: string) => {
    setText(sampleText);
    const newSchema = parseProblemText(sampleText);
    setSchema(newSchema);
    const newVars: Record<string, number> = {};
    newSchema.variables.forEach(v => {
      newVars[v.id] = v.value;
    });
    setVariables(newVars);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-inner">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">MathLens</h1>
              <p className="text-xs font-medium text-indigo-600">Interactive Word-Problem Visualizer</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
              <Sparkles className="w-3 h-3" />
              <span>Real-time NLP</span>
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-8rem)]">
          
          {/* Left Panel - Input & Controls */}
          <div className="lg:col-span-4 flex flex-col space-y-6 h-full overflow-y-auto pr-2 pb-8">
            {/* Input Section */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
              <div className="flex items-center space-x-2 mb-3">
                <BookOpen className="w-5 h-5 text-indigo-600" />
                <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wider">The Problem</h2>
              </div>
              
              <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
                {SAMPLE_PROBLEMS.map((sample, idx) => (
                  <button
                    key={idx}
                    onClick={() => loadSample(sample.text)}
                    className="flex-none text-xs px-3 py-1.5 bg-gray-100 hover:bg-indigo-50 hover:text-indigo-700 text-gray-600 rounded-md font-medium transition-colors"
                  >
                    {sample.title}
                  </button>
                ))}
              </div>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full h-40 p-3 text-sm text-gray-700 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none leading-relaxed"
                placeholder="Type a math word problem here..."
              />
            </div>

            {/* Extracted Variables Section */}
            <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex-1">
              <div className="flex items-center space-x-2 mb-5">
                <SlidersHorizontal className="w-5 h-5 text-emerald-600" />
                <h2 className="text-sm font-semibold text-gray-800 uppercase tracking-wider">Interactive Variables</h2>
              </div>

              {schema.type === 'unknown' ? (
                <div className="text-center py-8 text-sm text-gray-500">
                  <p>No interactive variables found.</p>
                  <p className="mt-2 text-xs">Try using keywords like 'train', 'mph', 'paint', 'hours'.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {schema.variables.map(variable => (
                    <div key={variable.id} className="space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="text-sm font-medium text-gray-700">{variable.name}</label>
                        <span className="text-sm font-bold font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                          {variables[variable.id]} {variable.unit}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={variable.min}
                        max={variable.max}
                        step={1}
                        value={variables[variable.id] || variable.value}
                        onChange={(e) => handleVariableChange(variable.id, parseFloat(e.target.value))}
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                      <div className="flex justify-between text-xs text-gray-400">
                        <span>{variable.min}</span>
                        <span>{variable.max}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Panel - Visualization */}
          <div className="lg:col-span-8 h-full min-h-[500px]">
            <Visualizer schema={schema} variables={variables} />
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;
