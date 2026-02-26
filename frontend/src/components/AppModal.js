import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';

/**
 * Custom modal that works in both native and web (Expo Web).
 * Replaces Alert.alert which is broken in browser.
 *
 * Usage:
 *   const [modal, setModal] = useState({ visible: false });
 *   const showModal = (title, message, buttons) =>
 *     setModal({ visible: true, title, message, buttons });
 *   const hideModal = () => setModal(m => ({ ...m, visible: false }));
 *
 *   <AppModal {...modal} onDismiss={hideModal} />
 */
export default function AppModal({ visible, title, message, buttons, onDismiss }) {
  const btns = buttons && buttons.length > 0 ? buttons : [{ text: 'OK' }];

  return (
    <Modal
      visible={!!visible}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}
    >
      <View style={styles.overlay}>
        <View style={styles.box}>
          {title ? <Text style={styles.title}>{title}</Text> : null}
          {message ? <Text style={styles.message}>{message}</Text> : null}

          <View style={[styles.btnRow, btns.length === 1 && styles.singleBtnRow]}>
            {btns.map((btn, i) => {
              const isPrimary = btns.length === 1 || i === btns.length - 1;
              return (
                <TouchableOpacity
                  key={i}
                  style={[styles.btn, isPrimary ? styles.btnPrimary : styles.btnSecondary]}
                  onPress={() => {
                    onDismiss?.();
                    btn.onPress?.();
                  }}
                >
                  <Text
                    style={[
                      styles.btnText,
                      isPrimary ? styles.btnTextPrimary : styles.btnTextSecondary,
                    ]}
                  >
                    {btn.text}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
  },
  box: {
    backgroundColor: '#1a1a2e',
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 380,
    borderWidth: 1,
    borderColor: 'rgba(155,89,182,0.4)',
    shadowColor: '#9b59b6',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 24,
    elevation: 14,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  message: {
    fontSize: 15,
    color: '#c0b3e8',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  singleBtnRow: {
    justifyContent: 'center',
  },
  btn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  btnPrimary: {
    backgroundColor: '#9b59b6',
    shadowColor: '#9b59b6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  btnSecondary: {
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  btnText: { fontSize: 15, fontWeight: '700' },
  btnTextPrimary: { color: '#fff' },
  btnTextSecondary: { color: '#bbb' },
});
