Put your voice or video message here (name it to match VOICE_FILE in src/content2.ts).
- Video: mp4 (H.264), up to ~60 seconds, ~720p. Keep it under ~15 MB so the loading screen stays quick.
- Audio: mp3 or m4a.
iPhone .mov files can fail on some Android phones. Convert with:
  ffmpeg -i input.mov -vf scale=-2:720 -c:v libx264 -crf 28 -preset veryfast -c:a aac -b:a 128k -movflags +faststart message.mp4
