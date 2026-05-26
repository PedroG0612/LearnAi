import "../styles/coursecard.css";

interface CourseCardProps {
  title: string;
  icon: string;
  isFree: boolean;
  progress: number;
}

const CourseCard = ({
  title,
  icon,
  isFree = true,
  progress = 0,
}: CourseCardProps) => {
  return (
    <div className="course-card">
      {isFree && <div className="course-badge">Grátis</div>}
      
      <div className="course-icon-container">
        <span className="course-icon-emoji">{icon || "📚"}</span>
      </div>

      <h3 className="course-title">{title}</h3>

      <button className="course-btn">
        {progress === 100 ? "Concluído" : "Começar"}
      </button>

      <div className="course-progress-container">
        <div className="course-progress-bar">
          <div 
            className="course-progress-fill" 
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="course-progress-text">{progress}% COMPLETO</span>
      </div>
    </div>
  );
};

export default CourseCard;