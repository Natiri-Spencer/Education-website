def can_download_videos(user):
    """Use the same active staff role that grants access to academy administration."""
    return user.is_authenticated and user.is_active and user.is_staff
