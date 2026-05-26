import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import CourseCard from "../components/CourseCard";
import "../styles/home.css";

const Home = () => {
  const { isAuthenticated } = useAuth();

  // Cursos demonstrativos na página inicial
  const sampleCourses = [
    { id: 1, title: "Algoritmos e Lógica", icon: "💻", isFree: true, progress: 0 },
    { id: 2, title: "JavaScript Avançado", icon: "⚛️", isFree: true, progress: 0 },
    { id: 3, title: "Modelos de IA & GPT", icon: "🤖", isFree: true, progress: 0 },
    { id: 4, title: "Banco de Dados & SQL", icon: "💾", isFree: true, progress: 0 },
  ];

  return (
    <div className="home-container fade-in">
      {/* NAVBAR SUPERIOR */}
      <nav className="home-navbar">
        <div className="home-brand">
          <span>🧠</span> LearnAI
        </div>
        
        <div className="home-nav-menu">
          <a href="#cursos" className="home-nav-link">Cursos</a>
          <a href="#sobre" className="home-nav-link">Sobre</a>
          <a href="#planos" className="home-nav-link">Planos</a>
        </div>

        <div className="home-links">
          {isAuthenticated ? (
            <Link to="/dashboard" className="home-navbar-btn">Dashboard</Link>
          ) : (
            <Link to="/login" className="home-navbar-btn">Login</Link>
          )}
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-copy">
            <h1>Aprenda com Inteligência Artificial.</h1>
            <p>
              Estude de forma inteligente, personalizada e totalmente interativa. 
              A plataforma definitiva para impulsionar seus conhecimentos com a velocidade da IA.
            </p>
            {isAuthenticated ? (
              <Link to="/dashboard" className="hero-btn">Ir para o Dashboard</Link>
            ) : (
              <Link to="/register" className="hero-btn">Começar!</Link>
            )}
          </div>

          <div className="hero-illustration">
            {/* SVG Inspirado no Curso em Vídeo e Inteligência Artificial */}
            <svg width="450" height="380" viewBox="0 0 450 380" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Círculo Principal Brilhante */}
              <circle cx="225" cy="190" r="140" fill="#52e6ff" fillOpacity="0.15" />
              <circle cx="225" cy="190" r="100" fill="#ffffff" fillOpacity="0.1" />
              
              {/* Redes Neurais / Nós de Estudo */}
              <line x1="160" y1="110" x2="225" y2="80" stroke="#52e6ff" strokeWidth="3" strokeDasharray="6 6" />
              <line x1="225" y1="80" x2="290" y2="110" stroke="#52e6ff" strokeWidth="3" strokeDasharray="6 6" />
              <line x1="290" y1="110" x2="290" y2="270" stroke="#52e6ff" strokeWidth="3" />
              <line x1="290" y1="270" x2="225" y2="300" stroke="#52e6ff" strokeWidth="3" strokeDasharray="6 6" />
              <line x1="225" y1="300" x2="160" y2="270" stroke="#52e6ff" strokeWidth="3" strokeDasharray="6 6" />
              <line x1="160" y1="270" x2="160" y2="110" stroke="#52e6ff" strokeWidth="3" />
              
              {/* Conexões com o Centro */}
              <line x1="225" y1="190" x2="160" y2="110" stroke="#ffffff" strokeWidth="2" opacity="0.6" />
              <line x1="225" y1="190" x2="225" y2="80" stroke="#ffffff" strokeWidth="2" opacity="0.6" />
              <line x1="225" y1="190" x2="290" y2="110" stroke="#ffffff" strokeWidth="2" opacity="0.6" />
              <line x1="225" y1="190" x2="290" y2="270" stroke="#ffffff" strokeWidth="2" opacity="0.6" />
              <line x1="225" y1="190" x2="225" y2="300" stroke="#ffffff" strokeWidth="2" opacity="0.6" />
              <line x1="225" y1="190" x2="160" y2="270" stroke="#ffffff" strokeWidth="2" opacity="0.6" />

              {/* Ícones Centrais de Play (Estilo Curso em Vídeo) */}
              <polygon points="215,170 245,190 215,210" fill="#ffffff" />
              
              {/* Nós de Conexão com Efeitos */}
              <circle cx="160" cy="110" r="18" fill="#0029ff" stroke="#52e6ff" strokeWidth="3" />
              <text x="160" y="115" fontSize="14" fill="#ffffff" fontWeight="bold" textAnchor="middle">JS</text>

              <circle cx="225" cy="80" r="22" fill="#0827ff" stroke="#ffffff" strokeWidth="3" />
              <text x="225" y="85" fontSize="16" fill="#ffffff" fontWeight="bold" textAnchor="middle">AI</text>

              <circle cx="290" cy="110" r="18" fill="#0029ff" stroke="#52e6ff" strokeWidth="3" />
              <text x="290" y="115" fontSize="14" fill="#ffffff" fontWeight="bold" textAnchor="middle">py</text>

              <circle cx="290" cy="270" r="18" fill="#0029ff" stroke="#52e6ff" strokeWidth="3" />
              <text x="290" y="275" fontSize="14" fill="#ffffff" fontWeight="bold" textAnchor="middle">DB</text>

              <circle cx="225" cy="300" r="18" fill="#0029ff" stroke="#52e6ff" strokeWidth="3" />
              <text x="225" y="305" fontSize="14" fill="#ffffff" fontWeight="bold" textAnchor="middle">HTML</text>

              <circle cx="160" cy="270" r="18" fill="#0029ff" stroke="#52e6ff" strokeWidth="3" />
              <text x="160" y="275" fontSize="14" fill="#ffffff" fontWeight="bold" textAnchor="middle">CSS</text>
            </svg>
          </div>
        </div>
      </section>

      {/* SEÇÃO DE CURSOS */}
      <section id="cursos" className="courses-section container">
        <div className="courses-section-header">
          <h2>Nossos Cursos</h2>
          <p>Selecione um curso abaixo e comece a estudar imediatamente</p>
        </div>

        <div className="grid-4">
          {sampleCourses.map((course) => (
            <CourseCard
              key={course.id}
              title={course.title}
              icon={course.icon}
              isFree={course.isFree}
              progress={course.progress}
            />
          ))}
        </div>
      </section>

      {/* RODAPÉ */}
      <footer className="home-footer">
        <p>&copy; 2026 LearnAI. Revolucionando a educação com IA. Inspirado em Curso em Vídeo.</p>
      </footer>
    </div>
  );
};

export default Home;