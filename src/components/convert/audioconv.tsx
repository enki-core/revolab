import React, { useState, useEffect } from 'react';

const AudioExtractor = () => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'success' | 'error'>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  // تنظيف الروابط من الذاكرة عند إغلاق المكون
  useEffect(() => {
    return () => {
      if (downloadUrl) window.URL.revokeObjectURL(downloadUrl);
    };
  }, [downloadUrl]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setDownloadUrl(null);
      setStatus('idle');
      setUploadProgress(0);
    }
  };

  const startExtraction = () => {
    if (!file) return;

    setStatus('uploading');
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', file);
    // نمرر الإجراء والمجلد المطلوب للسيرفر
    const apiUrl = 'https://api.rvlb.org/process?action=to_audio&target_format=mp3';

    const xhr = new XMLHttpRequest();
    xhr.open('POST', apiUrl, true);

    // إضافة المفتاح السري في الهيدر (سيقوم الووركر بتمريره أو يمكنك وضعه هنا مباشرة)
    // ملاحظة: بما أنك تستخدم الووركر، الووركر هو من سيضيف المفتاح، لكننا نضعه هنا للاحتياط
    xhr.setRequestHeader('x-api-key', 'Ameen_Secret_2026');

    // 1. مراقبة تقدم الرفع من جهازك إلى السيرفر
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100);
        setUploadProgress(percent);
        if (percent === 100) {
          setStatus('processing'); // انتقل لمرحلة معالجة FFmpeg
        }
      }
    };

    // 2. معالجة الرد عند اكتمال العملية
    xhr.onload = () => {
      if (xhr.status === 200) {
        const blob = new Blob([xhr.response], { type: 'audio/mpeg' });
        const url = window.URL.createObjectURL(blob);
        setDownloadUrl(url);
        setStatus('success');
      } else {
        setStatus('error');
      }
    };

    xhr.onerror = () => setStatus('error');
    xhr.responseType = 'blob';
    xhr.send(formData);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.icon}>🎙️</span>
        <h2 style={styles.title}>مستخرج الصوت الذكي</h2>
        <p style={styles.subtitle}>حول فيديوهاتك إلى ملفات MP3 بجودة عالية</p>
      </div>

      <div 
        style={{
          ...styles.fileBox,
          borderColor: file ? '#28a745' : '#007bff'
        }}
      >
        <input 
          type="file" 
          accept="video/*" 
          onChange={handleFileChange} 
          style={styles.hiddenInput}
          id="video-upload"
        />
        <label htmlFor="video-upload" style={styles.fileLabel}>
          {file ? (
            <span style={{color: '#28a745'}}>✅ {file.name}</span>
          ) : (
            "اضغط لاختيار ملف الفيديو"
          )}
        </label>
      </div>

      <button 
        onClick={startExtraction} 
        disabled={status === 'uploading' || status === 'processing' || !file}
        style={{
          ...styles.button, 
          backgroundColor: !file ? '#ccc' : (status === 'error' ? '#dc3545' : '#007bff'),
          cursor: !file ? 'not-allowed' : 'pointer'
        }}
      >
        {status === 'idle' && 'بدء المعالجة الآن'}
        {status === 'uploading' && `جاري الرفع... ${uploadProgress}%`}
        {status === 'processing' && 'جاري الاستخراج عبر FFmpeg...'}
        {status === 'success' && 'استخراج فيديو آخر'}
        {status === 'error' && 'إعادة المحاولة'}
      </button>

      {/* عرض شريط التقدم أثناء الرفع والمعالجة */}
      {(status === 'uploading' || status === 'processing') && (
        <div style={styles.progressWrapper}>
          <div style={styles.progressContainer}>
            <div style={{...styles.progressBar, width: `${uploadProgress}%`}}></div>
          </div>
          <p style={styles.progressText}>
            {status === 'uploading' ? 'يرجى عدم إغلاق الصفحة أثناء الرفع' : 'انتظر قليلاً، يتم توليد ملف الصوت...'}
          </p>
        </div>
      )}

      {status === 'success' && downloadUrl && (
        <div style={styles.resultCard}>
          <p style={styles.successMsg}>تم استخراج الصوت بنجاح! 🎉</p>
          <a href={downloadUrl} download={`audio_rvlb_${file?.name.split('.')[0]}.mp3`} style={styles.downloadBtn}>
            تحميل MP3
          </a>
        </div>
      )}

      {status === 'error' && (
        <div style={styles.errorBox}>
          حدث خطأ في السيرفر. تأكد أن حجم الملف مناسب وأن السيرفر Running.
        </div>
      )}
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: { padding: '25px', maxWidth: '420px', margin: '20px auto', textAlign: 'center', backgroundColor: '#ffffff', borderRadius: '20px', boxShadow: '0 15px 35px rgba(0,0,0,0.1)', fontFamily: 'system-ui, -apple-system, sans-serif' },
  header: { marginBottom: '20px' },
  icon: { fontSize: '40px', display: 'block', marginBottom: '10px' },
  title: { fontSize: '20px', fontWeight: 'bold', color: '#1a1a1a', margin: '0' },
  subtitle: { fontSize: '13px', color: '#666', marginTop: '5px' },
  fileBox: { border: '2px dashed', padding: '30px', borderRadius: '15px', marginBottom: '20px', transition: 'all 0.3s ease', position: 'relative' },
  hiddenInput: { position: 'absolute', width: '100%', height: '100%', top: 0, left: 0, opacity: 0, cursor: 'pointer' },
  fileLabel: { fontSize: '14px', color: '#007bff', fontWeight: 500 },
  button: { width: '100%', color: 'white', border: 'none', padding: '14px', borderRadius: '12px', fontSize: '16px', fontWeight: 'bold', transition: '0.3s' },
  progressWrapper: { marginTop: '20px' },
  progressContainer: { width: '100%', height: '8px', backgroundColor: '#eee', borderRadius: '10px', overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: '#007bff', transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)' },
  progressText: { fontSize: '11px', color: '#888', marginTop: '8px' },
  resultCard: { marginTop: '20px', padding: '15px', backgroundColor: '#f0fdf4', borderRadius: '12px', border: '1px solid #bbf7d0' },
  successMsg: { color: '#166534', fontSize: '14px', fontWeight: 'bold', marginBottom: '10px' },
  downloadBtn: { display: 'block', backgroundColor: '#22c55e', color: 'white', padding: '10px', borderRadius: '8px', textDecoration: 'none', fontSize: '15px', fontWeight: 'bold' },
  errorBox: { marginTop: '15px', color: '#ef4444', fontSize: '13px', backgroundColor: '#fef2f2', padding: '10px', borderRadius: '8px' }
};

export default AudioExtractor;
