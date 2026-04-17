from fastapi import APIRouter
from app.services.suggestions import SuggestionRequest, SuggestionResponse, get_suggestions

router = APIRouter()


@router.post("/", response_model=list[SuggestionResponse])
def suggestions(req: SuggestionRequest) -> list[SuggestionResponse]:
    """
    Returns up to 3 exercise suggestions based on the user's recent performance.
    """
    return get_suggestions(req)
