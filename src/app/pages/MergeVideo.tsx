import { AbsoluteFill, OffthreadVideo, Sequence } from "remotion";
import TestVideo from "../assets/downtown.mp4";
import SampleVideo from "../assets/people.mp4";

const MergeVideo = ({ titleText, meta, sampleMeta }: any) => {
    return (
        <>
            <AbsoluteFill style={{
                backgroundColor: "black",
            }} className="bg-black">
                {/* Video 1 */}
                <Sequence from={0} durationInFrames={meta?.durationInFrames}>
                    <AbsoluteFill style={{
                        position: "relative",
                        top: 70,
                    }} className="relative top-23">
                        <OffthreadVideo src={TestVideo} />
                    </AbsoluteFill>
                </Sequence>

                {/* Video 2 */}
                <Sequence from={meta?.durationInFrames} durationInFrames={sampleMeta?.durationInFrames}>
                    <AbsoluteFill style={{
                        position: "relative",
                        top: 70,
                    }} className="relative top-23">
                        <OffthreadVideo src={SampleVideo} />
                    </AbsoluteFill>
                </Sequence>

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

export default MergeVideo;