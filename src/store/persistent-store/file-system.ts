import * as DocumentPicker from "expo-document-picker";
import { File, Directory, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { t } from "i18next";

const ensureStore = (key: string) => {
  const storeDir = new Directory(Paths.cache, `${key}/`);

  if (!storeDir.exists) {
    storeDir.create();
  }

  const storeFile = new File(storeDir, `${key}.json`);

  if (!storeFile.exists) {
    const defaultStore = JSON.stringify({ state: {}, version: 0 });
    storeFile.create();
    storeFile.write(defaultStore);
  }

  return storeFile;
};

const getItem = async (key: string) => {
  try {
    const file = ensureStore(key);
    return await file.text();
  } catch (e) {
    console.error("FileSystem: Failed to load storage", e);
  }
};

const setItem = async (key: string, data: string) => {
  try {
    const file = ensureStore(key);
    file.write(data);
  } catch (e) {
    console.error("FileSystem: Failed to save storage", e);
  }
};

const removeItem = async (key: string) => {
  try {
    const file = ensureStore(key);
    file.delete();
  } catch (e) {
    console.error("FileSystem: Failed to remove storage", e);
  }
};

export const exportStoreAsync = async (key: string) => {
  try {
    const file = ensureStore(key);
    await Sharing.shareAsync(file.uri);
  } catch (e) {
    console.error("FileSystem: Failed to export storage", e);
  }
};

// TODO add import strategies [override, merge, append, prepend]
export const importStoreAsync = async (key: string) => {
  try {
    const pickerOptions = { type: "application/json" };
    const result = await DocumentPicker.getDocumentAsync(pickerOptions);

    if (result.canceled) return;

    const uri = result.assets[0]?.uri;

    if (!uri) return;

    const importedFile = new File(uri);
    const importedDataString = await importedFile.text();
    importedFile.delete();

    // TODO think of more precise validation maybe?
    const importedState = JSON.parse(importedDataString)?.state;
    const targetStateKey = key.split("-")?.[0];
    const hasRequiredData = importedState?.[targetStateKey];

    if (!hasRequiredData) {
      alert(t("alert.importNotValid"));
      return;
    }

    await setItem(key, importedDataString);
  } catch (err) {
    console.error(err);
  }
};

export const clearUserStoredData = async (username: string) => {
  try {
    const cacheDir = new Directory(Paths.cache);

    if (!cacheDir.exists) {
      console.error(
        `Couldn't find the cache directory. cacheDir===${cacheDir.uri}`,
      );
      return;
    }

    const entries = cacheDir.list();
    const userSuffix = `-${username.replaceAll(" ", "_")}`;

    const userEntries = entries.filter((entry) =>
      entry.name.endsWith(userSuffix),
    );

    await Promise.allSettled(userEntries.map((entry) => entry.delete()));
  } catch (e) {
    console.error(`FileSystem: Failed to clear data of user ${username}`, e);
  }
};

export const fileSystemStorage = {
  getItem,
  setItem,
  removeItem,
};
