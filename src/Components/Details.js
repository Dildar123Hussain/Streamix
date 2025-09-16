import React, { useState, useRef } from 'react';
import {
    View, Text, TouchableOpacity,
    TouchableWithoutFeedback,
    Dimensions, Animated, StyleSheet, Image, ScrollView
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import Trailer from '../Components/Trailer'
const { width, height } = Dimensions.get('window');


const movies = [
    { title: 'SHELL', image: require('../assets/jw.jpg'), popularity: '🔥 96%' },
    { title: 'Eternity', image: require('../assets/jw.jpg'), popularity: '⭐ 94%' },
    { title: 'Highest 2 Lowest', image: require('../assets/jw.jpg'), popularity: '🌟 92%' },
    { title: 'Rental Family', image: require('../assets/jw.jpg'), popularity: '💫 90%' },
    { title: 'The Running Man', image: require('../assets/jw.jpg'), popularity: '🔥 97%' },
    { title: 'Marty Supreme', image: require('../assets/jw.jpg'), popularity: '⭐ 95%' },
];


const actors = [
    { name: 'Zendaya', image: require('../assets/jw.jpg'), popularity: '🔥 98%' },
    { name: 'Timothée', image: require('../assets/jw.jpg'), popularity: '⭐ 95%' },
    { name: 'Denzel', image: require('../assets/red-coat.jpg'), popularity: '🌟 97%' },
    { name: 'Scarlett', image: require('../assets/jw.jpg'), popularity: '💫 96%' },
];


const MovieDetailPage = ({ navigation }) => {

    const wordLimit = 30;
    const fullText =
        'Complete List of Movies: You can find a comprehensive list of all movies currently streaming on Netflix, which includes both Netflix Originals and acquired titles. This list is regularly updated to reflect new additions and removals. Whether you’re into thrillers, romantic dramas, documentaries, or animated adventures, this catalog offers something for every taste. Explore trending titles, hidden gems, and genre-specific recommendations curated for your viewing pleasure. Stay updated with what’s leaving soon and what’s just arrived.';
    const words = fullText.split(' ');
    const isLong = words.length > wordLimit;

    const [expanded, setExpanded] = useState(false);

    const preview = words.slice(0, wordLimit).join(' ') + '...';


    const [activeTab, setActiveTab] = useState(0);
    const tabScrollRef = useRef(null);

    const handleTabPress = (index) => {
        tabScrollRef.current?.scrollTo({ x: index * width, animated: true });
        setActiveTab(index);
    };
    //list ripple effect
    const ListrippleScale = useRef(new Animated.Value(0)).current;
    const ListrippleOpacity = useRef(new Animated.Value(0)).current;
    const [addlist, setAddlist] = useState(false)
    //like ripple effect

    const LikerippleScale = useRef(new Animated.Value(0)).current;
    const LikerippleOpacity = useRef(new Animated.Value(0)).current;
    const [like, setLike] = useState(false)

    //share ripple effect
    const SharerippleScale = useRef(new Animated.Value(0)).current;
    const SharerippleOpacity = useRef(new Animated.Value(0)).current;
    const [share, setShare] = useState(false)

    //donwload ripple effect
    const donwloadrippleScale = useRef(new Animated.Value(0)).current;
    const donwloadrippleOpacity = useRef(new Animated.Value(0)).current;
    const [donwload, setDownload] = useState(false)


    const triggerRipple = ({ opname }) => {
        console.log(opname, 'before')
        if (opname === 'addlist') {
            console.log(opname, 'after')
            ListrippleScale.setValue(0);
            ListrippleOpacity.setValue(1);

            Animated.parallel([
                Animated.timing(ListrippleScale, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(ListrippleOpacity, {
                    toValue: 0,
                    duration: 900,
                    useNativeDriver: true,
                }),
            ]).start();

        } if (opname === 'like') {
            LikerippleScale.setValue(0);
            LikerippleOpacity.setValue(1);

            Animated.parallel([
                Animated.timing(LikerippleScale, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(LikerippleOpacity, {
                    toValue: 0,
                    duration: 900,
                    useNativeDriver: true,
                }),
            ]).start();
        }
        if (opname === 'share') {
            SharerippleScale.setValue(0);
            SharerippleOpacity.setValue(1);

            Animated.parallel([
                Animated.timing(SharerippleScale, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(SharerippleOpacity, {
                    toValue: 0,
                    duration: 900,
                    useNativeDriver: true,
                }),
            ]).start();
        } if (opname === 'donwload') {
            donwloadrippleScale.setValue(0);
            donwloadrippleOpacity.setValue(1);

            Animated.parallel([
                Animated.timing(donwloadrippleScale, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(donwloadrippleOpacity, {
                    toValue: 0,
                    duration: 900,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }


    const selectedItem = {
        name: 'Series',
        title: 'Ertugrul',
        seasons: [
            {
                seasonNumber: 1,
                episodes: [
                    { episodeNumber: 1, title: 'The Resurrection', poster: require('../assets/jw.jpg') },
                    { episodeNumber: 2, title: 'The Oath', poster: require('../assets/jw.jpg') },
                    { episodeNumber: 3, title: 'The Awakening', poster: require('../assets/jw.jpg') },
                ],
            },
            {
                seasonNumber: 2,
                episodes: [
                    { episodeNumber: 1, title: 'The Storm', poster: require('../assets/jw.jpg') },
                    { episodeNumber: 2, title: 'The Siege', poster: require('../assets/jw.jpg') },
                ],
            },
            {
                seasonNumber: 3,
                episodes: [
                    { episodeNumber: 1, title: 'The Storm', poster: require('../assets/jw.jpg') },
                    { episodeNumber: 2, title: 'The Siege', poster: require('../assets/jw.jpg') },
                ],
            },
            {
                seasonNumber: 4,
                episodes: [
                    { episodeNumber: 1, title: 'The Storm', poster: require('../assets/jw.jpg') },
                    { episodeNumber: 2, title: 'The Siege', poster: require('../assets/jw.jpg') },
                ],
            }, {
                seasonNumber: 5,
                episodes: [
                    { episodeNumber: 1, title: 'The Storm', poster: require('../assets/jw.jpg') },
                    { episodeNumber: 2, title: 'The Siege', poster: require('../assets/jw.jpg') },
                ],
            }, {
                seasonNumber: 6,
                episodes: [
                    { episodeNumber: 1, title: 'The Storm', poster: require('../assets/jw.jpg') },
                    { episodeNumber: 2, title: 'The Siege', poster: require('../assets/jw.jpg') },
                ],
            },
        ],
    };

    const [selectedSeason, setSelectedSeason] = useState(1);
    const seasonData = selectedItem.seasons.find(
        (s) => s.seasonNumber === selectedSeason
    );


    return (
        <LinearGradient colors={['#24243e', '#2f4f4f', '#000000']} style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* 🖤 Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Icon name="arrow-back" size={26} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity>
                        <Icon name="search" size={26} color="#fff" />
                    </TouchableOpacity>
                </View>

                {/* 🎞️ Trailer */}

                <Trailer />

                {/* 🎬 Movie Info */}
                <View style={styles.infoContainer}>
                    <Text style={styles.title}>Marty Supreme</Text>
                    <Text style={styles.meta}>2025 • Drama / Mystery • 2h 10m</Text>
                    <Text style={styles.meta}>Audio: English, Hindi, Tamil</Text>
                </View>

                {/* 🔥 Play & Download Buttons */}
                <View style={styles.playButtonWrapper}>
                    <TouchableOpacity 
                    onPress={()=>navigation.navigate('Player')}
                    activeOpacity={0.8}>
                        <LinearGradient
                            colors={['white', '#f0f8ff']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.playButton}
                        >
                            <Icon name="play" size={24} color="#2f4f4f" style={{ marginRight: 2 }} />
                            <Text style={styles.playText}>Play</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity activeOpacity={0.8}>
                        <LinearGradient
                            colors={['#987654', '#987654']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={[styles.playButton, { marginTop: 10 }]}
                        >
                            <Icon name="arrow-down-circle-outline" size={24} color="white" style={{ marginRight: 2 }} />
                            <Text style={styles.downloadText}>Download</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                <View style={{
                    paddingHorizontal: 15,
                    paddingVertical: 8
                }}>
                    <Text style={styles.text}>
                        {expanded || !isLong ? fullText : preview}
                    </Text>

                    {isLong && (
                        <TouchableOpacity
                            onPress={() => setExpanded(!expanded)}
                            style={styles.toggle}
                        >
                            <Text style={styles.toggleText}>
                                {expanded ? 'See Less' : 'See More'}
                            </Text>
                            <Icon
                                name={expanded ? 'chevron-up-outline' : 'chevron-down-outline'}
                                size={18}
                                color="#fff"
                                style={{ marginLeft: 4 }}
                            />
                        </TouchableOpacity>
                    )}
                </View>

                {/**add the series episode here if its series category */}

                {true && (
                    <View style={{ marginHorizontal: 15, marginTop: 14 }}>
                        {/* Season Selector */}
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.seasonScroll}>
                            {selectedItem.seasons.map((season) => (
                                <TouchableOpacity
                                    key={season.seasonNumber}
                                    style={[
                                        styles.seasonChip,
                                        selectedSeason === season.seasonNumber && styles.seasonChipSelected,
                                    ]}
                                    onPress={() => setSelectedSeason(season.seasonNumber)}
                                >
                                    <Text
                                        style={[
                                            styles.seasonText,
                                            selectedSeason === season.seasonNumber && styles.seasonTextSelected,
                                        ]}
                                    >
                                        Season {season.seasonNumber}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        {/* Episode List */}
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.episodeScroll}>
                            {seasonData.episodes.map((ep) => (
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    key={ep.episodeNumber} style={styles.episodeCard}>
                                    <Image source={ep.poster} style={styles.episodePoster} />
                                    <LinearGradient
                                        colors={['transparent', 'rgba(22, 105, 108, 0.7)']}
                                        style={styles.gradientOverlay}
                                    >
                                        <View style={styles.overlayContent}>
                                            <Icon name="play-circle-outline" size={20} color="#fff" />
                                            <Text style={styles.episodeText}>
                                                S{selectedSeason} • E{ep.episodeNumber}
                                            </Text>
                                            <Text style={styles.episodeTitle}>{ep.title}</Text>
                                        </View>
                                    </LinearGradient>
                                </TouchableOpacity>

                            ))}
                        </ScrollView>
                    </View>
                )}



                {/**swip tabs here */}

                <View style={styles.tabContainer}>
                    {/* Tab Buttons */}
                    <View style={styles.tabBar}>
                        <TouchableOpacity
                            style={[styles.tabButton, activeTab === 0 && styles.activeTab]}
                            onPress={() => handleTabPress(0)}
                        >
                            <Icon name="information-circle-outline" size={18} color="#fff" />
                            <Text style={styles.tabText}>Details</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.tabButton, activeTab === 1 && styles.activeTab]}
                            onPress={() => handleTabPress(1)}
                        >
                            <Icon name="chatbubble-ellipses-outline" size={18} color="#fff" />
                            <Text style={styles.tabText}>Comments</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Swipeable Content */}
                    <ScrollView
                        ref={tabScrollRef}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                        onScroll={(e) => {
                            const index = Math.round(e.nativeEvent.contentOffset.x / width);
                            setActiveTab(index);
                        }}
                        scrollEventThrottle={1}
                    >
                        {/* Details Tab */}
                        <View style={styles.tabContent}>

                            <View
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    marginHorizontal: 20, marginTop: 20
                                }}>

                                <TouchableWithoutFeedback onPress={() => {
                                    triggerRipple({ opname: 'addlist' });
                                    setAddlist(!addlist);
                                }}
                                    activeOpacity={0.7}
                                    style={{ marginTop: 20, }}>
                                    <View>
                                        {addlist ? (
                                            <>
                                                <Icon name='checkmark-done-sharp' size={30} color='#32cd32' style={{ paddingStart: 10 }} />
                                                <Animated.View
                                                    style={[
                                                        styles.ripple,
                                                        {
                                                            transform: [{ scale: ListrippleScale }],
                                                            opacity: ListrippleOpacity,
                                                        },
                                                    ]}
                                                />
                                            </>
                                        ) : (
                                            <>
                                                <Icon name='bookmarks-outline' size={25} color='white' style={{ paddingStart: 10 }} />
                                                <Text style={{ fontWeight: 'bold', color: 'white', fontSize: 14 }}>+ List</Text>
                                                <Animated.View
                                                    style={[
                                                        styles.ripple,
                                                        {
                                                            transform: [{ scale: ListrippleScale }],
                                                            opacity: ListrippleOpacity,
                                                        },
                                                    ]}
                                                />
                                            </>
                                        )}

                                    </View>
                                </TouchableWithoutFeedback>

                                <TouchableWithoutFeedback
                                    onPress={() => {
                                        triggerRipple({ opname: 'like' });
                                        setLike(!like);
                                    }}
                                    activeOpacity={0.7}
                                    style={{ marginTop: 20, }}>
                                    <View >
                                        {like ? (
                                            <>
                                                <Icon name='heart' size={30} color={'red'} style={{ paddingStart: 0 }} />
                                                <Animated.View
                                                    style={[
                                                        styles.ripple,
                                                        {
                                                            transform: [{ scale: LikerippleScale }],
                                                            opacity: LikerippleOpacity,
                                                        },
                                                    ]}
                                                />
                                            </>
                                        ) : (
                                            <>
                                                <Icon name='heart-outline' size={25} color={'white'} style={{ paddingStart: 0 }} />
                                                <Text style={{
                                                    fontWeight: 'bold', color: 'white',
                                                    fontSize: 14
                                                }}>Like</Text>
                                                <Animated.View
                                                    style={[
                                                        styles.ripple,
                                                        {
                                                            transform: [{ scale: LikerippleScale }],
                                                            opacity: LikerippleOpacity,
                                                        },
                                                    ]}
                                                />
                                            </>
                                        )}
                                    </View>
                                </TouchableWithoutFeedback>

                                <TouchableWithoutFeedback
                                    onPress={() => {
                                        triggerRipple({ opname: 'share' });
                                        setShare(!share);
                                    }}
                                    activeOpacity={0.7}
                                    style={{ marginTop: 20, }}>
                                    <View >

                                        {share ? (
                                            <>
                                                <Icon name='share-social-outline' size={25} color={'white'} style={{ paddingStart: 5 }} />
                                                <Text style={{
                                                    fontWeight: 'bold', color: 'white',
                                                    fontSize: 14
                                                }}>Share</Text>
                                                <Animated.View
                                                    style={[
                                                        styles.ripple,
                                                        {
                                                            transform: [{ scale: SharerippleScale }],
                                                            opacity: SharerippleOpacity,
                                                        },
                                                    ]}
                                                />
                                            </>
                                        ) : (
                                            <>
                                                <Icon name='share-social' size={25} color={'white'} style={{ paddingStart: 5 }} />
                                                <Text style={{
                                                    fontWeight: 'bold', color: 'white',
                                                    fontSize: 14
                                                }}>Share</Text>
                                                <Animated.View
                                                    style={[
                                                        styles.ripple,
                                                        {
                                                            transform: [{ scale: SharerippleScale }],
                                                            opacity: SharerippleOpacity,
                                                        },
                                                    ]}
                                                />
                                            </>
                                        )}
                                    </View>
                                </TouchableWithoutFeedback>

                                <TouchableWithoutFeedback
                                    onPress={() => {
                                        triggerRipple({ opname: 'donwload' });
                                        setDownload(!donwload);
                                    }}
                                    activeOpacity={0.7}
                                    style={{ marginTop: 20, }}>
                                    <View>

                                        {donwload ? (
                                            <>
                                                <Icon name='checkmark-done-circle' size={25} color={'#32cd32'} style={{ paddingStart: 18 }} />
                                                <Text style={{
                                                    fontWeight: 'bold', color: 'white',
                                                    fontSize: 14
                                                }}>Download</Text>
                                                <Animated.View
                                                    style={[
                                                        styles.ripple,
                                                        {
                                                            transform: [{ scale: donwloadrippleScale }],
                                                            opacity: donwloadrippleOpacity,
                                                        },
                                                    ]}
                                                />
                                            </>
                                        ) : (
                                            <>
                                                <Icon name='arrow-down-circle-outline' size={25} color={'white'} style={{ paddingStart: 18 }} />
                                                <Text style={{
                                                    fontWeight: 'bold', color: 'white',
                                                    fontSize: 14
                                                }}>Download</Text>
                                                <Animated.View
                                                    style={[
                                                        styles.ripple,
                                                        {
                                                            transform: [{ scale: donwloadrippleScale }],
                                                            opacity: donwloadrippleOpacity,
                                                        },
                                                    ]}
                                                />
                                            </>
                                        )}
                                    </View>
                                </TouchableWithoutFeedback>

                            </View>


                            <View style={{ marginTop: 15 }} pointerEvents="box-none">
                                <ScrollView
                                    horizontal
                                    nestedScrollEnabled={true}
                                    showsHorizontalScrollIndicator={false}
                                    contentContainerStyle={{ paddingHorizontal: 1 }}
                                >
                                    {actors.map((actor, index) => (
                                        <View key={index} style={{ alignItems: 'center', justifyContent: 'center' }}>
                                            <TouchableOpacity
                                                onPress={() => navigation.navigate('ActorMovies')}
                                                activeOpacity={0.8}
                                                key={index} style={[styles.card, { borderRadius: 150, position: 'relative' }]}>
                                                <View style={styles.popularityBadge}>
                                                    <Text style={styles.popularityText}>{actor.popularity}</Text>
                                                </View>
                                                <Image source={actor.image} style={styles.actorImage} />
                                            </TouchableOpacity>
                                            <Text style={{
                                                color: 'white', paddingTop: 2,
                                                fontWeight: 'bold',
                                                fontSize: 16, paddingEnd: 10
                                            }}>{actor.name}</Text>
                                        </View>
                                    ))}
                                </ScrollView>
                            </View>

                            <View style={{ marginTop: 15, }}>
                                <Text style={{ fontWeight: 'bold', paddingStart: 10, color: 'white', fontSize: 18 }}>More Like This...</Text>

                                <View style={styles.gridContainer}>
                                    {movies.map((movie, index) => (
                                        <View key={index} >
                                            <View style={styles.movieCard}>
                                                <View style={{
                                                    position: 'absolute',
                                                    top: 1,
                                                    right: 1,
                                                    backgroundColor: 'rgb(255,255,255,0.5)',
                                                    paddingHorizontal: 6,
                                                    paddingVertical: 2,
                                                    borderRadius: 8,
                                                    elevation: 3,
                                                    zIndex: 10,
                                                }}>
                                                    <Text style={styles.popularityText}>{movie.popularity}</Text>
                                                </View>
                                                <Image source={movie.image} style={styles.movieImage} />
                                            </View>

                                        </View>
                                    ))}
                                </View>

                            </View>

                        </View>

                        {/* Comments Tab */}
                        <View style={styles.tabContent}>
                            <Text style={styles.heading}>💬 Viewer Comments</Text>
                            {[...Array(5)].map((_, i) => (
                                <View key={i} style={styles.commentBox}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>

                                        <Icon name="person-circle-outline" size={35} color="#fff" />
                                        <Text style={{
                                            paddingStart: 3, fontWeight: 'bold',
                                            fontSize: 20,
                                            color: 'white',
                                        }}> User{i + 1}:</Text>
                                    </View>
                                    <Text style={styles.commentText}>
                                        Loved the cinematography and spiritual depth!cinematography and spiritual depth!cinematography and spiritual depth!cinematography and spiritual depth!
                                    </Text>

                                </View>
                            ))}
                        </View>
                    </ScrollView>
                </View >

            </ScrollView >
        </LinearGradient >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    movieCard: {
        width: width * 0.3, marginVertical: 3,
        backgroundColor: '#fff',
        borderRadius: 12,
        overflow: 'hidden',
        alignItems: 'center',
        position: 'relative',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6, borderWidth: 0.6, borderColor: 'white'
    },
    movieImage: {
        width: '100%',
        height: 120,
        resizeMode: 'cover',
    },
    movieTitle: {
        paddingVertical: 3,
        fontWeight: 'bold',
        color: 'white', paddingBottom: 10,
        textAlign: 'center', fontSize: 15
    },
    popularityText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#ff4500',
    },
    card: {
        width: width * 0.26,
        height: height * 0.16,
        marginRight: 12,
        backgroundColor: '#fff',
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
    },
    actorImage: {
        width: 120,
        height: 120,
        borderRadius: 10,
        resizeMode: 'cover',
    },
    actorName: {
        paddingVertical: 6,
        fontWeight: 'bold',
        color: '#2f4f4f',
    },
    popularityBadge: {
        position: 'absolute',
        top: 0,
        right: width * 0.064,
        backgroundColor: 'rgb(255,255,255,0.3)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 8,
        elevation: 3,
        zIndex: 10,
    },
    popularityText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#ff4500',
    },
    button: {
        width: width * 0.8,
        height: 50,
        backgroundColor: '#2f4f4f',
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden', // important for ripple containment
    },
    text: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    ripple: {
        position: 'absolute',
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'white',
        top: '50%',
        left: '50%',
        marginLeft: -50,
        marginTop: -50,
    },
    scrollContent: {
        paddingBottom: 10,
    },
    header: {
        padding: 10, backgroundColor: '#2f4f4f',
        paddingHorizontal: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    trailerImage: {
        height: 240,
        width: width,
    },
    text: {
        color: 'white',
        fontSize: 14,
        lineHeight: 20,
    },
    toggle: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
    },
    toggleText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '500',
    },
    infoContainer: {
        padding: 10,
        paddingStart: 15,
    },
    title: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
    },
    meta: {
        color: '#aaa',
        marginTop: 4,
    },
    playButtonWrapper: {
        alignItems: 'center',
        marginVertical: 8,
    },
    playButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 10,
        width: width,
    },
    playText: {
        color: '#2f4f4f',
        fontSize: 18,
        fontWeight: 'bold',
        textShadowColor: 'rgba(222, 34, 34, 0.4)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },
    downloadText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
        textShadowColor: 'rgba(222, 34, 34, 0.4)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    }, tabContainer: {
        marginTop: 10,
    },
    tabBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
        marginHorizontal: width * 0.14
    },
    tabButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 0,
        borderBottomWidth: 2, paddingEnd: 10,
        borderColor: 'transparent',
    },
    activeTab: {
        borderColor: '#fff',
    },
    tabText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 6,
    },
    tabContent: {
        width: width,
        paddingHorizontal: 15,
        paddingVertical: 10,
    },
    heading: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    bodyText: {
        color: '#ccc',
        fontSize: 14,
        lineHeight: 20,
        marginBottom: 10,
    },
    commentBox: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        padding: 10,
        borderRadius: 8,
        marginBottom: 10,
    },
    commentText: {
        color: '#fff',
        fontSize: 14,
        marginLeft: 10, paddingTop: 5
    },
    wrapper: {
        marginTop: 20,
        paddingHorizontal: 15,
    },
    seasonScroll: {
        marginBottom: 10,
    },
    seasonChip: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        marginRight: 10,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    seasonChipSelected: {
        backgroundColor: '#fff',
    },
    seasonText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '500',
    },
    seasonTextSelected: {
        color: '#000',
        fontWeight: '700',
    },
    episodeScroll: {
        paddingVertical: 5,
    },
    episodeCard: {
        width: width * 0.3,
        height: height * 0.18,
        marginRight: 8,
        borderRadius: 10,
        overflow: 'hidden',
        backgroundColor: 'rgba(255,255,255,0.5)',
    },
    episodePoster: {
        width: '100%',
        height: "100%",
        resizeMode: 'cover',
    },
    episodeOverlay: {
        padding: 6,
        backgroundColor: 'rgba(207, 183, 183, 0.9)',
    },
    gradientOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '50%',
        justifyContent: 'flex-end',
        padding: 8,
    },

    overlayContent: {
        alignItems: 'flex-start',
    },

    episodeText: {
        color: '#fff',
        fontSize: 11,
        fontWeight: '600',
        marginBottom: 2,
    },

    episodeTitle: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '700',
    }


});

export default MovieDetailPage;
