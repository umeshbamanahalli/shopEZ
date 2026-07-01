import { useState, useRef } from 'react';
import { BsCloudUpload, BsFileEarmarkImage, BsTrash3 } from 'react-icons/bs';
import '../styles/ImagePicker.css';

const ImagePicker = ({ currentImage, onImageSelected, label = "Primary Thumbnail Image" }) => {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  // Convert raw media blobs into standard Base64 string formats
  const processFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Operational Error: Chosen asset must be a valid image file type.');
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      onImageSelected(reader.result); // Emits the parsed string back to the parent state form
    };
    reader.onerror = (error) => {
      console.error("Asset pipeline read execution failure:", error);
    };
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="media-picker-form-group">
      <label className="media-picker-label">{label}</label>
      
      {currentImage ? (
        /* Active Preview Render Layer */
        <div className="media-preview-container-box">
          <img src={currentImage} alt="Asset Canvas Preview" className="media-preview-img" />
          <div className="media-preview-overlay-mask">
            <div className="media-meta-badge">
              <BsFileEarmarkImage />
              <span>Asset Cached Locally</span>
            </div>
            <button 
              type="button" 
              className="media-eject-btn" 
              onClick={() => onImageSelected('')}
              title="Remove asset string pointer"
            >
              <BsTrash3 /> Remove
            </button>
          </div>
        </div>
      ) : (
        /* Interactive Drop Zone Area */
        <div 
          className={`media-dropzone-surface ${dragActive ? 'drag-state-active' : ''}`}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            className="media-hidden-file-input" 
            accept="image/*"
            onChange={handleFileChange} 
          />
          
          <div className="dropzone-prompt-content">
            <div className="upload-cloud-icon-frame">
              <BsCloudUpload />
            </div>
            <h5>Click to browse or drop file here</h5>
            <p>Supports PNG, JPEG, WebP assets (Max recommended scale: 2MB)</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImagePicker;