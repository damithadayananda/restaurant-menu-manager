import React, { useState, useEffect, useRef } from 'react';
import { Box } from '@mui/material';

// Import videos directly from the public folder
const videos = [
    '/videos/1.mp4',
    '/videos/2.mp4',
    '/videos/3.mp4',
];

const VideoBackground: React.FC = () => {
    const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;

        const handleVideoEnd = () => {
            // Move to next video
            setCurrentVideoIndex((prevIndex) => (prevIndex + 1) % videos.length);
        };

        // Ensure video plays
        const playVideo = async () => {
            try {
                await video.play();
            } catch (error) {
                console.error('Error playing video:', error);
            }
        };

        video.addEventListener('ended', handleVideoEnd);
        playVideo();

        return () => {
            video.removeEventListener('ended', handleVideoEnd);
        };
    }, [currentVideoIndex]); // Re-run when video changes

    return (
        <Box
            sx={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                zIndex: -1,
                overflow: 'hidden',
                '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.6)', // Slightly darker overlay
                },
            }}
        >
            <video
                ref={videoRef}
                key={currentVideoIndex} // Force re-render when video changes
                autoPlay
                muted
                playsInline
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                }}
                src={videos[currentVideoIndex]}
            />
        </Box>
    );
};

export default VideoBackground; 