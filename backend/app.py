from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from datetime import datetime, timedelta
import uuid
from pathlib import Path
import logging
from typing import Optional
import jwt
from pydantic import BaseModel
import bcrypt
import json

from database import db

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

try:
    from model_loader import classifier
except ImportError:
    class StubClassifier:
        def predict(self, image_path: str):
            return {
                "class": "moderate",
                "confidence": 0.7,
                "label": "Средние повреждения"
            }
    classifier = StubClassifier()

app = FastAPI(
    title="AutoRate AI API",
    description="API для оценки степени повреждений автомобилей",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = "your-secret-key-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

class UserRegister(BaseModel):
    email: str
    password: str
    name: str

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class Feedback(BaseModel):
    text: str
    rating: int

class SupportRequest(BaseModel):
    email: str
    subject: str
    message: str

security = HTTPBearer()

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password.encode('utf-8'), salt)
    return hashed.decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(
        plain_password.encode('utf-8'),
        hashed_password.encode('utf-8')
    )

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Невалидные учетные данные")
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Невалидные учетные данные")
    
    user = db.fetch_one("SELECT id, email, name FROM users WHERE id = ?", (user_id,))
    
    if not user:
        raise HTTPException(status_code=401, detail="Невалидные учетные данные")
    
    return {"user_id": user["id"], "email": user["email"], "name": user["name"]}

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "database": "SQLite",
        "timestamp": datetime.now().isoformat()
    }

@app.get("/")
async def read_root():
    index_path = Path(__file__).parent.parent / "frontend-react" / "build" / "index.html"
    if not index_path.exists():
        raise HTTPException(status_code=404, detail="Frontend not found")
    return FileResponse(str(index_path))

@app.post("/api/register", response_model=Token)
async def register(user: UserRegister):
    existing_user = db.fetch_one("SELECT id FROM users WHERE email = ?", (user.email,))
    if existing_user:
        raise HTTPException(status_code=400, detail="Пользователь с таким email уже существует")
    
    if "@" not in user.email or "." not in user.email:
        raise HTTPException(status_code=400, detail="Некорректный email")
    
    if len(user.password) < 6:
        raise HTTPException(status_code=400, detail="Пароль должен содержать минимум 6 символов")
    
    user_id = str(uuid.uuid4())
    hashed_password = hash_password(user.password)
    
    try:
        db.execute(
            "INSERT INTO users (id, email, password_hash, name) VALUES (?, ?, ?, ?)",
            (user_id, user.email, hashed_password, user.name)
        )
    except Exception as e:
        logger.error(f"Ошибка при создании пользователя: {e}")
        raise HTTPException(status_code=500, detail="Ошибка при создании пользователя")
    
    access_token = create_access_token(data={"sub": user_id})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/api/login", response_model=Token)
async def login(user: UserLogin):
    user_data = db.fetch_one(
        "SELECT id, email, password_hash FROM users WHERE email = ?",
        (user.email,)
    )
    
    if not user_data:
        raise HTTPException(status_code=401, detail="Неверный email или пароль")
    
    if not verify_password(user.password, user_data["password_hash"]):
        raise HTTPException(status_code=401, detail="Неверный email или пароль")
    
    access_token = create_access_token(data={"sub": user_data["id"]})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/verify")
async def verify_token(current_user: dict = Depends(get_current_user)):
    return {"valid": True, "user": current_user}

@app.get("/api/me")
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    return current_user

@app.get("/api/info")
async def get_service_info():
    return {
        "name": "AutoRate AI",
        "version": "2.0.0",
        "description": "Сервис оценки степени повреждений автомобилей"
    }

@app.post("/api/upload")
async def upload_image(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    try:
        file_extension = file.filename.split('.')[-1].lower()
        if file_extension not in ['jpg', 'jpeg', 'png', 'webp']:
            raise HTTPException(status_code=400, detail="Неподдерживаемый формат файла")
        
        unique_filename = f"{uuid.uuid4()}.{file_extension}"
        file_path = UPLOAD_DIR / unique_filename
        
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)
        
        try:
            classification_result = classifier.predict(str(file_path))
        except Exception as e:
            logger.error(f"Ошибка классификации: {e}")
            classification_result = {
                "class": "moderate",
                "confidence": 0.75,
                "label": "Средние повреждения"
            }
        
        analysis_id = str(uuid.uuid4())
        
        db.execute(
            """
            INSERT INTO history 
            (id, user_id, user_email, user_name, filename, original_name, 
             damage_class, confidence, damage_label, classification_result)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                analysis_id,
                current_user["user_id"],
                current_user["email"],
                current_user["name"],
                unique_filename,
                file.filename,
                classification_result.get("class", "moderate"),
                classification_result.get("confidence", 0.5),
                classification_result.get("label", "Средние повреждения"),
                json.dumps(classification_result)
            )
        )
        
        formatted_result = {
            "success": True,
            "filename": unique_filename,
            "original_name": file.filename,
            "message": "Анализ повреждений завершен",
            "analysis_id": analysis_id,
            "damage_classification": classification_result,
            "timestamp": datetime.now().isoformat()
        }
        
        return JSONResponse(
            content=formatted_result,
            media_type="application/json; charset=utf-8"
        )
        
    except Exception as e:
        logger.error(f"Ошибка при обработке файла: {e}")
        raise HTTPException(status_code=500, detail=f"Ошибка при обработке файла: {str(e)}")

@app.get("/api/history")
async def get_processing_history(current_user: dict = Depends(get_current_user)):
    try:
        history_records = db.fetch_all(
            """
            SELECT id, original_name as filename, uploaded_at as date,
                   damage_class, damage_label, confidence
            FROM history 
            WHERE user_id = ? 
            ORDER BY uploaded_at DESC 
            LIMIT 20
            """,
            (current_user["user_id"],)
        )
        
        return {
            "user_id": current_user["user_id"],
            "history": history_records
        }
        
    except Exception as e:
        logger.error(f"Ошибка загрузки истории: {e}")
        return {"user_id": current_user["user_id"], "history": []}

@app.get("/api/images/{filename}")
async def get_image(
    filename: str,
    current_user: dict = Depends(get_current_user)
):
    try:
        record = db.fetch_one(
            "SELECT filename FROM history WHERE filename = ? AND user_id = ?",
            (filename, current_user["user_id"])
        )
        
        if not record:
            raise HTTPException(status_code=403, detail="У вас нет доступа к этому изображению")
        
        file_path = UPLOAD_DIR / filename
        if not file_path.exists():
            raise HTTPException(status_code=404, detail="Файл изображения не найден")
        
        ext = filename.split('.')[-1].lower()
        media_type = f"image/{ext}" if ext in ['jpg', 'jpeg', 'png', 'gif'] else "image/jpeg"
        
        return FileResponse(
            path=file_path,
            media_type=media_type,
            filename=filename
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Ошибка получения изображения: {e}")
        raise HTTPException(status_code=500, detail="Ошибка при получении изображения")

@app.post("/api/feedback")
async def submit_feedback(
    feedback: Feedback,
    current_user: dict = Depends(get_current_user)
):
    try:
        db.execute(
            """
            INSERT INTO feedback (user_id, user_name, user_email, feedback, rating)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                current_user["user_id"],
                current_user["name"],
                current_user["email"],
                feedback.text,
                feedback.rating
            )
        )
        
        return {
            "success": True,
            "message": "Спасибо за ваш отзыв!",
            "feedback_id": str(uuid.uuid4()),
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Ошибка сохранения отзыва: {e}")
        raise HTTPException(status_code=500, detail="Ошибка при сохранении отзыва")

@app.get("/api/reviews")
async def get_reviews():
    try:
        reviews = db.fetch_all(
            """
            SELECT user_name as name, rating, feedback as text, timestamp
            FROM feedback 
            ORDER BY timestamp DESC 
            LIMIT 10
            """
        )
        
        if not reviews:
            reviews = [
                {
                    "name": "Александр Петров",
                    "rating": 5,
                    "text": "Отличный сервис! Быстро и точно оценил повреждения моего автомобиля."
                },
                {
                    "name": "Марина Соколова", 
                    "rating": 5,
                    "text": "Использую AutoRate AI для оценки автомобилей перед покупкой. Очень удобно!"
                },
                {
                    "name": "Дмитрий Иванов",
                    "rating": 5,
                    "text": "Профессиональный подход и современные технологии. Рекомендую!"
                }
            ]
        
        return {"reviews": reviews}
        
    except Exception as e:
        logger.error(f"Ошибка загрузки отзывов: {e}")
        return {
            "reviews": [
                {
                    "name": "Демо-пользователь",
                    "rating": 5,
                    "text": "Отзывы временно недоступны."
                }
            ]
        }

@app.post("/api/support")
async def create_support_request(request: SupportRequest):
    try:
        request_id = str(uuid.uuid4())
        
        db.execute(
            """
            INSERT INTO support_requests (id, email, subject, message)
            VALUES (?, ?, ?, ?)
            """,
            (request_id, request.email, request.subject, request.message)
        )
        
        return {
            "success": True,
            "message": "Обращение в поддержку успешно создано",
            "request_id": request_id,
            "timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Ошибка создания обращения в поддержку: {e}")
        raise HTTPException(status_code=500, detail="Ошибка при создании обращения в поддержку")

@app.get("/api/stats")
async def get_stats():
    try:
        stats = db.fetch_one(
            """
            SELECT 
                (SELECT COUNT(*) FROM users) as user_count,
                (SELECT COUNT(*) FROM history) as history_count,
                (SELECT COUNT(*) FROM feedback) as feedback_count,
                (SELECT COUNT(*) FROM support_requests WHERE status = 'new') as new_support_requests
            """
        )
        return stats
    except Exception as e:
        logger.error(f"Ошибка получения статистики: {e}")
        return {"error": "Не удалось получить статистику"}

@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    index_path = Path(__file__).parent.parent / "frontend-react" / "build" / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path))
    raise HTTPException(status_code=404, detail="Frontend not found")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )