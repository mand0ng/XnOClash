import { View, StyleSheet, Text, TouchableOpacity, Modal, TextInput } from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function MenuScreen() {
    const [modalVisible, setModalVisible] = useState(false);
    const [player1, setPlayer1] = useState('');
    const [player2, setPlayer2] = useState('');

    const startGame = () => {
        setModalVisible(false);
        router.push({
            pathname: '/play',
            params: { player1: player1 || "Player 1", player2: player2 || "Player 2" }
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style='auto' translucent={true} />
            <View style={styles.content}>
                <Text style={styles.title}>XnOClash</Text>

                <TouchableOpacity
                    style={styles.menuButton}
                    onPress={() => setModalVisible(true)}
                >
                    <Ionicons name="game-controller" size={32} color="white" />
                    <Text style={styles.buttonText}>Play Game</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.menuButton, styles.historyButton]}
                    onPress={() => router.push('/history')}
                >
                    <Ionicons name="time" size={32} color="white" />
                    <Text style={styles.buttonText}>History</Text>
                </TouchableOpacity>
            </View>

            {/* Name Input Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.centeredView}>
                    <View style={styles.modalView}>
                        <Text style={styles.modalText}>Enter Player Names</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Player 1 Name (X)"
                            value={player1}
                            onChangeText={setPlayer1}
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Player 2 Name (O)"
                            value={player2}
                            onChangeText={setPlayer2}
                        />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.button, styles.buttonClose]}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.textStyle}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.button, styles.buttonStart]}
                                onPress={startGame}
                            >
                                <Text style={styles.textStyle}>Start</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 20,
    },
    title: {
        fontSize: 40,
        fontWeight: 'bold',
        marginBottom: 40,
        color: '#333',
    },
    menuButton: {
        backgroundColor: '#2196F3',
        width: 250,
        height: 80,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        gap: 15,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    historyButton: {
        backgroundColor: '#4CAF50',
    },
    buttonText: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
    },
    // Modal Styles
    centeredView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalView: {
        margin: 20,
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 35,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        width: '80%',
    },
    input: {
        height: 50,
        width: '100%',
        margin: 12,
        borderWidth: 1,
        padding: 10,
        borderRadius: 10,
        borderColor: '#ddd',
        fontSize: 16,
    },
    modalText: {
        marginBottom: 15,
        textAlign: 'center',
        fontSize: 24,
        fontWeight: 'bold',
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 15,
        marginTop: 15,
    },
    button: {
        borderRadius: 20,
        padding: 10,
        elevation: 2,
        minWidth: 100,
    },
    buttonClose: {
        backgroundColor: '#FF5252',
    },
    buttonStart: {
        backgroundColor: '#2196F3',
    },
    textStyle: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
        fontSize: 16,
    },
});