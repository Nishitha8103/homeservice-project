import { useState, useEffect } from 'react';
import './Worker.css';

const WorkerHomeSlideshow = () => {
    const videos = [
        { id: 1, src: '/videos/homepagevdo1.mp4' },
        { id: 2, src: '/videos/homepagevdo2.mp4' },
        { id: 3, src: '/videos/homepagevdo3.mp4' },
        { id: 4, src: '/videos/homepage4.mp4' },
    ];

    const [currentVideo, setCurrentVideo] = useState(0);

    useEffect(() => {
        const videoElement = document.getElementById(`worker-video-${currentVideo}`);
        if (videoElement) {
            videoElement.play().catch(err => console.log('Video autoplay prevented:', err));
        }
    }, [currentVideo]);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentVideo((prev) => (prev + 1) % videos.length);
        }, 10000); // Change video every 10 seconds

        return () => clearInterval(interval);
    }, [videos.length]);

    const handleVideoEnd = () => {
        setCurrentVideo((prev) => (prev + 1) % videos.length);
    };

    return (
        <div className="worker-slideshow">
            {videos.map((video, index) => (
                <video
                    key={video.id}
                    id={`worker-video-${index}`}
                    className={`worker-slide ${index === currentVideo ? 'active' : ''}`}
                    src={video.src}
                    autoPlay={index === currentVideo}
                    loop={false}
                    muted
                    playsInline
                    onEnded={handleVideoEnd}
                />
            ))}
            <div className="worker-slide-overlay"></div>
            <div className="worker-slideshow-indicators">
                {videos.map((video, index) => (
                    <button
                        key={video.id}
                        className={`indicator ${index === currentVideo ? 'active' : ''}`}
                        onClick={() => setCurrentVideo(index)}
                        aria-label={`Go to video ${index + 1}`}
                    />
                ))}
            </div>
        </div>
    );
};

export default WorkerHomeSlideshow;
