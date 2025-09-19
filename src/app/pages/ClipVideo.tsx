import { AbsoluteFill, OffthreadVideo } from "remotion";
import testVideo from "../assets/downtown.mp4";
import { inSeconds } from "../utils/common";

const ClipVideo = ({ titleText, trim, meta }: any) => {
    const startInSeconds = inSeconds({ ...trim?.start });
    const endInSeconds = inSeconds({ ...trim?.end });

    return (
        <>
            <AbsoluteFill style={{
                backgroundColor: "black",
            }} className="bg-black">
                {/* Video */}
                <AbsoluteFill style={{
                    position: "relative",
                    top: 70,
                }} className="relative top-23">
                    <OffthreadVideo src={testVideo} trimBefore={startInSeconds * meta?.fps} trimAfter={endInSeconds * meta?.fps} />
                </AbsoluteFill>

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

export default ClipVideo;