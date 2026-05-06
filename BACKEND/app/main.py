#Entry point of ur fast api application. 
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import predict, medicine, specialist

# create FastAPI app
app = FastAPI(
    title       = "HITA-AYU API",
    description = "Disease prediction and specialist recommendation API",
    version     = "1.0.0"
)

# allow frontend HTML files to call this API
# without this browser will block the requests
app.add_middleware(
    CORSMiddleware,
    allow_origins  = ["*"],
    allow_methods  = ["*"],
    allow_headers  = ["*"]
)

# register all routers
app.include_router(predict.router)
app.include_router(medicine.router)
app.include_router(specialist.router)

# health check endpoint
# used to verify API is running
@app.get("/")
def root():
    return {"status": "HITA-AYU API is running OK"}

@app.get("/health")
def health():
    return {"status": "ok"}