// App context classification
export const CHEATING_APPS = [
  'chatgpt', 'chat.openai', 'openai', 'gemini', 'claude.ai', 'bard',
  'stackoverflow', 'chegg', 'coursehero', 'quizlet',
]

export const SUSPICIOUS_APPS = [
  'youtube', 'gmail', 'yahoo mail', 'outlook', 'facebook',
  'twitter', 'instagram', 'reddit', 'discord', 'whatsapp web',
]

export const PERSONAL_APPS = [
  'calculator', 'settings', 'notepad', 'calendar', 'clock',
  'file explorer', 'finder',
]

export const classifyContext = (titleOrUrl = '') => {
  const val = titleOrUrl.toLowerCase()
  if (CHEATING_APPS.some(k => val.includes(k)))   return 'cheating'
  if (SUSPICIOUS_APPS.some(k => val.includes(k)))  return 'suspicious'
  if (PERSONAL_APPS.some(k => val.includes(k)))    return 'personal'
  return 'suspicious'
}

export const detectApp = (titleOrUrl = '') => {
  const val = titleOrUrl.toLowerCase()
  const all = [...CHEATING_APPS, ...SUSPICIOUS_APPS, ...PERSONAL_APPS]
  return all.find(k => val.includes(k)) || ''
}

let screenStream = null;
let videoElement = null;

export const initScreenCapture = async () => {
  try {
    if (!screenStream) {
      screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { displaySurface: 'monitor' },
        audio: false
      });
      videoElement = document.createElement('video');
      videoElement.srcObject = screenStream;
      await videoElement.play();
    }
    return true;
  } catch (err) {
    console.error("Failed to start screen capture", err);
    return false;
  }
}

export const stopScreenCapture = () => {
  if (screenStream) {
    screenStream.getTracks().forEach(track => track.stop());
    screenStream = null;
  }
  if (videoElement) {
    videoElement.srcObject = null;
    videoElement = null;
  }
}

// Capture actual screen via video element
export const captureScreenshot = async () => {
  try {
    if (!videoElement || !screenStream) {
      // Fallback or attempt to init (though user gesture usually needed)
      return null;
    }
    
    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth || 1920;
    canvas.height = videoElement.videoHeight || 1080;
    
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
    
    // Scale down slightly to save size like html2canvas did
    const scaledCanvas = document.createElement('canvas');
    scaledCanvas.width = canvas.width * 0.5;
    scaledCanvas.height = canvas.height * 0.5;
    const sctx = scaledCanvas.getContext('2d');
    sctx.drawImage(canvas, 0, 0, scaledCanvas.width, scaledCanvas.height);
    
    return scaledCanvas.toDataURL('image/jpeg', 0.7);
  } catch (err) {
    console.error("Screenshot capture failed", err);
    return null;
  }
}

export const getScreenTitle = () => {
  if (!screenStream) return '';
  const track = screenStream.getVideoTracks()[0];
  return track ? track.label : '';
}

// Convert base64 to File object
export const base64ToFile = (base64, filename = 'screenshot.jpg') => {
  const arr = base64.split(',')
  const mime = arr[0].match(/:(.*?);/)[1]
  const bstr = atob(arr[1])
  const u8arr = new Uint8Array(bstr.length)
  for (let i = 0; i < bstr.length; i++) u8arr[i] = bstr.charCodeAt(i)
  return new File([u8arr], filename, { type: mime })
}

// Fullscreen helpers
export const enterFullscreen = (el = document.documentElement) => {
  if (el.requestFullscreen) return el.requestFullscreen()
  if (el.webkitRequestFullscreen) return el.webkitRequestFullscreen()
}

export const exitFullscreen = () => {
  if (document.exitFullscreen) return document.exitFullscreen()
}

export const isFullscreen = () => !!document.fullscreenElement
