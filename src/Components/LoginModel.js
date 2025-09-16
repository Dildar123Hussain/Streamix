import React, { forwardRef, useImperativeHandle, useState } from 'react';
import {
    Modal,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    ScrollView,
    TouchableWithoutFeedback,
    Keyboard,
    Platform,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

const AuthModal = forwardRef((_, ref) => {
    const [visible, setVisible] = useState(false);
    const [mode, setMode] = useState('login'); // 'login' or 'register'

    useImperativeHandle(ref, () => ({
        open: () => setVisible(true),
        close: () => setVisible(false),
        switchMode: (newMode) => setMode(newMode),
    }));

    const handleSubmit = () => {
        // Handle login/register logic here
        setVisible(false);
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={() => setVisible(false)}
        >
            <TouchableWithoutFeedback onPress={() => { Keyboard.dismiss(); setVisible(false); }}>
                <View style={styles.overlay}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={styles.centered}
                    >
                        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                            <LinearGradient colors={['#40826d', '#2f4f4f']} style={styles.modalContent}>
                                <ScrollView contentContainerStyle={styles.scroll}>
                                    <Text style={styles.title}>
                                        {mode === 'login' ? 'Welcome Back' : 'Join Us'}
                                    </Text>

                                    <TextInput
                                        placeholder="Email"
                                        placeholderTextColor="#ccc"
                                        style={styles.input}
                                    />
                                    <TextInput
                                        placeholder="Password"
                                        placeholderTextColor="#ccc"
                                        secureTextEntry
                                        style={styles.input}
                                    />

                                    {mode === 'register' && (
                                        <TextInput
                                            placeholder="Confirm Password"
                                            placeholderTextColor="#ccc"
                                            secureTextEntry
                                            style={styles.input}
                                        />
                                    )}

                                    <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                                        <Text style={styles.buttonText}>
                                            {mode === 'login' ? 'Login' : 'Register'}
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity onPress={() => setMode(mode === 'login' ? 'register' : 'login')}>
                                        <Text style={styles.switchText}>
                                            {mode === 'login' ? 'New here? Register' : 'Already have an account? Login'}
                                        </Text>
                                    </TouchableOpacity>
                                </ScrollView>
                            </LinearGradient>
                        </TouchableWithoutFeedback>
                    </KeyboardAvoidingView>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );
});

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        padding: 20,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
    },
    modalContent: {
        borderRadius: 16,
        padding: 24,
        elevation: 10, borderWidth: 0.5,
        borderEndColor: 'grey'
    },
    scroll: {
        alignItems: 'center',
    },
    title: {
        fontSize: 22,
        color: '#fff',
        marginBottom: 16,
        fontWeight: 'bold',
    },
    input: {
        width: '100%',
        backgroundColor: '#00755e',
        color: '#fff',
        padding: 12,
        borderRadius: 8,
        marginBottom: 12,borderWidth:1,
        borderColor:'black'
    },
    button: {
        backgroundColor: '#00C9A7',
        padding: 12,
        borderRadius: 8,
        width: '100%',
        alignItems: 'center',
        marginTop: 8,
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    switchText: {
        color: '#ccc',
        marginTop: 16,
    },
});

export default AuthModal;
