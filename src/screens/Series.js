import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Dimensions, Animated
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import Trailer from '../Components/Trailer'
const { width, height } = Dimensions.get('window');

const genres = ['All', 'Ind-Drama', 'Pak-Drama', 'Turkish', 'Korean', 'Mystery', 'Historical'];

const seriesList = [
    { id: 1, title: 'Ertugrul', genre: 'Turkish', rating: 8.6, language: 'Turkish', poster: require('../assets/jw.jpg') },
    { id: 2, title: 'Zindagi Gulzar Hai', genre: 'Pak-Drama', rating: 8.9, language: 'Urdu', poster: require('../assets/jw.jpg') },
    { id: 3, title: 'Crash Landing on You', genre: 'Korean', rating: 8.7, language: 'Korean', poster: require('../assets/jw.jpg') },
    { id: 4, title: 'Mahabharat', genre: 'Ind-Drama', rating: 9.0, language: 'Hindi', poster: require('../assets/jw.jpg') },
    { id: 5, title: 'Sherlock', genre: 'Mystery', rating: 9.1, language: 'English', poster: require('../assets/jw.jpg') },
    { id: 6, title: 'The Crown', genre: 'Historical', rating: 8.6, language: 'English', poster: require('../assets/jw.jpg') },
    { id: 7, title: 'Ertugrul', genre: 'Turkish', rating: 8.6, language: 'Turkish', poster: require('../assets/jw.jpg') },
    { id: 8, title: 'Zindagi Gulzar Hai', genre: 'Pak-Drama', rating: 8.9, language: 'Urdu', poster: require('../assets/jw.jpg') },
    { id: 9, title: 'Crash Landing on You', genre: 'Korean', rating: 8.7, language: 'Korean', poster: require('../assets/jw.jpg') },
    { id: 10, title: 'Mahabharat', genre: 'Ind-Drama', rating: 9.0, language: 'Hindi', poster: require('../assets/jw.jpg') },
    { id: 11, title: 'Sherlock', genre: 'Mystery', rating: 9.1, language: 'English', poster: require('../assets/jw.jpg') },
    { id: 12, title: 'The Crown', genre: 'Historical', rating: 8.6, language: 'English', poster: require('../assets/jw.jpg') },
    { id: 13, title: 'Ertugrul', genre: 'Turkish', rating: 8.6, language: 'Turkish', poster: require('../assets/jw.jpg') },
    { id: 14, title: 'Zindagi Gulzar Hai', genre: 'Pak-Drama', rating: 8.9, language: 'Urdu', poster: require('../assets/jw.jpg') },
    { id: 15, title: 'Crash Landing on You', genre: 'Korean', rating: 8.7, language: 'Korean', poster: require('../assets/jw.jpg') },
    { id: 16, title: 'Mahabharat', genre: 'Ind-Drama', rating: 9.0, language: 'Hindi', poster: require('../assets/jw.jpg') },
    { id: 17, title: 'Sherlock', genre: 'Mystery', rating: 9.1, language: 'English', poster: require('../assets/jw.jpg') },
    { id: 18, title: 'The Crown', genre: 'Historical', rating: 8.6, language: 'English', poster: require('../assets/jw.jpg') },
];

const SeriesScreen = ({ navigation }) => {
    const [selectedGenre, setSelectedGenre] = useState('All');
    const scrollY = useRef(new Animated.Value(0)).current;

    const headerBackground = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: ['rgba(10, 10, 10, 0)', 'rgba(0,0,0,0.0)'],
        extrapolate: 'clamp',
    });

    const filteredSeries =
        selectedGenre === 'All' ? seriesList : seriesList.filter((s) => s.genre === selectedGenre);

    return (
        <LinearGradient colors={['#24243e', '#2f4f4f', '#000000']} style={styles.container}>
            {/* Genre Selector */}
            <Animated.View style={[styles.header, { backgroundColor: headerBackground }]}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.genreScroll}>

                    {genres.map((genre, index) => {
                        const isSelected = selectedGenre === genre;
                        return (
                            <TouchableOpacity
                                key={index}
                                style={[styles.genreChip, isSelected && styles.genreChipSelected]}
                                onPress={() => setSelectedGenre(genre)}
                            >
                                <Icon
                                    name="tv-sharp"
                                    size={16}
                                    color={isSelected ? 'white' : '#fff'}
                                    style={{ marginRight: 4 }}
                                />
                                <Text style={[styles.genreText, isSelected && styles.genreTextSelected]}>
                                    {genre}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}

                </ScrollView>
            </Animated.View>

            {/* Movie Grid */}
            <Animated.ScrollView
                contentContainerStyle={styles.scrollContent}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: false }
                )}
                scrollEventThrottle={16}
            >
                {/* Movie Grid */}

                <View style={styles.seriesSection}>
                    {/* 🏞 Hero Banner */}
                    <Trailer />

                    {/* {filteredSeries.length > 0 ? (<View style={styles.heroBanner}>
                        <Image source={filteredSeries[0].poster} style={styles.heroImage} />
                        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.titleOverlay} />
                        <View style={styles.heroOverlay}>
                            <Text style={styles.heroTitle}>{filteredSeries[0].title}</Text>
                            <Text style={styles.heroMeta}>
                                {filteredSeries[0].genre} • {filteredSeries[0].language} • ⭐ {filteredSeries[0].rating}
                            </Text>
                        </View>
                    </View>) :
                        <View style={{ padding: 20 }}>
                            <Text style={{ color: '#fff', fontSize: 16, textAlign: 'center' }}>
                                No Series found in this genre.
                            </Text>
                        </View>} */}

                    {/* 🌀 Recently Added */}

                    <Text style={[styles.sectionLabel, { color: 'red' }]}>Recently Added Series</Text>
                    <ScrollView
                        style={{ paddingHorizontal: 10 }}
                        horizontal showsHorizontalScrollIndicator={false}>

                        {filteredSeries.slice(1, 6).map((series, index) => (
                            <TouchableOpacity
                                activeOpacity={0.8}
                                key={index}
                                onPress={() => navigation.navigate('SeriesDetails')}
                                style={styles.largeCard}
                            >
                                <View style={styles.posterWrapper}>
                                    <Image source={series.poster} style={styles.largePoster} />
                                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.titleOverlay} />
                                    <View style={styles.languageBadge}>
                                        <Text style={styles.languageText}>{series.language}</Text>
                                    </View>
                                    <View style={styles.ratingBadge}>
                                        <Text style={styles.ratingText}>⭐ {series.rating}</Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    {/* 🧱 Explore More */}
                    <Text style={[styles.sectionLabel, { paddingTop: 13 }]}>Explore More</Text>
                    <View style={styles.seriesGrid}>
                        {filteredSeries.slice(6).map((series) => (
                            <TouchableOpacity
                                key={series.id}
                                activeOpacity={0.8}
                                onPress={() => navigation.navigate('SeriesDetails')}
                                style={styles.seriesCard}
                            >
                                <View style={styles.posterWrapper}>
                                    <Image source={series.poster} style={styles.seriesPoster} />
                                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.titleOverlay} />
                                    <View style={styles.languageBadge}>
                                        <Text style={styles.languageText}>{series.language}</Text>
                                    </View>
                                    <View style={styles.ratingBadge}>
                                        <Text style={styles.ratingText}>⭐ {series.rating}</Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>




            </Animated.ScrollView>

        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 60,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
        paddingTop: 10, paddingHorizontal: 13
    },
    headerTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    genreChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 15,
        paddingVertical: 0,
        borderRadius: 10,
        marginRight: 10,
        marginTop: 5, elevation: 10,
        borderWidth: 0.5,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    genreChipSelected: {
        backgroundColor: 'red',
    },
    genreText: {
        color: 'white',
        fontSize: 14,
        fontWeight: 'bold',
        textShadowColor: 'rgba(222, 34, 34, 0.4)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },
    genreTextSelected: {
        color: 'white',
        fontWeight: '700',
        textShadowColor: 'rgba(222, 34, 34, 0.4)',
        textShadowOffset: { width: 1, height: 1 },
    },
    scrollContent: {

        marginTop: height * 0.1, paddingBottom: height * 0.11
    },

    sectionLabel: {
        color: 'white',
        fontSize: 20, paddingBottom: 8,
        fontWeight: 'bold',
        textShadowColor: 'rgba(222, 34, 34, 0.4)',
        textShadowOffset: { width: 1, height: 1 }, paddingStart: 12, paddingTop: 5
    },
    heroBanner: {
        height: 220,
        borderRadius: 15,
        overflow: 'hidden',
        marginBottom: 15, paddingHorizontal: 5
    },
    heroImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    heroOverlay: {
        position: 'absolute',
        bottom: 10,
        left: 10,
    },
    heroTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '700',
    },
    heroMeta: {
        color: '#ccc',
        fontSize: 12,
    },
    largeCard: {
        width: 150,
        marginRight: 4,
    },
    largePoster: {
        width: '100%',
        height: 200,
        borderRadius: 10,
    },
    seriesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: 10
    },
    seriesCard: {
        width: 128,
        height: 150,
        marginBottom: 5,
        borderWidth: 1, borderColor: 'white',
        borderRadius: 10,
        elevation: 10
    },
    posterWrapper: {
        position: 'relative',
    },
    seriesPoster: {
        width: '100%',
        height: "100%",
        borderRadius: 10,
    },
    titleOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 60,
        borderBottomLeftRadius: 10,
        borderBottomRightRadius: 10,
    },
    languageBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: '#222',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },
    languageText: {
        color: '#fff',
        fontSize: 10,
    },
    ratingBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#444',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },
    ratingText: {
        color: '#fff',
        fontSize: 10,
    },


});

export default SeriesScreen