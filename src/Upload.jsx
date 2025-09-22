import { useState } from "react";

export default function Upload({ onResult }) {
  const [file, setFile] = useState(null);
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("");
  const [embeddedChunks, setEmbeddedChunks] = useState([]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setStatus("");
    setEmbeddedChunks([]);
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setStatus("Please select a file first.");
      return;
    }
    setStatus("Uploading file...");
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("http://localhost:5001/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      setStatus(data.message);
      if (onResult) onResult(data);

      if (data.data) {
        setEmbeddedChunks(data.data);
      }
    } catch (error) {
      setStatus(`Upload failed: ${error.message}`);
    }
  };

  const handleUrlUpload = async (e) => {
    e.preventDefault();
    if (!url.trim()) {
      setStatus("Please enter a URL first.");
      return;
    }
    setStatus("Sending URL...");
    try {
      const res = await fetch("http://localhost:5001/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      setStatus(data.message);
      if (onResult) onResult(data);

      if (data.data) {
        setEmbeddedChunks(data.data);
      }
    } catch (error) {
      setStatus(`URL upload failed: ${error.message}`);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4">Upload Document or Enter URL</h2>

      {/* File upload */}
      <form onSubmit={handleFileUpload}>
        <input
          type="file"
          accept=".pdf,.docx"
          onChange={handleFileChange}
          className="mb-2 block"
          required
        />
        <button
          type="submit"
          disabled={!file}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Upload File
        </button>
      </form>

      <div className="my-3 text-gray-400 text-center">OR</div>

      {/* URL upload */}
      <form onSubmit={handleUrlUpload}>
        <input
          type="url"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full border p-2 mb-2 rounded"
          required
        />
        <button
          type="submit"
          className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
        >
          Submit URL
        </button>
      </form>

      {/* Status message */}
      {status && <div className="mt-4 text-center text-sm">{status}</div>}

      {/* Display embedded chunks */}
      {embeddedChunks.length > 0 && (
        <div className="mt-6 max-h-64 overflow-y-auto border rounded p-4 bg-gray-50">
          <h3 className="font-semibold mb-2">
            Extracted Text Chunks and Embeddings (showing 1st 5 dimensions)
          </h3>
          {embeddedChunks.map((item, idx) => (
            <div
              key={idx}
              className="mb-3 p-2 bg-white rounded shadow-sm border"
            >
              <div className="mb-1 font-mono text-xs text-gray-600">
                Chunk {idx + 1}:
              </div>
              <div className="mb-1 text-sm text-gray-800">{item.chunk}</div>
              <div className="text-xs font-mono text-gray-500">
                Embedding (first 5 dims):{" "}
                {item.embedding
                  .slice(0, 5)
                  .map((v) => v.toFixed(4))
                  .join(", ")}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
