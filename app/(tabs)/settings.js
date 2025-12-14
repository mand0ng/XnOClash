import { View, Text, StyleSheet, Switch, Vibration, TouchableOpacity, PermissionsAndroid, Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import Slider from '@react-native-community/slider';
import { Audio } from 'expo-av';

export default function SettingsScreen() {
    const [vibrationLevel, setVibrationLevel] = useState(2); // Default to Medium (2)
    const [soundEnabled, setSoundEnabled] = useState(true);
    const [sound, setSound] = useState();

    useEffect(() => {
        loadSettings();
        return () => {
            if (sound) {
                sound.unloadAsync();
            }
        };
    }, []);

    const loadSettings = async () => {
        try {
            const vibValue = await AsyncStorage.getItem('vibrationLevel');
            if (vibValue !== null) setVibrationLevel(JSON.parse(vibValue));

            const soundValue = await AsyncStorage.getItem('soundEnabled');
            if (soundValue !== null) setSoundEnabled(JSON.parse(soundValue));
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    };

    async function playSound() {
        if (!soundEnabled) return;
        try {
            const { sound } = await Audio.Sound.createAsync(require('../../assets/sounds/pop.mp3'));
            setSound(sound);
            await sound.playAsync();
        } catch (e) {
            console.log("Error playing sound", e);
        }
    }

    const toggleSound = async (value) => {
        setSoundEnabled(value);
        if (value) {
            // Test sound when enabling
            const { sound } = await Audio.Sound.createAsync(require('../../assets/sounds/pop.mp3'));
            setSound(sound);
            await sound.playAsync();
        }
        try {
            await AsyncStorage.setItem('soundEnabled', JSON.stringify(value));
        } catch (error) {
            console.error('Error saving settings:', error);
        }
    };

    const triggerVibrationForLevel = async (level) => {
        try {
            if (level === 0) return;

            if (level === 1) {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                Vibration.vibrate(20);
            } else if (level === 2) {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                Vibration.vibrate(40);
            } else if (level === 3) {
                await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                Vibration.vibrate([0, 150]);
            }
        } catch (e) {
            console.warn(e);
        }
    };

    const handleSliderChange = async (value) => {
        // value comes as float, round it
        const level = Math.round(value);
        if (level !== vibrationLevel) {
            setVibrationLevel(level);
            triggerVibrationForLevel(level);
            try {
                await AsyncStorage.setItem('vibrationLevel', JSON.stringify(level));
            } catch (error) {
                console.error('Error saving settings:', error);
            }
        }
    };

    const getLevelText = (level) => {
        switch (level) {
            case 0: return "Off";
            case 1: return "Light";
            case 2: return "Medium";
            case 3: return "Strong";
            default: return "Medium";
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Settings</Text>

            <View style={styles.group}>
                <Text style={styles.groupTitle}>Vibration</Text>

                <View style={styles.settingItem}>
                    <View>
                        <Text style={styles.settingLabel}>Intensity</Text>
                        <Text style={styles.subLabel}>{getLevelText(vibrationLevel)}</Text>
                    </View>
                </View>

                <View style={styles.sliderContainer}>
                    <Slider
                        style={{ width: '100%', height: 40 }}
                        minimumValue={0}
                        maximumValue={3}
                        step={1}
                        value={vibrationLevel}
                        onSlidingComplete={handleSliderChange}
                        minimumTrackTintColor="#2196F3"
                        maximumTrackTintColor="#000000"
                        thumbTintColor="#2196F3"
                    />
                    <View style={styles.ticks}>
                        <Text>Off</Text>
                        <Text>Max</Text>
                    </View>
                </View>

                <TouchableOpacity style={styles.debugBtn} onPress={() => triggerVibrationForLevel(vibrationLevel)}>
                    <Text style={styles.debugText}>Test Vibration</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.group}>
                <Text style={styles.groupTitle}>Sound</Text>
                <View style={styles.settingItem}>
                    <View>
                        <Text style={styles.settingLabel}>Sound Effects</Text>
                        <Text style={styles.subLabel}>{soundEnabled ? "On" : "Off"}</Text>
                    </View>
                    <Switch
                        trackColor={{ false: "#767577", true: "#81b0ff" }}
                        thumbColor={soundEnabled ? "#f5dd4b" : "#f4f3f4"}
                        onValueChange={toggleSound}
                        value={soundEnabled}
                    />
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        padding: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 30,
        color: '#333',
    },
    group: {
        marginBottom: 30,
    },
    groupTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
        marginLeft: 5,
    },
    settingItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 15,
        elevation: 2,
        marginBottom: 10,
    },
    settingLabel: {
        fontSize: 18,
        fontWeight: '500',
    },
    subLabel: {
        fontSize: 14,
        color: '#666',
        marginTop: 5,
    },
    sliderContainer: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 15,
        elevation: 2,
    },
    ticks: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
        marginTop: 5,
    },
    debugBtn: {
        marginTop: 15,
        backgroundColor: '#2196F3',
        padding: 15,
        borderRadius: 10,
        alignItems: 'center',
    },
    debugText: {
        color: 'white',
        fontWeight: 'bold',
    },
});