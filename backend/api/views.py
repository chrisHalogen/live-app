# # backend/api/views.py Streamer and audience
# from django.http import JsonResponse
# from livekit import api
# import os
# import random

# def get_livekit_token(request):
#     room_name = request.GET.get('room', 'main-broadcast')
#     role = request.GET.get('role', 'audience')
    
#     participant_name = f"{role}-{random.randint(1000, 9999)}"
    
#     api_key = os.environ.get('LIVEKIT_API_KEY')
#     api_secret = os.environ.get('LIVEKIT_API_SECRET')
    
#     if not api_key or not api_secret:
#         return JsonResponse({'error': 'LiveKit credentials missing'}, status=500)

#     is_streamer = (role == 'streamer')
    
#     grant = api.VideoGrants(
#         room_join=True,
#         room=room_name,
#         can_publish=is_streamer,
#         can_publish_data=is_streamer,
#         can_subscribe=True,
#     )
        
#     token = api.AccessToken(api_key, api_secret) \
#         .with_identity(participant_name) \
#         .with_name(participant_name) \
#         .with_grants(grant)
        
#     return JsonResponse({'token': token.to_jwt()})


# backend/api/views.py Audio Calling
# from django.http import JsonResponse
# from livekit import api
# import os

# def get_livekit_token(request):
#     room_name = request.GET.get('room', 'audio-call-room')
#     role = request.GET.get('role', 'person1') # 'person1' or 'person2'
    
#     api_key = os.environ.get('LIVEKIT_API_KEY')
#     api_secret = os.environ.get('LIVEKIT_API_SECRET')
    
#     if not api_key or not api_secret:
#         return JsonResponse({'error': 'LiveKit credentials missing'}, status=500)

#     # For an audio call, both participants need to be able to publish 
#     # their microphone and subscribe to hear the other person.
#     grant = api.VideoGrants(
#         room_join=True,
#         room=room_name,
#         can_publish=True,   # Both can speak
#         can_subscribe=True, # Both can listen
#     )
        
#     token = api.AccessToken(api_key, api_secret) \
#         .with_identity(role) \
#         .with_name(role.capitalize()) \
#         .with_grants(grant)
        
#     return JsonResponse({'token': token.to_jwt()})

# backend/api/views.py Video Calling
from django.http import JsonResponse
from livekit import api
import os

def get_livekit_token(request):
    room_name = request.GET.get('room', 'custom-video-room')
    role = request.GET.get('role', 'user1') 
    
    api_key = os.environ.get('LIVEKIT_API_KEY')
    api_secret = os.environ.get('LIVEKIT_API_SECRET')
    
    if not api_key or not api_secret:
        return JsonResponse({'error': 'Credentials missing'}, status=500)

    # Both users need full publishing rights for a 2-way video call
    grant = api.VideoGrants(
        room_join=True,
        room=room_name,
        can_publish=True,   # Allows Camera & Mic
        can_subscribe=True, 
    )
        
    token = api.AccessToken(api_key, api_secret) \
        .with_identity(role) \
        .with_name(role.capitalize()) \
        .with_grants(grant)
        
    return JsonResponse({'token': token.to_jwt()})