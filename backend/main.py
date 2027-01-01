
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from database import db_connection

app = FastAPI()

# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

@app.get("/")
def home():
    return {"message":"fastapi backend running"}

# ---------------- DATABASE CONNECTION ----------------

@app.get("/db-test")
def db_test():
        conn = db_connection()
        cursor = conn.cursor()
        cursor.execute(" SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';")
        databases = cursor.fetchall()
        cursor.close()
        conn.close()
        return{
            "databases":[db[0] for db in databases]
        }