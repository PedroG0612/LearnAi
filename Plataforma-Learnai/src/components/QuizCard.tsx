import { useState } from "react";
import "../styles/quizcard.css";

interface QuizCardProps {
  question: string;
  options: string[];
  correct: number;
  onAnswer: (isCorrect: boolean) => void;
}

const QuizCard = ({ question, options, correct, onAnswer }: QuizCardProps) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);

  const handleAnswer = (index: number) => {
    if (answered) return;

    setSelected(index);
    setAnswered(true);
    onAnswer(index === correct);
  };

  return (
    <div className="quiz-card">
      <div className="quiz-question">
        <h3>{question}</h3>
      </div>

      <div className="quiz-options">
        {options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleAnswer(index)}
            className={`quiz-option ${
              selected === index
                ? index === correct
                  ? "correct"
                  : "incorrect"
                : ""
            } ${answered ? "disabled" : ""}`}
            disabled={answered}
          >
            <span className="option-label">{String.fromCharCode(65 + index)}.</span>
            <span className="option-text">{option}</span>
            {selected === index &&
              (index === correct ? (
                <span className="option-icon">✅</span>
              ) : (
                <span className="option-icon">❌</span>
              ))}
          </button>
        ))}
      </div>

      {answered && (
        <div className={`quiz-feedback ${selected === correct ? "success" : "error"}`}>
          {selected === correct
            ? "🎉 Resposta correta! +10 XP"
            : "❌ Resposta incorreta. Tente novamente!"}
        </div>
      )}
    </div>
  );
};

export default QuizCard;
