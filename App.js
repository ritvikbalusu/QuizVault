import React, { useState, useEffect } from 'react';
import { BookOpen, Upload, MessageSquare, Layers, BarChart3, Plus, Trash2, Brain, PlayCircle, CheckCircle, X, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

const QuizVault = () => {
  const [view, setView] = useState('library');
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [aiProcessing, setAiProcessing] = useState(false);

  // Chat state
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');

  // Flashcard state
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  // Quiz state
  const [quizActive, setQuizActive] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState([]);
  const [quizComplete, setQuizComplete] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    try {
      const stored = localStorage.getItem('quizvault-subjects');
      if (stored) {
        setSubjects(JSON.parse(stored));
      }
    } catch (error) {
      console.log('No existing data found');
    }
    setLoading(false);
  };

  const saveData = (updatedSubjects) => {
    try {
      localStorage.setItem('quizvault-subjects', JSON.stringify(updatedSubjects));
      setSubjects(updatedSubjects);
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setAiProcessing(true);
    
    try {
      let content = '';
      
      if (file.type === 'application/pdf') {
        // For PDF handling in production, you'd need a backend or use a library like pdf.js
        // For now, we'll just read text files
        alert('PDF support requires additional setup. Please use .txt or .md files for now.');
        setAiProcessing(false);
        return;
      } else {
        content = await file.text();
      }

      // Generate flashcards and quiz questions
      // NOTE: This requires an Anthropic API key
      // Uncomment and add your API key to enable
      /*
      const analysisResponse = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "YOUR_API_KEY_HERE",
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `Analyze this study material and create:
1. 8-10 flashcards (question and answer pairs)
2. 5 multiple choice quiz questions with 4 options each

Content: ${content.slice(0, 3000)}

Respond ONLY with valid JSON in this exact format:
{
  "flashcards": [{"question": "...", "answer": "..."}],
  "quiz": [{"question": "...", "options": ["A", "B", "C", "D"], "correct": 0}]
}`
          }]
        })
      });

      const analysisData = await analysisResponse.json();
      let text = analysisData.content[0].text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(text);
      */

      // Placeholder data for demo
      const parsed = {
        flashcards: [
          { question: "What is this content about?", answer: "Add your API key to generate real flashcards!" },
          { question: "Sample flashcard 2", answer: "This is a demo flashcard" }
        ],
        quiz: [
          { question: "Sample quiz question?", options: ["A", "B", "C", "D"], correct: 0 }
        ]
      };

      const newSubject = {
        id: Date.now(),
        name: file.name.replace(/\.[^/.]+$/, ''),
        content: content,
        flashcards: parsed.flashcards || [],
        quiz: parsed.quiz || [],
        createdAt: new Date().toISOString(),
        studyTime: 0,
        masteredCards: 0
      };

      const updated = [newSubject, ...subjects];
      saveData(updated);
      setSelectedSubject(newSubject);
      setView('chat');
    } catch (error) {
      console.error('Error processing file:', error);
      alert('Error processing file. Please try again.');
    }
    
    setAiProcessing(false);
  };

  const handlePasteContent = async () => {
    const content = prompt('Paste your study content here:');
    if (!content) return;

    setAiProcessing(true);

    try {
      // Same as above - add API key to enable real AI generation
      const parsed = {
        flashcards: [
          { question: "What is this content about?", answer: "Add your API key to generate real flashcards!" },
          { question: "Key concept from material", answer: "This is a demo flashcard" }
        ],
        quiz: [
          { question: "Sample quiz question about the material?", options: ["Option A", "Option B", "Option C", "Option D"], correct: 0 }
        ]
      };

      const newSubject = {
        id: Date.now(),
        name: `Study Session ${new Date().toLocaleDateString()}`,
        content: content,
        flashcards: parsed.flashcards || [],
        quiz: parsed.quiz || [],
        createdAt: new Date().toISOString(),
        studyTime: 0,
        masteredCards: 0
      };

      const updated = [newSubject, ...subjects];
      saveData(updated);
      setSelectedSubject(newSubject);
      setView('chat');
    } catch (error) {
      console.error('Error processing content:', error);
      alert('Error processing content. Please try again.');
    }

    setAiProcessing(false);
  };

  const sendChatMessage = async () => {
    if (!chatInput.trim() || !selectedSubject) return;

    const userMessage = { role: 'user', content: chatInput };
    setChatMessages([...chatMessages, userMessage]);
    setChatInput('');

    // AI chat requires API key - add yours to enable
    const aiMessage = {
      role: 'assistant',
      content: 'AI chat requires an API key. Add your Anthropic API key to the code to enable this feature!'
    };
    setChatMessages([...chatMessages, userMessage, aiMessage]);

    /*
    // Uncomment and add API key to enable
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "YOUR_API_KEY_HERE",
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [
            {
              role: "user",
              content: `You're a study assistant. Here's the study material: ${selectedSubject.content.slice(0, 2000)}
              
Now answer this question: ${chatInput}`
            }
          ]
        })
      });

      const data = await response.json();
      const aiMessage = { role: 'assistant', content: data.content[0].text };
      setChatMessages([...chatMessages, userMessage, aiMessage]);
    } catch (error) {
      console.error('Chat error:', error);
    }
    */
  };

  const deleteSubject = (id) => {
    const updated = subjects.filter(s => s.id !== id);
    saveData(updated);
    if (selectedSubject?.id === id) {
      setSelectedSubject(null);
      setView('library');
    }
  };

  const startQuiz = () => {
    setQuizActive(true);
    setCurrentQuestion(0);
    setQuizAnswers([]);
    setQuizComplete(false);
  };

  const answerQuizQuestion = (optionIndex) => {
    const newAnswers = [...quizAnswers, optionIndex];
    setQuizAnswers(newAnswers);

    if (currentQuestion < selectedSubject.quiz.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setQuizComplete(true);
    }
  };

  const nextCard = () => {
    if (currentCardIndex < selectedSubject.flashcards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setShowAnswer(false);
    }
  };

  const prevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
      setShowAnswer(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-indigo-950 flex items-center justify-center">
        <div className="text-white text-xl">Loading QuizVault...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-indigo-950 text-white">
      {/* Header */}
      <div className="bg-black/30 border-b border-purple-500/30 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Brain className="text-purple-400" size={32} />
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                QuizVault
              </span>
            </h1>
            {selectedSubject && (
              <button
                onClick={() => {
                  setSelectedSubject(null);
                  setView('library');
                  setChatMessages([]);
                }}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg transition-all"
              >
                Back to Library
              </button>
            )}
          </div>
          
          <div className="flex gap-2 overflow-x-auto">
            <button
              onClick={() => setView('library')}
              className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                view === 'library' ? 'bg-purple-600 text-white' : 'bg-purple-900/50 text-purple-300 hover:bg-purple-800/50'
              }`}
            >
              <BookOpen size={18} /> Library
            </button>
            {selectedSubject && (
              <>
                <button
                  onClick={() => setView('chat')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                    view === 'chat' ? 'bg-purple-600 text-white' : 'bg-purple-900/50 text-purple-300 hover:bg-purple-800/50'
                  }`}
                >
                  <MessageSquare size={18} /> Chat
                </button>
                <button
                  onClick={() => setView('flashcards')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                    view === 'flashcards' ? 'bg-purple-600 text-white' : 'bg-purple-900/50 text-purple-300 hover:bg-purple-800/50'
                  }`}
                >
                  <Layers size={18} /> Flashcards ({selectedSubject.flashcards.length})
                </button>
                <button
                  onClick={() => setView('quiz')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                    view === 'quiz' ? 'bg-purple-600 text-white' : 'bg-purple-900/50 text-purple-300 hover:bg-purple-800/50'
                  }`}
                >
                  <BarChart3 size={18} /> Quiz ({selectedSubject.quiz.length})
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Library View */}
        {view === 'library' && (
          <div>
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold mb-4">Your Study Library</h2>
              <div className="flex gap-4 justify-center">
                <label className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-lg font-bold cursor-pointer transition-all flex items-center gap-2">
                  <Upload size={20} />
                  Upload File
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    accept=".txt,.md"
                    className="hidden"
                    disabled={aiProcessing}
                  />
                </label>
                <button
                  onClick={handlePasteContent}
                  disabled={aiProcessing}
                  className="px-6 py-3 bg-purple-700 hover:bg-purple-800 rounded-lg font-bold transition-all flex items-center gap-2"
                >
                  <Plus size={20} />
                  Paste Content
                </button>
              </div>
              {aiProcessing && (
                <p className="mt-4 text-purple-300 animate-pulse">Processing your content...</p>
              )}
              <p className="mt-4 text-purple-300 text-sm">Note: Add your Anthropic API key to enable AI features</p>
            </div>

            {subjects.length === 0 ? (
              <div className="text-center py-12 text-purple-300">
                <BookOpen size={48} className="mx-auto mb-4 opacity-50" />
                <p>No study materials yet. Upload or paste content to get started!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {subjects.map(subject => (
                  <div
                    key={subject.id}
                    className="bg-purple-900/30 backdrop-blur-sm rounded-xl p-6 border border-purple-500/30 hover:border-purple-400/50 transition-all cursor-pointer"
                    onClick={() => {
                      setSelectedSubject(subject);
                      setView('chat');
                      setChatMessages([]);
                      setCurrentCardIndex(0);
                      setShowAnswer(false);
                    }}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xl font-bold text-purple-300">{subject.name}</h3>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSubject(subject.id);
                        }}
                        className="text-red-400 hover:text-red-300 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <div className="space-y-2 text-sm text-purple-200">
                      <div className="flex justify-between">
                        <span>Flashcards:</span>
                        <span className="font-bold">{subject.flashcards.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Quiz Questions:</span>
                        <span className="font-bold">{subject.quiz.length}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Created:</span>
                        <span>{new Date(subject.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Chat View */}
        {view === 'chat' && selectedSubject && (
          <div className="bg-purple-900/30 backdrop-blur-sm rounded-xl p-6 border border-purple-500/30">
            <h2 className="text-2xl font-bold mb-4 text-purple-300">{selectedSubject.name}</h2>
            
            <div className="bg-black/30 rounded-lg p-4 mb-4 h-96 overflow-y-auto">
              {chatMessages.length === 0 ? (
                <div className="text-center text-purple-300 py-12">
                  <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
                  <p>Ask me anything about this material!</p>
                  <p className="text-sm mt-2 text-purple-400">(Add API key to enable AI responses)</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-lg ${
                        msg.role === 'user'
                          ? 'bg-purple-600 ml-12'
                          : 'bg-purple-800/50 mr-12'
                      }`}
                    >
                      <p className="text-sm font-bold mb-1">
                        {msg.role === 'user' ? 'You' : 'QuizVault AI'}
                      </p>
                      <p>{msg.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                placeholder="Ask a question about this material..."
                className="flex-1 px-4 py-3 bg-purple-900/50 rounded-lg border border-purple-500/30 focus:border-purple-400 focus:outline-none"
              />
              <button
                onClick={sendChatMessage}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-lg font-bold transition-all"
              >
                Send
              </button>
            </div>
          </div>
        )}

        {/* Flashcards View */}
        {view === 'flashcards' && selectedSubject && (
          <div className="max-w-2xl mx-auto">
            {selectedSubject.flashcards.length === 0 ? (
              <div className="text-center py-12 text-purple-300">
                <Layers size={48} className="mx-auto mb-4 opacity-50" />
                <p>No flashcards available for this subject.</p>
              </div>
            ) : (
              <div>
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-purple-300 mb-2">Flashcards</h2>
                  <p className="text-purple-200">
                    Card {currentCardIndex + 1} of {selectedSubject.flashcards.length}
                  </p>
                </div>

                <div
                  className="bg-purple-900/30 backdrop-blur-sm rounded-xl p-12 border border-purple-500/30 min-h-80 flex flex-col items-center justify-center cursor-pointer transition-all hover:border-purple-400/50"
                  onClick={() => setShowAnswer(!showAnswer)}
                >
                  <div className="text-center">
                    <p className="text-sm text-purple-300 mb-4">
                      {showAnswer ? 'ANSWER' : 'QUESTION'}
                    </p>
                    <p className="text-2xl">
                      {showAnswer
                        ? selectedSubject.flashcards[currentCardIndex].answer
                        : selectedSubject.flashcards[currentCardIndex].question}
                    </p>
                    <p className="text-sm text-purple-300 mt-8">Click to flip</p>
                  </div>
                </div>

                <div className="flex justify-between items-center mt-6">
                  <button
                    onClick={prevCard}
                    disabled={currentCardIndex === 0}
                    className="px-6 py-3 bg-purple-700 hover:bg-purple-800 rounded-lg font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    <ChevronLeft size={20} /> Previous
                  </button>
                  
                  <button
                    onClick={() => {
                      setCurrentCardIndex(0);
                      setShowAnswer(false);
                    }}
                    className="px-6 py-3 bg-purple-700 hover:bg-purple-800 rounded-lg font-bold transition-all flex items-center gap-2"
                  >
                    <RotateCcw size={20} /> Restart
                  </button>

                  <button
                    onClick={nextCard}
                    disabled={currentCardIndex === selectedSubject.flashcards.length - 1}
                    className="px-6 py-3 bg-purple-700 hover:bg-purple-800 rounded-lg font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    Next <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quiz View */}
        {view === 'quiz' && selectedSubject && (
          <div className="max-w-2xl mx-auto">
            {selectedSubject.quiz.length === 0 ? (
              <div className="text-center py-12 text-purple-300">
                <BarChart3 size={48} className="mx-auto mb-4 opacity-50" />
                <p>No quiz questions available for this subject.</p>
              </div>
            ) : !quizActive ? (
              <div className="bg-purple-900/30 backdrop-blur-sm rounded-xl p-12 border border-purple-500/30 text-center">
                <h2 className="text-3xl font-bold mb-4 text-purple-300">Ready to Quiz?</h2>
                <p className="text-lg text-purple-200 mb-8">
                  Test your knowledge with {selectedSubject.quiz.length} questions
                </p>
                <button
                  onClick={startQuiz}
                  className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-lg font-bold text-xl transition-all flex items-center gap-2 mx-auto"
                >
                  <PlayCircle size={24} /> Start Quiz
                </button>
              </div>
            ) : quizComplete ? (
              <div className="bg-purple-900/30 backdrop-blur-sm rounded-xl p-12 border border-purple-500/30 text-center">
                <h2 className="text-3xl font-bold mb-4 text-purple-300">Quiz Complete!</h2>
                <p className="text-6xl font-bold mb-4 text-pink-400">
                  {quizAnswers.filter((ans, idx) => ans === selectedSubject.quiz[idx].correct).length} / {selectedSubject.quiz.length}
                </p>
                <p className="text-lg text-purple-200 mb-8">
                  {Math.round((quizAnswers.filter((ans, idx) => ans === selectedSubject.quiz[idx].correct).length / selectedSubject.quiz.length) * 100)}% Correct
                </p>
                <div className="space-y-4 mb-8">
                  {selectedSubject.quiz.map((q, idx) => (
                    <div key={idx} className="bg-black/30 rounded-lg p-4 text-left">
                      <p className="font-bold mb-2">{q.question}</p>
                      <p className={`${quizAnswers[idx] === q.correct ? 'text-green-400' : 'text-red-400'}`}>
                        Your answer: {q.options[quizAnswers[idx]]}
                        {quizAnswers[idx] !== q.correct && ` (Correct: ${q.options[q.correct]})`}
                      </p>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => {
                    setQuizActive(false);
                    setQuizComplete(false);
                    setQuizAnswers([]);
                    setCurrentQuestion(0);
                  }}
                  className="px-8 py-4 bg-purple-700 hover:bg-purple-800 rounded-lg font-bold transition-all flex items-center gap-2 mx-auto"
                >
                  <RotateCcw size={20} /> Try Again
                </button>
              </div>
            ) : (
              <div>
                <div className="text-center mb-6">
                  <p className="text-purple-200">
                    Question {currentQuestion + 1} of {selectedSubject.quiz.length}
                  </p>
                </div>

                <div className="bg-purple-900/30 backdrop-blur-sm rounded-xl p-8 border border-purple-500/30">
                  <h3 className="text-2xl font-bold mb-6 text-purple-300">
                    {selectedSubject.quiz[currentQuestion].question}
                  </h3>
                  <div className="space-y-3">
                    {selectedSubject.quiz[currentQuestion].options.map((option, idx) => (
                      <button
                        key={idx}
                        onClick={() => answerQuizQuestion(idx)}
                        className="w-full px-6 py-4 bg-purple-800/50 hover:bg-purple-700/50 rounded-lg text-left transition-all border border-purple-500/30 hover:border-purple-400/50"
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizVault;