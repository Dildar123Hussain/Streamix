import React, { useRef } from 'react';
import {
    View,
    Text,
    Image,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import LoginModel from '../Components/LoginModel'

// 🖼️ Dummy Data with Local Images
const resumeData = [
    { id: '1', title: 'Dune', image: require('../assets/jw.jpg'), progress: 0.6 },
    { id: '2', title: 'Stranger Things', image: require('../assets/jw.jpg'), progress: 0.4 },
    { id: '3', title: 'Dune', image: require('../assets/jw.jpg'), progress: 0.6 },
    { id: '4', title: 'Stranger Things', image: require('../assets/jw.jpg'), progress: 0.4 },
    { id: '5', title: 'Dune', image: require('../assets/jw.jpg'), progress: 0.6 },
    { id: '6', title: 'Stranger Things', image: require('../assets/jw.jpg'), progress: 0.4 },
];

const watchlistData = [
    { id: '3', title: 'The Dark Knight', image: require('../assets/jw.jpg') },
    { id: '4', title: 'Pulp Fiction', image: require('../assets/jw.jpg') },
];

const recommendationsData = [
    { id: '5', title: 'Inception', image: require('../assets/jw.jpg') },
    { id: '6', title: 'The Matrix', image: require('../assets/jw.jpg') },
];

const ratingsData = [
    { id: '7', title: 'The Shawshank Redemption', image: require('../assets/jw.jpg'), rating: 5 },
];

const StreamingHome = () => {
      const authRef = useRef();

    return (
        <LinearGradient colors={['#0f2027', '#203a43']} style={styles.container}>
            {/* 🔹 Profile Header */}
             <LoginModel ref={authRef} />
            <TouchableOpacity
                onPress={() => authRef.current.open()}
                activeOpacity={0.8}
                style={styles.header}>
                <Image source={require('../assets/jw.jpg')} style={styles.avatar} />
                <Text style={styles.name}>Welcome, Dildar</Text>
            </TouchableOpacity>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* 🎬 Resume Watching */}
                <Section title="Resume Watching">
                    <FlatList
                        data={resumeData}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <ResumeItem title={item.title} image={item.image} progress={item.progress} />
                        )}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                    />
                </Section>

                {/* 📌 Watchlist */}
                <Section title="Your Watchlist">
                    <FlatList
                        data={watchlistData}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <SimpleItem title={item.title} image={item.image} />
                        )}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                    />
                </Section>

                {/* 🌟 Recommendations */}
                <Section title="Recommendations for You">
                    <FlatList
                        data={recommendationsData}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <SimpleItem title={item.title} image={item.image} />
                        )}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                    />
                </Section>

                {/* ⭐ Ratings */}
                <Section title="Your Ratings & Reviews">
                    <FlatList
                        data={ratingsData}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <RatingItem image={item.image} rating={item.rating} />
                        )}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                    />
                </Section>

                {/* 📥 Download Manager */}
                <Section title="Download Manager">
                    <Text style={styles.downloadText}>No downloads yet</Text>
                </Section>
            </ScrollView>
        </LinearGradient>
    );
};

// 🔹 Reusable Section Wrapper
const Section = ({ title, children }) => (
    <View style={styles.section}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {children}
    </View>
);

// 🔹 Resume Item with Progress
const ResumeItem = ({ title, image, progress }) => (
    <View style={styles.item}>
        <Image source={image} style={styles.poster} />
        <Text style={styles.itemTitle}>{title}</Text>
        <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <TouchableOpacity style={styles.resumeButton}>
            <Text style={styles.resumeText}>Resume</Text>
        </TouchableOpacity>
    </View>
);

// 🔹 Simple Poster Item
const SimpleItem = ({ image }) => (
    <View style={styles.item}>
        <Image source={image} style={styles.poster} />

    </View>
);

// 🔹 Rating Item with Stars
const RatingItem = ({ image, rating }) => (
    <View style={styles.item}>
        <Image source={image} style={styles.poster} />
        <View style={styles.ratingRow}>
            {[...Array(rating)].map((_, i) => (
                <Icon key={i} name="star" size={20} color="#FFD700" />
            ))}
        </View>
    </View>
);

// 🎨 Styles
const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, paddingVertical: 8 },
    avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 12 },
    name: { fontSize: 18, color: '#fff', fontWeight: '600' },
    scrollContent: { paddingBottom: 80 },
    section: { marginVertical: 12, paddingHorizontal: 10 },
    sectionTitle: { fontSize: 16, color: '#fff', marginBottom: 8, fontWeight: 'bold' },
    item: { marginRight: 12, width: 120 },
    poster: { width: 120, height: 180, borderRadius: 8, marginBottom: 0 },
    itemTitle: { color: '#fff', fontSize: 14 },
    progressBar: { height: 6, backgroundColor: '#555', borderRadius: 3, marginVertical: 4 },
    progressFill: { height: 6, backgroundColor: '#00C9A7', borderRadius: 3 },
    resumeButton: { backgroundColor: '#00C9A7', padding: 6, borderRadius: 4, alignSelf: 'flex-start' },
    resumeText: { color: '#fff', fontSize: 12 },
    ratingRow: { flexDirection: 'row', marginTop: 4 },
    downloadText: { color: '#aaa', fontStyle: 'italic' },
});

export default StreamingHome;
