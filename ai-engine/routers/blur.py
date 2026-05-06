from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import JSONResponse
import cv2
import numpy as np
from PIL import Image
import io, base64, os

router = APIRouter()

# Load Haar cascade for face detection
CASCADE_PATH = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
face_cascade = cv2.CascadeClassifier(CASCADE_PATH)


def decode_image(data: bytes) -> np.ndarray:
    arr = np.frombuffer(data, np.uint8)
    return cv2.imdecode(arr, cv2.IMREAD_COLOR)


def encode_image_b64(img: np.ndarray, quality: int = 75) -> str:
    _, buf = cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, quality])
    return base64.b64encode(buf.tobytes()).decode()


def blur_faces(img: np.ndarray, blur_strength: int = 45) -> tuple[np.ndarray, int]:
    gray  = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(30, 30))
    for (x, y, w, h) in faces:
        roi = img[y:y+h, x:x+w]
        k   = blur_strength if blur_strength % 2 == 1 else blur_strength + 1
        img[y:y+h, x:x+w] = cv2.GaussianBlur(roi, (k, k), 0)
    return img, len(faces)


def blur_screen_regions(img: np.ndarray) -> np.ndarray:
    """Blur top notification bar and bottom taskbar regions."""
    h, w = img.shape[:2]
    # Top 40px (notifications)
    img[0:40, :] = cv2.GaussianBlur(img[0:40, :], (51, 51), 0)
    # Bottom 50px (taskbar)
    img[h-50:h, :] = cv2.GaussianBlur(img[h-50:h, :], (51, 51), 0)
    return img


@router.post("/image")
async def blur_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    data = await file.read()
    img  = decode_image(data)
    if img is None:
        raise HTTPException(status_code=400, detail="Could not decode image")

    img, face_count = blur_faces(img)
    img = blur_screen_regions(img)

    b64 = encode_image_b64(img)
    return JSONResponse({
        "success":    True,
        "image_b64":  b64,
        "faces_found": face_count,
        "blurred":    True,
    })


@router.post("/base64")
async def blur_base64(payload: dict):
    """Accept base64 image string, return blurred base64."""
    try:
        b64_data = payload.get("image", "")
        if "," in b64_data:
            b64_data = b64_data.split(",")[1]
        raw  = base64.b64decode(b64_data)
        img  = decode_image(raw)
        if img is None:
            raise ValueError("decode failed")

        img, face_count = blur_faces(img)
        img = blur_screen_regions(img)
        result_b64 = encode_image_b64(img)

        return {"success": True, "image_b64": result_b64, "faces_found": face_count}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
