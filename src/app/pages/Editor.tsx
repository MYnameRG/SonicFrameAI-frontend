import { Player, Thumbnail } from '@remotion/player';
import TestVideo from "../assets/downtown.mp4";
import SampleVideo from "../assets/people.mp4";
import { Img, Video } from 'remotion';
import EditVideo from './EditVideo';
import { useEffect, useMemo, useState } from 'react';
import ClipVideo from './ClipVideo';
import { parseMedia } from "@remotion/media-parser";
import { inSeconds } from '../utils/common';
import MergeVideo from './MergeVideo';
import AnimatedVideo from "./AnimateVideo";

import AcousticGuitarLoop from "../../../public/audios/acoustic-guitar-loop.mp3";
import Nuggets from "../../../public/audios/nuggets.mp3";
import SunflowerStreetLoop from "../../../public/audios/sunflower-street-drumloop.mp3";

import Chemicals from '../../../public/images/chemicals.jpg';
import Clothes from '../../../public/images/clothes.jpg';

import FishCatcher from "../../../public/videos/fish-catcher.mp4";
import FootPath from "../../../public/videos/footpath.mp4";
import { getAudioData, getImageDimensions } from '@remotion/media-utils';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { flip } from '@remotion/transitions/flip';
import { clockWipe } from '@remotion/transitions/clock-wipe';
import { iris } from '@remotion/transitions/iris';
import { none } from '@remotion/transitions/none';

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
    const hours = Math.round(totalMs / 3_600_000);
    const minutes = Math.round((totalMs % 3_600_000) / 60_000);
    const seconds = Math.round((totalMs % 60_000) / 1000);

    return {
        durationInFrames: Math.round(result?.durationInSeconds as number) * Math.round(result.fps as number),
        durationInSeconds: inSeconds({
            hours: hours,
            minutes: minutes,
            seconds: seconds
        }),
        duration: {
            hours: hours,
            minutes: minutes,
            seconds: seconds
        },
        fps: Math.round(result.fps as number),
        height: result.dimensions?.height as number,
        width: result.dimensions?.width as number
    };
};

const trimMediaArrayEqually = (media: any[], totalTrim: number) => {
    if (media.length === 0 || totalTrim <= 0) return media;

    const trimPerItem = totalTrim / media.length;
    return media.map((item) => {
        // Ensure we don't trim below 0 (avoid negative durations)
        const newDuration = Math.max(0.1, (item.durationInSeconds > trimPerItem) ? item.durationInSeconds - trimPerItem : item.durationInSeconds);

        console.log({
            item: { ...item },
            newDuration
        });

        return {
            ...item,
            durationInSeconds: newDuration > 0 ? newDuration : 1,
        };
    });
}

const MediaPlayer = ({ mode, type, media, text, trim, meta, sampleMeta, audio, adjustDuration }: any) => {
    console.log(media)
    const Components = {
        Clip: ClipVideo,
        Merge: (type == 'addSample') ? MergeVideo : AnimatedVideo,
        Edit: EditVideo,
        Normal: () => <Video src={TestVideo} />
    } as any;

    let durationInFrames = meta?.durationInFrames || 150;
    let fps = 30;
    if (mode === "Clip") {
        const durationInSecondsTrim = inSeconds({ ...trim?.end }) - inSeconds({ ...trim?.start });
        durationInFrames = Math.round(durationInSecondsTrim) * Math.round(meta?.fps);
    } else if (mode == "Merge" && type == 'addSample') {
        durationInFrames = meta?.durationInFrames + sampleMeta?.durationInFrames;
    } else if (mode == "Merge" && type == 'addAnimation') {
        // Compute media duration to trim equally
        const trim_media_array = trimMediaArrayEqually(media, adjustDuration);

        // ✅ Compute media duration only when `media` changes
        durationInFrames = useMemo(() => {
            return trim_media_array.reduce((total: number, item: any) => {
                return total + (item?.durationInSeconds * 30);
            }, 0);
        }, [media, adjustDuration]);
    }

    return (
        <>
            <Player
                component={Components[mode]}
                durationInFrames={durationInFrames}
                compositionWidth={566}
                compositionHeight={500}
                fps={fps}
                controls
                inputProps={{
                    media: media,
                    fps: fps,
                    mode: mode,
                    type: type,
                    titleText: text,
                    trim: trim,
                    meta: meta,
                    sampleMeta: sampleMeta,
                    audio: audio
                }} />
        </>
    )
};

const SampleMediaPlayer = ({ sampleMeta }: any) => {
    return (
        <>
            <Player
                component={() => <Video src={SampleVideo} />}
                durationInFrames={sampleMeta?.durationInFrames}
                compositionWidth={510}
                compositionHeight={300}
                fps={sampleMeta?.fps}
                controls
                inputProps={{
                    meta: sampleMeta
                }} />
        </>
    )
};

const SimpleMediaPlayer = ({ sampleMeta, src }: any) => {
    return (
        <>
            <Player
                component={() => <Video src={src} />}
                durationInFrames={sampleMeta?.durationInFrames}
                compositionWidth={250}
                compositionHeight={130}
                fps={sampleMeta?.fps}
                controls
                inputProps={{
                    meta: sampleMeta
                }} />
        </>
    )
};

function Editor() {
    const [isLoading, setIsLoading] = useState(false);
    const [mode, setMode] = useState("Normal");
    const [type, setType] = useState("");
    const [text, setText] = useState("");

    const [meta, setMeta] = useState({
        durationInFrames: 150,
        duration: {
            hours: 0,
            minutes: 0,
            seconds: 0
        },
        fps: 30,
        height: 500,
        width: 565
    });
    const [trim, setTrim] = useState({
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
    });
    const [sampleMeta, setSampleMeta] = useState({
        durationInFrames: 150,
        duration: {
            hours: 0,
            minutes: 0,
            seconds: 0
        },
        fps: 30,
        height: 500,
        width: 565
    });

    const transistions = [
        {
            type: "FADE",
            name: "fade",
            transist: () => fade()
        },
        {
            type: "SLIDE",
            name: "slide",
            directions: ["from-left", "from-right", "from-top", "from-bottom"],
            transist: ({ direction }: any) => slide({ direction: direction })
        },
        {
            type: "WIPE",
            name: "wipe",
            directions: ["from-left", "from-top-left", "from-right", "from-bottom-right", "from-top", "from-top-right", "from-bottom", "from-bottom-left"],
            transist: ({ direction }: any) => wipe({ direction: direction })
        },
        {
            type: "FLIP",
            name: "flip",
            directions: ["from-left", "from-right", "from-top", "from-bottom"],
            transist: ({ direction }: any) => flip({ direction: direction })
        },
        {
            type: "CLOCKWIPE",
            name: "clock-wipe",
            transist: ({ height = 500, width = 565 }: any) => clockWipe({ height: height, width: width })
        },
        {
            type: "IRIS",
            name: "iris",
            transist: ({ height = 500, width = 565 }: any) => iris({ height: height, width: width })
        },
        {
            type: "NONE",
            name: "none",
            transist: () => none()
        }
    ] as Array<any>;

    const [images, setImages] = useState([] as Array<any>);
    const [audios, setAudios] = useState([] as Array<any>);
    const [videos, setVideos] = useState([] as Array<any>);
    const [media, setMedia] = useState([] as any);

    const [image, setImage] = useState(undefined);
    const [video, setVideo] = useState(undefined);
    const [audio, setAudio] = useState(undefined);

    const handleImageSelection = (event: any) => {
        const selectedImage = images?.find(image => image?.id == event?.target?.value);
        setImage(selectedImage?.src as any);
    }

    const handleVideoSelection = (event: any) => {
        const selectedVideo = videos?.find(video => video?.id == event?.target?.value);
        setVideo(selectedVideo?.src as any);
    }

    const handleAudioSelection = (event: any) => {
        const selectedAudio = audios?.find(audio => audio?.id == event?.target?.value);
        setAudio(selectedAudio?.src as any);
    }

    const handleDeleteMedia = (id: any) => {
        const filterMedia = media?.filter((_: any, index: any) => index !== id);
        setMedia([...filterMedia]);
    }

    const handleAddMedia = ({ type, src }: any) => {
        if (type == 'image') {
            const selectedImage = images?.find(image => image?.src == src);
            setMedia([...media, { ...selectedImage, type: 'image' }]);
        } else if (type == 'video') {
            const selectedVideo = videos?.find(video => video?.src == src);
            setMedia([...media, { ...selectedVideo, type: 'video' }]);
        }
    }

    const handleTransitionSelection = (mediaId: any, transitionType: any) => {
        const updatedMedia = media?.map((mediaData: any, index: number) => {
            if (index == mediaId) {
                return { ...mediaData, data: undefined, transition: transistions?.find(tranistion => tranistion?.type == transitionType) };
            } else return mediaData;
        });

        setMedia([...updatedMedia]);
    }

    const handleOnChangeTransition = (mediaId: any, data: any) => {
        const updatedMedia = media?.map((mediaData: any, index: number) => {
            if (index == mediaId) {
                return { ...mediaData, data: data }
            } else return mediaData;
        });

        setMedia([...updatedMedia]);
    }

    useEffect(() => {
        (async () => {
            if (mode == 'Edit' || mode == 'Clip' || mode == 'Merge' || mode == 'Normal') {
                if (mode == 'Edit' || mode == 'Clip' || mode == 'Normal') {
                    const result = await getVideoMetaData(TestVideo);
                    setMeta({
                        duration: result?.duration,
                        durationInFrames: result?.durationInFrames,
                        fps: result?.fps,
                        height: result?.height,
                        width: result?.width
                    });

                    setTrim({
                        start: {
                            hours: 0,
                            minutes: 0,
                            seconds: 0
                        },
                        end: {
                            hours: result?.duration?.hours,
                            minutes: result?.duration?.minutes,
                            seconds: result?.duration?.seconds
                        }
                    });
                } else if (mode == 'Merge' && type == 'addSample') {
                    const result1 = await getVideoMetaData(TestVideo);
                    setMeta({
                        duration: result1?.duration,
                        durationInFrames: result1?.durationInFrames,
                        fps: result1?.fps,
                        height: result1?.height,
                        width: result1?.width
                    });

                    const result = await getVideoMetaData(SampleVideo);
                    setSampleMeta({
                        duration: result?.duration,
                        durationInFrames: result?.durationInFrames,
                        fps: result?.fps,
                        height: result?.height,
                        width: result?.width
                    });
                } else if (mode == 'Merge' && type == 'addAnimation') {
                    // Set Videos
                    const videoArray = [] as Array<any>;
                    const videoList = [
                        {
                            id: 0,
                            src: FishCatcher,
                            name: 'FishCatcher',
                            data: undefined,
                            transition: undefined
                        },
                        {
                            id: 1,
                            src: FootPath,
                            name: 'FootPath',
                            data: undefined,
                            transition: undefined
                        }
                    ];

                    for (let i = 0; i < videoList.length; i++) {
                        const result = await getVideoMetaData(videoList[i]?.src);

                        let selectedVideo = videoList?.find(item => item?.id == videoList[i]?.id);
                        if (selectedVideo) {
                            selectedVideo = {
                                ...selectedVideo,
                                duration: result?.duration,
                                durationInSeconds: inSeconds(result?.duration),
                                durationInFrames: result?.durationInFrames,
                                fps: result?.fps,
                                height: result?.height,
                                width: result?.width
                            } as any;
                        }

                        if (!videoArray?.find(item => item?.id == videoList[i]?.id)) {
                            videoArray.push(selectedVideo);
                        }
                    }

                    setVideos(videoArray);

                    // Set Audios
                    const audioArray = [] as Array<any>;
                    const audioList = [
                        {
                            id: 0,
                            src: AcousticGuitarLoop,
                            name: 'Guitar Sound Loop'
                        },
                        {
                            id: 1,
                            src: Nuggets,
                            name: 'Nuggets Sound'
                        },
                        {
                            id: 2,
                            src: SunflowerStreetLoop,
                            name: 'Sunflower Street Drum Loop Sound'
                        }
                    ]

                    for (let i = 0; i < audioList.length; i++) {
                        const result = await getAudioData(audioList[i]?.src);

                        let selectedAudio = audioList?.find(item => item?.id == audioList[i]?.id);
                        if (selectedAudio) {
                            selectedAudio = {
                                ...selectedAudio,
                                ...result
                            } as any;
                        }

                        if (!audioArray?.find(item => item?.id == audioList[i]?.id)) {
                            audioArray.push(selectedAudio);
                        }
                    }

                    setAudios(audioArray);

                    // Set Images
                    const imagesArray = [] as Array<any>;
                    const imageList = [
                        {
                            id: 0,
                            src: Chemicals,
                            name: 'Chemicals',
                            duration: {
                                hours: 0,
                                minutes: 0,
                                seconds: 5
                            },
                            durationInSeconds: inSeconds({
                                hours: 0,
                                minutes: 0,
                                seconds: 5
                            }),
                            durationInFrames: inSeconds({
                                hours: 0,
                                minutes: 0,
                                seconds: 5
                            }) * 30
                        },
                        {
                            id: 1,
                            src: Clothes,
                            name: 'Clothes',
                            duration: {
                                hours: 0,
                                minutes: 0,
                                seconds: 5
                            },
                            durationInSeconds: inSeconds({
                                hours: 0,
                                minutes: 0,
                                seconds: 5
                            }),
                            durationInFrames: inSeconds({
                                hours: 0,
                                minutes: 0,
                                seconds: 5
                            }) * 30
                        }
                    ];

                    for (let i = 0; i < imageList.length; i++) {
                        const result = await getImageDimensions(imageList[i]?.src);

                        let selectedImage = imageList?.find(item => item?.id == imageList[i]?.id);
                        if (selectedImage) {
                            selectedImage = {
                                ...selectedImage,
                                ...result
                            } as any;
                        }

                        if (!imagesArray?.find(item => item?.id == imageList[i]?.id)) {
                            imagesArray.push(selectedImage);
                        }
                    }

                    setImages(imagesArray);
                }
            }
        })();
    }, [mode]);

    const renderVideo = async (data: any) => {
        setIsLoading(true);

        const res = await fetch("http://localhost:4000/render", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...data }),
        });

        if (res.status === 200) {
            setIsLoading(false);

            // Create a blob → force download
            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = `video-${Date.now()}.mp4`;
            document.body.appendChild(a);
            a.click();

            // Remove anchor link + url
            a.remove();
            window.URL.revokeObjectURL(url);
        }
    };

    return (
        <>
            <div className="h-full grid grid-cols-12">
                <div className='col-start-1 col-span-4 bg-sky-500/50'>
                    <div className='grid grid-flow-col grid-rows-4'>
                        <button className="bg-white-500 hover:bg-sky-700" onClick={() => { setMode("Normal"); setType("") }}>Normal</button>
                        <button className="bg-white-500 hover:bg-sky-700" onClick={() => { setMode("Edit"); setType("addText") }}>Edit</button>
                        <button className="bg-white-500 hover:bg-sky-700" onClick={() => { setMode("Clip"); setType("addTrim") }}>Clip</button>
                        <button className="bg-white-500 hover:bg-sky-700" onClick={() => { setMode("Merge"); setType("addAnimation") }}>Merge</button>
                    </div>
                </div>
                {
                    ((mode == 'Merge' || mode == 'Edit' || mode == 'Clip' || mode == 'Normal') && type != 'addAnimation') && <div className='col-start-5 col-span-4'>
                        <MediaPlayer mode={mode} type={type} text={text} trim={trim} meta={meta} sampleMeta={sampleMeta} media={media} />
                    </div>
                }
                {
                    mode == "Merge" && type == "addAnimation" &&
                    ((media?.length == 0 && (
                        <h1>No Video</h1>
                    )) || (media?.length > 0 && (
                        <MediaPlayer mode={mode} type={type} text={text} trim={trim} meta={meta} sampleMeta={sampleMeta} media={media} audio={audio} adjustDuration={inSeconds(trim?.start)} />
                    )))
                }
                <div className='col-start-9 col-span-4 bg-yellow-500/50'>
                    <div className='grid grid-cols-12'>
                        <div className='col-start-1 col-span-12 row-span-12 text-center text-3xl bg-lime-500/50'>
                            {mode} Mode
                        </div>
                        <div className='col-start-1 col-span-12 text-3xl'>
                            {
                                (mode == 'Edit') && (
                                    <>
                                        <div className='grid grid-cols-3 gap-4 text-center p-4'>
                                            <div className="col-span-1">
                                                <button className="bg-white-500 hover:bg-sky-700"
                                                    onClick={() => setType("addText")}>Add Text</button>
                                            </div>
                                            <div className="col-span-1">02</div>
                                            <div className="col-span-1">03</div>
                                        </div>
                                    </>
                                )
                            }

                            {
                                (mode == 'Clip') && (
                                    <>
                                        <div className='grid grid-cols-3 gap-4 text-center p-4'>
                                            <div className="col-span-1">
                                                <button className="bg-white-500 hover:bg-sky-700" onClick={() => setType("addTrim")}>Trim</button>
                                            </div>
                                            <div className="col-span-1">02</div>
                                            <div className="col-span-1">03</div>
                                        </div>
                                    </>
                                )
                            }

                            {
                                (mode == 'Merge') && (
                                    <>
                                        <div className='grid grid-cols-3 gap-4 text-center p-4'>
                                            <div className="col-span-1">
                                                <button className="bg-white-500 hover:bg-sky-700"
                                                    onClick={() => setType("addAnimation")}>Create Animation</button>
                                            </div>
                                            <div className="col-span-1">
                                                <button className="bg-white-500 hover:bg-sky-700"
                                                    onClick={() => setType("addSample")}>Sample Merge</button>
                                            </div>
                                            <div className="col-span-1">03</div>
                                        </div>
                                    </>
                                )
                            }
                        </div>
                    </div>
                </div>
                <div className='col-start-1 col-span-12 row-span-12 bg-lime-500/50'>
                    {
                        (mode == 'Edit' && type === "addText") && (
                            <>
                                <div className='grid grid-cols-12 p-4'>
                                    Enter Text:
                                    <input id='text' type='text' value={text} placeholder='Type Text' onChange={(e) => setText(e.target.value)} />
                                </div>

                                <div className='grid grid-cols-12 p-4'>
                                    <button className="col-span-1 bg-red-500 hover:bg-sky-700" onClick={() => renderVideo({
                                        inputs: {
                                            titleText: text,
                                            mode: mode
                                        },
                                        compositionId: 'Edit-Video'
                                    })}>{isLoading ? 'Rendering...' : 'Render'}</button>
                                </div>
                            </>
                        )
                    }

                    {
                        (mode == 'Clip' && type === "addTrim") && (
                            <>
                                <div className='grid grid-cols-12 p-4'>
                                    <div className='col-span-12 my-1'>
                                        <div className='grid grid-cols-12'>
                                            <div className='col-span-1'>
                                                Enter Start:
                                            </div>
                                            <div className='col-span-1'>
                                                <input className='w-[30%]' id='hours' type='number' min={0} value={trim?.start?.hours} onChange={(e) => setTrim({
                                                    ...trim, start: {
                                                        ...trim?.start,
                                                        hours: Number(e?.target?.value)
                                                    }
                                                })} />
                                                Hours
                                            </div>
                                            <div className='col-span-1'>
                                                <input className='w-[30%]' id='minutes' type='number' min={0} value={trim?.start?.minutes} onChange={(e) => setTrim({
                                                    ...trim, start: {
                                                        ...trim?.start,
                                                        minutes: Number(e?.target?.value)
                                                    }
                                                })} />
                                                Minutes
                                            </div>
                                            <div className='col-span-1'>
                                                <input className='w-[30%]' id='seconds' type='number' min={0} value={trim?.start?.seconds} onChange={(e) => setTrim({
                                                    ...trim, start: {
                                                        ...trim?.start,
                                                        seconds: Number(e?.target?.value)
                                                    }
                                                })} />
                                                Seconds
                                            </div>
                                        </div>
                                    </div>
                                    <div className='col-span-12 my-1'>
                                        <div className='grid grid-cols-12'>
                                            <div className='col-span-1'>
                                                Enter End:
                                            </div>
                                            <div className='col-span-1'>
                                                <input className='w-[30%]' id='hours' type='number' min={0} max={meta?.duration?.hours} value={trim?.end?.hours} onChange={(e) => setTrim({
                                                    ...trim, end: {
                                                        ...trim?.end,
                                                        hours: Number(e?.target?.value)
                                                    }
                                                })} />
                                                Hours
                                            </div>
                                            <div className='col-span-1'>
                                                <input className='w-[30%]' id='minutes' type='number' min={0} max={meta?.duration?.minutes} value={trim?.end?.minutes} onChange={(e) => setTrim({
                                                    ...trim, end: {
                                                        ...trim?.end,
                                                        minutes: Number(e?.target?.value)
                                                    }
                                                })} />
                                                Minutes
                                            </div>
                                            <div className='col-span-1'>
                                                <input className='w-[30%]' id='seconds' type='number' min={0} max={meta?.duration?.seconds} value={trim?.end?.seconds} onChange={(e) => setTrim({
                                                    ...trim, end: {
                                                        ...trim?.end,
                                                        seconds: Number(e?.target?.value)
                                                    }
                                                })} />
                                                Seconds
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className='grid grid-cols-12 p-4'>
                                    <button className="col-span-1 bg-red-500 hover:bg-sky-700" onClick={() => renderVideo({
                                        inputs: {
                                            titleText: text,
                                            trim: trim,
                                            meta: meta,
                                            mode: mode
                                        },
                                        compositionId: 'Clip-Video'
                                    })}>{isLoading ? 'Rendering...' : 'Render'}</button>
                                </div>
                            </>
                        )
                    }

                    {
                        (mode == 'Merge' && type === "addSample") && (
                            <>
                                <div className='grid grid-cols-3 gap-4 p-4'>
                                    <div className="col-span-3">
                                        See Sample Video:-
                                        <SampleMediaPlayer sampleMeta={sampleMeta} />
                                    </div>
                                    <div className="col-span-3">
                                        <button className="col-span-1 bg-red-500 hover:bg-sky-700" onClick={() => renderVideo({
                                            inputs: {
                                                titleText: text,
                                                mode: mode,
                                                meta: meta,
                                                type: type,
                                                sampleMeta: sampleMeta
                                            },
                                            compositionId: 'Merge-Video'
                                        })}>{isLoading ? 'Merging...' : 'Merge'}</button>
                                    </div>
                                </div>
                            </>
                        )
                    }

                    {
                        (mode == 'Merge' && type === "addAnimation") && (
                            <>
                                <div className='grid grid-cols-12 gap-4 p-4'>
                                    <div className="col-span-6">
                                        <div className='grid grid-cols-3 gap-4 p-4'>
                                            <div className='col-span-1'>
                                                Add Image:
                                            </div>
                                            <div className='col-span-1'>
                                                <select name="images" id="images" onChange={handleImageSelection}>
                                                    <option value={-1}>{'Select Image'}</option>
                                                    {
                                                        images?.map((image, index) => (
                                                            <>
                                                                <option key={index} value={image?.id}>{image?.name}</option>
                                                            </>
                                                        ))
                                                    }
                                                </select>
                                            </div>
                                            <div className='col-span-1 row-span-2 h-[130px] border border-indigo-600'>
                                                {(image !== undefined && <img src={image} className='h-full' />) || 'No Image'}
                                            </div>
                                            <div className='col-span-1'>
                                                <button className="bg-white-500 hover:bg-sky-700"
                                                    onClick={() => handleAddMedia({ type: 'image', src: image })}>Select Image</button>
                                            </div>
                                        </div>
                                        <div className='grid grid-cols-3 gap-4 p-4'>
                                            <div className='col-span-1'>
                                                Add Video:
                                            </div>
                                            <div className='col-span-1'>
                                                <select name="videos" id="videos" onChange={handleVideoSelection}>
                                                    <option value={-1}>{'Select Video'}</option>
                                                    {
                                                        videos?.map((video, index) => (
                                                            <>
                                                                <option key={index} value={video?.id}>{video?.name}</option>
                                                            </>
                                                        ))
                                                    }
                                                </select>
                                            </div>
                                            <div className='col-span-1 row-span-2 h-[130px] border border-indigo-600'>
                                                {(video !== undefined && <SimpleMediaPlayer sampleMeta={sampleMeta} src={video} />) || 'No Video'}
                                            </div>
                                            <div className='col-span-1'>
                                                <button className="bg-white-500 hover:bg-sky-700"
                                                    onClick={() => handleAddMedia({ type: 'video', src: video })}>Select Video</button>
                                            </div>
                                        </div>
                                        <div className='grid grid-cols-3 gap-4 p-4'>
                                            <div className='col-span-1'>
                                                Add Audio:
                                            </div>
                                            <div className='col-span-1'>
                                                <select className='w-[45%]' name="audios" id="audios" onChange={handleAudioSelection}>
                                                    <option value={-1}>{'Select Audio'}</option>
                                                    {
                                                        audios?.map((audio, index) => (
                                                            <>
                                                                <option key={index} value={audio?.id}>{audio?.name}</option>
                                                            </>
                                                        ))
                                                    }
                                                </select>
                                            </div>
                                            <div className='col-span-1 row-span-2 h-[130px] border border-indigo-600'>
                                                {(audio !== undefined && <audio key={audio} controls style={{ width: "100%", position: "relative", top: "25%" }}>
                                                    <source src={audio} type="audio/wav" />
                                                    Your browser does not support the audio element.
                                                </audio>) || 'No Audio'}
                                            </div>
                                            <div className='col-span-1'>
                                                {audio !== undefined && <p>Audio Added!!</p>}
                                            </div>
                                        </div>
                                        <div className='grid grid-cols-3 gap-4 p-4'>
                                            <div className='col-span-1'>
                                                Enter Duration:
                                            </div>
                                            <div className='col-span-1'>
                                                <input className='w-[30%]' id='hours' type='number' min={0} value={trim?.start?.hours} onChange={(e) => setTrim({
                                                    ...trim, start: {
                                                        ...trim?.start,
                                                        hours: Number(e?.target?.value)
                                                    }
                                                })} />
                                                Hours
                                            </div>
                                            <div className='col-span-1'>
                                                <input className='w-[30%]' id='minutes' type='number' min={0} value={trim?.start?.minutes} onChange={(e) => setTrim({
                                                    ...trim, start: {
                                                        ...trim?.start,
                                                        minutes: Number(e?.target?.value)
                                                    }
                                                })} />
                                                Minutes
                                            </div>
                                            <div className='col-span-1'>
                                                <input className='w-[30%]' id='seconds' type='number' min={0} value={trim?.start?.seconds} onChange={(e) => setTrim({
                                                    ...trim, start: {
                                                        ...trim?.start,
                                                        seconds: Number(e?.target?.value)
                                                    }
                                                })} />
                                                Seconds
                                            </div>
                                        </div>
                                    </div>
                                    <div className="col-span-6">
                                        <div className='grid grid-cols-3 gap-4 p-4'>
                                            {
                                                (
                                                    (media == null || media.length == 0) && "No List Present") || (
                                                    media?.map((media1: any, index: number) => (
                                                        <>
                                                            <div key={index} className={`col-span-1 h-[130px] ${media1?.type}-${index}`}>
                                                                <p onClick={() => handleDeleteMedia(index)}>Delete</p>
                                                                {
                                                                    (media1?.type == 'image' && <Img src={media1?.src} className='h-full' />)
                                                                }
                                                                {
                                                                    (media1?.type == 'video' && <Thumbnail
                                                                        component={() => <Video src={media1?.src} />}
                                                                        compositionWidth={250}
                                                                        compositionHeight={130}
                                                                        frameToDisplay={30}
                                                                        durationInFrames={120}
                                                                        fps={30}
                                                                    />)
                                                                }
                                                                {
                                                                    (media && index <= media?.length - 2) && <select className='w-[80%]' name="transitions" id="transitions" onChange={(event: any) => handleTransitionSelection(index, event?.target?.value)}>
                                                                        <option value={"NONE"}>{'Select Transition'}</option>
                                                                        {
                                                                            transistions?.map((transition, index1) => (
                                                                                <>
                                                                                    <option key={index1} value={transition?.type}>{transition?.name}</option>
                                                                                </>
                                                                            ))
                                                                        }
                                                                    </select>
                                                                }
                                                                {
                                                                    media1 && media1?.transition && (media1?.transition?.type == 'SLIDE'
                                                                        || media1?.transition?.type == 'WIPE'
                                                                        || media1?.transition?.type == 'FLIP') &&
                                                                    (
                                                                        <>
                                                                            <div style={{ display: 'block' }}>
                                                                                <select className='w-[80%]' name="directions" id="directions" onChange={(e) => handleOnChangeTransition(index, {
                                                                                    ...media1?.data,
                                                                                    direction: e?.target?.value
                                                                                })}>
                                                                                    <option value={"NONE"}>{'Select Directions'}</option>
                                                                                    {
                                                                                        media1?.transition?.directions?.map((direction: any, index2: number) => (
                                                                                            <>
                                                                                                <option key={index2} value={direction}>{direction}</option>
                                                                                            </>
                                                                                        ))
                                                                                    }
                                                                                </select>
                                                                            </div>
                                                                        </>
                                                                    )
                                                                }
                                                                {
                                                                    media1 && media1?.transition && (media1?.transition?.type == 'CLOCKWIPE'
                                                                        || media1?.transition?.type == 'IRIS') &&
                                                                    (
                                                                        <>
                                                                            <div style={{ display: 'block' }}>
                                                                                Height: &nbsp;
                                                                                <input className='w-[50%]' name='heights' id='heights' type='number'
                                                                                    min={1} value={media1?.data?.height} onChange={(e) => handleOnChangeTransition(index, {
                                                                                        ...media1?.data,
                                                                                        height: e?.target?.value
                                                                                    })} />
                                                                            </div>
                                                                        </>
                                                                    )
                                                                }
                                                                {
                                                                    media1 && media1?.transition && (media1?.transition?.type == 'CLOCKWIPE'
                                                                        || media1?.transition?.type == 'IRIS') &&
                                                                    (
                                                                        <>
                                                                            <div style={{ display: 'block' }}>
                                                                                Width: &nbsp;
                                                                                <input className='w-[50%]' name='widths' id='widths' type='number'
                                                                                    min={1} value={media1?.data?.width} onChange={(e) => handleOnChangeTransition(index, {
                                                                                        ...media1?.data,
                                                                                        width: e?.target?.value
                                                                                    })} />
                                                                            </div>
                                                                        </>
                                                                    )
                                                                }
                                                            </div>
                                                        </>
                                                    ))
                                                )
                                            }
                                        </div>
                                    </div>
                                    <div className='col-span-12'>
                                        <button className="col-span-1 bg-red-500 hover:bg-sky-700" onClick={() => renderVideo({
                                            inputs: {
                                                titleText: text,
                                                mode: mode,
                                                type: type,
                                                media: media,
                                                audio: audio
                                            },
                                            compositionId: 'Animated-Video'
                                        })}>{isLoading ? 'Rendering...' : 'Render'}</button>
                                    </div>
                                </div>
                            </>
                        )
                    }
                </div>
            </div>
        </>
    )
}

export default Editor;