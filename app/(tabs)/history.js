import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function HistoryScreen() {
    const [history, setHistory] = useState([]);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        try {
            const storedHistory = await AsyncStorage.getItem('gameHistory');
            if (storedHistory) {
                setHistory(JSON.parse(storedHistory));
            }
        } catch (error) {
            console.error('Failed to load history:', error);
        }
    };

    const clearHistory = async () => {
        try {
            await AsyncStorage.removeItem('gameHistory');
            setHistory([]);
        } catch (error) {
            console.error('Failed to clear history:', error);
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.historyItem}>
            <View style={styles.matchInfo}>
                <Text style={styles.playersText}>{item.player1} vs {item.player2}</Text>
                <Text style={styles.dateText}>{new Date(item.date).toLocaleString()}</Text>
            </View>
            <View style={styles.resultInfo}>
                <Text style={[styles.winnerLabel, item.winner === 'Draw' ? styles.drawText : styles.winnerText]}>
                    {item.winner === 'Draw' ? 'Draw' : `Winner: ${item.winner}`}
                </Text>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Game History</Text>
                <TouchableOpacity onPress={loadHistory} style={styles.refreshBtn}>
                    <Ionicons name="refresh" size={24} color="#333" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={history.reverse()}
                renderItem={renderItem}
                keyExtractor={(item, index) => index.toString()}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={<Text style={styles.emptyText}>No games played yet.</Text>}
            />

            {history.length > 0 && (
                <TouchableOpacity style={styles.clearButton} onPress={clearHistory}>
                    <Text style={styles.clearButtonText}>Clear History</Text>
                </TouchableOpacity>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#333',
    },
    listContent: {
        paddingBottom: 20,
    },
    historyItem: {
        backgroundColor: 'white',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 1.41,
    },
    playersText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    dateText: {
        fontSize: 12,
        color: '#888',
    },
    resultInfo: {
        marginTop: 5,
        alignItems: 'flex-end',
    },
    winnerLabel: {
        fontSize: 16,
        fontWeight: '600',
    },
    winnerText: {
        color: '#4CAF50',
    },
    drawText: {
        color: '#FF9800',
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 50,
        color: '#888',
        fontSize: 16,
    },
    clearButton: {
        backgroundColor: '#ff4444',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 10,
    },
    clearButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    refreshBtn: {
        padding: 5,
    }
});
