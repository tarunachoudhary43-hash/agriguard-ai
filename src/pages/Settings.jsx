import { useState, useEffect } from 'react';
import { Check, Key, Cpu } from 'lucide-react';
import { getApiKey, setApiKey, getModel, setModel } from '../services/ai';
import './Settings.css';

const availableModels = [
  'Qwen/Qwen2.5-72B-Instruct',
  'Qwen/Qwen2.5-7B-Instruct',
  'mistralai/Mistral-Nemo-Instruct-2407',
  'meta-llama/Llama-3.1-8B-Instruct',
  'meta-llama/Llama-3.3-70B-Instruct',
  'deepseek-ai/DeepSeek-V3',
];

export default function Settings() {
  const [apiKey, setKey] = useState('');
  const [model, setMod] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setKey(getApiKey());
    setMod(getModel());
  }, []);

  const handleSave = () => {
    setApiKey(apiKey);
    setModel(model);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="settings">
      <div className="container">
        <div className="page-header">
          <h1 className="section-title">
            ⚙️ <span className="gradient-text">Settings</span>
          </h1>
          <p className="section-subtitle">
            Configure your AgriGuard AI experience
          </p>
        </div>

        <div className="settings-card glass-card-static">
          <div className="settings-section">
            <div className="settings-section-title">
              <Key size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.5rem', color: 'var(--color-accent-green)' }} />
              Featherless.ai API Key
            </div>
            <div className="settings-section-desc">
              Required to use AI features. Your key is stored locally in your browser only.
            </div>
            <input
              className="input-field"
              type="password"
              placeholder="Enter your Featherless.ai API key..."
              value={apiKey}
              onChange={(e) => setKey(e.target.value)}
            />
          </div>

          <div className="settings-divider" />

          <div className="settings-section">
            <div className="settings-section-title">
              <Cpu size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.5rem', color: 'var(--color-accent-blue)' }} />
              AI Model
            </div>
            <div className="settings-section-desc">
              Select the AI model for inference. Larger models provide better quality but may be slower.
            </div>
            <select className="select-field" value={model} onChange={(e) => setMod(e.target.value)}>
              {availableModels.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div className="settings-divider" />

          <button className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} onClick={handleSave}>
            <Check size={18} />
            Save Settings
          </button>

          {saved && (
            <div className="settings-saved">
              <Check size={16} />
              Settings saved successfully!
            </div>
          )}

          <div className="settings-divider" />

          <div className="settings-info">
            <strong>How to get your API key:</strong>
            <br />
            1. Sign up at{' '}
            <a href="https://featherless.ai/register" target="_blank" rel="noreferrer">
              featherless.ai/register
            </a>
            <br />
            2. Go to{' '}
            <a href="https://featherless.ai/account/api-keys" target="_blank" rel="noreferrer">
              Account → API Keys
            </a>
            <br />
            3. Create a new API key and paste it above
            <br /><br />
            <em>
              As a 2030 AI Challenge participant, you should have received free inference credits
              from the Featherless.ai sponsorship.
            </em>
          </div>
        </div>
      </div>
    </div>
  );
}
