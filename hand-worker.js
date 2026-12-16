// A single detector is retained for subsequent starts in the same tab.
let detector;
async function packed(url, expectedSize) {
  if (typeof DecompressionStream !== "function") return null;
  try {
    const file = await fetch(url, {cache:"force-cache"});
    if (!file.ok || !file.body) return null;
    const stream=file.body.pipeThrough(new DecompressionStream("gzip"));
    const buffer=await new Response(stream).arrayBuffer();
    return buffer.byteLength===expectedSize ? buffer : null;
  } catch { return null; }
}
self.onmessage = async ({data}) => {
  const {frame,timestamp}=data;
  try {
    if(data.init){
      const base=data.options.baseOptions;
      const [vision,wasm,model]=await Promise.all([
        import("./vendor/vision_bundle.js"),
        packed("./vendor/engine-v1.bin",14665716),
        packed("./vendor/hands-v1.bin",7819105)
      ]);
      const fileset=await vision.FilesetResolver.forVisionTasks(data.wasmRoot);
      if(model){base.modelAssetBuffer=new Uint8Array(model);delete base.modelAssetPath}
      const blob=wasm?URL.createObjectURL(new Blob([wasm],{type:"application/wasm"})):null;
      if(blob)fileset.wasmBinaryPath=blob;
      try{
        detector=await vision.HandLandmarker.createFromOptions(fileset,data.options);
      }finally{if(blob)URL.revokeObjectURL(blob)}
      self.postMessage({ready:true});
    }else{
      const {landmarks}=detector.detectForVideo(frame,timestamp);
      self.postMessage({landmarks});
    }
  }catch(error){
    self.postMessage({error:String(error?.message||error)});
  }finally{frame?.close()}
};
