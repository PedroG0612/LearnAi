import { useState, useEffect } from "react";
import "../styles/studytimer.css";

const StudyTimer = () => {
  const [time, setTime] = useState(25 * 60); // 25 minutos em segundos
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  useEffect(() => {
    let interval: number;

    if (isRunning && time > 0) {
      interval = setInterval(() => {
        setTime((prev) => prev - 1);
      }, 1000);
    } else if (time === 0 && isRunning) {
      // Tempo acabou
      setIsRunning(false);
      setSessions((prev) => prev + 1);
      setTime(25 * 60); // Reset para próxima sessão
      alert("🎉 Sessão Pomodoro completa! Ótimo trabalho!");
    }

    return () => clearInterval(interval);
  }, [isRunning, time]);

  const minutes = Math.floor(time / 60);
  const seconds = time % 60;

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTime(25 * 60);
  };

  const shortBreak = () => {
    setIsRunning(false);
    setTime(5 * 60);
  };

  const longBreak = () => {
    setIsRunning(false);
    setTime(15 * 60);
  };

  return (
    <div className="study-timer">
      <div className="timer-header">
        <h2>⏱️ Pomodoro Timer</h2>
        <p>Sessões: {sessions}</p>
      </div>

      <div className={`timer-display ${isRunning ? "running" : ""}`}>
        <div className="time">
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </div>
      </div>

      <div className="timer-controls">
        <button onClick={toggleTimer} className="btn-primary">
          {isRunning ? "⏸️ Pausar" : "▶️ Iniciar"}
        </button>
        <button onClick={resetTimer} className="btn-secondary">
          🔄 Reset
        </button>
      </div>

      <div className="timer-breaks">
        <button onClick={shortBreak} className="btn-outline">
          Pausa Curta (5m)
        </button>
        <button onClick={longBreak} className="btn-outline">
          Pausa Longa (15m)
        </button>
      </div>

      <div className="timer-info">
        <p>💡 Método Pomodoro: 25 min focus + pausa</p>
      </div>
    </div>
  );
};

export default StudyTimer;
