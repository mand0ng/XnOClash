import { View, StyleSheet, Text } from 'react-native';
import TicTacToeGrid from '../components/tictactoe-grid';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useLocalSearchParams } from 'expo-router';

export default function PlayScreen() {
    const { player1, player2 } = useLocalSearchParams();

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar hidden={true} />
            <View>
                <TicTacToeGrid
                    initialPlayer1={player1 || "Player 1"}
                    initialPlayer2={player2 || "Player 2"}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#ffff',
    },
});
