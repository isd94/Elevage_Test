from fastapi import FastAPI, APIRouter, HTTPException, Depends, Response, Request
from fastapi.security import HTTPBearer
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import httpx
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Config
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24

# Create the main app
app = FastAPI(title="Identification Bétail Sénégal")
api_router = APIRouter(prefix="/api")
security = HTTPBearer(auto_error=False)

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ==================== ENUMS ====================
class UserRole(str, Enum):
    ADMIN = "admin"
    AGENT = "agent"
    ELEVEUR = "eleveur"
    COLLECTEUR = "collecteur"
    ABATTOIR = "abattoir"

class AnimalStatus(str, Enum):
    ACTIVE = "active"
    LOST = "lost"
    STOLEN = "stolen"
    SLAUGHTERED = "slaughtered"
    PENDING = "pending"
    SOLD = "sold"

class BoucleStatus(str, Enum):
    STOCK = "stock"
    USED = "used"
    LOST = "lost"
    INVALID = "invalid"

class DeclarationType(str, Enum):
    LOSS = "loss"
    THEFT = "theft"
    SALE = "sale"

# ==================== MODELS ====================
class UserBase(BaseModel):
    email: EmailStr
    name: str
    role: UserRole = UserRole.ELEVEUR
    phone: Optional[str] = None
    region: Optional[str] = None
    is_active: bool = True

class UserCreate(UserBase):
    password: Optional[str] = None

class User(UserBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    picture: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    auth_provider: str = "local"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: User

# Animal Models
class AnimalBase(BaseModel):
    boucle_id: str
    race: str
    sex: str
    age_months: int
    weight_kg: Optional[float] = None
    owner_id: str
    notes: Optional[str] = None
    natural_marks: Optional[str] = None

class AnimalCreate(AnimalBase):
    photos: List[str] = []
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    region: Optional[str] = None

class Animal(AnimalBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: AnimalStatus = AnimalStatus.ACTIVE
    photos: List[str] = []
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    region: Optional[str] = None
    registered_by: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    health_records: List[dict] = []
    movements: List[dict] = []

# Boucle Models
class BoucleBase(BaseModel):
    code: str
    lot_number: str
    status: BoucleStatus = BoucleStatus.STOCK

class BoucleCreate(BaseModel):
    lot_number: str
    quantity: int
    prefix: str = "SN"

class Boucle(BoucleBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    assigned_to_agent: Optional[str] = None
    used_for_animal: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Movement Models
class MovementCreate(BaseModel):
    animal_id: str
    from_location: str
    to_location: str
    reason: Optional[str] = None

class Movement(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    animal_id: str
    from_location: str
    to_location: str
    reason: Optional[str] = None
    declared_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str = "pending"

# Declaration Models
class DeclarationCreate(BaseModel):
    animal_id: str
    type: DeclarationType
    description: Optional[str] = None
    new_owner_id: Optional[str] = None

class Declaration(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    animal_id: str
    type: DeclarationType
    description: Optional[str] = None
    new_owner_id: Optional[str] = None
    declared_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    status: str = "pending"

# Audit Log
class AuditLog(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_name: str
    action: str
    entity_type: str
    entity_id: Optional[str] = None
    details: Optional[dict] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Slaughter Certificate
class SlaughterCreate(BaseModel):
    animal_id: str
    notes: Optional[str] = None

class SlaughterCertificate(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    animal_id: str
    boucle_id: str
    animal_info: dict
    slaughtered_by: str
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ==================== HELPERS ====================
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode(), hashed.encode())

def create_jwt_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_jwt_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(request: Request, credentials = Depends(security)) -> User:
    # Check cookie first
    session_token = request.cookies.get("session_token")
    if session_token:
        session = await db.user_sessions.find_one({"session_token": session_token})
        if session and datetime.fromisoformat(session["expires_at"]) > datetime.now(timezone.utc):
            user_doc = await db.users.find_one({"id": session["user_id"]})
            if user_doc:
                user_doc.pop("_id", None)
                user_doc.pop("password_hash", None)
                return User(**user_doc)
    
    # Check Authorization header
    if credentials:
        token = credentials.credentials
        payload = decode_jwt_token(token)
        user_doc = await db.users.find_one({"id": payload["sub"]})
        if user_doc:
            user_doc.pop("_id", None)
            user_doc.pop("password_hash", None)
            return User(**user_doc)
    
    raise HTTPException(status_code=401, detail="Not authenticated")

async def log_audit(user: User, action: str, entity_type: str, entity_id: str = None, details: dict = None):
    log = AuditLog(
        user_id=user.id,
        user_name=user.name,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        details=details
    )
    doc = log.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.audit_logs.insert_one(doc)

# ==================== AUTH ROUTES ====================
@api_router.post("/auth/register", response_model=TokenResponse)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(**user_data.model_dump(exclude={"password"}))
    doc = user.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    if user_data.password:
        doc["password_hash"] = hash_password(user_data.password)
    
    await db.users.insert_one(doc)
    token = create_jwt_token(user.id, user.email, user.role)
    
    return TokenResponse(access_token=token, user=user)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    user_doc = await db.users.find_one({"email": credentials.email})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not user_doc.get("password_hash") or not verify_password(credentials.password, user_doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not user_doc.get("is_active", True):
        raise HTTPException(status_code=403, detail="Account is inactive")
    
    user_doc.pop("_id", None)
    user_doc.pop("password_hash", None)
    user = User(**user_doc)
    token = create_jwt_token(user.id, user.email, user.role)
    
    return TokenResponse(access_token=token, user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@api_router.post("/auth/logout")
async def logout(response: Response, request: Request):
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    response.delete_cookie("session_token", path="/", secure=True, samesite="none")
    return {"message": "Logged out"}

# Google OAuth via Emergent
@api_router.post("/auth/session")
async def create_session_from_google(request: Request, response: Response):
    session_id = request.headers.get("X-Session-ID")
    if not session_id:
        raise HTTPException(status_code=400, detail="Missing session ID")
    
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session")
        
        data = resp.json()
    
    # Check if user exists
    existing = await db.users.find_one({"email": data["email"]})
    if existing:
        user_doc = existing
        user_doc.pop("_id", None)
        user_doc.pop("password_hash", None)
    else:
        # Create new user
        user = User(
            email=data["email"],
            name=data["name"],
            picture=data.get("picture"),
            role=UserRole.ELEVEUR,
            auth_provider="google"
        )
        doc = user.model_dump()
        doc["created_at"] = doc["created_at"].isoformat()
        await db.users.insert_one(doc)
        user_doc = doc
    
    # Create session
    session_token = data["session_token"]
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    await db.user_sessions.insert_one({
        "user_id": user_doc["id"],
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    })
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7*24*60*60
    )
    
    user = User(**user_doc)
    token = create_jwt_token(user.id, user.email, user.role)
    
    return TokenResponse(access_token=token, user=user)

# ==================== USERS ROUTES ====================
@api_router.get("/users", response_model=List[User])
async def get_users(current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return [User(**u) for u in users]

@api_router.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str, current_user: User = Depends(get_current_user)):
    user_doc = await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    return User(**user_doc)

@api_router.put("/users/{user_id}")
async def update_user(user_id: str, user_data: UserBase, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN and current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    update_data = user_data.model_dump(exclude_unset=True)
    result = await db.users.update_one({"id": user_id}, {"$set": update_data})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    await log_audit(current_user, "UPDATE", "user", user_id, update_data)
    return {"message": "User updated"}

@api_router.delete("/users/{user_id}")
async def delete_user(user_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = await db.users.delete_one({"id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    
    await log_audit(current_user, "DELETE", "user", user_id)
    return {"message": "User deleted"}

@api_router.post("/users/{user_id}/reset-password")
async def reset_user_password(user_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    new_password = "password123"  # In production, generate and email
    hashed = hash_password(new_password)
    await db.users.update_one({"id": user_id}, {"$set": {"password_hash": hashed}})
    
    await log_audit(current_user, "RESET_PASSWORD", "user", user_id)
    return {"message": "Password reset", "temp_password": new_password}

# ==================== ANIMALS ROUTES ====================
@api_router.post("/animals", response_model=Animal)
async def create_animal(animal_data: AnimalCreate, current_user: User = Depends(get_current_user)):
    if current_user.role not in [UserRole.ADMIN, UserRole.AGENT]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Check boucle exists and is available
    boucle = await db.boucles.find_one({"code": animal_data.boucle_id, "status": BoucleStatus.STOCK})
    if not boucle:
        raise HTTPException(status_code=400, detail="Boucle not available or not found")
    
    animal = Animal(**animal_data.model_dump(), registered_by=current_user.id)
    doc = animal.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    
    await db.animals.insert_one(doc)
    
    # Update boucle status
    await db.boucles.update_one(
        {"code": animal_data.boucle_id},
        {"$set": {"status": BoucleStatus.USED, "used_for_animal": animal.id}}
    )
    
    await log_audit(current_user, "CREATE", "animal", animal.id, {"boucle_id": animal_data.boucle_id})
    return animal

@api_router.get("/animals", response_model=List[Animal])
async def get_animals(
    status: Optional[AnimalStatus] = None,
    owner_id: Optional[str] = None,
    region: Optional[str] = None,
    current_user: User = Depends(get_current_user)
):
    query = {}
    if status:
        query["status"] = status
    if owner_id:
        query["owner_id"] = owner_id
    if region:
        query["region"] = region
    
    # Eleveurs can only see their own animals
    if current_user.role == UserRole.ELEVEUR:
        query["owner_id"] = current_user.id
    
    animals = await db.animals.find(query, {"_id": 0}).to_list(1000)
    return [Animal(**a) for a in animals]

@api_router.get("/animals/{animal_id}", response_model=Animal)
async def get_animal(animal_id: str, current_user: User = Depends(get_current_user)):
    animal = await db.animals.find_one({"id": animal_id}, {"_id": 0})
    if not animal:
        raise HTTPException(status_code=404, detail="Animal not found")
    return Animal(**animal)

@api_router.get("/animals/boucle/{boucle_id}", response_model=Animal)
async def get_animal_by_boucle(boucle_id: str):
    animal = await db.animals.find_one({"boucle_id": boucle_id}, {"_id": 0})
    if not animal:
        raise HTTPException(status_code=404, detail="Animal not found")
    return Animal(**animal)

@api_router.put("/animals/{animal_id}")
async def update_animal(animal_id: str, animal_data: dict, current_user: User = Depends(get_current_user)):
    if current_user.role not in [UserRole.ADMIN, UserRole.AGENT]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    result = await db.animals.update_one({"id": animal_id}, {"$set": animal_data})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Animal not found")
    
    await log_audit(current_user, "UPDATE", "animal", animal_id, animal_data)
    return {"message": "Animal updated"}

@api_router.post("/animals/{animal_id}/health-record")
async def add_health_record(animal_id: str, record: dict, current_user: User = Depends(get_current_user)):
    record["added_by"] = current_user.id
    record["added_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.animals.update_one(
        {"id": animal_id},
        {"$push": {"health_records": record}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Animal not found")
    
    await log_audit(current_user, "ADD_HEALTH_RECORD", "animal", animal_id, record)
    return {"message": "Health record added"}

# ==================== BOUCLES ROUTES ====================
@api_router.post("/boucles/batch")
async def create_boucles_batch(data: BoucleCreate, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    boucles = []
    for i in range(data.quantity):
        code = f"{data.prefix}-{data.lot_number}-{str(i+1).zfill(6)}"
        boucle = Boucle(code=code, lot_number=data.lot_number)
        doc = boucle.model_dump()
        doc["created_at"] = doc["created_at"].isoformat()
        boucles.append(doc)
    
    await db.boucles.insert_many(boucles)
    await log_audit(current_user, "CREATE_BATCH", "boucle", data.lot_number, {"quantity": data.quantity})
    
    return {"message": f"{data.quantity} boucles created", "lot_number": data.lot_number}

@api_router.get("/boucles")
async def get_boucles(
    status: Optional[BoucleStatus] = None,
    lot_number: Optional[str] = None,
    assigned_to: Optional[str] = None,
    current_user: User = Depends(get_current_user)
):
    query = {}
    if status:
        query["status"] = status
    if lot_number:
        query["lot_number"] = lot_number
    if assigned_to:
        query["assigned_to_agent"] = assigned_to
    
    boucles = await db.boucles.find(query, {"_id": 0}).to_list(1000)
    return boucles

@api_router.post("/boucles/assign")
async def assign_boucles(agent_id: str, lot_number: str, quantity: int, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get available boucles from lot
    boucles = await db.boucles.find(
        {"lot_number": lot_number, "status": BoucleStatus.STOCK, "assigned_to_agent": None}
    ).to_list(quantity)
    
    if len(boucles) < quantity:
        raise HTTPException(status_code=400, detail=f"Only {len(boucles)} boucles available")
    
    boucle_ids = [b["id"] for b in boucles]
    await db.boucles.update_many(
        {"id": {"$in": boucle_ids}},
        {"$set": {"assigned_to_agent": agent_id}}
    )
    
    await log_audit(current_user, "ASSIGN_BOUCLES", "boucle", lot_number, {"agent_id": agent_id, "quantity": quantity})
    return {"message": f"{quantity} boucles assigned to agent"}

@api_router.put("/boucles/{boucle_id}/status")
async def update_boucle_status(boucle_id: str, status: BoucleStatus, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    result = await db.boucles.update_one({"id": boucle_id}, {"$set": {"status": status}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Boucle not found")
    
    await log_audit(current_user, "UPDATE_STATUS", "boucle", boucle_id, {"status": status})
    return {"message": "Boucle status updated"}

# ==================== MOVEMENTS ROUTES ====================
@api_router.post("/movements", response_model=Movement)
async def create_movement(movement_data: MovementCreate, current_user: User = Depends(get_current_user)):
    movement = Movement(**movement_data.model_dump(), declared_by=current_user.id)
    doc = movement.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    
    await db.movements.insert_one(doc)
    
    # Add to animal's movement history
    await db.animals.update_one(
        {"id": movement_data.animal_id},
        {"$push": {"movements": {"from": movement_data.from_location, "to": movement_data.to_location, "date": doc["created_at"]}}}
    )
    
    await log_audit(current_user, "CREATE", "movement", movement.id, movement_data.model_dump())
    return movement

@api_router.get("/movements")
async def get_movements(animal_id: Optional[str] = None, current_user: User = Depends(get_current_user)):
    query = {}
    if animal_id:
        query["animal_id"] = animal_id
    
    movements = await db.movements.find(query, {"_id": 0}).to_list(1000)
    return movements

@api_router.put("/movements/{movement_id}/approve")
async def approve_movement(movement_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role not in [UserRole.ADMIN, UserRole.AGENT]:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    result = await db.movements.update_one({"id": movement_id}, {"$set": {"status": "approved"}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Movement not found")
    
    await log_audit(current_user, "APPROVE", "movement", movement_id)
    return {"message": "Movement approved"}

# ==================== DECLARATIONS ROUTES ====================
@api_router.post("/declarations", response_model=Declaration)
async def create_declaration(declaration_data: DeclarationCreate, current_user: User = Depends(get_current_user)):
    declaration = Declaration(**declaration_data.model_dump(), declared_by=current_user.id)
    doc = declaration.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    
    await db.declarations.insert_one(doc)
    
    # Update animal status based on declaration type
    status_map = {
        DeclarationType.LOSS: AnimalStatus.LOST,
        DeclarationType.THEFT: AnimalStatus.STOLEN,
        DeclarationType.SALE: AnimalStatus.SOLD
    }
    await db.animals.update_one(
        {"id": declaration_data.animal_id},
        {"$set": {"status": status_map[declaration_data.type]}}
    )
    
    # If sale, update owner
    if declaration_data.type == DeclarationType.SALE and declaration_data.new_owner_id:
        await db.animals.update_one(
            {"id": declaration_data.animal_id},
            {"$set": {"owner_id": declaration_data.new_owner_id, "status": AnimalStatus.ACTIVE}}
        )
    
    await log_audit(current_user, "CREATE", "declaration", declaration.id, declaration_data.model_dump())
    return declaration

@api_router.get("/declarations")
async def get_declarations(type: Optional[DeclarationType] = None, current_user: User = Depends(get_current_user)):
    query = {}
    if type:
        query["type"] = type
    
    if current_user.role == UserRole.ELEVEUR:
        query["declared_by"] = current_user.id
    
    declarations = await db.declarations.find(query, {"_id": 0}).to_list(1000)
    return declarations

# ==================== SLAUGHTER ROUTES ====================
@api_router.post("/slaughter", response_model=SlaughterCertificate)
async def declare_slaughter(data: SlaughterCreate, current_user: User = Depends(get_current_user)):
    if current_user.role != UserRole.ABATTOIR:
        raise HTTPException(status_code=403, detail="Abattoir access required")
    
    animal = await db.animals.find_one({"id": data.animal_id}, {"_id": 0})
    if not animal:
        raise HTTPException(status_code=404, detail="Animal not found")
    
    certificate = SlaughterCertificate(
        animal_id=data.animal_id,
        boucle_id=animal["boucle_id"],
        animal_info=animal,
        slaughtered_by=current_user.id,
        notes=data.notes
    )
    doc = certificate.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    
    await db.slaughter_certificates.insert_one(doc)
    
    # Update animal status
    await db.animals.update_one({"id": data.animal_id}, {"$set": {"status": AnimalStatus.SLAUGHTERED}})
    
    await log_audit(current_user, "SLAUGHTER", "animal", data.animal_id, {"certificate_id": certificate.id})
    return certificate

@api_router.get("/slaughter/certificates")
async def get_slaughter_certificates(current_user: User = Depends(get_current_user)):
    query = {}
    if current_user.role == UserRole.ABATTOIR:
        query["slaughtered_by"] = current_user.id
    
    certificates = await db.slaughter_certificates.find(query, {"_id": 0}).to_list(1000)
    return certificates

@api_router.get("/slaughter/certificates/{certificate_id}")
async def get_slaughter_certificate(certificate_id: str):
    cert = await db.slaughter_certificates.find_one({"id": certificate_id}, {"_id": 0})
    if not cert:
        raise HTTPException(status_code=404, detail="Certificate not found")
    return cert

# ==================== VERIFICATION ROUTE (PUBLIC) ====================
@api_router.get("/verify/{boucle_id}")
async def verify_animal(boucle_id: str):
    animal = await db.animals.find_one({"boucle_id": boucle_id}, {"_id": 0})
    if not animal:
        return {"found": False, "message": "Animal not found"}
    
    owner = await db.users.find_one({"id": animal["owner_id"]}, {"_id": 0, "password_hash": 0})
    
    return {
        "found": True,
        "animal": animal,
        "owner": owner,
        "is_compliant": animal["status"] == AnimalStatus.ACTIVE
    }

# ==================== AUDIT LOGS ROUTES ====================
@api_router.get("/audit-logs")
async def get_audit_logs(
    entity_type: Optional[str] = None,
    user_id: Optional[str] = None,
    limit: int = 100,
    current_user: User = Depends(get_current_user)
):
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    
    query = {}
    if entity_type:
        query["entity_type"] = entity_type
    if user_id:
        query["user_id"] = user_id
    
    logs = await db.audit_logs.find(query, {"_id": 0}).sort("created_at", -1).to_list(limit)
    return logs

# ==================== STATISTICS ROUTES ====================
@api_router.get("/stats/dashboard")
async def get_dashboard_stats(current_user: User = Depends(get_current_user)):
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    
    total_animals = await db.animals.count_documents({})
    active_animals = await db.animals.count_documents({"status": AnimalStatus.ACTIVE})
    today_registrations = await db.animals.count_documents({"created_at": {"$gte": today.isoformat()}})
    total_agents = await db.users.count_documents({"role": UserRole.AGENT, "is_active": True})
    total_eleveurs = await db.users.count_documents({"role": UserRole.ELEVEUR})
    pending_movements = await db.movements.count_documents({"status": "pending"})
    
    # Animals by status
    status_counts = {}
    for status in AnimalStatus:
        count = await db.animals.count_documents({"status": status})
        status_counts[status] = count
    
    # Animals by region
    regions = await db.animals.aggregate([
        {"$group": {"_id": "$region", "count": {"$sum": 1}}}
    ]).to_list(100)
    
    # Boucles stats
    total_boucles = await db.boucles.count_documents({})
    used_boucles = await db.boucles.count_documents({"status": BoucleStatus.USED})
    stock_boucles = await db.boucles.count_documents({"status": BoucleStatus.STOCK})
    
    return {
        "total_animals": total_animals,
        "active_animals": active_animals,
        "today_registrations": today_registrations,
        "total_agents": total_agents,
        "total_eleveurs": total_eleveurs,
        "pending_movements": pending_movements,
        "animals_by_status": status_counts,
        "animals_by_region": {r["_id"]: r["count"] for r in regions if r["_id"]},
        "boucles": {
            "total": total_boucles,
            "used": used_boucles,
            "stock": stock_boucles
        }
    }

@api_router.get("/stats/agent/{agent_id}")
async def get_agent_stats(agent_id: str, current_user: User = Depends(get_current_user)):
    if current_user.role not in [UserRole.ADMIN, UserRole.AGENT] and current_user.id != agent_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    total_registered = await db.animals.count_documents({"registered_by": agent_id})
    assigned_boucles = await db.boucles.count_documents({"assigned_to_agent": agent_id, "status": BoucleStatus.STOCK})
    
    return {
        "total_registered": total_registered,
        "assigned_boucles": assigned_boucles
    }

# ==================== SEED DATA ====================
@api_router.post("/seed-demo-data")
async def seed_demo_data():
    # Check if already seeded
    existing = await db.users.find_one({"email": "admin@direl.sn"})
    if existing:
        return {"message": "Demo data already exists"}
    
    # Create demo users
    demo_users = [
        {"email": "admin@direl.sn", "name": "Administrateur DIREL", "role": UserRole.ADMIN, "region": "Dakar"},
        {"email": "agent1@direl.sn", "name": "Moussa Diallo", "role": UserRole.AGENT, "region": "Thiès"},
        {"email": "agent2@direl.sn", "name": "Aminata Sow", "role": UserRole.AGENT, "region": "Saint-Louis"},
        {"email": "eleveur1@email.sn", "name": "Ibrahima Ndiaye", "role": UserRole.ELEVEUR, "region": "Louga", "phone": "+221771234567"},
        {"email": "eleveur2@email.sn", "name": "Fatou Diop", "role": UserRole.ELEVEUR, "region": "Diourbel", "phone": "+221779876543"},
        {"email": "collecteur@marche.sn", "name": "Ousmane Fall", "role": UserRole.COLLECTEUR, "region": "Dakar"},
        {"email": "abattoir@sogas.sn", "name": "SOGAS Dakar", "role": UserRole.ABATTOIR, "region": "Dakar"},
    ]
    
    user_ids = {}
    for u in demo_users:
        user = User(**u)
        doc = user.model_dump()
        doc["created_at"] = doc["created_at"].isoformat()
        doc["password_hash"] = hash_password("password123")
        await db.users.insert_one(doc)
        user_ids[u["email"]] = user.id
    
    # Create demo boucles
    boucles = []
    for i in range(100):
        boucle = Boucle(code=f"SN-LOT001-{str(i+1).zfill(6)}", lot_number="LOT001")
        doc = boucle.model_dump()
        doc["created_at"] = doc["created_at"].isoformat()
        if i < 20:
            doc["assigned_to_agent"] = user_ids["agent1@direl.sn"]
        elif i < 40:
            doc["assigned_to_agent"] = user_ids["agent2@direl.sn"]
        boucles.append(doc)
    
    await db.boucles.insert_many(boucles)
    
    # Create demo animals
    races = ["Gobra", "Ndama", "Djakoré", "Maure", "Peul"]
    regions = ["Dakar", "Thiès", "Saint-Louis", "Louga", "Diourbel", "Fatick", "Kaolack", "Tambacounda"]
    
    animals = []
    for i in range(50):
        boucle_code = f"SN-LOT001-{str(i+1).zfill(6)}"
        owner = user_ids["eleveur1@email.sn"] if i % 2 == 0 else user_ids["eleveur2@email.sn"]
        agent = user_ids["agent1@direl.sn"] if i % 2 == 0 else user_ids["agent2@direl.sn"]
        
        animal = Animal(
            boucle_id=boucle_code,
            race=races[i % len(races)],
            sex="M" if i % 3 != 0 else "F",
            age_months=12 + (i % 48),
            weight_kg=150 + (i * 5) % 200,
            owner_id=owner,
            region=regions[i % len(regions)],
            registered_by=agent,
            latitude=14.6928 + (i * 0.01),
            longitude=-17.4467 + (i * 0.01),
            notes=f"Animal enregistré lors de la campagne {2024}"
        )
        doc = animal.model_dump()
        doc["created_at"] = doc["created_at"].isoformat()
        animals.append(doc)
        
        # Mark boucle as used
        await db.boucles.update_one(
            {"code": boucle_code},
            {"$set": {"status": BoucleStatus.USED, "used_for_animal": animal.id}}
        )
    
    await db.animals.insert_many(animals)
    
    return {
        "message": "Demo data seeded successfully",
        "users": len(demo_users),
        "boucles": len(boucles),
        "animals": len(animals),
        "credentials": "All users have password: password123"
    }

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
