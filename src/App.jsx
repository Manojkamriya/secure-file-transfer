import { useState } from "react";
import axios from "axios";
import S3FileViewer from "./S3FileViewer";

function App() {
  const [file, setFile] = useState(null);
  const [fileId, setFileId] = useState("");
  const [downloadedFile, setDownloadedFile] = useState(null);
  const API_BASE = import.meta.env.VITE_API_BASE_URL;

  // Upload handler
  const handleUpload = async () => {
    if (!file) return alert("Select a file first");

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result.split(",")[1];
      try {
        const res = await axios.post(`${API_BASE}/upload`, {
          filename: file.name,
          fileContentBase64: base64,
        });
        setFileId(res.data.fileId);
        alert("File uploaded and encrypted successfully!");
      } catch (err) {
        console.error(err);
        alert("Upload failed");
      }
    };
    reader.readAsDataURL(file);
  };

  // Download handler
  const handleDownload = async () => {
    if (!fileId) return alert("No fileId found. Upload first.");
    try {
      const res = await axios.get(`${API_BASE}/download/${encodeURIComponent(fileId)}`);
      const { filename, fileContentBase64 } = res.data;

      const blob = new Blob([Uint8Array.from(atob(fileContentBase64), c => c.charCodeAt(0))]);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.click();

      setDownloadedFile(filename);
    } catch (err) {
      console.error(err);
      alert("Download failed");
    }
  };

  return (
    // <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
    //   <h1>Encrypted File Transfer</h1>

    //   <div style={{ marginBottom: "1rem" }}>
    //     <input
    //       type="file"
    //       onChange={(e) => setFile(e.target.files[0])}
    //     />
    //     <button onClick={handleUpload}>Upload & Encrypt</button>
    //   </div>

    //   {fileId && (
    //     <>
    //       <p><strong>File ID:</strong> {fileId}</p>
    //       <button onClick={handleDownload}>Download & Decrypt</button>
    //     </>
    //   )}

    //   {downloadedFile && (
    //     <p style={{ color: "green" }}>Downloaded: {downloadedFile}</p>
    //   )}
    // </div>
    <S3FileViewer/>
  );
}

export default App;
