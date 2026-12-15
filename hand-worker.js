// Classic worker: the bundled MediaPipe loader uses importScripts for its WASM glue.
let detector;
self.onmessage = async ({data}) => {
  const {frame, timestamp} = data;
  try {
    if (data.init) {
      const vision = await import("./vendor/vision_bundle.js");
      const fileset = await vision.FilesetResolver.forVisionTasks(data.wasmRoot);
      detector = await vision.HandLandmarker.createFromOptions(fileset, data.options);
      self.postMessage({ready: true});
    } else {
      const {landmarks} = detector.detectForVideo(frame, timestamp);
      self.postMessage({landmarks});
    }
  } catch (error) {
    self.postMessage({error: String(error?.message || error)});
  } finally {
    frame?.close();
  }
};
