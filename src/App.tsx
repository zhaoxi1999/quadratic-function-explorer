import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, XCircle, RefreshCw, BookOpen, Activity } from 'lucide-react';

const formatEquation = (a: number, h: number, k: number) => {
  if (a === 0) {
    return `y = ${k}`;
  }

  let eq = "y = ";
  
  if (a === 1) {
    // nothing
  } else if (a === -1) {
    eq += "-";
  } else {
    eq += a;
  }

  if (h === 0) {
    eq += "x²";
  } else if (h > 0) {
    eq += `(x - ${h})²`;
  } else {
    eq += `(x + ${Math.abs(h)})²`;
  }

  if (k > 0) {
    eq += ` + ${k}`;
  } else if (k < 0) {
    eq += ` - ${Math.abs(k)}`;
  }

  return eq;
};

const QuadraticExplorer = () => {
  const [a, setA] = useState(1);
  const [h, setH] = useState(0);
  const [k, setK] = useState(0);

  // SVG setup
  const width = 500;
  const height = 500;
  const domain = [-10, 10];
  const range = [-10, 10];
  
  const scaleX = width / (domain[1] - domain[0]);
  const scaleY = height / (range[1] - range[0]);

  const toSvgX = (x: number) => (x - domain[0]) * scaleX;
  const toSvgY = (y: number) => height - (y - range[0]) * scaleY;

  // Generate path
  const pathData = useMemo(() => {
    let d = "";
    const step = 0.1;
    for (let x = domain[0]; x <= domain[1]; x += step) {
      const y = a * Math.pow(x - h, 2) + k;
      // Clamp y to avoid drawing way outside the SVG which can cause issues
      const clampedY = Math.max(range[0] - 10, Math.min(range[1] + 10, y));
      const svgX = toSvgX(x);
      const svgY = toSvgY(clampedY);
      
      if (x === domain[0]) {
        d += `M ${svgX} ${svgY} `;
      } else {
        d += `L ${svgX} ${svgY} `;
      }
    }
    return d;
  }, [a, h, k]);

  // Generate grid lines
  const gridLines = [];
  for (let i = domain[0]; i <= domain[1]; i++) {
    gridLines.push(
      <line key={`v-${i}`} x1={toSvgX(i)} y1={0} x2={toSvgX(i)} y2={height} stroke={i === 0 ? "#94a3b8" : "#e2e8f0"} strokeWidth={i === 0 ? 2 : 1} />
    );
  }
  for (let i = range[0]; i <= range[1]; i++) {
    gridLines.push(
      <line key={`h-${i}`} x1={0} y1={toSvgY(i)} x2={width} y2={toSvgY(i)} stroke={i === 0 ? "#94a3b8" : "#e2e8f0"} strokeWidth={i === 0 ? 2 : 1} />
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col md:flex-row">
      <div className="p-6 md:w-1/2 border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50/50 flex flex-col">
        <h3 className="text-lg font-semibold mb-6 text-slate-800">参数控制</h3>
        
        <div className="space-y-8 flex-grow">
          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="font-medium text-slate-700">开口与宽度 (a)</label>
              <span className="text-indigo-600 font-mono font-semibold">{a.toFixed(1)}</span>
            </div>
            <input 
              type="range" min="-5" max="5" step="0.1" value={a} 
              onChange={(e) => setA(parseFloat(e.target.value))}
              className="w-full accent-indigo-600"
            />
            <p className="text-xs text-slate-500">a 决定了抛物线的开口方向和大小。a &gt; 0 向上，a &lt; 0 向下。</p>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="font-medium text-slate-700">水平平移 (h)</label>
              <span className="text-indigo-600 font-mono font-semibold">{h.toFixed(1)}</span>
            </div>
            <input 
              type="range" min="-10" max="10" step="0.5" value={h} 
              onChange={(e) => setH(parseFloat(e.target.value))}
              className="w-full accent-indigo-600"
            />
            <p className="text-xs text-slate-500">h 决定了抛物线的水平位置。h &gt; 0 向右平移，h &lt; 0 向左平移。</p>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <label className="font-medium text-slate-700">垂直平移 (k)</label>
              <span className="text-indigo-600 font-mono font-semibold">{k.toFixed(1)}</span>
            </div>
            <input 
              type="range" min="-10" max="10" step="0.5" value={k} 
              onChange={(e) => setK(parseFloat(e.target.value))}
              className="w-full accent-indigo-600"
            />
            <p className="text-xs text-slate-500">k 决定了抛物线的垂直位置。k &gt; 0 向上平移，k &lt; 0 向下平移。</p>
          </div>
        </div>

        <div className="mt-8 p-4 bg-indigo-50 rounded-xl border border-indigo-100 text-center">
          <div className="text-sm text-indigo-600 mb-1">当前函数解析式</div>
          <div className="text-xl font-serif text-indigo-900 font-medium">
            {formatEquation(a, h, k)}
          </div>
          <div className="text-sm text-indigo-600 mt-2">
            顶点坐标: ({h}, {k})
          </div>
        </div>
      </div>

      <div className="p-6 md:w-1/2 flex items-center justify-center bg-white">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-md aspect-square overflow-hidden rounded-lg border border-slate-100 shadow-inner">
          {/* Grid */}
          <g>{gridLines}</g>
          
          {/* Axes labels */}
          <text x={width - 15} y={toSvgY(0) - 10} className="text-xs fill-slate-500 font-mono">x</text>
          <text x={toSvgX(0) + 10} y={15} className="text-xs fill-slate-500 font-mono">y</text>
          
          {/* Origin */}
          <text x={toSvgX(0) - 15} y={toSvgY(0) + 15} className="text-xs fill-slate-500 font-mono">O</text>

          {/* The Parabola */}
          <path 
            d={pathData} 
            fill="none" 
            stroke="#4f46e5" 
            strokeWidth="3" 
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-all duration-75"
          />

          {/* Vertex */}
          <circle cx={toSvgX(h)} cy={toSvgY(k)} r="5" fill="#ef4444" className="transition-all duration-75" />
          <text x={toSvgX(h) + 10} y={toSvgY(k) - 10} className="text-xs fill-red-500 font-mono transition-all duration-75">
            ({h}, {k})
          </text>
        </svg>
      </div>
    </div>
  );
};

const questions = [
  {
    id: 1,
    question: "在二次函数 y = a(x-h)² + k 中，参数 a 的作用是什么？",
    options: [
      "只决定抛物线的水平位置",
      "只决定抛物线的垂直位置",
      "决定抛物线的开口方向和大小",
      "决定抛物线的顶点坐标"
    ],
    answer: 2
  },
  {
    id: 2,
    question: "如果将函数 y = x² 的图象向右平移 3 个单位，新的函数解析式是？",
    options: [
      "y = (x+3)²",
      "y = (x-3)²",
      "y = x² + 3",
      "y = x² - 3"
    ],
    answer: 1
  },
  {
    id: 3,
    question: "函数 y = -2(x+1)² - 4 的顶点坐标是？",
    options: [
      "(1, 4)",
      "(-1, 4)",
      "(1, -4)",
      "(-1, -4)"
    ],
    answer: 3
  },
  {
    id: 4,
    question: "当 a < 0 时，二次函数图象的开口方向是？",
    options: [
      "向上",
      "向下",
      "向左",
      "向右"
    ],
    answer: 1
  },
  {
    id: 5,
    question: "要使抛物线 y = x² 的顶点移动到 (2, 5)，需要进行怎样的平移？",
    options: [
      "向左平移 2 个单位，向上平移 5 个单位",
      "向右平移 2 个单位，向下平移 5 个单位",
      "向右平移 2 个单位，向上平移 5 个单位",
      "向左平移 2 个单位，向下平移 5 个单位"
    ],
    answer: 2
  }
];

const Quiz = () => {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSelect = (qId: number, optIdx: number) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [qId]: optIdx }));
  };

  const score = useMemo(() => {
    let s = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.answer) s++;
    });
    return s;
  }, [answers]);

  const reset = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
      <div className="space-y-8">
        {questions.map((q, idx) => (
          <div key={q.id} className="space-y-4">
            <h4 className="text-lg font-medium text-slate-800">
              {idx + 1}. {q.question}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {q.options.map((opt, optIdx) => {
                const isSelected = answers[q.id] === optIdx;
                const isCorrect = q.answer === optIdx;
                const isWrong = isSelected && !isCorrect;
                
                let btnClass = "p-4 rounded-xl border text-left transition-all ";
                
                if (!submitted) {
                  btnClass += isSelected 
                    ? "border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm" 
                    : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50 text-slate-700";
                } else {
                  if (isCorrect) {
                    btnClass += "border-emerald-500 bg-emerald-50 text-emerald-700";
                  } else if (isWrong) {
                    btnClass += "border-red-500 bg-red-50 text-red-700";
                  } else {
                    btnClass += "border-slate-200 bg-slate-50 text-slate-400 opacity-50";
                  }
                }

                return (
                  <button
                    key={optIdx}
                    onClick={() => handleSelect(q.id, optIdx)}
                    disabled={submitted}
                    className={btnClass}
                  >
                    <div className="flex items-center justify-between">
                      <span>{String.fromCharCode(65 + optIdx)}. {opt}</span>
                      {submitted && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 ml-2" />}
                      {submitted && isWrong && <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 ml-2" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 pt-8 border-t border-slate-200 flex flex-col items-center">
        {!submitted ? (
          <button
            onClick={() => setSubmitted(true)}
            disabled={Object.keys(answers).length < questions.length}
            className="px-8 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            提交答案
          </button>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-4"
          >
            <div className="text-2xl font-bold text-slate-800">
              你的得分: <span className={score === 5 ? "text-emerald-500" : "text-indigo-600"}>{score} / 5</span>
            </div>
            <p className="text-slate-600">
              {score === 5 ? "太棒了！你已经完全掌握了二次函数的平移与变换！" : "继续加油！回顾一下上面的交互演示，加深理解。"}
            </p>
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 px-6 py-2 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              重新测试
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
          <Activity className="w-6 h-6 text-indigo-600" />
          <h1 className="text-xl font-bold text-slate-800">二次函数探索之旅</h1>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-12">
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-indigo-500" />
              交互式图象演示
            </h2>
            <p className="text-slate-600 mt-2">
              调整下方的滑块，观察参数 a, h, k 如何影响二次函数 y = a(x - h)² + k 的图象。
            </p>
          </div>
          <QuadraticExplorer />
        </section>

        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              课后小测验
            </h2>
            <p className="text-slate-600 mt-2">
              检验你的学习成果！完成以下五道选择题。
            </p>
          </div>
          <Quiz />
        </section>
      </main>
    </div>
  );
}
