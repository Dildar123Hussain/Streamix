import React, { useState, useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, Dimensions,
    StatusBar,
    Animated, PanResponder, Easing, TouchableOpacity, ScrollView,
    Image, TouchableWithoutFeedback
} from 'react-native';
import Video from 'react-native-video';
import LinearGradient from 'react-native-linear-gradient';
import {
    GestureDetector,
    Gesture,
} from 'react-native-gesture-handler';
import Orientation from 'react-native-orientation-locker';

const { width, height } = Dimensions.get('window');
import Icon from 'react-native-vector-icons/Ionicons';

export default function VideoPlayer({ navigation }) {
    const [showControls, setShowControls] = useState(false);
    const leftIconOpacity = useRef(new Animated.Value(0)).current;
    const rightIconOpacity = useRef(new Animated.Value(0)).current;
    const [isPlaying, setIsPlaying] = useState(true);
    const [isEnded, setIsEnded] = useState(false);
    const videoRef = useRef(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isSeeking, setIsSeeking] = useState(false);

    const progressWidth = useRef(new Animated.Value(0)).current;
    const initialProgressX = useRef(0);

    const [playbackRate, setPlaybackRate] = useState(1.0);
    const [tempSpeedActive, setTempSpeedActive] = useState(false);
    const [showSpeedModal, setShowSpeedModal] = useState(false);
    const [showAudioModal, setShowAudioModal] = useState(false);
    const [showEpisodesModal, setShowEpisodesModal] = useState(false);

    const [selectedAudio, setSelectedAudio] = useState('Stereo');
    const [selectedSubtitle, setSelectedSubtitle] = useState('English');

    const [isLocked, setIsLocked] = useState(false);
    const [showUnlockIcon, setsetShowUnlockIcon] = useState(false);
    const unlockTimeoutRef = useRef(null);

    const currentTimeRef = useRef(0);



    const showLeftSkip = () => {
        Animated.sequence([
            Animated.timing(leftIconOpacity, {
                toValue: 1,
                duration: 150,
                useNativeDriver: true,
            }),
            Animated.delay(300),
            Animated.timing(leftIconOpacity, {
                toValue: 0,
                duration: 150,
                useNativeDriver: true,
            }),
        ]).start();
    };

    const showRightSkip = () => {
        Animated.sequence([
            Animated.timing(rightIconOpacity, {
                toValue: 1,
                duration: 150,
                useNativeDriver: true,
            }),
            Animated.delay(300),
            Animated.timing(rightIconOpacity, {
                toValue: 0,
                duration: 150,
                useNativeDriver: true,
            }),
        ]).start();
    };


    const onLoad = (data) => { setDuration(data.duration); };


    useEffect(() => {
        Orientation.lockToLandscape();
        StatusBar.setHidden(true);
        return () => {
            Orientation.unlockAllOrientations();
            StatusBar.setHidden(false);
        };
    }, []);


    useEffect(() => {
        if (duration > 0 && !isSeeking) {
            const progress = (currentTime / duration) * (width - 40); // 40 = padding
            Animated.timing(progressWidth, {
                toValue: progress,
                duration: 250,
                easing: Easing.out(Easing.ease),
                useNativeDriver: false,
            }).start();
        }
    }, [currentTime, duration, isSeeking]);


    const handleProgress = (data) => {
        currentTimeRef.current = data.currentTime;
        if (!isSeeking) {
            setCurrentTime(data.currentTime);
        }
    };

    const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderGrant: () => {
            setIsSeeking(true);
            initialProgressX.current = progressWidth._value; // Store starting point
        },
        onPanResponderMove: (_, gestureState) => {
            const newX = Math.max(0, Math.min(width - 40, initialProgressX.current + gestureState.dx));
            progressWidth.setValue(newX);
        },
        onPanResponderRelease: (_, gestureState) => {
            const newX = Math.max(0, Math.min(width - 40, initialProgressX.current + gestureState.dx));
            const newTime = (newX / (width - 40)) * duration;
            videoRef.current?.seek(newTime);
            setCurrentTime(newTime);
            setIsSeeking(false);
        },
    });

    const longPress = Gesture.LongPress()
        .minDuration(500)
        .onStart(() => {
            console.log('Speed boost 🌪️');
            setTempSpeedActive(true);
        })
        .onEnd(() => {
            console.log('Speed reset 🌿');
            setTempSpeedActive(false);
        });

    const doubleTap = Gesture.Tap()
        .numberOfTaps(2)
        .onEnd((event) => {
            const tapX = event.absoluteX;
            const current = currentTimeRef.current;

            if (tapX < width / 2) {
                const newTime = Math.max(0, current - 10);
                videoRef.current?.seek(newTime);
                showLeftSkip();
            } else {
                const newTime = current + 10;
                videoRef.current?.seek(newTime);
                showRightSkip();
            }

            setShowControls(false);
        });




    const singleTap = Gesture.Tap()
        .numberOfTaps(1)
        .onEnd(() => {
            setShowControls(!showControls);
            setTimeout(() => setShowControls(false), 5000);
        });

    const gesture = Gesture.Exclusive(
        Gesture.Race(doubleTap, longPress),
        singleTap
    );


    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };


    return (
        <View style={styles.container}>
            <GestureDetector
                gesture={gesture}>
                <View style={styles.fullScreen} pointerEvents="box-none">

                    <View style={styles.videoWrapper}>


                        {/**audio speed model */}
                        {showSpeedModal && (
                            <View style={{
                                position: 'absolute',
                                top: height * 0.1,
                                left: width * 0.2,
                                right: width * 0.2,
                                bottom: height * 0.1,
                                zIndex: 99,
                            }}>
                                <LinearGradient colors={['#1e1e1e', '#000']} style={[styles.modalContent, { borderRadius: 30, elevation: 10 }]}>

                                    {[0.5, 1.0, 1.25, 1.5, 2.0].map((speed) => (
                                        <TouchableOpacity
                                            key={speed}
                                            style={styles.speedOption}
                                            onPress={() => {
                                                setPlaybackRate(speed);
                                                setShowSpeedModal(false);
                                            }}
                                        >
                                            <View style={{
                                                flexDirection: 'row',
                                                alignItems: 'center', justifyContent: 'center'
                                            }}>
                                                {playbackRate === speed && (
                                                    <Icon name="checkmark" size={24} color="white" style={{ marginRight: 8 }} />
                                                )}
                                                <Text style={styles.speedLabel}>{speed}x</Text>
                                            </View>
                                        </TouchableOpacity>
                                    ))}

                                    <TouchableOpacity style={{
                                        backgroundColor: 'white',
                                        marginHorizontal: width * 0.2, marginTop: 5,
                                        justifyContent: "center",
                                        alignItems: 'center', paddingVertical: 3,
                                        borderRadius: 10,
                                        elevation: 10
                                    }}
                                        activeOpacity={0.9}
                                        onPress={() => setShowSpeedModal(false)}
                                    >
                                        <Text style={{ fontWeight: "bold", fontSize: 17, }}>Cancel</Text>
                                    </TouchableOpacity>
                                </LinearGradient>
                            </View>
                        )}

                        {/**audi and subtitle */}
                        {showAudioModal && (
                            <View style={styles.fullScreenModal}>
                                <LinearGradient colors={['#2f4f4f', '#2f4f4f']} style={styles.modalContent}>
                                    <View style={{
                                        flexDirection: 'row',
                                        justifyContent: 'space-between',
                                        paddingHorizontal: width * 0.2
                                    }}>
                                        <Text style={[styles.modalTitle, {}]}>Audio</Text>
                                        <Text style={[styles.modalTitle, {}]}>Subtitle</Text>
                                    </View>

                                    <View style={styles.audioSubtitleRow}>
                                        <View style={styles.audioColumn}>
                                            {['Stereo', 'Surround', 'Dolby Atmos'].map((type) => (
                                                <TouchableOpacity
                                                    key={type}
                                                    style={styles.optionBox}
                                                    onPress={() => setSelectedAudio(type)}
                                                >
                                                    <View style={styles.optionRow}>
                                                        {selectedAudio === type && (
                                                            <Icon name="checkmark" size={25} color="white" style={{ marginRight: 6 }} />
                                                        )}
                                                        <Text style={styles.optionText}>{type}</Text>
                                                    </View>
                                                </TouchableOpacity>
                                            ))}

                                        </View>
                                        <View style={styles.subtitleColumn}>
                                            {['English', 'Hindi', 'Spanish'].map((lang) => (
                                                <TouchableOpacity
                                                    key={lang}
                                                    style={styles.optionBox}
                                                    onPress={() => setSelectedSubtitle(lang)}
                                                >
                                                    <View style={styles.optionRow}>
                                                        {selectedSubtitle === lang && (
                                                            <Icon name="checkmark" size={24} color="white" style={{ marginRight: 6 }} />
                                                        )}
                                                        <Text style={styles.optionText}>{lang}</Text>
                                                    </View>
                                                </TouchableOpacity>
                                            ))}

                                        </View>
                                    </View>
                                    <View style={styles.modalButtonRow}>
                                        <TouchableOpacity
                                            onPress={() => setShowAudioModal(false)}
                                            style={styles.modalButton}
                                            activeOpacity={0.8}
                                        >
                                            <Text style={styles.modalButtonText}>Cancel</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={() => {
                                                // You can apply logic here if needed
                                                setShowAudioModal(false);
                                            }}
                                            style={styles.modalButton}
                                            activeOpacity={0.8}
                                        >
                                            <Text style={styles.modalButtonText}>Apply</Text>
                                        </TouchableOpacity>
                                    </View>

                                </LinearGradient>

                            </View>
                        )}

                        {/**episode model */}
                        {showEpisodesModal && (
                            <View style={styles.fullScreenModal}>
                                <LinearGradient colors={['#1e1e1e', '#000']} style={styles.modalContent}>
                                    <Text style={styles.modalTitle}>Episodes</Text>
                                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.episodeScroll}>
                                        {[...Array(10)].map((_, i) => (
                                            <View key={i} style={styles.episodeCard}>
                                                <View style={styles.episodeImage} >
                                                    <Image source={require('../assets/jw.jpg')} style={{
                                                        height: '100%',
                                                        width: '100%', resizeMode: 'cover',
                                                        borderRadius: 10
                                                    }} />
                                                </View>
                                                <Text style={styles.episodeText}>S1 • E{i + 1}</Text>
                                                <Text style={styles.episodeName}>Episode {i + 1}</Text>
                                                <TouchableOpacity
                                                    activeOpacity={0.8}
                                                    style={styles.playButton}>
                                                    <Icon name="play" size={16} color="#fff" />
                                                    <Text style={styles.playLabel}>Play</Text>
                                                </TouchableOpacity>
                                            </View>
                                        ))}
                                    </ScrollView>
                                    <TouchableOpacity
                                        onPress={() => setShowEpisodesModal(false)}
                                        activeOpacity={0.8}
                                        style={styles.closeButton}
                                    >
                                        <Text style={styles.closeButtonText}>Close</Text>
                                    </TouchableOpacity>

                                </LinearGradient>
                            </View>
                        )}

                        <Video
                            ref={videoRef}
                            source={{ uri: 'https://www.w3schools.com/html/mov_bbb.mp4' }}
                            style={styles.video}
                            resizeMode="cover"
                            controls={false}
                            onLoad={onLoad}
                            onProgress={handleProgress}
                            rate={tempSpeedActive ? 3.0 : playbackRate}
                            paused={!isPlaying}
                            onEnd={() => {
                                setIsPlaying(false);
                                setIsEnded(true);
                            }}
                        />
                    </View>


                    {/**header */}
                    {showControls && !isLocked && (
                        <View style={{
                            flexDirection: 'row',
                            marginHorizontal: 15, alignItems: 'center',
                            marginTop: 10, backgroundColor: 'transparent',
                            justifyContent: 'space-between'
                        }}>
                            <Icon
                                onPress={() => navigation.goBack()}
                                name='chevron-back-sharp' size={28} color={'white'} />
                            <Text style={{
                                fontWeight: 'bold',
                                fontSize: 17
                            }}>Title of movue</Text>

                            <Icon
                                onPress={() => {
                                    setIsLocked(true);
                                    setShowControls(false);
                                    setsetShowUnlockIcon(true);

                                    if (unlockTimeoutRef.current) {
                                        clearTimeout(unlockTimeoutRef.current);
                                    }

                                    unlockTimeoutRef.current = setTimeout(() => {
                                        setsetShowUnlockIcon(false);
                                    }, 3000); // Hide after 5 seconds
                                }}
                                name={isLocked ? 'lock-closed-sharp' : 'lock-open-outline'}
                                size={24}
                                color="#fff"
                            />

                        </View>
                    )}

                    {isLocked && (
                        <TouchableWithoutFeedback
                            onPress={() => {
                                setsetShowUnlockIcon(true);
                                if (unlockTimeoutRef.current) {
                                    clearTimeout(unlockTimeoutRef.current);
                                }
                                unlockTimeoutRef.current = setTimeout(() => {
                                    setsetShowUnlockIcon(false);
                                }, 3000);
                            }}
                        >
                            <View style={{
                                ...StyleSheet.absoluteFillObject,
                                zIndex: 998,
                            }} />
                        </TouchableWithoutFeedback>
                    )}


                    {isLocked && showUnlockIcon && (
                        <Icon
                            onPress={() => {
                                setIsLocked(false);
                                setsetShowUnlockIcon(false);
                                clearTimeout(unlockTimeoutRef.current);
                            }}
                            name="lock-open-sharp"
                            size={40}
                            color="red"
                            style={{
                                position: 'absolute',
                                top: height / 2 - 20,
                                alignSelf: 'center',
                                backgroundColor: 'rgba(0,0,0,0.6)',
                                padding: 10,
                                borderRadius: 20,
                                zIndex: 999,
                            }}
                        />
                    )}

                    {/**center desging */}
                    {showControls && !isLocked && (
                        <View style={{
                            backgroundColor: 'transparent',
                            alignItems: 'center',
                            marginTop: height * 0.35,
                            paddingHorizontal: 12,
                            paddingVertical: 6,
                            borderRadius: 8,
                        }}>

                            {isEnded ? (
                                <Icon
                                    name="refresh-sharp"
                                    size={55}
                                    color="white"
                                    onPress={() => {
                                        videoRef.current?.seek(0);
                                        setShowControls(true)
                                        setIsEnded(false);
                                        setIsPlaying(true);
                                    }}
                                />
                            ) : isPlaying ? (
                                <Icon
                                    name="pause-sharp"
                                    size={55}
                                    color="white"
                                    onPress={() => {
                                        setShowControls(true)
                                        setIsPlaying(false)
                                    }}
                                />
                            ) : (
                                <Icon
                                    name="play-sharp"
                                    size={55}
                                    color="white"
                                    onPress={() => {
                                        setShowControls(true)
                                        setIsPlaying(true)
                                    }}
                                />
                            )}
                        </View>

                    )}

                    {/**10 sec forward and backwar style */}

                    <Animated.View style={[styles.leftIconContainer, { opacity: leftIconOpacity }]}>
                        <Icon name="arrow-back-circle" size={40} color="#fff" />
                        <Text style={styles.skipText}>−10s</Text>
                    </Animated.View>

                    <Animated.View style={[styles.rightIconContainer, { opacity: rightIconOpacity }]}>
                        <Icon name="arrow-forward-circle" size={40} color="#fff" />
                        <Text style={styles.skipText}>+10s</Text>
                    </Animated.View>


                    {/**progressbar */}
                    {showControls && !isLocked && (
                        <View style={{ padding: 20, marginTop: height * 0.17, paddingBottom: Platform.OS === 'ios' ? 30 : 20 }}>
                            <View style={{ height: 30, justifyContent: 'center' }} {...panResponder.panHandlers}>
                                <View style={{ height: 4, backgroundColor: 'rgba(255, 255, 255, 0.4)' }}>
                                    <Animated.View style={[{
                                        height: 4,
                                        backgroundColor: '#ff0000',
                                        borderRadius: 2,
                                    }, { width: progressWidth }]} />
                                </View>
                                <Animated.View style={[{
                                    position: 'absolute',
                                    width: 16,
                                    height: 16,
                                    borderRadius: 8,
                                    backgroundColor: '#ff0000',
                                    marginLeft: -8,
                                }, { left: progressWidth }]} />
                            </View>
                        </View>
                    )}

                    {/**speed,others */}
                    {showControls && !isLocked && (
                        <View style={{
                            backgroundColor: 'transparent',
                            flexDirection: 'row', marginHorizontal: width * 0.025,
                            justifyContent: 'space-between', bottom: height * 0.07
                        }}>
                            <Text style={{
                                fontWeight: 'bold',
                                color: 'yellow', paddingTop: 6
                            }}>{formatTime(duration - currentTime)}</Text>
                            <TouchableOpacity
                                onPress={() => setShowSpeedModal(true)}
                                activeOpacity={0.7}
                                style={styles.actionButton}>
                                <Icon name="speedometer-outline" size={25} color="white" />
                                <Text style={styles.actionLabel}>Speed: {playbackRate}x</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setShowEpisodesModal(true)}
                                activeOpacity={0.8}
                                style={styles.actionButton}>
                                <Icon name="film-outline" size={20} color="white" />
                                <Text style={styles.actionLabel}>Episodes</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setShowAudioModal(true)}
                                activeOpacity={0.8}
                                style={styles.actionButton}>
                                <Icon name="volume-high-outline" size={20} color="white" />
                                <Text style={styles.actionLabel}>Audio & Sub</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                activeOpacity={0.7}
                                style={styles.nextButton}>
                                <Icon name="play-forward-outline" size={20} color="black" />
                                <Text style={styles.nextLabel}>Next</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </GestureDetector >
        </View >
    );
}

const styles = StyleSheet.create({
    fullScreenModal: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 99,
    },
    modalButton: {
        backgroundColor: 'white',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 12, elevation: 10,
        marginLeft: 10,
    },
    modalButtonRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: height * 0.3,
        paddingHorizontal: 20,
    },
    modalContent: {
        flex: 1, padding: 10
    },
    modalTitle: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    speedOption: {
        padding: 10,
        marginVertical: 6,
        backgroundColor: '#2f4f4f',
        borderRadius: 10, elevation: 10
    },
    speedLabel: {
        color: 'white',
        fontSize: 18,
        textAlign: 'center',
        fontWeight: 'bold'
    },
    audioSubtitleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    audioColumn: {
        flex: 1,
        marginRight: 10,
    },
    unlockTextContainer: {
        position: 'absolute',
        top: height / 2 - 20,
        alignSelf: 'center',
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        zIndex: 999,
    },

    unlockText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    }
    ,

    subtitleColumn: {
        flex: 1,
        marginLeft: 10,
    },

    optionBox: {
        padding: 10,
        backgroundColor: 'black',
        marginVertical: 3,
        borderRadius: 10, elevation: 10
    },
    optionText: {
        color: 'white',
        fontSize: 16, fontWeight: 'bold'
    },

    episodeScroll: {
        flexDirection: 'row',
    },

    episodeCard: {
        width: 140,
        height: 200,
        marginRight: 12,
        backgroundColor: '#2f4f4f',
        borderRadius: 10,
        padding: 5, elevation: 10
    },
    episodeImage: {
        height: 110,
        width: 130,
        backgroundColor: '#555',
        borderRadius: 10,
        marginBottom: 8,
    },
    closeButton: {
        alignSelf: 'center',
        marginTop: 0,
        backgroundColor: 'white',
        paddingVertical: 8,
        paddingHorizontal: 30,
        borderRadius: 14,
        elevation: 5, marginBottom: height * 0.07,

    },

    closeButtonText: {
        color: '#1e1e1e',
        fontSize: 16,
        fontWeight: '600',
        letterSpacing: 1,
    },

    episodeText: {
        color: '#aaa',
        fontSize: 12,
    },

    episodeName: {
        color: '#fff',
        fontSize: 14,
        marginBottom: 6,
    },
    optionRow: {
        flexDirection: 'row',
        alignItems: 'center', justifyContent: 'center'
    },
    playButton: {
        flexDirection: 'row', justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FF3B3B',
        padding: 6,
        borderRadius: 10, elevation: 10
    },
    actionButton: {
        alignItems: 'center', flexDirection: 'row'
    },
    actionLabel: {
        color: 'white',
        fontSize: 10,
        textAlign: 'center', paddingStart: 5,
        fontWeight: 'bold'
    },

    nextButton: {
        alignItems: 'center',
        padding: 3,
        backgroundColor: 'white',
        borderRadius: 6,
        flexDirection: 'row', paddingHorizontal: 15,
        marginBottom: 5, elevation: 10
    },

    nextLabel: {
        color: 'black',
        fontSize: 12,
        marginTop: 0,
        textAlign: 'center', fontWeight: 'bold'
    },

    playLabel: {
        color: '#fff',
        fontSize: 12,
        marginLeft: 4, fontWeight: 'bold'
    },
    actionButton: {
        alignItems: 'center', flexDirection: 'row'
    },
    actionLabel: {
        color: 'white',
        fontSize: 10,
        textAlign: 'center', paddingStart: 5,
        fontWeight: 'bold'
    },

    nextButton: {
        alignItems: 'center',
        padding: 3,
        backgroundColor: 'white',
        borderRadius: 6,
        flexDirection: 'row', paddingHorizontal: 15,
        marginBottom: 5, elevation: 10
    },

    nextLabel: {
        color: 'black',
        fontSize: 12,
        marginTop: 0,
        textAlign: 'center', fontWeight: 'bold'
    }, fullScreenModal: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 99,
    },

    modalContent: {
        flex: 1, padding: 10
    },
    modalTitle: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    leftIconContainer: {
        position: 'absolute',
        left: 30,
        top: height / 2 - 20,
        alignItems: 'center',
    },

    rightIconContainer: {
        position: 'absolute',
        right: 30,
        top: height / 2 - 20,
        alignItems: 'center',
    },

    skipText: {
        color: '#fff',
        fontSize: 14,
        marginTop: 4,
    },

    container: {
        flex: 1,
        backgroundColor: '#000',
    },
    fullScreen: {
        flex: 1,
    },
    videoWrapper: {
        ...StyleSheet.absoluteFillObject,
    },
    video: {
        width: '100%',
        height: '100%',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        flexDirection: 'row',
    },
    leftHalf: {
        width: width / 2,
        height: '100%',
    },
    rightHalf: {
        width: width / 2,
        height: '100%',
    },
    controls: {
        position: 'absolute',
        bottom: 0,
        alignSelf: 'center',
        backgroundColor: 'rgba(0,0,0,0.9)',
        padding: 0,
        borderRadius: 8,
    },
    controlText: {
        color: '#fff',
        fontSize: 16,
    },
});
