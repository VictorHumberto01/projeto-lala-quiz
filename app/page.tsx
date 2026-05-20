"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { quizQuestions, Question } from "./questions";
import {
  playClickSound,
  playSuccessSound,
  playFailureSound,
  playVictorySound,
  resumeAudioContext,
} from "./audio";

type GameState = "START" | "QUIZ" | "FEEDBACK" | "RESULT";
type Difficulty = "facil" | "medio" | "dificil";

interface AnswerRecord {
  question: Question;
  selectedIdx: number;
  isCorrect: boolean;
}

export default function Home() {
  const [gameState, setGameState] = useState<GameState>("START");
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(25);
  const [answersHistory, setAnswersHistory] = useState<AnswerRecord[]>([]);
  const [mascotState, setMascotState] = useState<"idle" | "happy" | "sad" | "thinking">("idle");
  const [darkMode, setDarkMode] = useState(false);
  const [bubbles, setBubbles] = useState<Array<{ id: number; left: string; size: string; delay: string; duration: string }>>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const feedbackRef = useRef<HTMLDivElement | null>(null);

  // Scroll suave para revelar o feedback da resposta no celular
  useEffect(() => {
    if (gameState === "FEEDBACK") {
      const timer = setTimeout(() => {
        feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [gameState]);

  // Inicializa bolhas flutuantes decorativas (Frutiger Aero)
  useEffect(() => {
    const list = Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: `${Math.random() * 30 + 15}px`,
      delay: `${Math.random() * 8}s`,
      duration: `${Math.random() * 8 + 6}s`,
    }));
    setBubbles(list);
  }, []);

  // Inicializa o modo escuro com base na preferência do sistema
  useEffect(() => {
    if (typeof window !== "undefined") {
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (prefersDark) {
        setDarkMode(true);
        document.documentElement.classList.add("dark");
      }
    }
  }, []);

  // Lógica do temporizador de perguntas
  useEffect(() => {
    if (gameState === "QUIZ") {
      if (timeLeft > 0) {
        timerRef.current = setTimeout(() => {
          setTimeLeft((prev) => prev - 1);
          if (timeLeft <= 8) {
            setMascotState("thinking");
          }
        }, 1000);
      } else {
        // Tempo esgotado é considerado resposta errada (índice -1)
        handleAnswerSelection(-1);
      }
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [timeLeft, gameState]);

  // Alterna o Dark Mode manipulando a classe na tag html
  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    if (!darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    playClick();
  };

  const playClick = useCallback(() => {
    try {
      playClickSound();
    } catch (e) {
      console.warn("Audio play blocked/failed", e);
    }
  }, []);

  const handleStartGame = (diff: Difficulty) => {
    resumeAudioContext();
    playClick();
    setDifficulty(diff);
    setCurrentQuestionIdx(0);
    setScore(0);
    setAnswersHistory([]);
    setSelectedOption(null);
    setTimeLeft(25);
    setMascotState("idle");
    setGameState("QUIZ");
  };

  const handleAnswerSelection = (optionIdx: number) => {
    if (gameState !== "QUIZ" || !difficulty) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    const currentQuestions = quizQuestions[difficulty];
    const currentQuestion = currentQuestions[currentQuestionIdx];
    const isCorrect = optionIdx === currentQuestion.answer;

    setSelectedOption(optionIdx);
    setAnswersHistory((prev) => [
      ...prev,
      {
        question: currentQuestion,
        selectedIdx: optionIdx,
        isCorrect,
      },
    ]);

    if (isCorrect) {
      setScore((prev) => prev + 1);
      setMascotState("happy");
      playSuccessSound();
    } else {
      setMascotState("sad");
      playFailureSound();
    }

    setGameState("FEEDBACK");
  };

  const handleNextQuestion = () => {
    playClick();
    if (!difficulty) return;

    const currentQuestions = quizQuestions[difficulty];
    const nextIdx = currentQuestionIdx + 1;

    if (nextIdx < currentQuestions.length) {
      setCurrentQuestionIdx(nextIdx);
      setSelectedOption(null);
      setTimeLeft(25);
      setMascotState("idle");
      setGameState("QUIZ");
    } else {
      // Fim do quiz
      setGameState("RESULT");
      playVictorySound();
    }
  };

  const handleRestart = useCallback(() => {
    playClick();
    setGameState("START");
    setDifficulty(null);
    setAnswersHistory([]);
    setScore(0);
  }, [playClick]);

  // Keyboard shortcut to return to start (Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleRestart();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleRestart]);

  const currentQuestions = difficulty ? quizQuestions[difficulty] : [];
  const currentQuestion = currentQuestions[currentQuestionIdx];
  const incorrectAnswers = answersHistory.filter((item) => !item.isCorrect);

  // Obter imagem do troféu/status no final
  const getScoreBadge = () => {
    const total = currentQuestions.length || 8;
    const ratio = score / total;
    if (ratio === 1) {
      return { title: "Super Gênio Tech!", desc: "Você acertou todas! O Lalo está muito orgulhoso!", color: "from-amber-400 to-yellow-300", icon: "👑" };
    } else if (ratio >= 0.7) {
      return { title: "Explorador da Internet!", desc: "Excelente! Você conhece muito sobre tecnologia!", color: "from-sky-300 to-indigo-300", icon: "🌟" };
    } else if (ratio >= 0.4) {
      return { title: "Aprendiz Curioso!", desc: "Bom trabalho! Continue jogando para aprender mais!", color: "from-teal-300 to-emerald-300", icon: "🌱" };
    } else {
      return { title: "Recruta Digital!", desc: "Valeu a tentativa! Vamos jogar de novo para treinar seu cérebro?", color: "from-orange-300 to-red-300", icon: "🎮" };
    }
  };

  return (
    <div className={`aurora-bg flex flex-col flex-1 items-center justify-between min-h-screen relative p-4 sm:p-8 select-none transition-colors duration-500`}>
      {/* Nuvens Decorativas Frutiger Aero */}
      <div className="absolute top-10 left-10 w-32 h-10 bg-white/40 blur-md rounded-full pointer-events-none animate-float-slow"></div>
      <div className="absolute top-24 right-16 w-44 h-12 bg-white/30 blur-lg rounded-full pointer-events-none animate-float-slow" style={{ animationDelay: "1s" }}></div>

      {/* Bolhas Flutuantes de Fundo */}
      <div className="bubble-bg">
        {bubbles.map((bubble) => (
          <div
            key={bubble.id}
            className="bubble-element"
            style={{
              left: bubble.left,
              width: bubble.size,
              height: bubble.size,
              animationDelay: bubble.delay,
              animationDuration: bubble.duration,
            }}
          />
        ))}
      </div>

      {/* Header do Jogo */}
      <header className="w-full max-w-4xl glass-panel p-4 px-6 flex items-center justify-between z-10 shadow-lg border-white/60 dark:border-white/10 relative overflow-hidden shine-effect">
        {/* Glow de Fundo/Reflexo Frutiger Aero no Header */}
        <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/35 to-transparent rounded-t-[24px] pointer-events-none" />
        
        {/* Logo / Título Clickable para Voltar ao Início */}
        <button
          onClick={handleRestart}
          onMouseEnter={playClick}
          className="flex items-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all text-left cursor-pointer group focus:outline-none"
          title="Voltar ao Início"
        >
          <div className="w-12 h-12 bg-gradient-to-tr from-cyan-400 via-sky-400 to-green-300 rounded-full flex items-center justify-center shadow-md border-2 border-white group-hover:shadow-[0_0_15px_rgba(56,189,248,0.7)] group-hover:rotate-12 transition-all duration-300">
            <span className="text-2xl font-bold filter drop-shadow">💧</span>
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-teal-500 to-green-500 dark:from-sky-400 dark:via-cyan-300 dark:to-emerald-400 drop-shadow-sm font-sans group-hover:from-blue-500 group-hover:to-green-400 transition-colors duration-300">
              Tech Quiz Brasil
            </h1>
            <p className="text-[9px] font-bold text-blue-700/50 dark:text-cyan-400/40 -mt-1 group-hover:text-blue-500 dark:group-hover:text-cyan-300 transition-colors duration-300">
              Com o Lalo! 🎮
            </p>
          </div>
        </button>

        {/* Controles de Navegação */}
        <div className="flex items-center gap-3">
          {/* Botão de Voltar ao Início (Atalho) */}
          <button
            onClick={handleRestart}
            onMouseEnter={playClick}
            className={`glossy-btn ${
              gameState === "START" 
                ? "opacity-50 pointer-events-none" 
                : "shine-effect"
            } btn-blue py-2.5 px-4 rounded-xl text-sm flex items-center gap-1.5 cursor-pointer shadow-md`}
            title="Voltar ao Início (Atalho: Esc)"
          >
            <span className="text-base">🏠</span>
            <span className="hidden sm:inline">Início</span>
            <kbd className="hidden md:inline-block px-1.5 py-0.5 text-[9px] bg-white/20 rounded border border-white/30 text-white font-mono font-medium ml-1">
              Esc
            </kbd>
          </button>

          {/* Botão de Tema */}
          <button
            onClick={toggleDarkMode}
            className="glass-panel p-2.5 rounded-xl hover:scale-110 active:scale-95 transition-all text-lg cursor-pointer border-white/60 dark:border-white/10 hover:bg-white/70 dark:hover:bg-sky-900/60 shadow-inner flex items-center justify-center relative overflow-hidden"
            title="Alternar Tema"
          >
            <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent pointer-events-none" />
            {darkMode ? "☀️" : "🌙"}
          </button>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="w-full max-w-3xl flex-1 flex flex-col items-center justify-center py-6 sm:py-10 z-10">
        {/* TELA DE INÍCIO */}
        {gameState === "START" && (
          <div className="glass-panel w-full p-6 sm:p-10 flex flex-col items-center text-center shadow-2xl relative">
            <div className="absolute top-2 right-4 text-xs font-bold text-teal-600/70 dark:text-teal-400/50">v1.2</div>
            
            {/* Mascot Lalo dando boas-vindas */}
            <div className="mb-6">
              <LaloMascot state={mascotState} />
            </div>

            <div className="max-w-md mb-8">
              <div className="inline-block px-4 py-2 bg-blue-100 dark:bg-sky-950/60 border border-blue-200 dark:border-sky-800 rounded-2xl mb-4 text-sm font-bold text-blue-700 dark:text-sky-300 shadow-inner">
                Oi! Eu sou o Lalo! 👋
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-blue-800 dark:text-sky-200 mb-2">
                Preparado para o desafio?
              </h2>
              <p className="text-sm sm:text-base text-blue-900/70 dark:text-sky-300/75">
                Escolha um nível de dificuldade abaixo para testar seus superpoderes sobre computadores, internet e tecnologia!
              </p>
            </div>

            {/* Seleção de Dificuldade */}
            <div className="flex flex-col sm:flex-row gap-4 w-full max-w-lg justify-center">
              <button
                onClick={() => handleStartGame("facil")}
                onMouseEnter={playClick}
                className="glossy-btn btn-green flex-1 py-4 px-6 rounded-2xl text-lg flex flex-col items-center gap-1 cursor-pointer"
              >
                <span className="text-2xl">🌱</span>
                <span>Fácil</span>
                <span className="text-xs font-normal opacity-90">Para começar!</span>
              </button>
              <button
                onClick={() => handleStartGame("medio")}
                onMouseEnter={playClick}
                className="glossy-btn btn-blue flex-1 py-4 px-6 rounded-2xl text-lg flex flex-col items-center gap-1 cursor-pointer"
              >
                <span className="text-2xl">🌐</span>
                <span>Médio</span>
                <span className="text-xs font-normal opacity-90">Ficando esperto!</span>
              </button>
              <button
                onClick={() => handleStartGame("dificil")}
                onMouseEnter={playClick}
                className="glossy-btn btn-orange flex-1 py-4 px-6 rounded-2xl text-lg flex flex-col items-center gap-1 cursor-pointer"
              >
                <span className="text-2xl">🤖</span>
                <span>Difícil</span>
                <span className="text-xs font-normal opacity-90">Modo Cientista!</span>
              </button>
            </div>
          </div>
        )}

        {/* TELA DE JOGO OU FEEDBACK */}
        {(gameState === "QUIZ" || gameState === "FEEDBACK") && currentQuestion && (
          <div className="w-full flex flex-col gap-6">
            {/* Status do Jogo */}
            <div className="glass-panel p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
              <div className="flex items-center gap-2 font-bold text-sm text-blue-700 dark:text-sky-300">
                <span className="px-3 py-1 bg-white/70 dark:bg-sky-900/60 rounded-full border border-blue-200 dark:border-sky-700 capitalize">
                  Dificuldade: {difficulty}
                </span>
                <span className="px-3 py-1 bg-white/70 dark:bg-sky-900/60 rounded-full border border-blue-200 dark:border-sky-700">
                  Pergunta {currentQuestionIdx + 1}/{currentQuestions.length}
                </span>
              </div>

              {/* Placar e Barra de Progresso */}
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="text-sm font-bold text-green-600 dark:text-emerald-400 flex items-center gap-1 shrink-0">
                  ⭐ <span className="bg-white/70 dark:bg-emerald-950/60 px-2 py-0.5 rounded-lg border border-green-200 dark:border-green-800">{score} acertos</span>
                </div>
                
                {/* Tubo de Água (ProgressBar) */}
                <div className="w-full sm:w-36 h-5 bg-blue-200/50 dark:bg-sky-950/50 rounded-full overflow-hidden border border-white/60 dark:border-sky-850 shadow-inner relative flex items-center">
                  <div
                    className="h-full bg-gradient-to-r from-teal-400 to-cyan-400 dark:from-teal-500 dark:to-cyan-500 rounded-full transition-all duration-300 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6)]"
                    style={{ width: `${((currentQuestionIdx) / currentQuestions.length) * 100}%` }}
                  />
                  <div className="absolute inset-0 flex justify-around pointer-events-none opacity-40">
                    <span className="w-1 h-1 bg-white rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></span>
                    <span className="w-1 h-1 bg-white rounded-full animate-bounce" style={{ animationDelay: "0.5s" }}></span>
                  </div>
                </div>
              </div>
            </div>

            {/* Mascot Lalo + Caixa de Pergunta */}
            <div className="flex flex-col md:flex-row items-center gap-4 w-full">
              {/* Lalo ao lado da pergunta */}
              <div className="shrink-0 flex flex-col items-center">
                <LaloMascot state={mascotState} />
                <div className="text-xs font-bold mt-1 text-blue-700/60 dark:text-cyan-400/40">Lalo</div>
              </div>

              {/* Caixa da pergunta em vidro */}
              <div className="glass-panel w-full p-6 sm:p-8 flex-1 relative min-h-[140px] flex flex-col justify-between shadow-lg">
                <div className="absolute top-2 left-4 text-xs font-black text-cyan-600/30 dark:text-cyan-400/20">PERGUNTA</div>
                
                {/* Tempo Restante */}
                {gameState === "QUIZ" && (
                  <div className="absolute top-3 right-4 flex items-center gap-1.5 bg-white/60 dark:bg-sky-900/60 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-sky-700 text-xs font-bold">
                    ⏱️ <span className={`${timeLeft <= 8 ? "text-red-500 animate-pulse font-black" : "text-blue-800 dark:text-sky-300"}`}>{timeLeft}s</span>
                  </div>
                )}

                <h3 className="text-lg sm:text-xl font-bold text-blue-900 dark:text-sky-100 mt-2">
                  {currentQuestion.question}
                </h3>
              </div>
            </div>

            {/* Alternativas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrectAnswer = idx === currentQuestion.answer;
                
                let btnStyle = "glass-panel hover:bg-white/80 dark:hover:bg-sky-900/50 text-blue-950 dark:text-sky-100 border-white/70";
                
                if (gameState === "FEEDBACK") {
                  if (isCorrectAnswer) {
                    btnStyle = "bg-gradient-to-b from-green-400 to-green-600 text-white border-green-700 shadow-[inset_0_4px_0_rgba(255,255,255,0.4)]";
                  } else if (isSelected) {
                    btnStyle = "bg-gradient-to-b from-red-400 to-red-600 text-white border-red-700 shadow-[inset_0_4px_0_rgba(255,255,255,0.4)]";
                  } else {
                    btnStyle = "opacity-45 bg-white/20 text-blue-950 dark:text-sky-100 border-white/20 pointer-events-none";
                  }
                }

                return (
                  <button
                    key={idx}
                    disabled={gameState === "FEEDBACK"}
                    onClick={() => handleAnswerSelection(idx)}
                    onMouseEnter={playClick}
                    className={`glossy-btn text-left p-5 rounded-2xl text-sm sm:text-base flex items-start gap-3 cursor-pointer ${btnStyle}`}
                  >
                    <span className="w-6 h-6 bg-blue-100 dark:bg-sky-950/80 rounded-full flex items-center justify-center text-xs font-black shrink-0 border border-blue-300 dark:border-sky-800 text-blue-800 dark:text-sky-300">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="font-semibold">{option}</span>
                  </button>
                );
              })}
            </div>

            {gameState === "FEEDBACK" && (
              <div
                ref={feedbackRef}
                className="glass-panel p-6 border-l-8 border-l-cyan-400 dark:border-l-cyan-500 shadow-lg animate-float-slow"
              >
                <h4 className="font-black text-cyan-800 dark:text-cyan-300 flex items-center gap-2 text-sm sm:text-base mb-2">
                  💡 Explicação do Lalo:
                </h4>
                <p className="text-sm sm:text-base text-blue-900/90 dark:text-sky-200/90 leading-relaxed font-medium">
                  {currentQuestion.explanation}
                </p>
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={handleNextQuestion}
                    onMouseEnter={playClick}
                    className="glossy-btn btn-blue py-3 px-8 rounded-full text-base flex items-center gap-2 cursor-pointer cursor-pointer shadow-lg"
                  >
                    <span>Avançar</span>
                    <span>➡️</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TELA DE RESULTADOS E ESTATÍSTICAS */}
        {gameState === "RESULT" && (
          <div className="w-full flex flex-col gap-6">
            {/* Painel Principal de Vitória */}
            <div className="glass-panel w-full p-6 sm:p-10 flex flex-col items-center text-center shadow-2xl relative">
              <div className="absolute top-4 left-4 text-3xl">🥳</div>
              <div className="absolute top-4 right-4 text-3xl">🎈</div>

              {/* Medalha / Distintivo */}
              <div className={`w-28 h-28 bg-gradient-to-b ${getScoreBadge().color} rounded-full flex items-center justify-center shadow-2xl border-4 border-white dark:border-sky-900 relative mb-6 animate-float-slow pulse-glow`}>
                <span className="text-6xl">{getScoreBadge().icon}</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-black text-blue-800 dark:text-sky-200 mb-1">
                {getScoreBadge().title}
              </h2>
              <p className="text-base font-bold text-blue-900/70 dark:text-sky-300/70 mb-6 max-w-md">
                {getScoreBadge().desc}
              </p>

              {/* Painel de Métricas */}
              <div className="grid grid-cols-3 gap-3 sm:gap-6 w-full max-w-md mb-8">
                <div className="glass-panel-inner p-3 rounded-2xl flex flex-col items-center">
                  <span className="text-xs font-bold text-blue-700/60 dark:text-sky-400/60">Total</span>
                  <span className="text-xl sm:text-2xl font-black text-blue-800 dark:text-sky-200">{currentQuestions.length}</span>
                </div>
                <div className="glass-panel-inner p-3 rounded-2xl flex flex-col items-center border-l-4 border-l-green-400">
                  <span className="text-xs font-bold text-green-700/60 dark:text-green-400/60">Acertos</span>
                  <span className="text-xl sm:text-2xl font-black text-green-600 dark:text-green-400">{score}</span>
                </div>
                <div className="glass-panel-inner p-3 rounded-2xl flex flex-col items-center border-l-4 border-l-red-400">
                  <span className="text-xs font-bold text-red-700/60 dark:text-red-400/60">Erros</span>
                  <span className="text-xl sm:text-2xl font-black text-red-500 dark:text-red-400">{incorrectAnswers.length}</span>
                </div>
              </div>

              {/* Botão de Jogar de Novo no topo da seção */}
              <button
                onClick={handleRestart}
                onMouseEnter={playClick}
                className="glossy-btn btn-green py-4 px-10 rounded-full text-lg flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <span>Jogar Novamente</span>
                <span>🔄</span>
              </button>
            </div>

            {/* SEÇÃO DE ESTATÍSTICAS DE ERROS */}
            {incorrectAnswers.length > 0 ? (
              <div className="glass-panel w-full p-5 sm:p-8 shadow-xl">
                <h3 className="text-xl sm:text-2xl font-black text-red-700 dark:text-red-400 flex items-center gap-2 mb-6">
                  🔍 O que podemos aprender? ({incorrectAnswers.length} erro{incorrectAnswers.length > 1 ? "s" : ""})
                </h3>
                
                <div className="flex flex-col gap-6">
                  {incorrectAnswers.map((item, index) => (
                    <div
                      key={index}
                      className="glass-panel-inner p-4 sm:p-5 rounded-2xl border-l-8 border-l-red-500 dark:border-l-red-600 flex flex-col gap-3 relative shadow-inner"
                    >
                      {/* Número da questão */}
                      <span className="absolute top-2 right-4 text-xs font-black text-red-600/30 dark:text-red-400/20">
                        QUESTÃO #{item.question.id}
                      </span>

                      {/* Título da pergunta */}
                      <h4 className="text-sm sm:text-base font-extrabold text-blue-950 dark:text-sky-100 pr-16 leading-tight">
                        {item.question.question}
                      </h4>

                      {/* Respostas do usuário */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm font-semibold mt-1">
                        <div className="flex items-center gap-2 bg-red-50 dark:bg-red-950/40 p-2 rounded-xl text-red-800 dark:text-red-300 border border-red-200/50 dark:border-red-900/50">
                          <span className="text-base shrink-0">❌</span>
                          <span>
                            Sua resposta:{" "}
                            <strong>
                              {item.selectedIdx === -1
                                ? "Tempo Esgotado"
                                : item.question.options[item.selectedIdx]}
                            </strong>
                          </span>
                        </div>
                        <div className="flex items-center gap-2 bg-green-50 dark:bg-green-950/40 p-2 rounded-xl text-green-800 dark:text-green-300 border border-green-200/50 dark:border-green-900/50">
                          <span className="text-base shrink-0">✅</span>
                          <span>
                            Resposta certa:{" "}
                            <strong>{item.question.options[item.question.answer]}</strong>
                          </span>
                        </div>
                      </div>

                      {/* Dica amigável do mascote */}
                      <div className="mt-2 bg-cyan-50/50 dark:bg-cyan-950/30 p-3 rounded-xl border border-cyan-100 dark:border-cyan-900/50 flex gap-2.5 items-start">
                        <span className="text-xl shrink-0">💡</span>
                        <div className="text-xs sm:text-sm text-cyan-900 dark:text-cyan-200 leading-relaxed font-semibold">
                          <span className="font-bold text-cyan-800 dark:text-cyan-400 block mb-0.5">Explicação do Lalo:</span>
                          {item.question.explanation}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="glass-panel w-full p-8 text-center shadow-lg border-l-8 border-l-green-400 flex flex-col items-center">
                <span className="text-5xl mb-3 animate-bounce">🏆</span>
                <h3 className="text-xl sm:text-2xl font-black text-green-700 dark:text-green-400 mb-1">
                  Desempenho Perfeito!
                </h3>
                <p className="text-sm font-semibold text-blue-900/70 dark:text-sky-300/70">
                  Você não errou nenhuma pergunta! Que inteligência incrível! 🌐✨
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer / Rodapé */}
      <footer className="w-full max-w-4xl text-center py-4 z-10">
        <p className="text-[10px] sm:text-xs font-bold text-blue-800/40 dark:text-cyan-300/30">
          Tech Quiz Brasil
        </p>
      </footer>
    </div>
  );
}

// Subcomponente Mascot Lalo (Inline SVG com reações lúdicas)
interface LaloProps {
  state: "idle" | "happy" | "sad" | "thinking";
}

function LaloMascot({ state }: LaloProps) {
  // Configuração das animações e expressões baseadas no estado
  let bounceClass = "animate-float-slow";
  let faceColor = "#00e1ff"; // Ciano elétrico
  let displayExpression = (
    <>
      {/* Olhos felizes piscando */}
      <ellipse cx="40" cy="45" rx="5" ry="8" fill="#000" className="animate-pulse" />
      <ellipse cx="60" cy="45" rx="5" ry="8" fill="#000" className="animate-pulse" />
      {/* Sorriso fofo */}
      <path d="M 42 55 Q 50 63 58 55" stroke="#000" strokeWidth="3" strokeLinecap="round" fill="none" />
    </>
  );

  if (state === "happy") {
    bounceClass = "animate-wiggle-play";
    faceColor = "#39ff14"; // Verde neon
    displayExpression = (
      <>
        {/* Olhos de estrelinhas brilhantes */}
        <text x="35" y="49" fontSize="16" fontWeight="bold" textAnchor="middle" fill="#000">⭐</text>
        <text x="65" y="49" fontSize="16" fontWeight="bold" textAnchor="middle" fill="#000">⭐</text>
        {/* Bochechas coradas */}
        <circle cx="34" cy="55" r="4" fill="#ff4da6" opacity="0.8" />
        <circle cx="66" cy="55" r="4" fill="#ff4da6" opacity="0.8" />
        {/* Sorrisão aberto */}
        <path d="M 40 54 Q 50 66 60 54 Z" stroke="#000" strokeWidth="2.5" fill="#ff4d4d" />
      </>
    );
  } else if (state === "sad") {
    bounceClass = "animate-pulse";
    faceColor = "#ff4d4d"; // Vermelho pastel
    displayExpression = (
      <>
        {/* Olhos tristes ou em X */}
        <path d="M 33 42 L 41 50 M 41 42 L 33 50" stroke="#000" strokeWidth="3" strokeLinecap="round" />
        <path d="M 59 42 L 67 50 M 67 42 L 59 50" stroke="#000" strokeWidth="3" strokeLinecap="round" />
        {/* Boca de choro/triste */}
        <path d="M 44 60 Q 50 54 56 60" stroke="#000" strokeWidth="3" strokeLinecap="round" fill="none" />
      </>
    );
  } else if (state === "thinking") {
    bounceClass = "animate-bounce";
    faceColor = "#ffd700"; // Amarelo dourado
    displayExpression = (
      <>
        {/* Um olho aberto e outro confuso ou fechado */}
        <ellipse cx="38" cy="45" rx="5" ry="5" fill="#000" />
        <path d="M 56 42 Q 60 48 64 42" stroke="#000" strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* Boca reta com interrogação ao lado */}
        <line x1="42" y1="56" x2="58" y2="56" stroke="#000" strokeWidth="3" strokeLinecap="round" />
        <text x="76" y="38" fontSize="18" fontWeight="black" fill="#000" className="animate-bounce">?</text>
      </>
    );
  }

  return (
    <div className={`w-28 h-28 relative ${bounceClass}`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-xl"
      >
        {/* Definições de gradientes brilhantes */}
        <defs>
          {/* Gotinha aqua brilhante */}
          <radialGradient id="aquaDrop" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#d2f7ff" />
            <stop offset="35%" stopColor="#55e2ff" />
            <stop offset="85%" stopColor="#007fa3" />
            <stop offset="100%" stopColor="#004d66" />
          </radialGradient>
          
          {/* Brilho reflexo glossy da gotinha */}
          <linearGradient id="glossyHighlight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.0" />
          </linearGradient>

          {/* Sombra da base */}
          <radialGradient id="baseShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.0" />
          </radialGradient>
        </defs>

        {/* Sombra lúdica embaixo do mascote */}
        <ellipse cx="50" cy="94" rx="28" ry="5" fill="url(#baseShadow)" />

        {/* Corpo Gotinha de Água Frutiger Aero */}
        <path
          d="M 50 4 C 50 4 86 52 86 70 C 86 88 70 92 50 92 C 30 92 14 88 14 70 C 14 52 50 4 50 4 Z"
          fill="url(#aquaDrop)"
          stroke="#ffffff"
          strokeWidth="1.5"
        />

        {/* Tela do Rostinho Digital (Skeuomorfismo Monitor CRT) */}
        <rect
          x="26"
          y="34"
          width="48"
          height="34"
          rx="12"
          fill={faceColor}
          stroke="#004d66"
          strokeWidth="3.5"
          className="transition-colors duration-500 shadow-inner"
        />

        {/* Sombra interna do rostinho CRT */}
        <rect
          x="29"
          y="37"
          width="42"
          height="28"
          rx="9"
          fill="none"
          stroke="#000000"
          strokeWidth="1.5"
          opacity="0.15"
        />

        {/* Expressão do Rosto */}
        {displayExpression}

        {/* Reflexo Glossy do Monitor */}
        <path
          d="M 28 38 C 34 35 48 35 56 36 C 54 44 32 44 28 38 Z"
          fill="url(#glossyHighlight)"
          opacity="0.6"
        />

        {/* Reflexo Glossy Superior da Gotinha */}
        <path
          d="M 50 7 C 45 15 28 38 24 50 C 20 40 42 12 50 7 Z"
          fill="url(#glossyHighlight)"
          opacity="0.6"
        />
        
        {/* Pequena bolha decorativa na bochecha externa */}
        <circle cx="78" cy="74" r="5" fill="url(#glossyHighlight)" opacity="0.65" />
        <circle cx="82" cy="72" r="2.5" fill="#ffffff" opacity="0.8" />
      </svg>
    </div>
  );
}
