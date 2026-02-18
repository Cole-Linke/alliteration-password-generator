from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from generator import generate_alliterative_pairs, load_word_list

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"

DESCRIPTORS = load_word_list(DATA_DIR / "descriptors.txt")
NOUNS = load_word_list(DATA_DIR / "nouns.txt")

class GenerateRequest(BaseModel):
    slots: list[str | None]

@app.get("/health")
def health_check():
    return {"okay": True}

@app.post("/generate")
def generate(request: GenerateRequest):
    words = generate_alliterative_pairs(
        slots=request.slots,
        descriptors=DESCRIPTORS,
        nouns=NOUNS
    )
    return {"words": words}


