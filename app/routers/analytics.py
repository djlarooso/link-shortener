from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app import crud

router = APIRouter()

@router.get("/analytics/{short_code}")
def get_analytics(short_code: str, db: Session = Depends(get_db)):
    link = crud.get_analytics(db, short_code)
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")

    clicks = link.clicks
    device_counts = {}
    browser_counts = {}
    daily_counts = {}

    for click in clicks:
        device_counts[click.device] = device_counts.get(click.device, 0) + 1
        browser_counts[click.browser] = browser_counts.get(click.browser, 0) + 1
        day = click.clicked_at.strftime("%Y-%m-%d")
        daily_counts[day] = daily_counts.get(day, 0) + 1

    return {
        "short_code": short_code,
        "original_url": link.original_url,
        "total_clicks": len(clicks),
        "devices": device_counts,
        "browsers": browser_counts,
        "daily_clicks": daily_counts
    }

@router.get("/links/all")
def get_all_links(db: Session = Depends(get_db)):
    links = crud.get_all_links(db)
    return [
        {
            "short_code": l.short_code,
            "original_url": l.original_url,
            "created_at": l.created_at,
            "total_clicks": len(l.clicks)
        }
        for l in links
    ]