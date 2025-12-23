import React, { useRef, useEffect, useState, useContext, useId, use } from 'react';
import {
    Animated,
    Dimensions,
    StyleSheet,
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Modal,
    TextInput, Image,
    Alert, ToastAndroid
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { AuthContext } from '../Context/AuthContext';
import io from 'socket.io-client';
import debounce from 'lodash.debounce';
import { RTCPeerConnection, mediaDevices, RTCView } from 'react-native-webrtc';
import socket from '../Services/socket';

//const socket = io('http://10.20.142.200:3000');

const { height, width } = Dimensions.get('window');
const MODAL_HEIGHT = height * 0.33;

const DropDownModal = ({ visible, onClose }) => {
    const navigation = useNavigation();
    const slideAnim = useRef(new Animated.Value(-MODAL_HEIGHT)).current;

    const [showRequestsOnly, setShowRequestsOnly] = useState(false);

    const { userdata, isLoggedIn, setIsLoggedIn, logout, userRole, setUserRole, setConnected } = useContext(AuthContext)

    const [incomingRequests, setIncomingRequests] = useState([]);
    const [allFriends, setAllFriends] = useState([]);
    const incomingIdsRef = useRef(new Set());

    useEffect(() => {
        socket.on('connect', () => {
            console.log('✅ Socket connected:', socket.id);
        });
        socket.on('disconnect', () => {
            console.warn('⚠️ Socket disconnected');
        });
        return () => {
            socket.off('connect');
            socket.off('disconnect');
        };
    }, []);

   

    const [connectedUsers, setConnectedUsers] = useState([]);
    const peerConnections = useRef({});
    const [remoteAudioStreams, setRemoteAudioStreams] = useState({});
    const localStreams = useRef({});


    useEffect(() => {
        if (!userdata?._id) return;

        // Request microphone permission (Android only)
        const requestPermissions = async () => {
            if (Platform.OS === 'android') {
                await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
            }
        };
        requestPermissions();
        // Ensure socket is connected
        if (!socket.connected) {
            socket.connect();
        }
        socket.on('connection-established', async ({ fromUserId, toUserId }) => {
            const newConnection = fromUserId === userdata._id ? toUserId : fromUserId;
            setConnectedUsers((prev) => (
                prev.includes(newConnection) ? prev : [...prev, newConnection]
            ));
            if (!peerConnections.current[newConnection]) {
                await startAudioSession(newConnection);
            }
        });

        // Register user with backend
        socket.emit('register', userdata._id);
        // Handle online/offline friend status
        const handleFriendsStatus = ({ online, offline }) => {
            const combined = [
                ...online.map(friend => ({ ...friend, status: 'online' })),
                ...offline.map(friend => ({ ...friend, status: 'offline' })),
            ];
            setAllFriends(combined);
        };

        // Handle incoming friend requests
        const handleFriendRequest = ({ fromUser }) => {
            if (incomingIdsRef.current.has(fromUser._id)) return;
            incomingIdsRef.current.add(fromUser._id);
            console.log('📨 New friend request received:', fromUser);
            setIncomingRequests(prev => [...prev, fromUser]);
        };
        // Attach listeners
        socket.on('friends-status', handleFriendsStatus);
        socket.on('friend-request-received', handleFriendRequest);

        //audiod
        socket.on('offer', async ({ fromUserId, offer }) => {
            console.log('offer', offer)
            const stream = await mediaDevices.getUserMedia({ audio: true });
            const peer = new RTCPeerConnection({
                iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
            });

            stream.getTracks().forEach(track => peer.addTrack(track, stream));

            peer.onicecandidate = (event) => {
                console.log('Sending ICE candidate:', event.candidate);
                if (event.candidate) {
                    socket.emit('ice-candidate', {
                        toUserId: fromUserId,
                        candidate: event.candidate,
                    });
                }
            };
            peer.ontrack = (event) => {
                console.log('Remote stream received:', event.streams[0]);
                const remoteStream = event.streams[0];
                setRemoteAudioStreams(prev => ({
                    ...prev,
                    [fromUserId]: remoteStream,
                }));
            };


            peerConnections.current[fromUserId] = peer;
            await peer.setRemoteDescription(offer);
            const answer = await peer.createAnswer();
            await peer.setLocalDescription(answer);

            socket.emit('answer', {
                toUserId: fromUserId,
                answer,
            });
        });

        socket.on('answer', async ({ fromUserId, answer }) => {
            const peer = peerConnections.current[fromUserId];
            if (peer) {
                await peer.setRemoteDescription(answer);
            }
        });

        socket.on('ice-candidate', async ({ fromUserId, candidate }) => {
            console.log('Received ICE candidate:', candidate);
            const peer = peerConnections.current[fromUserId];
            if (peer) {
                await peer.addIceCandidate(candidate);
            }
        });

        // Cleanup on unmount or user change
        return () => {
            // Stop all local audio tracks
            Object.values(localStreams.current).forEach(stream => {
                stream.getTracks().forEach(track => track.stop());
            });
            localStreams.current = {};
            // Close all peer connections
            Object.values(peerConnections.current).forEach(peer => {
                peer.close();
            });
            peerConnections.current = {};
            // Clear remote audio streams
            setRemoteAudioStreams({});

            socket.off('friends-status', handleFriendsStatus);
            socket.off('friend-request-received', handleFriendRequest);
            socket.off('connection-established');
            socket.off('offer');
            socket.off('answer');
            socket.off('ice-candidate');
        };
    }, [userdata?._id]);

    //audio session
    const startAudioSession = async (remoteUserId) => {
        console.log('Offer sent to:', remoteUserId);
        const stream = await mediaDevices.getUserMedia({ audio: true });
        localStreams.current[remoteUserId] = stream;
        const peer = new RTCPeerConnection({
            iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
        });

        stream.getTracks().forEach(track => peer.addTrack(track, stream));
        peer.onicecandidate = (event) => {
            if (event.candidate) {
                socket.emit('ice-candidate', {
                    toUserId: remoteUserId,
                    candidate: event.candidate,
                });
            }
        };

        peer.ontrack = (event) => {
            const remoteStream = event.streams[0];
            setRemoteAudioStreams(prev => ({
                ...prev,
                [remoteUserId]: remoteStream,
            }));
        };

        peerConnections.current[remoteUserId] = peer;

        const offer = await peer.createOffer();
        await peer.setLocalDescription(offer);

        socket.emit('offer', {
            toUserId: remoteUserId,
            offer,
        });
    };

    const handleAcceptRequest = (user) => {
        const fromUserId = user._id;
        const toUserId = userdata._id;

        if (!fromUserId || !toUserId) {
            console.warn('Missing sender or receiver ID');
            return;
        }
        socket.emit('accept-friend-request', { fromUserId, toUserId });
        // Remove from incomingRequests
        setIncomingRequests(prev => prev.filter(req => req._id !== fromUserId));
        incomingIdsRef.current.delete(fromUserId);
        // Remove from sentRequests if mutual
        setSentRequests(prev => prev.filter(id => id !== fromUserId));
        // Add to allFriends
        const isOnline = allFriends.some(friend => friend._id === fromUserId && friend.status === 'online');
        setAllFriends(prev => [...prev, { ...user, status: isOnline ? 'online' : 'offline' }]);
        if (incomingRequests.length === 1) {
            setShowRequestsOnly(false);
        }

        console.log(`✅ Accepted friend request from ${fromUserId}`);
    };

    const [showSearchInput, setShowSearchInput] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searchError, setSearchError] = useState()

    useEffect(() => {
        Animated.timing(slideAnim, {
            toValue: visible ? 0 : -MODAL_HEIGHT,
            duration: 300,
            useNativeDriver: true,
        }).start();
    }, [visible]);

    const handleAddUser = () => {
        setShowSearchInput(true);
    };

    const searchUsers = async (query) => {
        if (!query) return setSearchResults([]);
        try {
            const res = await fetch(`http://10.20.142.200:3000/api/users/searchusers?query=${query}&exclude=${userdata.username}`);
            const data = await res.json();
            if (Array.isArray(data)) {
                setSearchResults(data);
                //console.log(data, 'sds')
            } else {
                //console.warn('API returned error:', data.error);
                setSearchResults([]); // fallback to empty array
                setSearchError(data.error); // optional: show error message
            }
        } catch (err) {
            //console.error('Search failed:', err.message);
            setSearchResults([]);
            setSearchError('Server error. Please try again.');
        }
    };

    const handleRejectRequest = (user) => {
        // Emit to backend to delete the request
        socket.emit('reject-friend-request', {
            fromUserId: user._id,
            toUserId: userdata._id,
        });
        // Remove from incomingRequests
        setIncomingRequests(prev => prev.filter(req => req._id !== user._id));
        // Optional: remove from incomingIdsRef
        incomingIdsRef.current.delete(user._id);
        if (incomingRequests.length === 0) {
            setShowRequestsOnly(false)
        }
    };

    const [sentRequests, setSentRequests] = useState([]);
    const [alreadyReceived, setalreadyReceived] = useState([])

    //console.log(userdata,'ssss')
    const sendFriendRequest = (toUserId) => {
        const fromUserId = userdata._id;
        console.log(userdata,'ssss')
        if (!fromUserId || !toUserId) {
            console.warn('Missing sender or receiver ID');
            return;
        }
        const alreadySent = sentRequests.includes(toUserId);
        const alreadyReceived = incomingRequests.some(req => req._id === toUserId);

        if (alreadySent || alreadyReceived) {
            console.warn('Request already exists in either direction');
            Alert.alert('Already received or sent')
            return;
        }
        socket.emit('send-friend-request', {
            fromUserId,
            toUserId,
        });

        // Update local state to reflect sent request
        setSentRequests(prev => [...prev, toUserId]);
    };

    const withdrawFriendRequest = (toUserId) => {
        const fromUserId = userdata._id;
        if (!fromUserId || !toUserId) {
            console.warn('Missing sender or receiver ID');
            return;
        }
        // Emit a unified event to remove the request from both sides
        socket.emit('withdraw-friend-request', { fromUserId, toUserId });
        // Remove from sentRequests (your outgoing requests)
        setSentRequests(prev => prev.filter(id => id !== toUserId));
        // Remove from incomingRequests (in case the other user also sent one)
        setIncomingRequests(prev => prev.filter(req => req._id !== toUserId));
        // Optional: clean up any refs or flags
        incomingIdsRef.current.delete(toUserId);
        console.log(`❌ Friend request between ${fromUserId} and ${toUserId} withdrawn from both sides`);
    };


    const loginOptions = [
        { label: 'Facebook', icon: 'logo-facebook', color: '#3b5998' },
        { label: 'Google', icon: 'logo-google', color: '#DB4437' },
        { label: 'Mobile', icon: 'call-outline', color: '#4CAF50' },
    ];


    const sendJoinRequest = (toUserId) => {
        const fromUserId = userdata._id;
        if (!socket?.connected) {
            console.warn('Socket not connected');
            return;
        }
        if (!fromUserId || !toUserId) {
            console.warn('Missing sender or receiver ID');
            return;
        }
        socket.emit('send-join-request', {
            fromUserId,
            toUserId,
        });
        console.log(`🔗 Join request  from ${fromUserId} to ${toUserId}`);
    };

    const [soundStates, setSoundStates] = useState({});


    const toggleSound = (userId) => {
        setSoundStates((prev) => {
            const newState = !prev[userId];
            const stream = localStreams.current?.[userId]; // Access the user's local strea

            if (stream) {
                stream.getAudioTracks().forEach(track => {
                    track.enabled = newState; // true = unmuted, false = muted
                });
            }
            if (!newState) {
                console.log('listed'); // muted
            }
            return {
                ...prev,
                [userId]: newState,
            };
        });
    };

    useEffect(() => {
        if (!socket) return;
        socket.on('connection-terminated', ({ fromUserId }) => {
            console.log('Received termination from:', fromUserId);
            cancelConnection(fromUserId); // ✅ This cleans up everything
        });
        return () => {
            socket.off('connection-terminated');
        };
    }, [socket]);

    const isSoundOn = (userId) => soundStates[userId] ?? true;
    let isCancelling = false;

    const cancelConnection = (userId) => {

        if (isCancelling) return;
        isCancelling = true;

        if (!connectedUsers.includes(userId)) {
            console.log(`Already disconnected from ${userId}, skipping cancel.`);
            return;
        }
        // Remove from connectedUsers, stop audio, update backend, etc.
        //console.log('Canceling connection with:', userId);
        // 1. Remove from connectedUsers
        setConnectedUsers((prev) => prev.filter(id => id !== userId));

        // 2. Stop audio stream
        const stream = localStreams.current?.[userId];
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            delete localStreams.current[userId];
        }
        // 3. Close peer connection
        const peer = peerConnections[userId];
        if (peer) {
            peer.close();
            delete peerConnections[userId];
        }
        // 4. Notify backend or other user via socket
        socket.emit('terminate-connection', { toUserId: userId });
        // 5. Optionally update sound state
        setSoundStates((prev) => {
            const updated = { ...prev };
            delete updated[userId];
            return updated;
        });
        // ✅ Reset user role
        setUserRole(null);
        setConnected(null);
        // 6. Optionally show feedback
        ToastAndroid.show(`Connection with ${userId} terminated`, ToastAndroid.SHORT);
        // Reset guard after short delay
        setTimeout(() => {
            isCancelling = false;
        }, 1000);
    };

    return (
        <Modal visible={visible} transparent animationType="none">
            <View style={styles.overlay}>
                {Object.entries(remoteAudioStreams).map(([userId, stream]) => (
                    <RTCView
                        key={userId}
                        streamURL={stream.toURL()}
                        style={{ width: 0, height: 0 }} // invisible but active
                    />
                ))}
                <Animated.View style={[styles.modal, { transform: [{ translateY: slideAnim }] }]}>

                    {isLoggedIn ? (
                        <>
                            {showSearchInput ? (
                                <View style={styles.searchContainer}>
                                    <View style={styles.searchRow}>
                                        <TextInput
                                            style={styles.searchInput}
                                            placeholder="Search by ID or name"
                                            placeholderTextColor="#aaa"
                                            value={searchQuery}
                                            onChangeText={(text) => {
                                                setSearchQuery(text);
                                                searchUsers(text); // debounced call
                                            }}
                                        />
                                        <TouchableOpacity style={styles.searchButton} onPress={searchUsers}>
                                            <Icon name="search-outline" size={20} color="#fff" />
                                        </TouchableOpacity>

                                        <TouchableOpacity style={styles.closeButton} onPress={() => setShowSearchInput(false)}>
                                            <Icon name="close-circle-outline" size={30} color="#fff" />
                                        </TouchableOpacity>
                                    </View>

                                    <ScrollView style={styles.searchResults}>
                                        {searchResults && searchResults.length > 0 ? (
                                            searchResults.map((user, index) => {
                                                const isAlreadyFriend = allFriends.some(friend => friend._id === user._id);
                                                const hasSentRequest = sentRequests.includes(user._id);
                                                return (
                                                    <View key={user._id || index} style={styles.userRow}>
                                                        <View style={styles.userInfoCompact}>
                                                            <Icon name="person-circle-outline" size={35} color="#fff" style={styles.userIcon} />
                                                            <Text style={styles.userName}>{user.username}</Text>
                                                        </View>

                                                        {isAlreadyFriend ? (
                                                            <Text style={styles.connectedText}>Already Connected</Text>
                                                        ) : hasSentRequest ? (
                                                            <TouchableOpacity
                                                                style={styles.withdrawButton}
                                                                onPress={() => withdrawFriendRequest(user._id)}
                                                            >
                                                                <Text style={styles.withdrawText}>Withdraw Request</Text>
                                                            </TouchableOpacity>
                                                        ) : (
                                                            <TouchableOpacity
                                                                style={styles.requestButtonCompact}
                                                                onPress={() => sendFriendRequest(user._id)}
                                                            >
                                                                <Text style={styles.requestText}>Send Request</Text>
                                                            </TouchableOpacity>
                                                        )}
                                                    </View>
                                                );
                                            })
                                        ) : (
                                            <Text style={{
                                                paddingStart: width * 0.3,
                                                paddingTop: MODAL_HEIGHT * 0.3,
                                                fontSize: 20,
                                                color: 'white',
                                            }}>
                                                {searchError}
                                            </Text>
                                        )}


                                    </ScrollView>

                                </View>
                            ) : (
                                <>
                                    <View style={styles.container}>


                                        {/* Top section showing logged-in user ID */}
                                        <View style={styles.loggedInUser}>

                                            <View style={styles.leftSection}>
                                                <Icon name="person-circle" size={35} style={styles.loggedInAvatar} />
                                                <Text style={styles.loggedInText}>{userdata.username}</Text>
                                            </View>
                                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>


                                                <TouchableOpacity style={styles.logoutButton} onPress={handleAddUser}>
                                                    <Icon name="add-circle" size={32} color="#ff4d4d" />
                                                </TouchableOpacity>

                                                <View style={{ position: 'relative', marginHorizontal: 15 }}>
                                                    <TouchableOpacity style={styles.logoutButton} onPress={() => setShowRequestsOnly(true)}>
                                                        <Icon name="notifications-circle-outline" size={32} color="white" />
                                                    </TouchableOpacity>
                                                    {incomingRequests.length > 0 && (
                                                        <View style={styles.badge}>
                                                            <Text style={styles.badgeText}>{incomingRequests.length}</Text>
                                                        </View>
                                                    )}
                                                </View>
                                                <TouchableOpacity style={styles.logoutButton} onPress={logout}>
                                                    <Icon name="log-out-outline" size={32} color="#ff4d4d" />
                                                </TouchableOpacity>
                                            </View>
                                        </View>



                                        {/* Scrollable user list */}
                                        <ScrollView
                                            style={styles.userList}
                                            contentContainerStyle={{ paddingBottom: 10 }}
                                            keyboardShouldPersistTaps="handled"
                                            nestedScrollEnabled={true}
                                        >


                                            {showRequestsOnly ? (
                                                <>
                                                    {incomingRequests.length > 0 ? (
                                                        <ScrollView style={[styles.userList, { marginTop: 40 }]}>
                                                            {incomingRequests.map((user, index) => (
                                                                <View key={user._id} style={styles.userCard}>
                                                                    <View style={styles.userInfo}>
                                                                        <Icon name="person-circle-outline" size={30} style={styles.avatar} />
                                                                        <View style={styles.userTextBlock}>
                                                                            <Text style={styles.userItem}>{user.username}</Text>
                                                                            <Text style={styles.status}>Pending</Text>
                                                                        </View>
                                                                    </View>

                                                                    <View style={{ flexDirection: 'row' }}>
                                                                        <TouchableOpacity
                                                                            style={[styles.requestButton, { backgroundColor: '#4CAF50', marginEnd: 8 }]}
                                                                            onPress={() => handleAcceptRequest(user)}
                                                                        >
                                                                            <Text style={styles.requestText}>Accept</Text>
                                                                        </TouchableOpacity>

                                                                        <TouchableOpacity
                                                                            style={[styles.requestButton, { backgroundColor: '#999' }]}
                                                                            onPress={() => handleRejectRequest(user)}
                                                                        >
                                                                            <Text style={styles.requestText}>Reject</Text>
                                                                        </TouchableOpacity>
                                                                    </View>
                                                                </View>
                                                            ))}
                                                        </ScrollView>
                                                    ) : (
                                                        <View style={{ marginTop: 10, alignItems: 'center', justifyContent: 'center' }}>
                                                            <Text style={{ color: '#ccc', fontSize: 16 }}>No pending requests</Text>
                                                        </View>
                                                    )}
                                                    <TouchableOpacity
                                                        style={[
                                                            incomingRequests.length === 0 && { alignSelf: 'center', marginTop: 10 },
                                                            incomingRequests.length > 0 && { marginTop: 20 }
                                                        ]}
                                                        onPress={() => setShowRequestsOnly(false)}
                                                    >
                                                        <Icon name='chevron-back-circle-sharp' size={45} color={'white'} />
                                                    </TouchableOpacity>
                                                </>
                                            ) : (
                                                allFriends.map((user, index) => {
                                                    const isOnline = user.status === 'online';
                                                    return (
                                                        <View key={user._id} style={styles.userCard}>
                                                            <View style={styles.userInfo}>
                                                                <Icon name="person" size={30} style={styles.avatar} />
                                                                <View style={styles.userTextBlock}>
                                                                    <Text style={styles.userItem}>{user.username}</Text>
                                                                    <Text style={[styles.status, { color: isOnline ? '#4CAF50' : '#999' }]}>
                                                                        {isOnline ? 'Online' : 'Offline'}
                                                                    </Text>
                                                                </View>
                                                            </View>

                                                            {connectedUsers.includes(user._id) ? (
                                                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                                    {/* Cancel Connection Icon */}
                                                                    <TouchableOpacity
                                                                        style={[{
                                                                            padding: 4,
                                                                            borderRadius: 20,
                                                                            backgroundColor: 'white',
                                                                        }, { marginRight: 15 }]}
                                                                        onPress={() => cancelConnection(user._id)}
                                                                    >
                                                                        <Icon name="exit" size={24} color="#f44336" />
                                                                    </TouchableOpacity>

                                                                    {/* Sound Toggle Icon */}
                                                                    <TouchableOpacity
                                                                        style={styles.soundToggle}
                                                                        onPress={() => toggleSound(user._id)}
                                                                    >
                                                                        <Icon
                                                                            name={isSoundOn(user._id) ? 'volume-high' : 'volume-mute'}
                                                                            size={20}
                                                                            color={isSoundOn(user._id) ? '#4CAF50' : '#f44336'}
                                                                        />
                                                                    </TouchableOpacity>
                                                                </View>

                                                            ) : (
                                                                <TouchableOpacity
                                                                    style={[styles.requestButton, { backgroundColor: isOnline ? '#e50914' : '#555' }]}
                                                                    disabled={!isOnline}
                                                                    onPress={() => sendJoinRequest(user._id)}
                                                                >
                                                                    <Text style={styles.requestText}>Join</Text>
                                                                </TouchableOpacity>
                                                            )}

                                                        </View>
                                                    );
                                                })
                                            )}

                                        </ScrollView>
                                    </View>
                                </>
                            )}
                        </>
                    ) : (
                        <View style={styles.loginContainer}>
                            <Text style={styles.loginText}>Login to connect with others:</Text>
                            <View style={styles.loginRow}>
                                {loginOptions.map(({ label, icon, color }, i) => (
                                    <TouchableOpacity
                                        key={i}
                                        activeOpacity={0.7}
                                        style={[styles.loginBox, { backgroundColor: color }]}
                                        onPress={() => navigation.navigate('Login', { provider: label })}
                                    >
                                        <Icon name={icon} size={28} color="#fff" style={styles.loginIcon} />
                                        <Text style={styles.loginLabel}>{label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}
                    <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
                        <Text style={styles.cancelText}>✖ Cancel</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </Modal>
    );
};
const styles = StyleSheet.create({
    soundToggle: {
        padding: 7,
        borderRadius: 20,
        backgroundColor: '#e0f7fa',
        alignItems: 'center',
        justifyContent: 'center',
    },
    acceptBtn: {
        backgroundColor: '#4CAF50',
        padding: 10,
        borderRadius: 5,
        flex: 1,
        marginRight: 5,
    },
    rejectBtn: {
        backgroundColor: '#F44336',
        padding: 10,
        borderRadius: 5,
        flex: 1,
        marginLeft: 5,
    },
    btnText: {
        color: '#fff',
        textAlign: 'center',
        fontWeight: 'bold',
    },

    withdrawButton: {
        backgroundColor: '#555',
        padding: 10,
        borderRadius: 8,
    },
    withdrawText: {
        color: '#ccc',
        fontWeight: 'bold',
    },

    connectedText: {
        color: 'gray',
        fontStyle: 'italic',
        marginTop: 5,
    }
    ,
    badge: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: 'red',
        borderRadius: 10,
        paddingHorizontal: 5,
        paddingVertical: 1,
        minWidth: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },

    badgeText: {
        color: 'white',
        fontSize: 10,
        fontWeight: 'bold',
    }
    ,
    loggedInUser: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: '#222',
    },

    loggedInUser: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        backgroundColor: '#222',
    },

    leftSection: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    loggedInAvatar: {
        marginRight: 8,
        color: '#fff',
    },

    loggedInText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '500',
    },

    logoutButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    logoutText: {
        color: '#ff4d4d',
        fontSize: 16,
        marginLeft: 6,
        fontWeight: '600',
    }
    ,
    searchResults: {
        maxHeight: MODAL_HEIGHT * 0.64,
        marginTop: 5,
    },
    userRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#2f4f4f',
        borderRadius: 10,
        paddingVertical: 5,
        paddingHorizontal: 12,
        marginVertical: 2,
    },
    userInfoCompact: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    userIcon: {
        marginRight: 10,
    },
    userName: {
        color: '#fff',
        fontSize: 15,
        fontWeight: 'bold',
    },
    requestButtonCompact: {
        backgroundColor: '#05ca36ff',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 6,
    },
    requestText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: 'bold',
    },

    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#333',
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 0,
        marginVertical: 2,
        elevation: 4,
    },
    searchInput: {
        flex: 1,
        color: '#fff',
        fontSize: 14,
        paddingVertical: 6,
        paddingHorizontal: 10,
    },
    searchButton: {
        padding: 8,
        backgroundColor: '#e50914',
        borderRadius: 6,
        marginLeft: 6, margin: 3
    },
    searchButtonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    closeButton: {
        padding: 6,
        marginLeft: 6,
    },

    overlay: {
        flex: 1,
        justifyContent: 'flex-start',
        backgroundColor: 'transparent',
    },
    modal: {
        height: MODAL_HEIGHT,
        backgroundColor: '#222',
        padding: 10,
        borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20,
        elevation: 10,
    },
    modalText: { color: '#fff', fontSize: 16, marginBottom: 8 },

    userList: { maxHeight: MODAL_HEIGHT * 0.65 },
    userCard: {
        backgroundColor: '#2f4f4f',
        borderRadius: 10,
        padding: 10,
        marginVertical: 3,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 30,
        height: 30,
        borderRadius: 15,
        marginRight: 10,
    },
    userTextBlock: {
        justifyContent: 'center',
    },
    userItem: {
        color: '#fff',
        fontSize: 15,
        fontWeight: 'bold',
    },
    status: {
        fontSize: 12,
        marginTop: 2,
    },
    requestButton: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 6,
        justifyContent: "center",
        alignItems: 'center'
    },
    requestText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: 'bold',
    },
    addButton: {
        backgroundColor: '#e50914',
        padding: 8,
        borderRadius: 6,
        marginTop: 0,
        alignSelf: 'center',
    },
    addButtonText: { color: '#fff', fontWeight: 'bold' },

    loginContainer: { marginTop: MODAL_HEIGHT * 0.08 },
    loginText: {
        color: '#fff',
        marginBottom: 6,
        textAlign: 'center',
        fontSize: 18,
        fontWeight: 'bold'
    },
    loginRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginTop: 30,
        paddingHorizontal: 10,
    },
    loginBox: {
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 16,
        alignItems: 'center',
        width: width * 0.25,
        elevation: 6,
    },
    loginIcon: {
        marginBottom: 6,
    },
    loginLabel: {
        color: '#fff',
        fontSize: 13,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    cancelButton: {
        position: 'absolute',
        bottom: 6,
        right: 10,
        paddingVertical: 6,
        paddingHorizontal: 12,
        backgroundColor: '#fff',
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        elevation: 4,
    }
})

export default DropDownModal;