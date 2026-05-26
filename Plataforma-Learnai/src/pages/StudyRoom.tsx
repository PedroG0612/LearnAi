import { useState } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/NavBar";
import StudyTimer from "../components/StudyTimer";
import QuizCard from "../components/QuizCard";
import "../styles/studyroom.css";

const StudyRoom = () => {
  const [xpGained, setXpGained] = useState(0);

  const handleQuizAnswer = (isCorrect: boolean) => {
    if (isCorrect) {
      setXpGained((prev) => prev + 10);
    }
  };

  const quizzes = [
    {
      question: "O que é React?",
      options: [
        "Uma biblioteca JavaScript para criar interfaces",
        "Um banco de dados",
        "Um servidor web",
        "Um framework backend",
      ],
      correct: 0,
    },
    {
      question: "Como se escreve uma arrow function em JavaScript?",
      options: [
        "function => () {}",
        "() => {}",
        "=> function {}",
        "function () =>",
      ],
      correct: 1,
    },
    {
      question: "Qual é a diferença entre let e const?",
      options: [
        "Não há diferença",
        "const não pode ser reatribuído, let pode",
        "let não pode ser reatribuído, const pode",
        "Ambos não podem ser reatribuídos",
      ],
      correct: 1,
    },
  ];

  return (
    <div className="dashboard">
      <Sidebar />
      <div className="main-content">
        <Navbar />

        <div className="container mt-4">
          <h1>Sala de Estudos</h1>
          <p className="mb-4">Pratique e ganhe XP enquanto estuda</p>

          <div className="study-room-grid">
            <div className="study-section">
              <StudyTimer />
            </div>

            <div className="study-section">
              <div className="xp-tracker">
                <h3>📊 XP Ganho</h3>
                <div className="xp-display">
                  <span className="xp-value">+{xpGained} XP</span>
                </div>
                <p className="xp-info">Responda corretamente para ganhar XP</p>
              </div>
            </div>
          </div>

          <div className="quizzes-section">
            <h2>Questões de Prática</h2>
            <div className="quizzes-grid">
              {quizzes.map((quiz, index) => (
                <div key={index} className="quiz-wrapper">
                  <QuizCard
                    question={quiz.question}
                    options={quiz.options}
                    correct={quiz.correct}
                    onAnswer={handleQuizAnswer}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="study-tips">
            <h3>Dicas de Estudo</h3>
            <ul>
              <li>Use o timer Pomodoro para manter o foco</li>
              <li>Responda os quizzes para fixar o conhecimento</li>
              <li>Ganhe XP e suba de nível</li>
              <li>Tire dúvidas com o Assistente IA</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudyRoom;
