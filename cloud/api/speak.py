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

async def synth(text, voice, rate, pitch):
    out = bytearray()
    async with aiohttp.TCPConnector(family=socket.AF_INET) as connector:
        async for chunk in edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, connector=connector, connect_timeout=3, receive_timeout=5).stream():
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
    text=data.get("text")
    voice=data.get("voice")
    rate=data.get("rate", "+0%")
    pitch=data.get("pitch", "+0Hz")
    if not isinstance(text,str) or not 0<len(text)<=1000 or voice not in (AR,EN) or (rate,pitch) not in (("+0%","+0Hz"),("+3%","+5Hz"),("-7%","-8Hz"),("+8%","+12Hz"),("-2%","-2Hz"),("+12%","+17Hz"),("-4%","-4Hz")):
        raise HTTPException(400)
    try:
        return await asyncio.wait_for(synth(text,voice,rate,pitch),6)
    except Exception:
        raise HTTPException(502,"Speech unavailable") from None

