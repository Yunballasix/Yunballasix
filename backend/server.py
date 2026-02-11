from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict
import uuid
from datetime import datetime, timezone
import bcrypt
import jwt
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET_KEY', 'beumont_club_secret_key_2024')
JWT_ALGORITHM = "HS256"

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer(auto_error=False)

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# ====================== MODELS ======================

# User Models
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    name: str
    phone: Optional[str] = None
    created_at: str

class AuthResponse(BaseModel):
    token: str
    user: UserResponse

# Product Models
class ProductCreate(BaseModel):
    name: str
    description: str
    price: float
    category: str
    sizes: List[str]
    colors: List[str]
    images: List[str]
    stock: int = 100
    featured: bool = False

class ProductResponse(BaseModel):
    id: str
    name: str
    description: str
    price: float
    category: str
    sizes: List[str]
    colors: List[str]
    images: List[str]
    stock: int
    featured: bool
    average_rating: float = 0.0
    review_count: int = 0
    created_at: str

# Cart Models
class CartItem(BaseModel):
    product_id: str
    quantity: int
    size: str
    color: str

class CartResponse(BaseModel):
    id: str
    user_id: str
    items: List[dict]
    total: float
    updated_at: str

# Review Models
class ReviewCreate(BaseModel):
    product_id: str
    rating: int = Field(..., ge=1, le=5)
    comment: str

class ReviewResponse(BaseModel):
    id: str
    product_id: str
    user_id: str
    user_name: str
    rating: int
    comment: str
    created_at: str

# Order Models
class OrderItem(BaseModel):
    product_id: str
    product_name: str
    price: float
    quantity: int
    size: str
    color: str
    image: str

class OrderCreate(BaseModel):
    items: List[OrderItem]
    shipping_address: dict
    total: float

class OrderResponse(BaseModel):
    id: str
    user_id: str
    items: List[dict]
    shipping_address: dict
    total: float
    status: str
    tracking_code: Optional[str] = None
    payment_status: str
    payment_session_id: Optional[str] = None
    created_at: str
    updated_at: str

# Payment Models
class CheckoutRequest(BaseModel):
    order_id: str
    origin_url: str

# ====================== AUTH HELPERS ======================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str) -> str:
    payload = {
        "user_id": user_id,
        "exp": datetime.now(timezone.utc).timestamp() + 86400 * 7  # 7 days
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("user_id")
        user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_optional_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        return None
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user_id = payload.get("user_id")
        user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
        return user
    except:
        return None

# ====================== AUTH ROUTES ======================

@api_router.post("/auth/register", response_model=AuthResponse)
async def register(user: UserCreate):
    existing = await db.users.find_one({"email": user.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": user.email,
        "password": hash_password(user.password),
        "name": user.name,
        "phone": user.phone,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)
    
    # Create empty cart for user
    cart_doc = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "items": [],
        "total": 0.0,
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    await db.carts.insert_one(cart_doc)
    
    token = create_token(user_id)
    return AuthResponse(
        token=token,
        user=UserResponse(
            id=user_id,
            email=user.email,
            name=user.name,
            phone=user.phone,
            created_at=user_doc["created_at"]
        )
    )

@api_router.post("/auth/login", response_model=AuthResponse)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"])
    return AuthResponse(
        token=token,
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            name=user["name"],
            phone=user.get("phone"),
            created_at=user["created_at"]
        )
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(user=Depends(get_current_user)):
    return UserResponse(**user)

# ====================== PRODUCT ROUTES ======================

@api_router.get("/products", response_model=List[ProductResponse])
async def get_products(
    category: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    size: Optional[str] = None,
    featured: Optional[bool] = None,
    search: Optional[str] = None
):
    query = {}
    if category:
        query["category"] = category
    if min_price is not None:
        query["price"] = {"$gte": min_price}
    if max_price is not None:
        query.setdefault("price", {})["$lte"] = max_price
    if size:
        query["sizes"] = size
    if featured is not None:
        query["featured"] = featured
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    
    products = await db.products.find(query, {"_id": 0}).to_list(100)
    return [ProductResponse(**p) for p in products]

@api_router.get("/products/{product_id}", response_model=ProductResponse)
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return ProductResponse(**product)

@api_router.get("/categories")
async def get_categories():
    categories = await db.products.distinct("category")
    return {"categories": categories}

# ====================== CART ROUTES ======================

@api_router.get("/cart", response_model=CartResponse)
async def get_cart(user=Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": user["id"]}, {"_id": 0})
    if not cart:
        cart = {
            "id": str(uuid.uuid4()),
            "user_id": user["id"],
            "items": [],
            "total": 0.0,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        await db.carts.insert_one(cart)
    return CartResponse(**cart)

@api_router.post("/cart/add")
async def add_to_cart(item: CartItem, user=Depends(get_current_user)):
    product = await db.products.find_one({"id": item.product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    cart = await db.carts.find_one({"user_id": user["id"]}, {"_id": 0})
    if not cart:
        cart = {
            "id": str(uuid.uuid4()),
            "user_id": user["id"],
            "items": [],
            "total": 0.0,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
    
    # Check if item already exists
    existing_idx = None
    for idx, ci in enumerate(cart["items"]):
        if ci["product_id"] == item.product_id and ci["size"] == item.size and ci["color"] == item.color:
            existing_idx = idx
            break
    
    if existing_idx is not None:
        cart["items"][existing_idx]["quantity"] += item.quantity
    else:
        cart["items"].append({
            "product_id": item.product_id,
            "product_name": product["name"],
            "price": product["price"],
            "quantity": item.quantity,
            "size": item.size,
            "color": item.color,
            "image": product["images"][0] if product["images"] else ""
        })
    
    # Recalculate total
    total = sum(i["price"] * i["quantity"] for i in cart["items"])
    cart["total"] = total
    cart["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    # Remove _id if it exists (from MongoDB)
    cart_to_save = {k: v for k, v in cart.items() if k != "_id"}
    
    await db.carts.update_one(
        {"user_id": user["id"]},
        {"$set": cart_to_save},
        upsert=True
    )
    
    return {"message": "Item added to cart", "cart": cart_to_save}

@api_router.put("/cart/update")
async def update_cart_item(item: CartItem, user=Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": user["id"]}, {"_id": 0})
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    for idx, ci in enumerate(cart["items"]):
        if ci["product_id"] == item.product_id and ci["size"] == item.size and ci["color"] == item.color:
            if item.quantity <= 0:
                cart["items"].pop(idx)
            else:
                cart["items"][idx]["quantity"] = item.quantity
            break
    
    total = sum(i["price"] * i["quantity"] for i in cart["items"])
    cart["total"] = total
    cart["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    cart_to_save = {k: v for k, v in cart.items() if k != "_id"}
    
    await db.carts.update_one(
        {"user_id": user["id"]},
        {"$set": cart_to_save}
    )
    
    return {"message": "Cart updated", "cart": cart_to_save}

@api_router.delete("/cart/remove/{product_id}")
async def remove_from_cart(product_id: str, size: str, color: str, user=Depends(get_current_user)):
    cart = await db.carts.find_one({"user_id": user["id"]}, {"_id": 0})
    if not cart:
        raise HTTPException(status_code=404, detail="Cart not found")
    
    cart["items"] = [i for i in cart["items"] if not (i["product_id"] == product_id and i["size"] == size and i["color"] == color)]
    cart["total"] = sum(i["price"] * i["quantity"] for i in cart["items"])
    cart["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    cart_to_save = {k: v for k, v in cart.items() if k != "_id"}
    
    await db.carts.update_one(
        {"user_id": user["id"]},
        {"$set": cart_to_save}
    )
    
    return {"message": "Item removed from cart"}

@api_router.delete("/cart/clear")
async def clear_cart(user=Depends(get_current_user)):
    await db.carts.update_one(
        {"user_id": user["id"]},
        {"$set": {"items": [], "total": 0.0, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"message": "Cart cleared"}

# ====================== REVIEW ROUTES ======================

@api_router.post("/reviews", response_model=ReviewResponse)
async def create_review(review: ReviewCreate, user=Depends(get_current_user)):
    product = await db.products.find_one({"id": review.product_id})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check if user already reviewed
    existing = await db.reviews.find_one({"product_id": review.product_id, "user_id": user["id"]})
    if existing:
        raise HTTPException(status_code=400, detail="You already reviewed this product")
    
    review_id = str(uuid.uuid4())
    review_doc = {
        "id": review_id,
        "product_id": review.product_id,
        "user_id": user["id"],
        "user_name": user["name"],
        "rating": review.rating,
        "comment": review.comment,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.reviews.insert_one(review_doc)
    
    # Update product average rating
    reviews = await db.reviews.find({"product_id": review.product_id}).to_list(1000)
    avg_rating = sum(r["rating"] for r in reviews) / len(reviews)
    await db.products.update_one(
        {"id": review.product_id},
        {"$set": {"average_rating": round(avg_rating, 1), "review_count": len(reviews)}}
    )
    
    return ReviewResponse(**review_doc)

@api_router.get("/reviews/{product_id}", response_model=List[ReviewResponse])
async def get_product_reviews(product_id: str):
    reviews = await db.reviews.find({"product_id": product_id}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return [ReviewResponse(**r) for r in reviews]

# ====================== ORDER ROUTES ======================

@api_router.post("/orders", response_model=OrderResponse)
async def create_order(order: OrderCreate, user=Depends(get_current_user)):
    order_id = str(uuid.uuid4())
    order_doc = {
        "id": order_id,
        "user_id": user["id"],
        "items": [item.model_dump() for item in order.items],
        "shipping_address": order.shipping_address,
        "total": order.total,
        "status": "pending_payment",
        "tracking_code": None,
        "payment_status": "pending",
        "payment_session_id": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    await db.orders.insert_one(order_doc)
    return OrderResponse(**order_doc)

@api_router.get("/orders", response_model=List[OrderResponse])
async def get_user_orders(user=Depends(get_current_user)):
    orders = await db.orders.find({"user_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return [OrderResponse(**o) for o in orders]

@api_router.get("/orders/{order_id}", response_model=OrderResponse)
async def get_order(order_id: str, user=Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id, "user_id": user["id"]}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return OrderResponse(**order)

# ====================== PAYMENT ROUTES ======================

@api_router.post("/payments/checkout")
async def create_checkout(checkout: CheckoutRequest, request: Request, user=Depends(get_current_user)):
    order = await db.orders.find_one({"id": checkout.order_id, "user_id": user["id"]})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if order["payment_status"] == "paid":
        raise HTTPException(status_code=400, detail="Order already paid")
    
    api_key = os.environ.get("STRIPE_API_KEY")
    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
    
    success_url = f"{checkout.origin_url}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{checkout.origin_url}/checkout/cancel"
    
    checkout_request = CheckoutSessionRequest(
        amount=float(order["total"]),
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={
            "order_id": checkout.order_id,
            "user_id": user["id"],
            "user_email": user["email"]
        }
    )
    
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Create payment transaction record
    payment_doc = {
        "id": str(uuid.uuid4()),
        "session_id": session.session_id,
        "order_id": checkout.order_id,
        "user_id": user["id"],
        "user_email": user["email"],
        "amount": float(order["total"]),
        "currency": "usd",
        "status": "initiated",
        "payment_status": "pending",
        "metadata": {"order_id": checkout.order_id},
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.payment_transactions.insert_one(payment_doc)
    
    # Update order with session_id
    await db.orders.update_one(
        {"id": checkout.order_id},
        {"$set": {"payment_session_id": session.session_id, "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    return {"url": session.url, "session_id": session.session_id}

@api_router.get("/payments/status/{session_id}")
async def get_payment_status(session_id: str, request: Request, user=Depends(get_current_user)):
    api_key = os.environ.get("STRIPE_API_KEY")
    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
    
    try:
        status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
        
        # Check if already processed
        transaction = await db.payment_transactions.find_one({"session_id": session_id})
        if transaction and transaction.get("payment_status") == "paid":
            return {
                "status": "complete",
                "payment_status": "paid",
                "amount_total": status.amount_total,
                "currency": status.currency
            }
        
        # Update payment transaction
        if status.payment_status == "paid":
            await db.payment_transactions.update_one(
                {"session_id": session_id},
                {"$set": {"status": "complete", "payment_status": "paid"}}
            )
            
            # Update order
            order_id = status.metadata.get("order_id")
            if order_id:
                tracking_code = f"BC{datetime.now().strftime('%Y%m%d')}{str(uuid.uuid4())[:8].upper()}"
                await db.orders.update_one(
                    {"id": order_id},
                    {"$set": {
                        "status": "confirmed",
                        "payment_status": "paid",
                        "tracking_code": tracking_code,
                        "updated_at": datetime.now(timezone.utc).isoformat()
                    }}
                )
                
                # Clear user cart
                await db.carts.update_one(
                    {"user_id": user["id"]},
                    {"$set": {"items": [], "total": 0.0, "updated_at": datetime.now(timezone.utc).isoformat()}}
                )
        
        return {
            "status": status.status,
            "payment_status": status.payment_status,
            "amount_total": status.amount_total,
            "currency": status.currency
        }
    except Exception as e:
        logger.error(f"Error checking payment status: {e}")
        raise HTTPException(status_code=500, detail="Error checking payment status")

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    api_key = os.environ.get("STRIPE_API_KEY")
    host_url = str(request.base_url).rstrip("/")
    webhook_url = f"{host_url}/api/webhook/stripe"
    
    stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
    
    body = await request.body()
    signature = request.headers.get("Stripe-Signature")
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, signature)
        logger.info(f"Webhook event: {webhook_response.event_type}")
        return {"received": True}
    except Exception as e:
        logger.error(f"Webhook error: {e}")
        return {"received": False}

# ====================== SEED DATA ======================

@api_router.post("/seed")
async def seed_data():
    """Seed initial product data"""
    # Check if products already exist
    existing = await db.products.count_documents({})
    if existing > 0:
        return {"message": "Data already seeded", "count": existing}
    
    products = [
        {
            "id": str(uuid.uuid4()),
            "name": "OVERSIZED TECH HOODIE",
            "description": "Premium cotton blend hoodie with tech-wear inspired details. Features hidden pockets and reflective accents.",
            "price": 289.00,
            "category": "hoodies",
            "sizes": ["S", "M", "L", "XL"],
            "colors": ["Black", "Charcoal", "Navy"],
            "images": [
                "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800",
                "https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?w=800"
            ],
            "stock": 50,
            "featured": True,
            "average_rating": 4.8,
            "review_count": 24,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "MIDNIGHT CARGO PANTS",
            "description": "Utility cargo pants with modern silhouette. Multiple pockets with hidden zippers. Water-resistant fabric.",
            "price": 245.00,
            "category": "pants",
            "sizes": ["28", "30", "32", "34", "36"],
            "colors": ["Black", "Olive", "Stone"],
            "images": [
                "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800",
                "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800"
            ],
            "stock": 40,
            "featured": True,
            "average_rating": 4.6,
            "review_count": 18,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "ESSENTIAL LOGO TEE",
            "description": "Heavyweight cotton t-shirt with minimal branding. Relaxed fit with dropped shoulders.",
            "price": 95.00,
            "category": "tshirts",
            "sizes": ["S", "M", "L", "XL", "XXL"],
            "colors": ["Black", "White", "Grey"],
            "images": [
                "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800",
                "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800"
            ],
            "stock": 100,
            "featured": False,
            "average_rating": 4.9,
            "review_count": 56,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "URBAN BOMBER JACKET",
            "description": "Classic bomber silhouette with modern updates. Quilted lining, ribbed cuffs, and premium hardware.",
            "price": 425.00,
            "category": "jackets",
            "sizes": ["S", "M", "L", "XL"],
            "colors": ["Black", "Army Green"],
            "images": [
                "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800",
                "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800"
            ],
            "stock": 25,
            "featured": True,
            "average_rating": 4.7,
            "review_count": 12,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "STEALTH TRACK PANTS",
            "description": "Technical track pants with tapered fit. Side stripe detailing and adjustable waist.",
            "price": 175.00,
            "category": "pants",
            "sizes": ["S", "M", "L", "XL"],
            "colors": ["Black", "Anthracite"],
            "images": [
                "https://images.unsplash.com/photo-1552902875-9ac1f9fe0d0f?w=800",
                "https://images.unsplash.com/photo-1584865288642-42078afe6942?w=800"
            ],
            "stock": 60,
            "featured": False,
            "average_rating": 4.5,
            "review_count": 32,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "GRAPHIC LONG SLEEVE",
            "description": "Premium long sleeve with exclusive graphic print. Oversized fit with extended sleeves.",
            "price": 125.00,
            "category": "tshirts",
            "sizes": ["S", "M", "L", "XL"],
            "colors": ["Black", "Cream"],
            "images": [
                "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800",
                "https://images.unsplash.com/photo-1622470953794-aa9c70b0fb9d?w=800"
            ],
            "stock": 45,
            "featured": False,
            "average_rating": 4.4,
            "review_count": 28,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "LEATHER BIKER JACKET",
            "description": "Full grain leather jacket with asymmetric zipper. Vintage hardware and quilted panels.",
            "price": 895.00,
            "category": "jackets",
            "sizes": ["S", "M", "L", "XL"],
            "colors": ["Black"],
            "images": [
                "https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?w=800",
                "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800"
            ],
            "stock": 15,
            "featured": True,
            "average_rating": 5.0,
            "review_count": 8,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "CROPPED ZIP HOODIE",
            "description": "Cropped silhouette with full zip closure. Premium fleece interior and metal hardware.",
            "price": 225.00,
            "category": "hoodies",
            "sizes": ["XS", "S", "M", "L"],
            "colors": ["Black", "Heather Grey", "Cream"],
            "images": [
                "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800",
                "https://images.unsplash.com/photo-1614975059251-992f11792b9f?w=800"
            ],
            "stock": 35,
            "featured": False,
            "average_rating": 4.6,
            "review_count": 19,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.products.insert_many(products)
    return {"message": "Data seeded successfully", "count": len(products)}

# ====================== MAIN ======================

@api_router.get("/")
async def root():
    return {"message": "Beumont Club API", "version": "1.0"}

# Include the router in the main app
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
