import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Vibration } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';

const TicTacToeGrid = ({ initialPlayer1, initialPlayer2 }) => {
  const [board, setBoard] = useState(Array(9).fill(''));
  const [isXTurn, setIsXTurn] = useState(true);
  const [winner, setWinner] = useState(null);
  const [vibrationLevel, setVibrationLevel] = useState(2);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [sound, setSound] = useState(null);

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [])
  );

  const loadSettings = async () => {
    try {
      const vValue = await AsyncStorage.getItem('vibrationLevel');
      if (vValue !== null) setVibrationLevel(JSON.parse(vValue));

      const sValue = await AsyncStorage.getItem('soundEnabled');
      if (sValue !== null) setSoundEnabled(JSON.parse(sValue));
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const playSound = async () => {
    if (!soundEnabled) return;
    try {
      const { sound } = await Audio.Sound.createAsync(require('../assets/sounds/pop.mp3'));
      setSound(sound);
      await sound.playAsync();
    } catch (e) {
      // Ignore sound errors
    }
  };

  const player1 = initialPlayer1 || "Player 1";
  const player2 = initialPlayer2 || "Player 2";

  const saveGameResult = async (result, winnerName) => {
    try {
      const newGame = {
        date: new Date().toISOString(),
        player1,
        player2,
        winner: result === 'Draw' ? 'Draw' : winnerName,
        grid: board
      };

      const existingHistory = await AsyncStorage.getItem('gameHistory');
      const history = existingHistory ? JSON.parse(existingHistory) : [];
      history.push(newGame);
      await AsyncStorage.setItem('gameHistory', JSON.stringify(history));
    } catch (error) {
      console.error('Error saving game history:', error);
    }
  };

  const checkWinner = (newBoard) => {
    const winPatterns = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];

    for (let pattern of winPatterns) {
      const [a, b, c] = pattern;
      if (newBoard[a] && newBoard[a] === newBoard[b] && newBoard[a] === newBoard[c]) {
        return newBoard[a];
      }
    }

    if (newBoard.every(cell => cell !== '')) {
      return 'Draw';
    }

    return null;
  };

  const handleCellPress = async (index) => {
    if (board[index] || winner) return;

    playSound(); // Trigger sound

    if (vibrationLevel > 0) {
      try {
        if (vibrationLevel === 1) {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          Vibration.vibrate(20);
        } else if (vibrationLevel === 2) {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          Vibration.vibrate(40);
        } else if (vibrationLevel === 3) {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Vibration.vibrate([0, 150]);
        }
      } catch (e) {
        console.warn('Haptics failed', e);
      }
    }

    const newBoard = [...board];
    newBoard[index] = isXTurn ? 'X' : 'O';
    setBoard(newBoard);

    const gameResult = checkWinner(newBoard);
    if (gameResult) {
      setWinner(gameResult);
      const winnerName = gameResult === 'X' ? player1 : player2;
      saveGameResult(gameResult, winnerName);

      setTimeout(() => {
        Alert.alert(
          'Game Over!',
          gameResult === 'Draw' ? "It's a draw!" : `${winnerName} wins!`,
          [
            { text: 'Play Again', onPress: resetGame },
            { text: 'Back to Menu', onPress: () => router.back() }
          ]
        );
      }, 100);
    } else {
      setIsXTurn(!isXTurn);
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(''));
    setIsXTurn(true);
    setWinner(null);
  };

  const renderCell = (index) => {
    return (
      <TouchableOpacity
        key={index}
        style={[styles.cell, getCellBorderStyle(index)]}
        onPress={() => handleCellPress(index)}
        disabled={!!board[index] || !!winner}
      >
        <Text style={[styles.cellText, board[index] === 'X' ? styles.xText : styles.oText]}>
          {board[index]}
        </Text>
      </TouchableOpacity>
    );
  };

  const getCellBorderStyle = (index) => {
    const row = Math.floor(index / 3);
    const col = index % 3;
    return {
      borderRightWidth: col < 2 ? 3 : 0,
      borderBottomWidth: row < 2 ? 3 : 0,
    };
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.playerInfo}>
          <Text style={styles.playerName}>{player1}</Text>
          <Text style={[styles.playerMark, styles.xText]}>X</Text>
        </View>
        <Text style={styles.vsText}>VS</Text>
        <View style={styles.playerInfo}>
          <Text style={styles.playerName}>{player2}</Text>
          <Text style={[styles.playerMark, styles.oText]}>O</Text>
        </View>
      </View>

      <View style={styles.gameArea}>
        <Text style={styles.turnText}>
          {winner
            ? (winner === 'Draw' ? "It's a Draw!" : `${winner === 'X' ? player1 : player2} Wins!`)
            : `${isXTurn ? player1 : player2} 's Turn (${isXTurn ? 'X' : 'O'})`
          }
        </Text >

        <View style={styles.gameBoard}>
          <View style={styles.row}>
            {renderCell(0)}{renderCell(1)}{renderCell(2)}
          </View>
          <View style={styles.row}>
            {renderCell(3)}{renderCell(4)}{renderCell(5)}
          </View>
          <View style={styles.row}>
            {renderCell(6)}{renderCell(7)}{renderCell(8)}
          </View>
        </View>

        <TouchableOpacity style={styles.resetButton} onPress={resetGame}>
          <Text style={styles.resetButtonText}>Reset Game</Text>
        </TouchableOpacity>
      </View >
    </View >
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    padding: 20,
    paddingTop: 60, // Move content to top area
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 0,
    paddingHorizontal: 20,
  },
  gameArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingBottom: 60, // Balance the top padding visually
  },
  playerInfo: {
    alignItems: 'center',
  },
  playerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  playerMark: {
    fontSize: 40,
    fontWeight: 'bold',
  },
  vsText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#ddd',
  },
  turnText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#555',
    marginBottom: 30,
  },
  gameBoard: {
    backgroundColor: '#333',
    padding: 3,
    borderRadius: 5,
    marginBottom: 30,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    width: 100,
    height: 100,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: '#333',
  },
  cellText: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  xText: { color: '#e74c3c' },
  oText: { color: '#3498db' },
  resetButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default TicTacToeGrid;