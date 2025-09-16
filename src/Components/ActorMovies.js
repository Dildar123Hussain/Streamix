import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    Image,
    TouchableOpacity,
    Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');

const allMovies = [
    {
        id: 1,
        title: 'Dangal',
        genre: 'Drama',
        rating: 8.4,
        poster: require('../assets/jw.jpg'),
    },
    {
        id: 2,
        title: '3 Idiots',
        genre: 'Comedy',
        rating: 8.5,
        poster: require('../assets/jw.jpg'),
    },
    {
        id: 3,
        title: 'PK',
        genre: 'Satire',
        rating: 8.1,
        poster: require('../assets/jw.jpg'),
    },
    {
        id: 4,
        title: 'Lagaan',
        genre: 'Historical',
        rating: 8.2,
        poster: require('../assets/jw.jpg'),
    },
    {
        id: 5,
        title: 'Taare Zameen Par',
        genre: 'Family',
        rating: 8.4,
        poster: require('../assets/jw.jpg'),
    },
    {
        id: 6,
        title: 'Ghajini',
        genre: 'Action',
        rating: 7.3,
        poster: require('../assets/jw.jpg'),
    },
    {
        id: 7,
        title: 'Taare Zameen Par',
        genre: 'Family',
        rating: 8.4,
        poster: require('../assets/jw.jpg'),
    },
    {
        id: 8,
        title: 'Ghajini',
        genre: 'Action',
        rating: 7.3,
        poster: require('../assets/jw.jpg'),
    },
    {
        id: 9,
        title: 'Taare Zameen Par',
        genre: 'Family',
        rating: 8.4,
        poster: require('../assets/jw.jpg'),
    },
    {
        id: 10,
        title: 'Ghajini',
        genre: 'Action',
        rating: 7.3,
        poster: require('../assets/jw.jpg'),
    },
];


const genreTags = [...new Set(allMovies.map(m => m.genre))];




const ActorProfileScreen = ({navigation}) => {
    const [favorited, setFavorited] = useState(false);
    const [notified, setNotified] = useState(false);
    const [selectedGenre, setSelectedGenre] = useState(genreTags[0]);


    return (
        <LinearGradient colors={['#2f4f4f', '#000000', '#24243e']} style={styles.container}>
            {/* Header */}

            <View style={styles.header}>
                <TouchableOpacity onPress={()=>navigation.goBack()}>
                    <Icon name="arrow-back-outline" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Aamir Khan</Text>
                <TouchableOpacity>
                    <Icon name="search-outline" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Actor Portrait */}
                <View style={styles.portraitContainer}>
                    <Image
                        source={require('../assets/jw.jpg')}
                        style={styles.portrait}
                    />
                </View>

                {/* Floating Buttons */}
                <View style={styles.actionButtons}>
                    <TouchableOpacity
                        style={[styles.actionButton, favorited && styles.activeButton]}
                        onPress={() => setFavorited(!favorited)}
                    >
                        <Icon name="heart" size={18} color="#fff" />
                        <Text style={styles.actionText}>Favorite</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, notified && styles.activeButton]}
                        onPress={() => setNotified(!notified)}
                    >
                        <Icon name="notifications" size={18} color="#fff" />
                        <Text style={styles.actionText}>Notify Me</Text>
                    </TouchableOpacity>
                </View>

                {/* About Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>About</Text>
                    <Text style={styles.sectionText}>
                        Aamir Khan is an Indian actor known for his roles in Dangal, 3 Idiots, PK, and many more. His work blends cinematic excellence with social impact and spiritual depth.
                    </Text>
                </View>


                {/* Career Timeline */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Career Timeline</Text>
                    {[
                        { year: '2001', title: 'Lagaan', icon: 'trophy-outline' },
                        { year: '2009', title: '3 Idiots', icon: 'school-outline' },
                        { year: '2014', title: 'PK', icon: 'planet-outline' },
                        { year: '2016', title: 'Dangal', icon: 'fitness-outline' },
                    ].map((item, index) => (
                        <View key={index} style={styles.timelineItem}>
                            <Icon name={item.icon} size={20} color="#fff" />
                            <Text style={styles.timelineText}>{item.year} — {item.title}</Text>
                        </View>
                    ))}
                </View>

                {/* Movie Carousel */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.genreScroll}>
                    {genreTags.map((tag, index) => {
                        const count = allMovies.filter(m => m.genre === tag).length;
                        const isSelected = selectedGenre === tag;
                        return (
                            <TouchableOpacity
                            activeOpacity={0.78}
                                key={index}
                                style={[styles.genreTag, isSelected && styles.selectedGenreTag]}
                                onPress={() => setSelectedGenre(tag)}
                            >
                                <Icon name="film-outline" size={17} color={isSelected ? 'white' : 'black'} style={{ marginRight: 4, marginTop: 2 }} />
                                <Text style={[styles.genreText, isSelected && styles.selectedGenreText]}>
                                    {tag} ({count})
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Movies in {selectedGenre}</Text>
                    <View style={styles.movieGrid}>
                        {allMovies
                            .filter(movie => movie.genre === selectedGenre)
                            .map((movie) => (
                                <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={()=>navigation.navigate('Details')}
                                key={movie.id} style={styles.movieCard}>
                                    <View style={styles.posterWrapper}>
                                        <Image source={movie.poster} style={styles.moviePoster} />
                                        <View style={styles.ratingBadge}>
                                            <Text style={styles.ratingText}>⭐ {movie.rating}</Text>
                                        </View>
                                    </View>
                                    <Text style={{
                                        color: 'white',
                                        fontSize: 15,
                                        fontWeight: 'bold',
                                        textShadowColor: 'rgba(228, 9, 9, 0.4)',
                                        textShadowOffset: { width: 1, height: 1 },
                                        textShadowRadius: 2, marginStart: 10,marginTop:3
                                    }}>{movie.title.length > 11 ? movie.title.slice(0, 9) + '..' : movie.title}</Text>
                                     
                                </TouchableOpacity>
                            ))}
                    </View>

                </View>

            </ScrollView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 15,
        padding: 10, backgroundColor: 'black'
    },
    headerTitle: {
        color: '#fff',
        fontSize: 23,
        fontWeight: 'bold',
    },
    portraitContainer: {
        alignItems: 'center',
        marginVertical: 10,
    },
    portrait: {
        width: 120,
        height: 120,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#fff',
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 20,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        marginHorizontal: 10,
    },
    activeButton: {
        backgroundColor: '#6A0DAD',
    },
    actionText: {
        color: '#fff',
        marginLeft: 6,
        fontSize: 14,
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    sectionTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 8,
    },
    sectionText: {
        color: '#ccc',
        fontSize: 14,
        lineHeight: 20,
    },

    timelineItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    timelineText: {
        color: '#fff',
        fontSize: 14,
        marginLeft: 8,
    },
    genreScroll: {
        paddingHorizontal: 18,
        marginBottom: 20,
    },
    genreTag: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'white',
        paddingHorizontal: 13,
        paddingVertical: 8,
        borderRadius: 8,
        marginRight: 10, elevation: 10
    },
    genreText: {
        color: 'black',
        fontSize: 15,
        fontWeight: 'bold',
        textShadowColor: 'rgba(222, 34, 34, 0.4)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },
    selectedGenreTag: {
        backgroundColor: 'red',
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4, elevation: 10
    },
    selectedGenreText: {
        color: 'white',
        fontWeight: '700',
    },
    movieGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    movieGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },

    movieCard: {
        width: '48%',
        marginBottom: 15,

    },

    posterWrapper: {
        position: 'relative',
        borderRadius: 10,
        overflow: 'hidden',
        backgroundColor: 'rgba(255,255,255,0.05)',
        elevation: 3,
    },

    moviePoster: {
        width: '100%',
        height: 160,
        resizeMode: 'cover',
    },

    ratingBadge: {
        position: 'absolute',
        top: 6,
        right: 6,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },

    ratingText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },

    movieTitle: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        marginTop: 6,
        marginHorizontal: 4,
    },
});

export default ActorProfileScreen;
