import React,{useState} from 'react';
import {
    View,
    Text,
    Image,
    ScrollView,
    TextInput,
    Animated,
    Dimensions, StyleSheet,TouchableOpacity
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';



const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const spacing = 8;

const genresTop = [

    { label: 'Adventure', colors: ['#FF6B6B', '#FFD93D'] },

    { label: 'Drama', colors: ['#6BCB77', '#4D96FF'] },

    { label: 'Comedy', colors: ['#F7B801', '#F18701'] },

    { label: 'Thriller', colors: ['#9D4EDD', '#5A189A'] },

    { label: 'Fantasy', colors: ['#00C9FF', '#92FE9D'] },

];

const genresBottom = [

    { label: 'Mystery', colors: ['#F72585', '#7209B7'] },

    { label: 'Romance', colors: ['#FF9A8B', '#FF6A88'] },

    { label: 'Sci-Fi', colors: ['#43C6AC', '#F8FFAE'] },

    { label: 'Horror', colors: ['#000000', '#434343'] },

    { label: 'Biography', colors: ['#FFB75E', '#ED8F03'] },

];


const movies = [
    {
        title: 'The Creator',
        language: 'English',
        rating: 'PG-13',
        duration: '2h 15m',
        release: '2023',
        added: 'Just now',
        image: require('../assets/jw.jpg'),
        genre: 'Sci-Fi' // 👈 Add genre property
    },
    {
        title: 'Inception',
        language: 'English',
        rating: 'PG-13',
        duration: '2h 28m',
        release: '2010',
        added: '5h ago',
        image: require('../assets/jw.jpg'),
        genre: 'Sci-Fi' // 👈 Add genre property
    },
    {
        title: 'Soul',
        language: 'English',
        rating: 'PG',
        duration: '1h 40m',
        release: '2020',
        added: '2h ago',
        image: require('../assets/jw.jpg'),
        genre: 'Fantasy' // 👈 Add genre property
    },
    {
        title: 'Nomadland',
        language: 'English',
        rating: 'R',
        duration: '1h 48m',
        release: '2021',
        added: '1d ago',
        image: require('../assets/jw.jpg'),
        genre: 'Drama' // 👈 Add genre property
    },
    {
        title: 'Avatar',
        language: 'English',
        rating: 'PG-13',
        duration: '2h 42m',
        release: '2009',
        added: '3d ago',
        image: require('../assets/jw.jpg'),
        genre: 'Fantasy' // 👈 Add genre property
    },
    {
        title: 'Interstellar',
        language: 'English',
        rating: 'PG-13',
        duration: '2h 49m',
        release: '2014',
        added: '4d ago',
        image: require('../assets/jw.jpg'),
        genre: 'Sci-Fi' // 👈 Add genre property
    },
    {
        title: 'The Creator',
        language: 'English',
        rating: 'PG-13',
        duration: '2h 15m',
        release: '2023',
        added: 'Just now',
        image: require('../assets/jw.jpg'),
        genre: 'Sci-Fi' // 👈 Add genre property
    },
    {
        title: 'Inception',
        language: 'English',
        rating: 'PG-13',
        duration: '2h 28m',
        release: '2010',
        added: '5h ago',
        image: require('../assets/jw.jpg'),
        genre: 'Sci-Fi' // 👈 Add genre property
    },
    {
        title: 'Soul',
        language: 'English',
        rating: 'PG',
        duration: '1h 40m',
        release: '2020',
        added: '2h ago',
        image: require('../assets/jw.jpg'),
        genre: 'Fantasy' // 👈 Add genre property
    },
    {
        title: 'Nomadland',
        language: 'English',
        rating: 'R',
        duration: '1h 48m',
        release: '2021',
        added: '1d ago',
        image: require('../assets/jw.jpg'),
        genre: 'Drama' // 👈 Add genre property
    },
    {
        title: 'Avatar',
        language: 'English',
        rating: 'PG-13',
        duration: '2h 42m',
        release: '2009',
        added: '3d ago',
        image: require('../assets/jw.jpg'),
        genre: 'Fantasy' // 👈 Add genre property
    },
    {
        title: 'Interstellar',
        language: 'English',
        rating: 'PG-13',
        duration: '2h 49m',
        release: '2014',
        added: '4d ago',
        image: require('../assets/jw.jpg'),
        genre: 'Sci-Fi' // 👈 Add genre property
    }]


const chunkArray = (arr, size = 9) => {
    const chunks = [];
    for (let i = 0; i < arr.length; i += size) {
        chunks.push(arr.slice(i, i + size));
    }
    return chunks;
};

const DualGenreScroller = ({ }) => {
    const scrollY = new Animated.Value(0);
    const [selectedGenre, setSelectedGenre] = useState('All');


    const filteredMovies =
        selectedGenre === 'All'
            ? movies
            : movies.filter((movie) => movie.genre === selectedGenre);

    // 3. Chunk the filtered movies array
    const chunkedMovies = chunkArray(filteredMovies);


    const searchBarOpacity = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [1, 0.6],
        extrapolate: 'clamp',
    });

    return (
        <LinearGradient colors={['#273737', '#2f4f4f', '#232B2B']} style={{ flex: 1, paddingTop: 10 }}>
            <Animated.View style={[styles.searchBar, { opacity: searchBarOpacity }]}>
                <Icon name="search" size={20} color="#ccc" />
                <TextInput
                    placeholder="Search for movies, moods, series"
                    placeholderTextColor="#ccc"
                    style={styles.input}
                />
                <Icon name="mic" size={20} color="#ccc" />
            </Animated.View>

            <Animated.ScrollView
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: false }
                )}
                scrollEventThrottle={16}
            >
                {/* All Genres button */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10, paddingHorizontal: 15, marginTop: 10 }}>
                    <TouchableOpacity onPress={() => setSelectedGenre('All')}>
                        <LinearGradient
                            colors={selectedGenre === 'All' ? ['#ccc', '#888'] : ['#555', '#333']}
                            style={styles.chip}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <Text style={styles.text}>All</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    {genresTop.map((genre, index) => (
                        <TouchableOpacity
                            key={index}
                            onPress={() => setSelectedGenre(genre.label)}
                        >
                            <LinearGradient
                                colors={genre.colors}
                                style={[styles.chip, selectedGenre === genre.label && styles.selectedChip]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Text style={styles.text}>{genre.label}</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Bottom Genre Row */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row} contentContainerStyle={{ flexDirection: 'row-reverse', paddingHorizontal: 15 }}>
                    {genresBottom.map((genre, index) => (
                        <TouchableOpacity
                            key={index}
                            onPress={() => setSelectedGenre(genre.label)}
                        >
                            <LinearGradient
                                colors={genre.colors}
                                style={[styles.chip, selectedGenre === genre.label && styles.selectedChip]}
                                start={{ x: 1, y: 0 }}
                                end={{ x: 0, y: 1 }}
                            >
                                <Text style={styles.text}>{genre.label}</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Movie Layout */}
                <View style={{ paddingHorizontal: spacing }}>
                    {chunkedMovies.map((group, index) => (
                        <View key={index}>
                            {/* Row 1 */}
                            {group[0] && (
                                <View style={{ flexDirection: 'row', marginBottom: spacing }}>
                                    <Image
                                        source={group[0].image}
                                        style={{
                                            width: screenWidth * 0.6 - spacing,
                                            height: 230,
                                            borderRadius: 12,
                                            resizeMode: 'cover',
                                        }}
                                    />
                                    <View style={{ width: screenWidth * 0.4 - spacing, justifyContent: 'space-between', paddingLeft: spacing }}>
                                        {group[1] && (
                                            <Image
                                                source={group[1].image}
                                                style={{
                                                    width: '100%',
                                                    height: 112,
                                                    borderRadius: 10,
                                                    resizeMode: 'cover',
                                                }}
                                            />
                                        )}
                                        {group[2] && (
                                            
                                            <Image
                                                source={group[2].image}
                                                style={{
                                                    width: '100%',
                                                    height: 112,
                                                    borderRadius: 10,
                                                    resizeMode: 'cover',
                                                }}
                                            />
                                        )}
                                    </View>
                                </View>
                            )}

                            {/* Row 2 */}
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing + 4 }}>
                                {[3, 4, 5].map((i) =>
                                    group[i] ? (
                                        <Image
                                            key={i}
                                            source={group[i].image}
                                            style={{
                                                width: (screenWidth - spacing * 4) / 3,
                                                height: 100,
                                                borderRadius: 10,
                                                resizeMode: 'cover',
                                            }}
                                        />
                                    ) : (
                                        <View key={i} style={{ width: (screenWidth - spacing * 4) / 3 }} />
                                    )
                                )}
                            </View>

                            {/* Row 3 */}
                            {group[6] && (
                                <View style={{ flexDirection: 'row', marginBottom: spacing }}>
                                    {/* Left Column: Two Half Posters */}
                                    <View
                                        style={{
                                            width: screenWidth * 0.4 - spacing,
                                            justifyContent: 'space-between',
                                            paddingRight: spacing,
                                        }}
                                    >
                                        {group[7] && (
                                            <Image
                                                source={group[7].image}
                                                style={{
                                                    width: '100%',
                                                    height: screenWidth * 0.27, // Responsive height
                                                    borderRadius: 10,
                                                    resizeMode: 'cover',
                                                }}
                                            />
                                        )}
                                        {group[8] && (
                                            <Image
                                                source={group[8].image}
                                                style={{
                                                    width: '100%',
                                                    height: screenWidth * 0.27, // Responsive height
                                                    borderRadius: 10,
                                                    resizeMode: 'cover',
                                                }}
                                            />
                                        )}
                                    </View>

                                    {/* Right Column: Large Poster */}
                                    <Image
                                        source={group[6].image}
                                        style={{
                                            width: screenWidth * 0.6 - spacing,
                                            height: screenWidth * 0.55, // Responsive height
                                            borderRadius: 12,
                                            resizeMode: 'cover',
                                        }}
                                    />
                                </View>
                            )}

                        </View>
                    ))}
                </View>
            </Animated.ScrollView>
        </LinearGradient>
    );
};


const styles = StyleSheet.create({
    gradient: {
        flex: 1,
        paddingTop: 10,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(40, 118, 114, 0.7)',
        borderRadius: 30,
        paddingHorizontal: 12,
        paddingVertical: 5,
        marginHorizontal: 16,
        marginBottom: 4,
    },
    input: {
        flex: 1,
        color: '#fff',
        marginHorizontal: 8,
    },
    row: {
        marginBottom: 12,
    },
    chip: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        marginRight: 10,
    },
    text: {
        color: '#fff',
        fontWeight: '600',
    },
    featuredCard: {
        marginBottom: 20,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 8,
    },
    featuredBackground: {
        padding: 16,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    featuredPosterWrapper: {
        alignItems: 'center',
        marginBottom: 12,
    },
    featuredPoster: {
        width: screenWidth * 0.6,
        height: screenHeight * 0.25,
        borderRadius: 12,
        resizeMode: 'cover',
    },
    featuredInfo: {
        alignItems: 'center',
    },
    featuredTitle: {
        color: '#fff',
        fontSize: screenWidth * 0.045,
        fontWeight: '700',
        marginBottom: 4,
    },
    featuredMeta: {
        color: '#ccc',
        fontSize: screenWidth * 0.03,
        marginTop: 2,
    },
});

export default DualGenreScroller;
