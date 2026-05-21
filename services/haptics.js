import * as Haptics from 'expo-haptics';

export function selectionFeedback() {
  Haptics.selectionAsync();
}

export function actionFeedback() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

export function successFeedback() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}
