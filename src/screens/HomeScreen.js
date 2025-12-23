import React, { useRef, useEffect, useState, useContext } from 'react';
import {
    View,
    Text,
    StyleSheet,
    StatusBar,
    ScrollView,
    Image,
    TouchableOpacity,
    Animated,
    Dimensions, Modal, ToastAndroid
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import DropDownModal from '../Components/Addfrnd';
import { AuthContext } from '../Context/AuthContext';

import socket from '../Services/socket';
//const socket = io('http://10.20.142.200:3000');

const { width, height } = Dimensions.get('window');

const images = [
    require('../assets/red-coat.jpg'), // Ensure correct paths
    require('../assets/jw.jpg'),
    require('../assets/random.png'),
];



const AppScreen = ({ navigation }) => {

    const [showModal, setShowModal] = useState(false);

    const { setConnectionId, connectionId, userdata, setUserRole, userRole, setConnected, connected, adminId } = useContext(AuthContext)

    const scrollY = useRef(new Animated.Value(0)).current;
    const carouselRef = useRef(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [addtolist, setAddtolist] = useState(false)
    const headerColor = scrollY.interpolate({
        inputRange: [0, 50],
        outputRange: ['rgba(255, 0, 0, 0)', 'rgba(0, 0, 15, 0.5)'],
        extrapolate: 'clamp',
    });

    const categories = [
        'Recently Added',
        'Horror',
        'Drama',
        'Kids Zone',
        'Women-Led Stories',
        'Global Hits',
    ];

    const celebrityGroups = [
        { name: 'Deepika Padukone', industry: 'bollywood', role: 'Actress', image: require('../assets/jw.jpg') },
        { name: 'Ranbir Kapoor', industry: 'bollywood', role: 'Actor', image: require('../assets/jw.jpg') },
        { name: 'Sanjay Leela Bhansali', industry: 'bollywood', role: 'Director', image: require('../assets/jw.jpg') },

        { name: 'Zendaya', industry: 'hollywood', role: 'Actress', image: require('../assets/jw.jpg') },
        { name: 'Leonardo DiCaprio', industry: 'hollywood', role: 'Actor', image: require('../assets/jw.jpg') },
        { name: 'Christopher Nolan', industry: 'hollywood', role: 'Director', image: require('../assets/jw.jpg') },

        { name: 'Nayanthara', industry: 'south', role: 'Actress', image: require('../assets/jw.jpg') },
        { name: 'Sukumar', industry: 'south', role: 'Director', image: require('../assets/jw.jpg') },
        { name: 'Allu Arjun', industry: 'south', role: 'Actor', image: require('../assets/jw.jpg') },

        { name: 'Prabhas', industry: 'telugu', role: 'Actor', image: require('../assets/jw.jpg') },
        { name: 'Rajamouli', industry: 'telugu', role: 'Director', image: require('../assets/jw.jpg') },
    ];

    const groupCelebritiesByIndustry = () => {
        const grouped = {};
        celebrityGroups.forEach((celeb) => {
            if (!grouped[celeb.industry]) {
                grouped[celeb.industry] = [];
            }
            grouped[celeb.industry].push(celeb);
        });
        return grouped;
    };

    const celebrityByIndustry = groupCelebritiesByIndustry();
    const industryKeys = Object.keys(celebrityByIndustry);


    useEffect(() => {
        const interval = setInterval(() => {
            const nextIndex = (currentIndex + 1) % images.length;
            carouselRef.current?.scrollTo({ x: nextIndex * width, animated: true });
            setCurrentIndex(nextIndex);
        }, 3000);

        return () => clearInterval(interval);
    }, [currentIndex]);


    //request model logic
    const [incomingJoinRequest, setIncomingJoinRequest] = useState(null);
    const [modalVisible, setModalVisible] = useState(false);
    useEffect(() => {
        if (!socket) return;
        socket.on('join-request-received', handleJoinRequest);
        return () => {
            socket.off('join-request-received', handleJoinRequest);
        };
    }, [socket]);

    const handleJoinRequest = ({ fromUser }) => {
        console.log('📨 Join request received:', fromUser);
        if (modalVisible) return;
        setIncomingJoinRequest(fromUser);
        setModalVisible(true);
        // Auto-close modal after 60 seconds
        setTimeout(() => {
            setModalVisible(false);
            setIncomingJoinRequest(null);
        }, 30000);
    };


    const handleAccept = () => {
        if (!incomingJoinRequest?._id || !userdata?._id) {
            console.warn('Missing user IDs for connection');
            return;
        }

        console.log('Accepting join request from:', incomingJoinRequest._id, 'to:', userdata._id);

        socket.emit('accept-join-request', {
            fromUserId: incomingJoinRequest._id, // the user who sent the request
            toUserId: userdata._id,              // the current user (admin)
        });

        setModalVisible(false);
        setIncomingJoinRequest(null);
    };

    //handle movie play button 
    const Handleplaybutton = () => {
        if (connected === 'connected' && userRole === 'admin') {
            console.log('✅ Admin initiating playback');
            console.log(userRole, adminId, userdata._id, 'cc', connected)
            // Emit to backend to store and broadcast
            socket.emit('admin-play-movie', {
                connectionId,
                adminId: adminId,
                movie: {
                    id: "68e033998cd2ece5bd3e60c1",
                    title: "movie title",
                    videoUrl: 'movie url',
                },
            });

            // Navigate to Player screen
            {/** navigation.navigate('Player', {
                movieId: selectedMovie.id,
                title: selectedMovie.title,
                videoUrl: selectedMovie.videoUrl,
                isAdmin: true,
            });
             */}

        }
        else if (connected === 'connected' && userRole !== 'admin') {
            //console.log(userRole,adminId,userdata._id,'cc',connected)
            console.log('as of now you can not play video bcz you are connected without admin right');

            ToastAndroid.show('admin can only play!', ToastAndroid.SHORT);
        }
        else if (connected !== 'connected' && userRole !== 'admin') {
            //navigation.navigate('Player')
            console.log(connected, 'fff', userRole)
            console.log('play for this user only from center database');
            console.log('▶️ Playing locally');
            {/** navigation.navigate('Player', {
                movieId: selectedMovie.id,
                title: selectedMovie.title,
                videoUrl: selectedMovie.videoUrl,
                isAdmin: false,
            });
             */}
        }

    };


    const HorizontalSection = ({ title }) => {
        return (
            <View style={{ marginVertical: 10 }}>
                <Text style={styles.sectionTitle}>{title}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}
                    style={{ marginHorizontal: 7 }}>
                    {[...Array(5)].map((_, index) => (
                        <TouchableOpacity
                            onPress={() => navigation.navigate('Details')}
                            activeOpacity={0.8}
                            key={index}
                            style={[styles.card, { elevation: 10 }]}
                        >
                            <View style={styles.imageWrapper}>
                                <Image
                                    source={require('../assets/red-coat.jpg')}
                                    style={styles.cardImage}
                                    resizeMode="cover"
                                />

                                {/* Top-right Language Badge */}
                                <View style={styles.languageBadge}>
                                    <Text style={[styles.badgeText]}>Hindi</Text>
                                </View>

                                {/* Bottom-right Rating Badge */}
                                <View style={styles.ratingBadge}>
                                    <Text style={[styles.badgeText]}>⭐ 8.4</Text>
                                </View>
                            </View>
                        </TouchableOpacity>


                    ))}
                </ScrollView>
            </View>
        );
    };
    return (
        <LinearGradient
            pointerEvents="box-none"
            colors={['#24243e', '#2f4f4f', '#000000']} style={styles.container}>
            <StatusBar hidden={true} />
            <DropDownModal visible={showModal} onClose={() => setShowModal(false)} />


            {/* Animated Header */}
            <Animated.View
                style={[
                    styles.header,
                    {
                        backgroundColor: headerColor,
                    },
                ]}
            >
                <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setShowModal(!showModal)}
                    style={styles.appIconContainer}>
                    <Image
                        source={require('../assets/couple.png')} style={styles.appIcon} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.searchIconContainer}>
                    <Icon name="search-outline" size={24} color="#fff" />
                </TouchableOpacity>
            </Animated.View>

            {/* Main Content with ScrollView */}
            <ScrollView

                contentContainerStyle={styles.scrollViewContent}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: false }
                )}
                scrollEventThrottle={16}
            >

                {/* Auto-running Carousel with Gradient at the bottom */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => navigation.navigate('Details')}
                    style={{ height: height * 0.8, width: width }}>
                    <ScrollView
                        ref={carouselRef}
                        horizontal
                        pagingEnabled
                        showsHorizontalScrollIndicator={false}
                    >
                        {images.map((img, index) => (
                            <Image
                                key={index}
                                source={img}
                                style={{
                                    width: width,
                                    height: "100%",
                                    resizeMode: 'cover'
                                }}
                            />
                        ))}
                    </ScrollView>

                    {/* Optional gradient overlay */}
                    <LinearGradient
                        colors={['rgba(15, 15, 18, 0.5)', 'black']}
                        style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            height: 100,
                        }}
                    />
                    <View style={{
                        position: 'absolute',
                        bottom: height * 0.032,
                        left: width * 0.1,
                        right: width * 0.1,
                    }}>
                        <View style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}>
                            <Text style={{
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: 17,
                            }}>2023</Text>

                            <Text style={{
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: 17,
                            }}>fiction</Text>

                            <Text style={{
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: 17,
                            }}>2 h 34 m</Text>
                            <Text style={{
                                color: 'white',
                                fontWeight: 'bold',
                                fontSize: 17,
                            }}>Hindi</Text>
                        </View>

                        <View style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between', top: 15
                        }}>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('Details')}
                                activeOpacity={0.8}
                                style={{ paddingTop: 10, paddingStart: 10 }}
                            >
                                <Text style={{
                                    color: 'white',
                                    fontSize: 18,
                                    fontWeight: 'bold',
                                    textShadowColor: 'rgba(222, 34, 34, 0.4)',
                                    textShadowOffset: { width: 1, height: 1 },
                                    textShadowRadius: 2, fontStyle: 'italic'
                                }}>
                                    Details
                                </Text>

                            </TouchableOpacity>


                            <TouchableOpacity activeOpacity={0.8}
                                onPress={Handleplaybutton}
                            >
                                <LinearGradient
                                    colors={['white', '#f0f8ff']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 1 }}
                                    style={{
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
                                    }}
                                >
                                    <Icon name="play" size={24} color="blue" style={{ marginRight: 2 }} />
                                    <Text style={{
                                        color: 'blue',
                                        fontSize: 18,
                                        fontWeight: 'bold',
                                        textShadowColor: 'rgba(222, 34, 34, 0.4)',
                                        textShadowOffset: { width: 1, height: 1 },
                                        textShadowRadius: 2,
                                    }}>
                                        Play
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setAddtolist(!addtolist)}
                                activeOpacity={0.8}
                                style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.4.5)',
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    paddingVertical: 10,
                                    paddingHorizontal: 8,
                                    borderRadius: 8,
                                    shadowColor: '#000',
                                    shadowOffset: { width: 0, height: 6 },
                                    shadowOpacity: 0.3,
                                    shadowRadius: 8,
                                    elevation: 10,

                                }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    {addtolist ? (
                                        <>
                                            <Icon
                                                name="checkmark-done"
                                                size={24}
                                                color="#32cd32"
                                                style={{ marginRight: 5 }}
                                            />
                                            <Text
                                                style={{
                                                    color: '#32cd32',
                                                    fontSize: 18,
                                                    fontWeight: 'bold',
                                                    textShadowColor: 'rgba(222, 34, 34, 0.4)',
                                                    textShadowOffset: { width: 1, height: 1 },
                                                    textShadowRadius: 2,
                                                    fontStyle: 'italic',
                                                }}
                                            >
                                                Added
                                            </Text>
                                        </>
                                    ) : (
                                        <>
                                            <Icon
                                                name="add-circle-outline"
                                                size={24}
                                                color="white"
                                                style={{ marginRight: 5 }}
                                            />
                                            <Text
                                                style={{
                                                    color: 'white',
                                                    fontSize: 18,
                                                    fontWeight: 'bold',
                                                    textShadowColor: 'rgba(222, 34, 34, 0.4)',
                                                    textShadowOffset: { width: 1, height: 1 },
                                                    textShadowRadius: 2,
                                                    fontStyle: 'italic',
                                                }}
                                            >
                                                MyList
                                            </Text>
                                        </>
                                    )}
                                </View>


                            </TouchableOpacity>
                        </View>

                    </View>

                </TouchableOpacity>

                //joining model





                {/* Other content goes here */}
                <ScrollView contentContainerStyle={{ paddingBottom: 20, paddingTop: 15 }}>
                    {(() => {
                        const blocks = [];
                        let genreIndex = 0;
                        let industryIndex = 0;

                        while (genreIndex < categories.length || industryIndex < industryKeys.length) {
                            // Show 2 or 3 genres
                            if (genreIndex < categories.length) {
                                const genreBatchSize = genreIndex % 4 === 0 ? 3 : 2;
                                const genreBatch = categories.slice(genreIndex, genreIndex + genreBatchSize);

                                genreBatch.forEach((genre, i) => {
                                    blocks.push(<HorizontalSection key={`genre-${genreIndex + i}`} title={genre} />);
                                });

                                genreIndex += genreBatchSize;
                            }

                            // Show next industry celeb group
                            if (industryIndex < industryKeys.length) {
                                const currentIndustry = industryKeys[industryIndex];
                                const celebGroup = celebrityByIndustry[currentIndustry];

                                if (celebGroup && celebGroup.length > 0) {
                                    blocks.push(
                                        <View key={`celeb-${industryIndex}`} style={styles.celebrityBlock}>
                                            <Text style={styles.sectionTitle}>
                                                {currentIndustry.charAt(0).toUpperCase() + currentIndustry.slice(1)} Icons
                                            </Text>
                                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                                {celebGroup.map((celeb, i) => {
                                                    return (
                                                        <View key={i} style={styles.celebrityCard}>
                                                            <Image source={require('../assets/red-coat.jpg')} style={styles.celebrityImageSmall} />
                                                            <Text style={styles.celebrityName}>{celeb.name}</Text>
                                                            <Text style={styles.celebrityRole}>{celeb.role}</Text>
                                                        </View>
                                                    );
                                                })}

                                            </ScrollView>
                                        </View>
                                    );
                                }

                                industryIndex++;
                            }
                        }

                        return blocks; // ✅ THIS LINE IS ESSENTIAL
                    })()}
                </ScrollView>

            </ScrollView>

            <Modal
                visible={modalVisible && !!incomingJoinRequest}
                transparent={true}
                animationType="slide"
                onRequestClose={() => {
                    setModalVisible(false);
                    setIncomingJoinRequest(null);
                }}
            >
                <View style={styles.bottomModalContainer}>
                    <View style={styles.bottomModal}>
                        <View style={{
                            flexDirection: 'row', alignItems: 'center',
                            justifyContent: 'center', paddingVertical: 10
                        }}>
                            <Icon
                                name="person-circle-outline"
                                size={40}
                                color="#333"
                                style={[styles.modalIcon, { paddingEnd: 8 }]}
                            />
                            <Text style={styles.modalUsername}>{incomingJoinRequest?.username}</Text>
                        </View>

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                activeOpacity={0.9}
                                style={styles.acceptBtn}
                                onPress={handleAccept}
                            >
                                <Text style={styles.btnText}>Accept</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                activeOpacity={0.9}
                                style={styles.rejectBtn}
                                onPress={() => {
                                    console.log('Decline pressed');
                                    setModalVisible(false);
                                    setIncomingJoinRequest(null);
                                }}
                            >
                                <Text style={styles.btnText}>Decline</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={{
                            position: 'absolute',
                            top: 2,
                            right: 2,
                            zIndex: 10,
                            backgroundColor: 'rgba(219, 229, 240, 0.41)',
                            borderRadius: 15
                        }}>
                            <TouchableOpacity
                                onPress={() => {
                                    console.log('Close pressed');
                                    setModalVisible(false);
                                    setIncomingJoinRequest(null);
                                }}
                            >
                                <Icon name="close" size={26} color="#0c0c0cff" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>



        </LinearGradient >
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },

    bottomModalContainer: {
        position: 'absolute',
        bottom: height * 0.08,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 9999,
    },
    bottomModal: {
        backgroundColor: '#09586dff',
        borderRadius: 12,
        padding: 10,
        width: '70%',
        elevation: 10,
        shadowColor: '#079855ff',
        shadowOpacity: 0.2,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 2 },
    },
    modalUsername: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 10, color: 'white'
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-around',
    },
    acceptBtn: {
        backgroundColor: '#F44336',
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    rejectBtn: {
        backgroundColor: '#4CAF50',
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 8,
    },
    btnText: {
        color: '#fff',
        fontWeight: 'bold',
    },



    celebrityBlock: {
        marginVertical: 15,
        marginHorizontal: 7
    },

    celebrityCard: {
        width: width * 0.4,

        alignItems: 'center', marginHorizontal: 3
    },

    celebrityImageSmall: {
        width: '100%',
        height: width * 0.5,
        borderRadius: 12,
        resizeMode: 'cover',
    },


    celebrityName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 6,
    },

    celebrityRole: {
        fontSize: 13,
        color: '#ccc',
    }
    ,
    imageWrapper: {
        width: '100%',
        height: '100%',
        position: 'relative',
        borderRadius: 10,
        overflow: 'hidden',
    },

    cardImage: {
        width: '100%',
        height: '100%',
    },

    languageBadge: {
        position: 'absolute',
        top: 0,
        right: 2,
        backgroundColor: 'rgba(255, 255, 255, 0.4)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },

    ratingBadge: {
        position: 'absolute',
        bottom: 1,
        right: 1,
        backgroundColor: 'rgba(237, 230, 230, 0.5)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },

    badgeText: {
        color: 'yellow',
        fontSize: 12,
        fontWeight: 'bold',
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
        paddingTop: 10,
        paddingBottom: 5,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 2,
    },
    appIconContainer: {
        width: width * 0.11,
        height: height * 0.055,
        borderWidth: 1,
        borderRadius: 50,
        borderColor: 'red',
        elevation: 10
    },
    appIcon: {
        height: '100%',
        width: '100%',
        borderRadius: 50,
    },
    searchIconContainer: {
        padding: 5,
    },
    scrollViewContent: {
        flexGrow: 1,
    },
    placeholderBlock: {
        height: 300,
        marginHorizontal: 15,
        marginTop: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        color: '#fff',
        fontSize: 18,
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '600',
        marginLeft: 15,
        marginBottom: 8,
    },
    card: {
        width: width * 0.34,
        height: height * 0.24,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 10,
        marginHorizontal: 3,
        overflow: 'hidden',
    },
});

export default AppScreen;