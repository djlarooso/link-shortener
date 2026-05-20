import random
import string
from sqlalchemy.orm import Session
from app import models

def generate_short_code(length=6):
    chars = string.ascii_letters + string.digits
    return ''.join(random.choices(chars, k=length))

def create_link(db: Session, original_url: str, custom_code: str = None):
    short_code = custom_code if custom_code else generate_short_code()
    # Make sure code is unique
    while db.query(models.Link).filter(models.Link.short_code == short_code).first():
        short_code = generate_short_code()
    link = models.Link(original_url=original_url, short_code=short_code)
    db.add(link)
    db.commit()
    db.refresh(link)
    return link

def get_link_by_code(db: Session, short_code: str):
    return db.query(models.Link).filter(models.Link.short_code == short_code).first()

def get_all_links(db: Session):
    return db.query(models.Link).all()

def record_click(db: Session, link_id: int, country: str, device: str, browser: str):
    click = models.Click(
        link_id=link_id,
        country=country,
        device=device,
        browser=browser
    )
    db.add(click)
    db.commit()
    return click

def get_analytics(db: Session, short_code: str):
    link = get_link_by_code(db, short_code)
    if not link:
        return None
    return link