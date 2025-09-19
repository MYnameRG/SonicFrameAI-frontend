import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { Img, OffthreadVideo } from "remotion";

const BasicTransistion = ({ media, fps, targetHeight, targetWidth, transistions }: any) => {
    return (
        <TransitionSeries>
            {
                media.map((item: any, index: number) => {
                    const { width, height, transition, data } = item;
                    console.log("transition", transition);

                    let config = transition?.name({ ...data });
                    if (transistions) {
                        const selectedTransition = transistions?.find((t: any) => t?.type === transition?.type);
                        console.log("selectedTransition", selectedTransition);
                        config = selectedTransition?.transist({ ...data })
                    }

                    // Calculate scaling factor to fit within target resolution
                    const scale = Math.min(targetWidth / width, targetHeight / height);

                    // Final rendered dimensions
                    const finalWidth = width * scale;
                    const finalHeight = height * scale;

                    // Centering offsets (to avoid stretching)
                    const offsetX = (targetWidth - finalWidth) / 2;
                    const offsetY = (targetHeight - finalHeight) / 2;

                    const durationInFrames = item.durationInSeconds * fps;

                    const element = (item.type === "image") ? (
                        <Img
                            key={index}
                            src={item?.src}
                            style={{
                                width: finalWidth,
                                height: finalHeight,
                                position: "absolute",
                                top: offsetY,
                                left: offsetX,
                                objectFit: "contain"
                            }} />
                    ) : (
                        <OffthreadVideo
                            key={index}
                            src={item?.src}
                            style={{
                                width: finalWidth,
                                height: finalHeight,
                                position: "absolute",
                                top: offsetY,
                                left: offsetX,
                                objectFit: "contain"
                            }} />
                    );

                    return (
                        <>
                            <TransitionSeries.Sequence key={index} durationInFrames={durationInFrames}>
                                {element}
                            </TransitionSeries.Sequence>
                            {
                                (index <= media?.length - 2) && <TransitionSeries.Transition
                                    key={index}
                                    presentation={config}
                                    timing={linearTiming({ durationInFrames: 30 })}
                                />
                            }
                        </>
                    );
                })
            }
        </TransitionSeries>
    )
};

export default BasicTransistion;