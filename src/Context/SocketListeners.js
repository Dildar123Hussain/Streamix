import { useEffect, useContext } from 'react';
import { useNavigation } from '@react-navigation/native';
import { AuthContext } from './AuthContext';
import socket from '../Services/socket';

const SocketListeners = () => {
    const navigation = useNavigation();
    const { userRole, setUserRole, setAdminId, setConnected, setConnectionId, userdata } = useContext(AuthContext);

    useEffect(() => {
        if (!socket) return;
        const handleStartMovie = ({ movie, timestamp, isPlaying }) => {
            console.log(userRole, movie, 'end');
            {/** if (userRole !== 'admin') {
                navigation.navigate('Player', {
                    movieId: movie.id,
                    title: movie.title,
                    videoUrl: movie.videoUrl,
                    isAdmin: false,
                    timestamp,
                    isPlaying,
                });
                
            } */}
        };

        const handleConnectionEstablished = ({ fromUserId, toUserId, status, adminId, connectionId }) => {
            console.log('📦 Incoming connection payload:', { fromUserId, toUserId, status, adminId, connectionId });
            const currentUserId = userdata?._id;
            const role = currentUserId === adminId ? 'admin' : 'end';
            setUserRole(role);
            setAdminId(adminId);
            setConnected(status);
            setConnectionId(connectionId);

            console.log('✅ Connection established:', { fromUserId, toUserId, role, connectionId });
        };

        socket.on('start-movie', handleStartMovie);
        socket.on('connection-established', handleConnectionEstablished);

        return () => {
            socket.off('start-movie', handleStartMovie);
            socket.off('connection-established', handleConnectionEstablished);
        };
    }, [userRole, userdata]);

    return null;
};

export default SocketListeners;
