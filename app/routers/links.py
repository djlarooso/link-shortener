from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app import crud, schemas
from dotenv import load_dotenv
import os

load_dotenv()
BASE_URL = os.getenv("BASE_URL")

router = APIRouter()

@router.post("/shorten", response_model=dict)
def shorten_url(link_data: schemas.LinkCreate, db: Session = Depends(get_db)):
    link = crud.create_link(db, link_data.original_url, link_data.custom_code)
    return {
        "short_url": f"{BASE_URL}/{link.short_code}",
        "short_code": link.short_code,
        "original_url": link.original_url
    }

@router.get("/{short_code}")
def redirect_link(short_code: str, request: Request, db: Session = Depends(get_db)):
    link = crud.get_link_by_code(db, short_code)
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")

    # Parse user agent
    user_agent = request.headers.get("user-agent", "")
    device = "Mobile" if "Mobile" in user_agent else "Desktop"
    browser = "Chrome" if "Chrome" in user_agent else "Firefox" if "Firefox" in user_agent else "Other"

    crud.record_click(db, link.id, country="Unknown", device=device, browser=browser)
    return RedirectResponse(url=link.original_url)