import React, { useState } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import LandingSection from './components/home/LandingSection';
import ImageUploader from './components/upload/ImageUploader';
import ResultsDashboard from './components/results/ResultsDashboard';
import HomePage from './components/home/HomePage';

function App() {
  const [showApp, setShowApp] = useState(false);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) {
      setFile(null);
      setPreviewUrl('');
      return;
    }
    
    // Cleanup old URL
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));
    setResult(null); // Reset result on new upload
    toast.success('Image loaded successfully.');
  };

  const handleScrollToUpload = () => {
    document.getElementById('upload')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select an image -- PNG/JPG/JPEG only.');
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/upload', {
        method: 'POST',
        body: formData
      });

      const text = await response.text();
      if (!text || text.trim().length === 0) {
        throw new Error('Server returned an empty response. Check backend logs.');
      }

      let data;
      try {
        data = JSON.parse(text);
      } catch (parseError) {
        throw new Error(`Invalid JSON response: ${parseError.message}`);
      }

      if (!response.ok || data.success === false) {
        throw new Error(data.error || `Upload failed (HTTP ${response.status})`);
      }

      setResult(data);
      toast.success('Neural analysis complete.');
      
      // delay to allow react to render before scrolling
      setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);

    } catch (err) {
      toast.error(err.message, { duration: 5000 });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {!showApp ? (
        <HomePage onStartApp={() => setShowApp(true)} />
      ) : (
        <div className="min-h-screen flex flex-col selection:bg-emerald-500/30 selection:text-emerald-500">
          <Toaster 
        position="bottom-center"
        toastOptions={{
          style: {
            background: '#0f172a',
            color: '#fff',
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.1)',
            backdropFilter: 'blur(10px)'
          },
          success: {
            iconTheme: { primary: '#10b981', secondary: '#fff' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
          }
        }} 
      />
      <Header onStartAnalysis={file ? handleUpload : handleScrollToUpload} />
      
      <main className="flex-grow container mx-auto px-4 py-8 flex flex-col gap-16 relative">
        {!result && !previewUrl && (
          <LandingSection onScrollToUpload={handleScrollToUpload} />
        )}

        <ImageUploader 
          onFileChange={handleFileChange}
          onUpload={handleUpload}
          file={file}
          previewUrl={previewUrl}
          isLoading={isLoading}
        />

        <ResultsDashboard result={result} />
      </main>

          <Footer />
        </div>
      )}
    </>
  );
}

export default App;
