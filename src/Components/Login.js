import React, { useState, useEffect, useContext } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    TextInput, Image, ActivityIndicator,
    Platform, Alert, Keyboard, TouchableWithoutFeedback, Dimensions
} from 'react-native';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerUser, verifyOtp, saveProfile } from '../Services/userService';
import { AuthContext } from '../Context/AuthContext';


const { width, height } = Dimensions.get('window')

const Login = () => {
    const navigation = useNavigation();
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState('');
    const [resendTimer, setResendTimer] = useState(60);
    const [resendCount, setResendCount] = useState(0);
    const [otpVerified, setOtpVerified] = useState(false);
    const [username, setUsername] = useState('');
    const [profilePic, setProfilePic] = useState(null); // You can use ImagePicker later
    const [loading, setLoading] = useState(false);

    const { setIsLoggedIn, setUserdata } = useContext(AuthContext);

    useEffect(() => {
        let timer;
        if (otpSent && resendTimer > 0) {
            timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [resendTimer, otpSent]);

    const [existingUser, setExistingUser] = useState(null);
    const handleSendOtp = async () => {
        if (phoneNumber.length !== 10) {
            Alert.alert('Please enter a valid 10-digit number');
            return;
        }
        try {
            setLoading(true);
            const response = await registerUser({ number: phoneNumber });
            await new Promise(resolve => setTimeout(resolve, 500));
            if (response.status === 201 || response.status === 200) {
                setExistingUser(response.data);
                setOtpSent(true);
                setResendTimer(60);
                setResendCount(1);
            } else {
                 setOtpSent(false);
                Alert.alert('Failed to send OTP', response.msg);
            }
        } catch (err) {
            console.error('❌ OTP error:', err.message);
            setOtpSent(false);
            Alert.alert('Server error. Please try again later.');
        } finally {
            setLoading(false); // Hide loading indicator
        }
    };


    const handleResendOtp = () => {
        if (resendCount < 3) {
            setResendTimer(60);
            setResendCount(resendCount + 1);
            console.log(`Resending OTP to ${phoneNumber} (Attempt ${resendCount + 1})`);
        } else {
            Alert.alert('Maximum resend attempts reached');
        }
    };

    const handleVerifyOtp = async () => {
        if (otp.length !== 6) {
            Alert.alert('Please enter a valid 6-digit OTP');
            return;
        }
        try {
            setLoading(true);
            await new Promise(resolve => setTimeout(resolve, 500));
            const response = await verifyOtp({ otp });
            if (response?.status === 200) {
                if (existingUser !== null) {
                    const { token, data } = existingUser;
                    await AsyncStorage.setItem('authToken', token);
                    await AsyncStorage.setItem('userData', JSON.stringify(data));
                    navigation.goBack()
                    setIsLoggedIn(true);
                    setUserdata(data);
                }else{
                setOtpVerified(true);
                }
            }
            else {
                console.log(response)
                Alert.alert('OTP Error', error.response?.data?.msg || 'Something went wrong');
            }
        } catch (error) {
            Alert.alert('OTP Error', error.response?.data?.msg || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };



    const handleImagePick = () => {
        const options = {
            mediaType: 'photo',
            maxWidth: 300,
            maxHeight: 300,
            quality: 0.8,
            includeBase64: false,
        };

        // Show options to choose camera or gallery
        Alert.alert(
            'Select Avatar',
            'Choose an option',
            [
                {
                    text: 'Camera',
                    onPress: () => {
                        launchCamera(options, response => {
                            if (response.assets && response.assets.length > 0) {
                                setProfilePic(response.assets[0].uri);
                            }
                        });
                    },
                },
                {
                    text: 'Gallery',
                    onPress: () => {
                        launchImageLibrary(options, response => {
                            if (response.assets && response.assets.length > 0) {
                                setProfilePic(response.assets[0].uri);
                            }
                        });
                    },
                },
                { text: 'Cancel', style: 'cancel' },
            ],
            { cancelable: true }
        );
    };

    const handleCompleteProfile = async () => {
        if (!username || !profilePic) {
            Alert.alert('Missing Info', 'Please provide both username and profile picture.');
            return;
        }
        try {
            setLoading(true);
            await new Promise(resolve => setTimeout(resolve, 800));
            const response = await saveProfile({ username, number: phoneNumber, profilePic });
            if (response?.data?.success) {
                const { token, user } = response.data;
                // 🗂️ Store token and user data in AsyncStorage
                await AsyncStorage.setItem('authToken', token);
                await AsyncStorage.setItem('userData', JSON.stringify(user));
                navigation.goBack()
                setIsLoggedIn(true);
                setUserdata(user);
            } else {
                console.log(resendCount?.data?.msg)
                Alert.alert('Error', response?.data?.msg || 'Something went wrong.');
            }
        } catch (error) {
            console.error('❌ Error completing profile:', error.message);
            Alert.alert('Error', 'Something went wrong while saving your profile.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={{ flex: 1 }}>
            {loading && (
                <View style={styles.loaderOverlay}>
                    <ActivityIndicator size="large" color="#00BCD4" />
                </View>
            )}
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>


                <LinearGradient colors={['#0f2027', '#203a43', '#2c5364']} style={styles.gradient}>
                    {/* 🔙 Header */}

                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Icon name="arrow-back" size={24} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>
                            {otpVerified ? 'Complete Your Profile' : otpSent ? 'Verify OTP' : 'Mobile Login'}
                        </Text>

                    </View>

                    {/* 👤 Big Icon */}
                    <View style={styles.iconContainer}>

                        {otpVerified ? (
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={handleImagePick} style={styles.avatarWrapper}>
                                <Image
                                    source={profilePic ? { uri: profilePic } : require('../assets/couple.png')}
                                    style={styles.bigAvatar}
                                />
                                <View style={styles.plusOverlay}>
                                    <Icon name="add-circle" size={28} color="#00BCD4" />
                                </View>
                            </TouchableOpacity>
                        ) : (
                            <Icon name={otpSent ? 'key-outline' : 'call-outline'} size={80} color="#fff" />
                        )}
                    </View>

                    {otpVerified && (
                        <>
                            {/* 👤 Username Input */}
                            <View style={styles.inputContainer}>
                                <Icon name="person-outline" size={24} color="#00BCD4" style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter username"
                                    placeholderTextColor="#aaa"
                                    value={username}
                                    onChangeText={setUsername}
                                />
                            </View>
                        </>
                    )}


                    {/* 📱 Phone Input */}
                    {!otpVerified && (
                        <>
                            {/* 📱 Phone Input */}
                            {!otpSent && (
                                <View style={styles.inputContainer}>
                                    <Icon name="call-outline" size={24} color="#4CAF50" style={styles.inputIcon} />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Enter mobile number"
                                        placeholderTextColor="#aaa"
                                        keyboardType="phone-pad"
                                        value={phoneNumber}
                                        onChangeText={setPhoneNumber}
                                        maxLength={10}
                                    />
                                </View>
                            )}

                            {/* 🔢 OTP Input */}
                            {otpSent && (
                                <>
                                    <View style={styles.inputContainer}>
                                        <Icon name="key-outline" size={24} color="#FFD700" style={styles.inputIcon} />
                                        <TextInput
                                            style={styles.input}
                                            placeholder="Enter OTP"
                                            placeholderTextColor="#aaa"
                                            keyboardType="number-pad"
                                            value={otp}
                                            onChangeText={setOtp}
                                            maxLength={6}
                                        />
                                    </View>

                                    {/* ⏱ Resend OTP */}
                                    <TouchableOpacity
                                        style={[
                                            styles.resendButton,
                                            { backgroundColor: resendTimer === 0 && resendCount < 3 ? '#e50914' : '#555' },
                                        ]}
                                        disabled={resendTimer > 0 || resendCount >= 3}
                                        onPress={handleResendOtp}
                                    >
                                        <Text style={styles.resendText}>
                                            {resendTimer > 0
                                                ? `Resend OTP in ${resendTimer}s`
                                                : resendCount >= 3
                                                    ? 'Max attempts reached'
                                                    : 'Resend OTP'}
                                        </Text>
                                    </TouchableOpacity>
                                </>
                            )}
                        </>
                    )}
                    {/* 🚀 Action Button */}
                    {!otpVerified && (
                        <TouchableOpacity
                            style={styles.loginButton}
                            activeOpacity={0.8}
                            onPress={otpSent ? handleVerifyOtp : handleSendOtp}
                        >
                            <Text style={styles.loginText}>{otpSent ? 'Verify OTP' : 'Send OTP'}</Text>
                        </TouchableOpacity>
                    )}

                    {otpVerified && (
                        <TouchableOpacity
                            style={[styles.loginButton, { backgroundColor: '#00BCD4' }]}
                            activeOpacity={0.8}
                            onPress={handleCompleteProfile}
                        >
                            <Text style={styles.loginText}>Complete Profile</Text>
                        </TouchableOpacity>
                    )}
                </LinearGradient>
            </TouchableWithoutFeedback>
        </View>
    );
};

export default Login;
const styles = StyleSheet.create({
    loaderOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(53, 59, 66, 0.66)', // optional dim
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
    },

    avatarWrapper: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    bigAvatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 3,
        borderColor: '#fff',
    },
    plusOverlay: {
        position: 'absolute',
        bottom: 0,
        right: 10,
        backgroundColor: '#222',
        borderRadius: 14,
        padding: 2,
    },
    avatarPreview: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 2,
        borderColor: '#fff',
        alignSelf: 'center',
    },

    gradient: {
        flex: 1,
        padding: 10,
        paddingTop: 0,
    },
    uploadContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#333',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginVertical: 10,
        elevation: 6,
        shadowColor: '#00BCD4',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 6,
    },
    uploadText: {
        color: '#fff',
        fontSize: 16,
        marginLeft: 10,
    },
    header: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 40 : 30,
        left: 20,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerTitle: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    iconContainer: {
        alignItems: 'center',
        marginBottom: 10, marginTop: height * 0.15
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#222',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginVertical: 10,
        elevation: 6,
        shadowColor: '#4CAF50',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 6,
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        color: '#fff',
        fontSize: 16,
    },
    loginButton: {
        backgroundColor: '#4CAF50',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#4CAF50',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        marginTop: 20,
    },
    loginText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    resendButton: {
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
    },
    resendText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
});
