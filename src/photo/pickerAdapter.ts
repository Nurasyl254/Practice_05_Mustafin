import * as Picker from 'expo-image-picker';
import type { PickerPort } from './contracts.ts';
const options: Picker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: false, allowsMultipleSelection: false, exif: false, base64: false, quality: 1 };
export const pickerPort: PickerPort = {
  cameraPermission: () => Picker.getCameraPermissionsAsync(),
  requestCamera: () => Picker.requestCameraPermissionsAsync(),
  launch: source => source==='camera' ? Picker.launchCameraAsync(options) : Picker.launchImageLibraryAsync(options),
};
