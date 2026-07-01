import { useState } from 'react';
import { Upload, X } from 'lucide-react';

export default function CustomFeedback({ onSubmit }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile)); // Create local preview
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('file', file);
    // ... add other fields like rating and comment
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} style={styles.container}>
      {/* File Picker UI */}
      <div style={styles.uploadSection}>
        <input 
          type="file" 
          id="file-upload" 
          onChange={handleFileChange} 
          style={{ display: 'none' }} 
          accept="image/*"
        />
        <label htmlFor="file-upload" style={styles.uploadBtn}>
          {preview ? (
            <img src={preview} alt="preview" style={styles.preview} />
          ) : (
            <><Upload size={20} /> <span>Add Photo</span></>
          )}
        </label>
        {preview && <button onClick={() => {setFile(null); setPreview(null)}} style={styles.removeBtn}><X size={14}/></button>}
      </div>
      
      {/* Submit button remains the same */}
      <button type="submit" style={{ padding: '8px 16px', borderRadius: 8, border: 'none', background: '#2563eb', color: '#fff', cursor: 'pointer' }}>
        Submit Feedback
      </button>
    </form>
  );
}

const styles = {
  uploadSection: { position: 'relative', width: '80px', height: '80px', marginBottom: '16px' },
  uploadBtn: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', border: '2px dashed #cbd5e1', borderRadius: '12px', cursor: 'pointer', overflow: 'hidden' },
  preview: { width: '100%', height: '100%', objectFit: 'cover' },
  removeBtn: { position: 'absolute', top: '-5px', right: '-5px', borderRadius: '50%', border: 'none', background: '#ef4444', color: '#fff', padding: '2px', cursor: 'pointer' }
};