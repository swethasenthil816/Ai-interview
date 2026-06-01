/**
 * Request access to the user's camera and microphone.
 * @returns {Promise<MediaStream>} The media stream
 */
export async function requestCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 320 },
        height: { ideal: 240 },
        facingMode: 'user',
      },
    });
    return stream;
  } catch (error) {
    if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
      throw new Error('Camera permission was denied. Please allow access and try again.');
    }
    if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
      throw new Error('No camera found. Please connect a device and try again.');
    }
    if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
      throw new Error('Camera is already in use by another application.');
    }
    throw new Error(`Failed to access camera: ${error.message}`);
  }
}

/**
 * Stop all tracks in a media stream.
 * @param {MediaStream} stream - The media stream to stop
 */
export function stopCamera(stream) {
  if (stream) {
    stream.getTracks().forEach((track) => {
      track.stop();
    });
  }
}

/**
 * Check if camera and microphone permissions are granted.
 * @returns {Promise<{ camera: string, microphone: string }>} Permission states
 */
export async function checkPermissions() {
  const result = { camera: 'unknown', microphone: 'unknown' };

  try {
    if (navigator.permissions && navigator.permissions.query) {
      const [cameraResult, micResult] = await Promise.allSettled([
        navigator.permissions.query({ name: 'camera' }),
        navigator.permissions.query({ name: 'microphone' }),
      ]);

      if (cameraResult.status === 'fulfilled') {
        result.camera = cameraResult.value.state;
      }
      if (micResult.status === 'fulfilled') {
        result.microphone = micResult.value.state;
      }
    }
  } catch {
    // Permissions API may not be fully supported
  }

  return result;
}
