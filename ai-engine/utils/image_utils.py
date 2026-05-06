import cv2
import numpy as np
import base64
from pathlib import Path


def decode_b64_image(b64_str: str) -> np.ndarray | None:
    try:
        if "," in b64_str:
            b64_str = b64_str.split(",")[1]
        raw = base64.b64decode(b64_str)
        arr = np.frombuffer(raw, np.uint8)
        return cv2.imdecode(arr, cv2.IMREAD_COLOR)
    except Exception:
        return None


def encode_image_b64(img: np.ndarray, ext: str = ".jpg", quality: int = 75) -> str:
    params = [cv2.IMWRITE_JPEG_QUALITY, quality] if ext == ".jpg" else []
    _, buf  = cv2.imencode(ext, img, params)
    return base64.b64encode(buf.tobytes()).decode()


def resize_keep_aspect(img: np.ndarray, max_dim: int = 1280) -> np.ndarray:
    h, w = img.shape[:2]
    if max(h, w) <= max_dim:
        return img
    scale = max_dim / max(h, w)
    return cv2.resize(img, (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)


def save_image(img: np.ndarray, path: str) -> bool:
    try:
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        return cv2.imwrite(path, img)
    except Exception:
        return False
