import Sidebar from "../components/Sidebar";
import Navbar from "../components/NavBar";
import ChatBox from "../components/ChatBox";
import "../styles/aichat.css";

const AIChat = () => {
  return (
    <div className="dashboard">
      <Sidebar />
      <div className="main-content">
        <Navbar />

        <div className="container mt-4">
          <h1>🤖 Chat com IA LearnAI</h1>
          <p className="mb-4">Converse com seu assistente inteligente para tirar dúvidas sobre qualquer assunto</p>

          <div className="ai-chat-container">
            <div className="ai-info">
              <h3>Como o assistente IA pode te ajudar:</h3>
              <ul>
                <li>📚 Explicar conceitos complexos de forma simples</li>
                <li>❓ Responder dúvidas sobre programação, matemática, etc</li>
                <li>📝 Ajudar na revisão de conteúdos</li>
                <li>🧠 Gerar exercícios práticos</li>
                <li>⏱️ Fazer resumos de tópicos</li>
              </ul>
            </div>

            <div className="chat-section">
              <ChatBox />
            </div>

            <div className="ai-examples">
              <h3>💬 Exemplos de Perguntas:</h3>
              <div className="example-questions">
                <button className="example-btn">
                  "O que é componentização em React?"
                </button>
                <button className="example-btn">
                  "Explique o método Pomodoro"
                </button>
                <button className="example-btn">
                  "Como funciona autenticação com JWT?"
                </button>
                <button className="example-btn">
                  "Crie um exercício sobre async/await"
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
