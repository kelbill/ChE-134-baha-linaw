"""Stage 7: mux picture + final mix + soft subtitles into the deliverable."""
import os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
FF = os.environ.get("FFMPEG") or __import__("imageio_ffmpeg").get_ffmpeg_exe()
C, O = os.path.join(HERE, "cache"), os.path.join(HERE, "out")
out = os.path.join(O, "Baha-Linaw_ChE134_pitch.mp4")
subprocess.run([FF, "-v", "error", "-y", "-i", os.path.join(C, "picture.mp4"), "-i", os.path.join(C, "final_mix.wav"),
                "-i", os.path.join(O, "Baha-Linaw_pitch.srt"),
                "-map", "0:v", "-map", "1:a", "-map", "2:s", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k",
                "-c:s", "mov_text", "-metadata:s:s:0", "language=eng", "-metadata:s:a:0", "language=fil",
                "-metadata", "title=Baha-Linaw: a flood-resilient water station for Barangay Mat-y",
                "-movflags", "+faststart", out], check=True)
print("wrote", out, f"{os.path.getsize(out) / 1e6:.1f} MB")
