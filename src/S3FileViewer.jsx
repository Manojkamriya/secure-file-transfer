import React, { useState } from "react";
import axios from "axios";

const S3ImageManager = () => {
  const [file, setFile] = useState(null);
  const [fileId, setFileId] = useState("");
  const [imageSrc, setImageSrc] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ Replace these with your Lambda endpoints
  const UPLOAD_API =
    "https://mz4ko37cdiql3vjd66saqggehm0ydoyq.lambda-url.us-east-1.on.aws/";
  const DOWNLOAD_API =
    "https://7ilcbqq63vucyprzjax3vzse2m0ffbec.lambda-url.us-east-1.on.aws/";

  // Convert image to Base64 string
  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = (err) => reject(err);
    });

  // 📤 Upload image
  const handleUpload = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }

    setError("");
    setLoading(true);
    setImageSrc("");

    try {
      const base64 = await toBase64(file);
      const res = await axios.post(UPLOAD_API, {
        fileName: file.name,
        fileContent: base64,
        contentType: file.type,
      });

      setFileId(res.data.fileId);
      alert("✅ Image uploaded successfully!");
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  // 📥 Fetch image by ID
const handleFetchImage = async () => {
  if (!fileId) {
    setError("Please enter a file ID to view the image.");
    return;
  }

  setError("");
  setLoading(true);
  setImageSrc("");

  try {
    const res = await axios.post(DOWNLOAD_API, { fileId });

    if (res.data.url) {
      // Directly use the signed URL
      setImageSrc(res.data.url);
    } else {
      setError("Image not found in S3.");
    }
  } catch (err) {
    setError(err.response?.data?.error || err.message);
  } finally {
    setLoading(false);
  }
};



  return (
    <div style={styles.container}>
      <h2 style={styles.title}>S3 Image Upload & Viewer</h2>

      {/* Upload Section */}
      <div style={styles.section}>
        <h3>1. Upload Image</h3>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files[0])}
          style={styles.inputFile}
        />
        <button
          onClick={handleUpload}
          disabled={!file || loading}
          style={styles.button}
        >
          {loading ? "Uploading..." : "Upload Image"}
        </button>
        {fileId && (
          <p style={styles.success}>
            File ID: <strong>{fileId}</strong>
          </p>
        )}
      </div>

      <hr style={styles.divider} />

      {/* Fetch Section */}
      <div style={styles.section}>
        <h3>2. View Image</h3>
        <input
          type="text"
          placeholder="Enter File ID"
          value={fileId}
          onChange={(e) => setFileId(e.target.value)}
          style={styles.input}
        />
        <button
          onClick={handleFetchImage}
          disabled={!fileId || loading}
          style={styles.button}
        >
          {loading ? "Loading..." : "Fetch Image"}
        </button>

        {error && <p style={styles.error}>❌ {error}</p>}

        {imageSrc && (
          <div style={styles.previewBox}>
            <img src={imageSrc} alt="Fetched" style={styles.image} />
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    width: "500px",
    margin: "40px auto",
    padding: "20px",
    borderRadius: "12px",
    backgroundColor: "#f9fafb",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    fontFamily: "sans-serif",
  },
  title: { textAlign: "center", marginBottom: "20px" },
  section: { marginBottom: "30px" },
  inputFile: { marginBottom: "12px" },
  input: {
    width: "100%",
    padding: "10px",
    marginBottom: "12px",
    borderRadius: "8px",
    border: "1px solid #ccc",
  },
  button: {
    width: "100%",
    padding: "10px",
    backgroundColor: "#000",
    color: "#fff",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
  },
  previewBox: {
    marginTop: "20px",
    backgroundColor: "#fff",
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    textAlign: "center",
  },
  image: {
    maxWidth: "100%",
    borderRadius: "8px",
    objectFit: "contain",
  },
  error: { color: "red", marginTop: "10px" },
  success: { color: "green", marginTop: "10px" },
  divider: { margin: "30px 0" },
};

export default S3ImageManager;
