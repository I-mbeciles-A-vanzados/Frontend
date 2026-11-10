import ReactMarkdown from "react-markdown";
import guiaMarkdown from "../../Utils/BehavioursGuide.md?raw"

export default function BehavioursContainer() {
  return (
    <div 
      className="contenedor-guia" 
      style={{ 
        maxWidth: "900px", 
        margin: "0 auto", 
        padding: "30px", 
        color: "#fff",
        lineHeight: "1.6" 
      }}
    >
      <ReactMarkdown>{guiaMarkdown}</ReactMarkdown>
    </div>
  );
}