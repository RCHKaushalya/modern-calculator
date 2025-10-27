import * as Haptics from 'expo-haptics';
import Mexp from 'math-expression-evaluator';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const buttons = [
  ['C', '(', ')', '/'],
  ['7', '8', '9', '*'],
  ['4', '5', '6', '-'],
  ['1', '2', '3', '+'],
  ['0', '00', '.', '='],
];

export default function Calculator() {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [preview, setPreview] = useState('');

  const mexp = new Mexp();

  const isOperator = (char: string) =>
    ['+', '-', '*', '/', '%'].includes(char);

  const preprocessInput = (input: string) => {
    return input.replace(/(\d)(\()/g, '$1*(');
  }

  const handlePress = (value: string) => {
    Haptics.selectionAsync();
    if(value === 'C') {
      setInput('');
    } else if(value === '=') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      try {
        const parsed = preprocessInput(input);
        const result = mexp.eval(parsed);
        const expression = `${input} = ${result}`;
        setHistory((prev) => [expression, ...prev.slice(0, 4)]);
        setInput(String(result));
      } catch {
        setInput('Error');
      }
    } else {  
      setInput((prev) => {
        if(!isValidInput(prev, value)) {
          return prev;
        } else {
          return prev + value;
        }
      });

      try {
        const parsed = preprocessInput(input);
        const result = mexp.eval(parsed);
        setPreview(String(result));
      } catch {
        setPreview('');
      }
    }
  };

  const handleClear = () => {
    setInput('');
    setPreview('');
  };

  const handleBackspace = () => {
    setInput((prev) => {
      const newInput = prev.slice(0, -1);
      try {
        const parsed = preprocessInput(newInput);
        const result = mexp.eval(parsed);
        setPreview(String(result));
      } catch {
        setPreview('');
      }
      return newInput;
    });
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.history}>
            {history.map((item, index) => (
              <TouchableOpacity key={index} onPress={() => setInput(item.split('=')[0].trim())}>
                <Text style={styles.historyItem}>{item}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.display}>
            <Text style={styles.displayText}>{ input || '0' }</Text>
          </View>

          <View style={styles.buttonGrid}>
            {buttons.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.row}>
                {row.map((btn, btnIndex) => (
                  <TouchableOpacity
                    key={btnIndex}
                    style={[
                      styles.button,
                      isOperator(btn) && styles.operatorButton,
                      btn === '=' && styles.equalsButton,
                    ]}
                    onPress={
                      () => handlePress(btn)}
                    onLongPress={btn === 'C' ? handleBackspace : undefined}
                  >
                    <Text style={styles.buttonText}>{btn}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
    
  );
}

const isValidInput = (prev: string, next: string): boolean => {
  const operators = ['+', '-', '*', '/', '%'];
  const lastChar = prev.slice(-1);

  if(operators.includes(lastChar) && operators.includes(next)) {
    return false;
  }

  if(lastChar === '.' && next === '.') {
    return false;
  }

  return true;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#121212',
  },
  display: {
    height: 120,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: 16,
    backgroundColor: '#1e1e1e',
    borderRadius: 12,
    marginBottom: 16,
  },
  displayText: {
    fontSize: 48,
    color: '#fff',
  },
  buttonGrid: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  button: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 20,
    minWidth: 64,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 22,
    color: '#fff',
  },
  operatorButton: {
    backgroundColor: '#ff9500',
  },
  equalsButton: {
    backgroundColor: '#34c759',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#121212',
  },
  history: {
    marginBottom: 12,
    paddingHorizontal: 8,
    minHeight: 100,
  },
  historyItem: {
    color: '#aaa',
    fontSize: 16,
    marginBottom: 4,
  },
});
