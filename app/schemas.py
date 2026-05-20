from pydantic import BaseModel, HttpUrl
from datetime import datetime
from typing import List, Optional

class LinkCreate(BaseModel):
    original_url: str
    custom_code: Optional[str] = None

class LinkResponse(BaseModel):
    id: int
    original_url: str
    short_code: str
    created_at: datetime
    click_count: int

    class Config:
        from_attributes = True

class ClickData(BaseModel):
    clicked_at: datetime
    country: Optional[str]
    device: Optional[str]
    browser: Optional[str]

class AnalyticsResponse(BaseModel):
    short_code: str
    original_url: str
    total_clicks: int
    clicks: List[ClickData]