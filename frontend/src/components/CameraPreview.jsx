import { useEffect, useRef } from 'react';

function CameraPreview({ stream }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }

    return () => {
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [stream]);

  return (
    <div className="camera-preview">
      <span className="camera-preview__label">You</span>
      {stream ? (
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
        />
      ) : (
        <div className="camera-preview__placeholder">
          <span className="camera-preview__icon">📷</span>
          <span>Camera off</span>
        </div>
      )}
    </div>
  );
}

export default CameraPreview;
