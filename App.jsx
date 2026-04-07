import { useState } from "react";

function App() {
  const [image, setImage] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function toBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
    });
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImage(URL.createObjectURL(file));
    setImageFile(file);
    setResult("");
  };

  const handleAnalyze = async () => {
    if (!imageFile) {
      setResult("กรุณาเลือกรูปก่อน");
      return;
    }

    setLoading(true);
    setResult("กำลังวิเคราะห์...");

    try {
      // ใส่ API KEY ใหม่ที่เพิ่งสร้าง
      const apiKey = "AIzaSyCLa9EPVnWv31KO4hwpqucIxz-hh7WOrDg";

      const base64Image = await toBase64(imageFile);
      const mimeType = imageFile.type || "image/jpeg";
      const imageData = base64Image.split(",")[1];

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `
วิเคราะห์ภาพเสาไฟฟ้านี้ แล้วตอบเป็นภาษาไทยแบบสั้นและชัดเจน โดยจัดรูปแบบดังนี้

อุปกรณ์ที่พบ:
- ...

ความเสี่ยง/ข้อสังเกต:
- ...

ให้ระบุเฉพาะสิ่งที่มองเห็นได้จากภาพเท่านั้น
ตัวอย่างอุปกรณ์ที่อาจพบ: หม้อแปลง, คัทเอาท์ฟิวส์, ล่อฟ้า, ลูกถ้วย, คาน, สายไฟ, ตู้ควบคุม
                    `.trim(),
                  },
                  {
                    inlineData: {
                      mimeType: mimeType,
                      data: imageData,
                    },
                  },
                ],
              },
            ],
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const message =
          data?.error?.message || "เกิดข้อผิดพลาดจาก API";
        throw new Error(message);
      }

      const text =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "ไม่พบผลลัพธ์จาก AI";

      setResult(text);
    } catch (error) {
      setResult("เกิดข้อผิดพลาด: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "40px", fontFamily: "Arial", maxWidth: "900px", margin: "0 auto" }}>
      <h1>⚡ ระบบวิเคราะห์อุปกรณ์บนเสาไฟ</h1>
      <p>อัปโหลดรูปเสาไฟ แล้วกดวิเคราะห์ด้วย Gemini Vision</p>

      <input type="file" accept="image/*" onChange={handleFileChange} />

      {image && (
        <div style={{ marginTop: "20px" }}>
          <img
            src={image}
            alt="preview"
            style={{ width: "320px", maxWidth: "100%", borderRadius: "8px" }}
          />
        </div>
      )}

      <div style={{ marginTop: "20px" }}>
        <button onClick={handleAnalyze} disabled={loading}>
          {loading ? "กำลังวิเคราะห์..." : "วิเคราะห์"}
        </button>
      </div>

      {result && (
        <div
          style={{
            marginTop: "20px",
            whiteSpace: "pre-wrap",
            background: "#f5f5f5",
            padding: "16px",
            borderRadius: "8px",
          }}
        >
          <h3>ผลการวิเคราะห์</h3>
          <div>{result}</div>
        </div>
      )}
    </div>
  );
}

export default App;