
import React, { useState, ChangeEvent } from 'react';
import { editImage } from '../../services/geminiService';
import Spinner from '../../components/Spinner';

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });

const ImageEditor: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<{ file: File; previewUrl: string } | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [editedImageUrl, setEditedImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setOriginalImage({ file, previewUrl: URL.createObjectURL(file) });
      setEditedImageUrl(null);
      setError(null);
    }
  };

  const handleGenerate = async () => {
    if (!originalImage || !prompt.trim()) {
      setError('Please upload an image and provide an edit instruction.');
      return;
    }

    setIsLoading(true);
    setEditedImageUrl(null);
    setError(null);

    try {
      const base64Image = await fileToBase64(originalImage.file);
      const resultUrl = await editImage(base64Image, originalImage.file.type, prompt);
      setEditedImageUrl(resultUrl);
    } catch (e) {
      setError("Sorry, we couldn't edit the image. Please try again.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-4">AI Image Editor</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="image-upload" className="block text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
              1. Upload Your Image
            </label>
            <input
              id="image-upload"
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              disabled={isLoading}
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 dark:file:bg-emerald-900/40 dark:file:text-emerald-300 dark:hover:file:bg-emerald-900/60 transition-colors"
            />
          </div>
          <div>
            <label htmlFor="prompt-input" className="block text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
              2. Describe Your Edit
            </label>
            <textarea
              id="prompt-input"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isLoading}
              placeholder="e.g., Add a retro filter, remove the background, make it look like a watercolor painting..."
              className="w-full h-24 p-3 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400 focus:border-emerald-500 transition duration-150 ease-in-out disabled:opacity-50"
            />
          </div>
        </div>
        <button
          onClick={handleGenerate}
          disabled={isLoading || !originalImage}
          className="mt-6 w-full flex items-center justify-center bg-emerald-600 text-white font-bold py-3 px-4 rounded-md hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 dark:focus:ring-offset-slate-800 disabled:bg-slate-400 disabled:dark:bg-slate-600 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-emerald-500/20"
        >
          {isLoading ? (
            <>
              <Spinner />
              Generating...
            </>
          ) : (
            'Generate Edited Image'
          )}
        </button>
      </div>

      {error && (
        <div className="mt-6 p-4 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 rounded-md">
          {error}
        </div>
      )}

      {originalImage && (
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-lg transition-all duration-300 hover:shadow-xl hover:ring-2 hover:ring-emerald-500/50">
            <h3 className="text-lg font-semibold mb-2 text-center">Original</h3>
            <img src={originalImage.previewUrl} alt="Original user upload" className="rounded-md w-full aspect-square object-contain" />
          </div>
          <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-lg flex items-center justify-center transition-all duration-300 hover:shadow-xl hover:ring-2 hover:ring-emerald-500/50">
            <h3 className="absolute top-4 text-lg font-semibold">Edited</h3>
            {isLoading && (
              <div className="text-center text-slate-500 dark:text-slate-400">
                <Spinner />
                <p>Editing in progress...</p>
              </div>
            )}
            {editedImageUrl && !isLoading && (
               <img src={editedImageUrl} alt="AI-edited result" className="rounded-md w-full aspect-square object-contain" />
            )}
            {!editedImageUrl && !isLoading && (
              <div className="text-center text-slate-400 dark:text-slate-500">
                <p>Your edited image will appear here.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageEditor;
