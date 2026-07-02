import { useState, useRef } from 'react';
import { BsCloudUpload, BsFileEarmarkImage, BsTrash3 } from 'react-icons/bs';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/ImagePicker.css';

const ImagePicker = ({ currentImage, onImageSelected, label = "Primary Thumbnail Image" }) => {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const processFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Operational Error: Chosen asset must be a valid image file type.');
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      onImageSelected(reader.result);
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
      
      <AnimatePresence mode="wait">
        {currentImage ? (
          /* Active Preview Render Layer */
          <motion.div 
            key="preview"
            className="media-preview-container-box"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
          >
            <img src={currentImage} alt="Asset Canvas Preview" className="media-preview-img" />
            <div className="media-preview-overlay-mask">
              <div className="media-meta-badge">
                <BsFileEarmarkImage size={14} />
                <span>Asset Cached Locally</span>
              </div>
              <motion.button 
                type="button" 
                className="media-eject-btn" 
                onClick={() => onImageSelected('')}
                title="Remove asset"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <BsTrash3 size={14} /> Remove
              </motion.button>
            </div>
          </motion.div>
        ) : (
          /* Interactive Drop Zone Area */
          <motion.div 
            key="dropzone"
            className={`media-dropzone-surface ${dragActive ? 'drag-state-active' : ''}`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            whileHover={{ borderColor: '#3b82f6', backgroundColor: '#f8fafc' }}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="media-hidden-file-input" 
              accept="image/*"
              onChange={handleFileChange} 
            />
            
            <div className="dropzone-prompt-content">
              <motion.div 
                className="upload-cloud-icon-frame"
                animate={dragActive ? { y: [-4, 4, -4] } : {}}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                <BsCloudUpload size={28} />
              </motion.div>
              <h5>Click to browse or drop file here</h5>
              <p>Supports PNG, JPEG, WebP assets (Max recommended scale: 2MB)</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ImagePicker;