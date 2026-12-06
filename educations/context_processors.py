from .models import Grade
from .video_access import can_download_videos
from django.db.models import IntegerField
from django.db.models.functions import Cast, Substr

def grades_context(request):
    return {
        "can_download_videos": can_download_videos(request.user),
        "grades": Grade.objects.annotate(
            _grade_number=Cast(Substr("name", 7), IntegerField())
        ).order_by("_grade_number", "name").prefetch_related("subjects")
    }
