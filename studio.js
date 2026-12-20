(() => {
  "use strict";
  const canvas = document.getElementById("portrait");
  if (!canvas) return;
  const $ = (tag, attrs = {}, parent) => {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (key === "text") node.textContent = value;
      else if (key === "class") node.className = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2).toLowerCase(), value);
      else node.setAttribute(key, value);
    });
    if (parent) parent.appendChild(node);
    return node;
  };
  const panel = $("section", { id: "creative-studio", "aria-label": "ASCII creative studio" }, document.body);
  const head = $("header", { class: "studio-head" }, panel);
  $("strong", { text: "ASCII EYE / STUDIO" }, head);
  const collapse = $("button", { text: "−", title: "Collapse studio", "aria-label": "Collapse studio" }, head);
  const body = $("div", { class: "studio-body" }, panel);
  const section = (name) => { const wrap = $("section", { class: "studio-section" }, body); $("h2", { text: name }, wrap); return wrap; };
  const field = (parent, labelText, control) => { const row = $("label", { class: "studio-field" }, parent); $("span", { text: labelText }, row); row.appendChild(control); return control; };
  const button = (parent, label, action, cls = "") => $("button", { type: "button", text: label, class: "studio-button " + cls, onclick: action }, parent);
  const select = (parent, label, items, onChange) => {
    const el = $("select", {}, parent);
    items.forEach(([value, text]) => { const o = $("option", { value, text }, el); });
    el.addEventListener("change", () => onChange(el.value));
    field(parent, label, el);
    return el;
  };
  let currentMode = "original", micStream = null, micFrame = 0, webcamStream = null, recording = null, chunks = [];
  const modes = {
    original: "none",
    neon: "saturate(1.9) hue-rotate(155deg) contrast(1.25) brightness(1.15)",
    cyberpunk: "saturate(2.2) hue-rotate(235deg) contrast(1.35)",
    matrix: "grayscale(1) sepia(1) hue-rotate(65deg) saturate(4) contrast(1.5)",
    glitch: "saturate(2.5) contrast(1.6) hue-rotate(300deg)",
    mono: "grayscale(1) contrast(1.3)",
    dream: "saturate(1.3) hue-rotate(25deg) brightness(1.15)",
    invert: "invert(1) contrast(1.2)"
  };
  function applyMode(mode) {
    currentMode = mode;
    canvas.style.filter = modes[mode] || "none";
    canvas.dataset.mode = mode;
  }
  const visual = section("VISUAL LAB");
  select(visual, "Effect mode", Object.keys(modes).map(k => [k, k[0].toUpperCase()+k.slice(1)]), applyMode);
  const density = $("input", { type: "range", min: "0.45", max: "1.5", step: "0.05", value: "1" });
  field(visual, "Character density", density);
  density.addEventListener("input", () => window.ASCII_STUDIO?.setDensity(density.value));
  const speed = $("input", { type: "range", min: "0.2", max: "2.5", step: "0.1", value: "1" });
  field(visual, "Animation speed", speed);
  speed.addEventListener("input", () => window.ASCII_STUDIO?.setSpeed(speed.value));
  const zoom = $("input", { type: "range", min: "0.7", max: "1.5", step: "0.05", value: "1" });
  field(visual, "Portrait scale", zoom);
  zoom.addEventListener("input", () => { canvas.style.transform = "scale(" + zoom.value + ")"; });

  const color = section("COLOR & BACKGROUND");
  select(color, "Palette", [
    ["photo","Original photo"],["ice","Arctic cyan"],["violet","Electric violet"],["ember","Solar ember"],["matrix","Matrix green"],["mono","Monochrome"]
  ], value => {
    const filters = {photo:modes[currentMode],ice:"saturate(1.4) hue-rotate(145deg)",violet:"saturate(1.8) hue-rotate(235deg)",ember:"saturate(1.8) hue-rotate(320deg)",matrix:modes.matrix,mono:modes.mono};
    canvas.style.filter = filters[value] || "none";
  });
  select(color, "Backdrop", [["dark","Deep black"],["paper","Paper"],["blue","Midnight blue"]], value => {
    document.body.dataset.studioBackground = value;
    document.body.style.background = value === "paper" ? "#f2f2f2" : value === "blue" ? "#061322" : "#050506";
  });

  const transform = section("TRANSFORM");
  const secondInput = $("input", { type: "file", accept: "image/*", class: "studio-file" });
  field(transform, "Second photo for morph", secondInput);
  button(transform, "Morph two photos", async () => {
    const file = secondInput.files && secondInput.files[0];
    if (!file) return status("Choose a second photo first.");
    const first = document.getElementById("source-preview-image");
    if (!first || !first.src) return status("Upload the first photo before morphing.");
    try {
      const secondUrl = await readFile(file);
      const img2 = await loadImage(secondUrl);
      const img1 = await loadImage(first.src);
      const w = 720, h = Math.round(w * Math.max(img1.height/img1.width, img2.height/img2.width));
      const out = document.createElement("canvas"); out.width=w; out.height=h;
      const c = out.getContext("2d");
      c.drawImage(img1,0,0,w,h); c.globalAlpha=.5; c.drawImage(img2,0,0,w,h); c.globalAlpha=1;
      const blob = await new Promise(resolve => out.toBlob(resolve,"image/png"));
      window.ASCII_STUDIO?.loadFile(new File([blob],"ascii-morph.png",{type:"image/png"}));
      status("Morph blend created. Adjust the density or replay the reveal.");
    } catch (_) { status("Could not create the morph. Try two standard image files."); }
  });
  const textSection = section("TEXT-TO-PORTRAIT");
  const words = $("textarea", { rows:"3", placeholder:"Type a name, quote or words to build your portrait…" });
  field(textSection, "Your text", words);
  button(textSection, "Create text artwork", () => {
    const phrase = words.value.trim();
    if (!phrase) return status("Enter some text first.");
    const out = document.createElement("canvas"); out.width=900; out.height=1100;
    const c=out.getContext("2d"); c.fillStyle="#080b12"; c.fillRect(0,0,out.width,out.height);
    c.fillStyle="#f4f7ff"; c.font="bold 18px monospace"; c.textAlign="center";
    const lines = phrase.toUpperCase().split(/\s+/);
    for(let y=24;y<out.height;y+=24) c.fillText((lines.join("   ")+"   ").repeat(5),out.width/2,y);
    c.globalCompositeOperation="destination-in";
    const mask=document.createElement("canvas"); mask.width=out.width; mask.height=out.height;
    const m=mask.getContext("2d"); const grad=m.createRadialGradient(450,390,30,450,480,480);
    grad.addColorStop(0,"white"); grad.addColorStop(.65,"white"); grad.addColorStop(1,"transparent");
    m.fillStyle=grad; m.fillRect(0,0,900,1100);
    c.drawImage(mask,0,0);
    c.globalCompositeOperation="source-over";
    c.fillStyle="#fff"; c.font="bold 150px sans-serif"; c.fillText("A",450,520);
    c.globalCompositeOperation="source-in"; c.fillStyle="#fff"; c.fillRect(0,0,900,1100);
    c.toBlob(blob => { if(blob) window.ASCII_STUDIO?.loadFile(new File([blob],"text-portrait.png",{type:"image/png"})); },"image/png");
  });

  const live = section("LIVE INPUT");
  const webcamBtn = button(live, "Start webcam mirror", async () => {
    if (!navigator.mediaDevices?.getUserMedia) return status("Webcam requires HTTPS or localhost.");
    try {
      if (webcamStream) { webcamStream.getTracks().forEach(t=>t.stop()); webcamStream=null; webcamBtn.textContent="Start webcam mirror"; return; }
      webcamStream=await navigator.mediaDevices.getUserMedia({video:true,audio:false});
      const video=$("video",{autoplay:"",playsinline:""},document.body); video.srcObject=webcamStream;
      await video.play();
      const snap=()=>{ if(!webcamStream)return; const v=document.createElement("canvas"); v.width=video.videoWidth||640;v.height=video.videoHeight||480;v.getContext("2d").drawImage(video,0,0,v.width,v.height);v.toBlob(b=>{if(b)window.ASCII_STUDIO?.loadFile(new File([b],"webcam-frame.jpg",{type:"image/jpeg"}));},"image/jpeg",.82); };
      snap(); const timer=setInterval(()=>{if(!webcamStream){clearInterval(timer);video.remove();return;}snap();},1500);
      webcamBtn.textContent="Stop webcam mirror";
    } catch (_) { status("Webcam permission was denied or the camera is unavailable."); }
  });
  const micBtn = button(live, "Enable sound-reactive glow", async () => {
    if (micStream) { micStream.getTracks().forEach(t=>t.stop()); micStream=null; cancelAnimationFrame(micFrame); canvas.style.filter=modes[currentMode]; micBtn.textContent="Enable sound-reactive glow"; return; }
    if (!navigator.mediaDevices?.getUserMedia) return status("Microphone requires HTTPS or localhost.");
    try {
      micStream=await navigator.mediaDevices.getUserMedia({audio:true});
      const AC=window.AudioContext||window.webkitAudioContext; const ac=new AC();
      const analyser=ac.createAnalyser(); analyser.fftSize=256;
      ac.createMediaStreamSource(micStream).connect(analyser);
      const data=new Uint8Array(analyser.frequencyBinCount);
      const tick=()=>{if(!micStream)return;analyser.getByteFrequencyData(data);const level=data.reduce((a,b)=>a+b,0)/data.length/128;canvas.style.filter=(modes[currentMode]==="none"?"":modes[currentMode]+" ")+"brightness("+(1+Math.min(level,.8)) +")";micFrame=requestAnimationFrame(tick);};
      tick(); micBtn.textContent="Disable sound-reactive glow";
    } catch (_) { status("Microphone permission was denied or unavailable."); }
  });

  const exportSection = section("EXPORT");
  button(exportSection,"Save artwork as PNG",()=>{
    const out=document.createElement("canvas");out.width=canvas.width;out.height=canvas.height;
    const c=out.getContext("2d");c.fillStyle=document.body.dataset.studioBackground==="paper"?"#f2f2f2":"#050506";c.fillRect(0,0,out.width,out.height);
    c.filter=getComputedStyle(canvas).filter;c.drawImage(canvas,0,0);c.filter="none";
    out.toBlob(blob=>{if(!blob)return;const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="ascii-eye-artwork.png";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);},"image/png");
  });
  const recordBtn=button(exportSection,"Record 5-second clip (WebM)",()=>{
    if(!canvas.captureStream||!window.MediaRecorder)return status("Clip recording is not supported in this browser.");
    if(recording&&recording.state==="recording"){recording.stop();recordBtn.textContent="Record 5-second clip (WebM)";return;}
    chunks=[];recording=new MediaRecorder(canvas.captureStream(30));
    recording.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    recording.onstop=()=>{const blob=new Blob(chunks,{type:"video/webm"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="ascii-eye-clip.webm";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);};
    recording.start();recordBtn.textContent="Stop recording";setTimeout(()=>{if(recording?.state==="recording")recording.stop();},5000);
  });
  const statusNode=$("p",{id:"studio-status",role:"status",text:"Ready. Upload a photo to begin."},body);
  function status(message){statusNode.textContent=message;}
  collapse.addEventListener("click",()=>{const closed=panel.classList.toggle("is-collapsed");collapse.textContent=closed?"+":"−";collapse.setAttribute("aria-label",closed?"Expand studio":"Collapse studio");});
  async function readFile(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});}
  function loadImage(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}
  window.addEventListener("beforeunload",()=>{[micStream,webcamStream].filter(Boolean).forEach(s=>s.getTracks().forEach(t=>t.stop()));});
})();