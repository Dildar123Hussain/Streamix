import React, { useRef, useState, useEffect } from 'react';
import {
    View,
    TouchableOpacity,
    Text,
    StyleSheet,
    Dimensions,
} from 'react-native';
import Video from 'react-native-video';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons'
import * as Progress from 'react-native-progress';

const { width, height } = Dimensions.get('window');

const TrailerPlayer = () => {
    const videoRef = useRef(null);
    const [paused, setPaused] = useState(false);
    const [muted, setMuted] = useState(true);
    const [showControls, setShowControls] = useState(false);

    useEffect(() => {
        setPaused(false); // Auto-play on mount
    }, []);

    const toggleMute = () => setMuted(!muted);
    const togglePlay = () => setPaused(!paused);

    const formatTime = (time) => {
        const mins = Math.floor(time / 60);
        const secs = Math.floor(time % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(1); // Avoid division by zero
    const lastUpdateRef = useRef(Date.now());

    const handleProgress = (data) => {
        setCurrentTime(data.currentTime);
    };


    const toggleControls = () => {
        setShowControls(!showControls);
        setTimeout(() => {
            setShowControls(false);
        }, 6000);
    };

    const [ended, setEnded] = useState(false);

    const handleEnd = () => {
        setPaused(true);     // Stop playback
        setEnded(true);      // Show repeat icon
    };


    return (
        <TouchableOpacity activeOpacity={1} onPress={toggleControls}>
            <View style={styles.container}>
                <Video
                    ref={videoRef}
                    source={{ uri: 'https://www.w3schools.com/html/mov_bbb.mp4' }}
                    style={styles.video}
                    resizeMode="cover"
                    muted={muted}
                    onProgress={handleProgress}
                    paused={paused}
                    repeat={false}
                    onEnd={handleEnd}
                    onLoad={(data) => setDuration(data.duration)}
                //onProgress={(data) => setCurrentTime(data.currentTime)}
                />

                {/* 🎨 Gradient Overlay */}
                <LinearGradient
                    colors={['transparent', 'rgba(248, 16, 70, 0)']}
                    style={styles.overlay}
                />

                {/* 🎛️ Controls */}
                {showControls && (
                    <View style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.25)', // 25% black overlay
                        zIndex: 1,
                    }}>
                        {/* 🔘 Center Play/Pause */}
                        <TouchableOpacity
                            onPress={() => {
                                if (ended) {
                                    setEnded(false);
                                    setPaused(false);
                                    videoRef.current.seek(0); // Restart video
                                } else {
                                    togglePlay();
                                }
                            }}
                            style={styles.centerPlay}
                        >
                            <Icon
                                name={ended ? 'refresh' : paused ? 'play' : 'pause'}
                                size={42}
                                color="#2f4f4f"
                            />
                        </TouchableOpacity>


                        {/* 🔊 Top-Right Mute Toggle */}
                        <TouchableOpacity onPress={toggleMute} style={styles.topRightMute}>
                            <Icon name={muted ? 'volume-mute' : 'volume-high'} size={27} color="#2f4f4f" />
                        </TouchableOpacity>

                        {/* ⏱️ Bottom Time Display */}
                        <View style={styles.progressRow}>
                            {/* 🔴 Progress Bar */}
                            <View style={styles.barWrapper}>
                                <Progress.Bar
                                    progress={duration > 0 ? currentTime / duration : 0}
                                    width={null}
                                    height={4}
                                    borderRadius={2}
                                    borderColor="#2f4f4f"
                                    color="#FF3B3B"
                                    unfilledColor="#2f4f4f"
                                    animated={true}
                                />
                            </View>

                            {/* ⏳ Remaining Time */}
                            <Text style={styles.timeText}>{formatTime(duration - currentTime)}</Text>
                        </View>
                    </View>
                )}


            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        width: width,
        height: 220,
        backgroundColor: '#000'
    }, progressRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: width * 0.03,
        marginTop: height * 0.28,
    },

    timeText: {
        color: '#ccc',
        fontSize: 15,
        width: 40,
        textAlign: 'center',
    },

    barWrapper: {
        flex: 1,
        marginHorizontal: 8,
    },



    bottomTime: {
        position: 'absolute',
        bottom: 10,
        left: 16,
        right: 16,
        alignItems: 'center',
    },


    progressBar: {
        width: '100%',
        height: 6,
        backgroundColor: '#444',
        borderRadius: 3,
        overflow: 'hidden',
    },

    progressFill: {
        height: 6,
        backgroundColor: '#FF3B3B', // 🔴 Red color
        borderRadius: 3,
    },

    video: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    overlay: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        height: 220,
    },
    controls: {
        position: 'absolute',
        bottom: 10,
        left: 16,
        right: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    controlButton: {
        padding: 8,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 8,
    },
    controlText: {
        color: '#fff',
        fontSize: 18,
    },
    centerPlay: {
        position: 'absolute',
        top: '40%',
        left: '45%',

    },

    topRightMute: {
        position: 'absolute',
        top: 8,
        right: 8,

    },

    bottomTime: {
        position: 'absolute',
        bottom: 10,
        left: 16,
        right: 16,
        alignItems: 'center',
    },



});

export default TrailerPlayer;
