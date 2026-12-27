import socket
import aiohttp
import asyncio
import hashlib
import hmac
import os
import time
import edge_tts
from fastapi import FastAPI, HTTPException, Request, Response

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
AR = "ar-EG-ShakirNeural"
EN = "en-US-GuyNeural"

async def synth(text, voice):
    out = bytearray()
    async with aiohttp.TCPConnector(family=socket.AF_INET) as connector:
        async for chunk in edge_tts.Communicate(text, voice, connector=connector, connect_timeout=8, receive_timeout=9).stream():
            if chunk["type"] == "audio":
                out.extend(chunk["data"])
                if len(out) > 1_500_000:
                    raise ValueError("audio too long")
    if not out:
        raise ValueError("no audio")
    return Response(bytes(out), media_type="audio/mpeg",
                    headers={"Cache-Control":"private, no-store","X-Voice":voice})

@app.post("/api/speak")
async def speak(request: Request):
    key = os.getenv("GROQ_API_KEY")
    if not key or os.getenv("AMERGO_ENABLE_VOICE") != "true":
        raise HTTPException(503)
    stamp = request.headers.get("x-time","")
    if not stamp.isdigit() or len(stamp)!=10 or abs(time.time()-int(stamp))>30:
        raise HTTPException(403)
    body = await request.body()
    if len(body)>5000:
        raise HTTPException(413)
    expected=hmac.new(key.encode(),b"amergo-speech:"+stamp.encode()+b":"+body,hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected,request.headers.get("x-signature","")):
        raise HTTPException(403)
    data=await request.json()
    text=data["text"]
    if not isinstance(text,str) or not 0<len(text)<=1000 or data["voice"] not in (AR,EN):
        raise HTTPException(400)
    try:
        return await asyncio.wait_for(synth(text,data["voice"]),6)
    except Exception:
        raise HTTPException(502,"Speech unavailable") from None

@app.get("/api/speak")
async def preview():
    try:
        response=await asyncio.wait_for(synth("أنا أميرو، جاهز نبدأ؟",AR),18)
        response.headers["Cache-Control"]="public, s-maxage=86400"
        return response
    except Exception as e:
        return {"error":type(e).__name__,"cause":type(e.__cause__).__name__,"status":getattr(e,"status",None)}
