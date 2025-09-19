import { Composition, type CalculateMetadataFunction } from "remotion";
import EditVideo from "./app/pages/EditVideo";
import ClipVideo from "./app/pages/ClipVideo";
import { parseMedia } from "@remotion/media-parser";
import TestVideo from "./app/assets/downtown.mp4";
import SampleVideo from "./app/assets/people.mp4";
import { inSeconds } from "./app/utils/common";
import MergeVideo from "./app/pages/MergeVideo";
import AnimatedVideo from "./app/pages/AnimateVideo";

// Function to get video metadata
const getVideoMetaData = async (video: any) => {
    const result = await parseMedia({
        src: video,
        fields: {
            durationInSeconds: true,
            fps: true,
            dimensions: true,
        },
    });

    const totalMs = Math.max(0, Math.round((result?.durationInSeconds as number) * 1000));
    const hours = Math.floor(totalMs / 3_600_000);
    const minutes = Math.floor((totalMs % 3_600_000) / 60_000);
    const seconds = Math.floor((totalMs % 60_000) / 1000);

    return {
        durationInFrames: Math.round(result.durationInSeconds! * result.fps!),
        duration: {
            hours,
            minutes,
            seconds,
        },
        fps: Math.round(result.fps!),
        height: result.dimensions?.height as number,
        width: result.dimensions?.width as number,
    };
};

const calculateMetadata: CalculateMetadataFunction<any> = async ({ props }) => {
    const meta = await getVideoMetaData(TestVideo);
    const sampleMeta = await getVideoMetaData(SampleVideo);

    let durationInFrames = meta?.durationInFrames;
    let fps = 30;
    if (props?.mode == "Clip") {
        const durationInSecondsTrim = inSeconds({ ...props?.trim?.end }) - inSeconds({ ...props?.trim?.start });
        durationInFrames = Math.round(durationInSecondsTrim * meta.fps);
    } else if (props?.mode == "Merge" && props?.type == 'addSample') {
        durationInFrames = meta?.durationInFrames + sampleMeta?.durationInFrames;
    } else if (props?.mode == "Merge" && props?.type == 'addAnimation') {
        // ✅ Compute media duration only when `media` changes
        durationInFrames = props?.media.reduce((total: number, item: any) => {
            return total + (item.type === "video"
                ? item?.durationInFrames
                : inSeconds(item.duration) * props?.fps);
        }, 0) - (props?.media?.length * 30);
    }

    return {
        durationInFrames: durationInFrames,
        fps: fps
    };
};

export const CompositionRoot: React.FC = () => {
    return (
        <>
            <Composition
                id="Edit-Video"
                component={EditVideo}
                durationInFrames={150}
                calculateMetadata={calculateMetadata}
                fps={30}
                width={566}
                height={500}
                defaultProps={{
                    titleText: "Default Title"
                }}
            />

            <Composition
                id="Clip-Video"
                component={ClipVideo}
                durationInFrames={150}
                calculateMetadata={calculateMetadata}
                fps={30}
                width={566}
                height={500}
                defaultProps={{
                    titleText: "Default Title",
                    trim: {
                        start: {
                            hours: 0,
                            minutes: 0,
                            seconds: 0
                        },
                        end: {
                            hours: 0,
                            minutes: 0,
                            seconds: 0
                        }
                    }
                }}
            />

            <Composition
                id="Merge-Video"
                component={MergeVideo}
                durationInFrames={150}
                calculateMetadata={calculateMetadata}
                fps={30}
                width={566}
                height={500}
                defaultProps={{
                    titleText: "Default Title",
                    meta: null,
                    sampleMeta: null
                }}
            />

            <Composition
                id="Animated-Video"
                component={AnimatedVideo}
                durationInFrames={150}
                calculateMetadata={calculateMetadata}
                fps={25}
                width={566}
                height={500}
                defaultProps={{
                    titleText: "Default Title",
                    meta: null,
                    sampleMeta: null,
                    media: [],
                    fps: 25,
                    audio: null
                }}
            />
        </>
    );
};
