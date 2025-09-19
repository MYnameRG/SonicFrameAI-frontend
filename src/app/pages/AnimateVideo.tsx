import { AbsoluteFill, Audio, useVideoConfig } from "remotion";
import BasicTransistion from "../components/Transition";

const AnimatedVideo = ({ titleText, mode, type, media, fps, audio, transistions }: any) => {
    const { height, width } = useVideoConfig();
    return (
        <>
            <AbsoluteFill style={{
                backgroundColor: "black",
            }} className="bg-black">
                {/* Transisted Video */}
                {mode == "Merge" && type == 'addAnimation' && <BasicTransistion media={media} fps={fps} targetHeight={height} targetWidth={width} transistions={transistions} />}

                {/* Audio File */}
                {audio && <AbsoluteFill>
                    <Audio loop src={audio} />
                </AbsoluteFill>}

                {/* Text Overlay */}
                <AbsoluteFill style={{
                    position: "absolute",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    inset: 0
                }} className="absolute inset-0 flex items-center justify-center">
                    <h1 style={{
                        color: "white",
                        fontSize: "36px",
                        paddingInline: 6,
                        paddingBlock: 2,
                        borderRadius: '8px',
                        backgroundColor: "black",
                        opacity: 0.7
                    }} className="text-white text-4xl bg-black/50 px-6 py-2 rounded-lg">
                        {titleText}
                    </h1>
                </AbsoluteFill>
            </AbsoluteFill>
        </>
    );
};

export default AnimatedVideo;