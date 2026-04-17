from pydantic import BaseModel

# Progression ladder per exercise family
PROGRESSION_LADDERS: dict[str, list[str]] = {
    "push_up": ["wall_push_up", "incline_push_up", "push_up", "diamond_push_up", "archer_push_up"],
    "squat": ["chair_squat", "squat", "pause_squat", "bulgarian_split_squat", "pistol_squat"],
    "pull_up": ["dead_hang", "negative_pull_up", "pull_up", "weighted_pull_up"],
    "dip": ["bench_dip", "dip", "weighted_dip"],
    "lunge": ["reverse_lunge", "lunge", "walking_lunge", "bulgarian_split_squat"],
    "plank": ["knee_plank", "plank", "side_plank", "plank_with_reach"],
    "burpee": ["burpee_no_jump", "burpee", "burpee_with_pull_up"],
    "mountain_climber": ["slow_mountain_climber", "mountain_climber", "cross_body_mountain_climber"],
}

EXERCISE_DISPLAY: dict[str, str] = {
    "wall_push_up": "Pompe murale",
    "incline_push_up": "Pompe inclinée",
    "push_up": "Push-Up",
    "diamond_push_up": "Pompe diamant",
    "archer_push_up": "Pompe archer",
    "chair_squat": "Squat chaise",
    "squat": "Squat",
    "pause_squat": "Squat pause",
    "bulgarian_split_squat": "Squat bulgare",
    "pistol_squat": "Pistol squat",
    "dead_hang": "Dead hang",
    "negative_pull_up": "Negative Pull-Up",
    "pull_up": "Pull-Up",
    "weighted_pull_up": "Pull-Up lesté",
    "bench_dip": "Dip banc",
    "dip": "Dip",
    "weighted_dip": "Dip lesté",
    "reverse_lunge": "Fente arrière",
    "lunge": "Fente",
    "walking_lunge": "Fente marchée",
    "knee_plank": "Planche genoux",
    "plank": "Planche",
    "side_plank": "Planche latérale",
    "plank_with_reach": "Planche avec extension",
    "burpee_no_jump": "Burpee sans saut",
    "burpee": "Burpee",
    "burpee_with_pull_up": "Burpee + Traction",
    "slow_mountain_climber": "Mountain Climber lent",
    "mountain_climber": "Mountain Climber",
    "cross_body_mountain_climber": "Mountain Climber croisé",
}


class SuggestionRequest(BaseModel):
    exercise_id: str
    avg_reps: float
    avg_form_score: float
    session_count: int


class SuggestionResponse(BaseModel):
    exercise_id: str
    exercise_name: str
    reason: str
    target_reps: int


def get_suggestions(req: SuggestionRequest) -> list[SuggestionResponse]:
    """
    Simple rule-based progression system.
    Ready to be replaced with an ML model in Phase 2.
    """
    suggestions: list[SuggestionResponse] = []

    # Find which family this exercise belongs to
    family = None
    current_index = 0
    for fam, ladder in PROGRESSION_LADDERS.items():
        if req.exercise_id in ladder:
            family = fam
            current_index = ladder.index(req.exercise_id)
            break

    if family is None:
        return []

    ladder = PROGRESSION_LADDERS[family]

    # Progression: if form > 80% and reps consistently high → suggest next variation
    if req.avg_form_score >= 0.80 and req.avg_reps >= 10 and req.session_count >= 2:
        if current_index < len(ladder) - 1:
            next_ex = ladder[current_index + 1]
            suggestions.append(
                SuggestionResponse(
                    exercise_id=next_ex,
                    exercise_name=EXERCISE_DISPLAY.get(next_ex, next_ex),
                    reason="Progression — tu maîtrises la variation actuelle !",
                    target_reps=8,
                )
            )

    # Maintain: same exercise with higher target
    suggestions.append(
        SuggestionResponse(
            exercise_id=req.exercise_id,
            exercise_name=EXERCISE_DISPLAY.get(req.exercise_id, req.exercise_id),
            reason="Maintien — continue à progresser",
            target_reps=int(req.avg_reps * 1.1) + 1,
        )
    )

    # Regression: if form < 65% → suggest easier variation
    if req.avg_form_score < 0.65 and current_index > 0:
        prev_ex = ladder[current_index - 1]
        suggestions.append(
            SuggestionResponse(
                exercise_id=prev_ex,
                exercise_name=EXERCISE_DISPLAY.get(prev_ex, prev_ex),
                reason="Variation plus facile — travaille d'abord ta forme",
                target_reps=15,
            )
        )

    return suggestions[:3]
