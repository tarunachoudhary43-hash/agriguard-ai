import { useState } from 'react';
import { Upload, Camera, CheckCircle2, AlertCircle, Apple } from 'lucide-react';
import './FruitAnalysis.css';

export default function FruitAnalysis() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const runAnalysis = () => {
    setAnalyzing(true);
    // Simulated AI Processing for Ripeness Detection
    setTimeout(() => {
      setResult({
        fruit: 'Organic Banana',
        ripeness: 82,
        status: 'Perfectly Ripe',
        details: 'Optimal sugar-to-starch ratio reached. The skin shows slight brown speckling, indicating peak sweetness.',
        recommendation: 'Ideal for fresh consumption. If not used within 48 hours, consider refrigerating or freezing for smoothies.'
      });
      setAnalyzing(false);
    }, 2500);
  };

  return (
    <div className="fruit-analysis-container">
      <div className="fruit-analysis-card">
        <div className="analysis-header">
          <div className="icon-wrapper">
            <Apple size={32} />
          </div>
          <h2>Fruit Ripeness Detection</h2>
          <p>Harnessing AI to determine peak nutritional value</p>
        </div>

        <div className="upload-section">
          {!preview ? (
            <label className="upload-dropzone">
              <Upload size={48} className="upload-icon" />
              <span className="upload-text">Upload fruit photo for analysis</span>
              <p className="upload-hint">Supports JPG, PNG (Max 5MB)</p>
              <input type="file" accept="image/*" onChange={handleImageChange} hidden />
            </label>
          ) : (
            <div className="preview-container">
              <img src={preview} alt="Fruit preview" className="image-preview" />
              <button className="reset-btn" onClick={() => { setPreview(null); setImage(null); setResult(null); }}>
                Discard and Reset
              </button>
            </div>
          )}
        </div>

        {preview && !result && (
          <button 
            className={`analyze-btn ${analyzing ? 'is-loading' : ''}`}
            onClick={runAnalysis}
            disabled={analyzing}
          >
            {analyzing ? 'Analyzing Ripeness...' : 'Start Detection'}
          </button>
        )}

        {result && (
          <div className="analysis-result animate-in">
            <div className="result-header">
              <div className="ripeness-score">
                <span className="score-value">{result.ripeness}%</span>
                <span className="score-label">Ripeness</span>
              </div>
              <div className="result-meta">
                <h3>{result.fruit}</h3>
                <span className="status-pill">{result.status}</span>
              </div>
            </div>
            
            <div className="result-content">
              <div className="info-block success">
                <CheckCircle2 size={20} />
                <p>{result.details}</p>
              </div>
              <div className="info-block warning">
                <AlertCircle size={20} />
                <p>{result.recommendation}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}