import * as Battery from 'expo-battery';

const criticalLevel = 0.15;

export async function getBatterySyncStatus() {
  const batteryLevel = await Battery.getBatteryLevelAsync();
  const batteryState = await Battery.getBatteryStateAsync();
  const isCharging =
    batteryState === Battery.BatteryState.CHARGING ||
    batteryState === Battery.BatteryState.FULL;
  const shouldPauseSync = batteryLevel >= 0 && batteryLevel <= criticalLevel && !isCharging;

  return {
    batteryLevel,
    isCharging,
    shouldPauseSync,
    message: shouldPauseSync
      ? 'Sync paused because battery is critically low. Charge your phone to upload data to Supabase.'
      : ''
  };
}
