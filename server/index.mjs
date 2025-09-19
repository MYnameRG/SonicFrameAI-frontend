import express from "express";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import cors from "cors";
import path from "path";
import { __dirname } from "./dirname.mjs";

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "../", "public")));
app.use(cors());

app.post("/render", async (req, res) => {
  const { inputs, compositionId } = req.body;

  try {
    const bundleLocation = await bundle({
      entryPoint: path.resolve("../src/index.ts")
    });

    const composition = await selectComposition({
      serveUrl: bundleLocation,
      id: compositionId,
      inputProps: {
        ...inputs
      }
    });

    const videoPath = path.resolve(`./render/${compositionId}-${Date.now()}.mp4`);
    await renderMedia({
      composition: composition,
      serveUrl: bundleLocation,
      codec: "h264",
      outputLocation: videoPath,
      inputProps: {
        ...inputs
      },
      concurrency: 4,
      verbose: true
    });

    return res.download(videoPath, `${compositionId}-${Date.now()}.mp4`);
  } catch (err) {
    console.log(err);
  }
});

app.listen(4000, () => console.log("Render server listening on: 4000"));