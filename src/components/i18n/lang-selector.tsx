import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocales } from "expo-localization";
import React, { useEffect, useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { View, TouchableOpacity } from "react-native";

import { FlagUS, FlagRU } from "./flags";

interface LangConfig {
  locale: string;
  flag: React.FC;
}

const supportedLangs: LangConfig[] = [
  { locale: "en-US", flag: FlagUS },
  { locale: "ru-RU", flag: FlagRU },
];

export const LangSelector = (props: { className?: string }) => {
  const { i18n } = useTranslation();
  const locales = useLocales();

  const [open, setOpen] = useState(false);
  const selectedLang = i18n.language;

  const getSavedLang = useCallback(async () => {
    const savedLang = await AsyncStorage.getItem("language");
    if (savedLang) return savedLang;

    const detectedLang = locales[0]?.languageTag;
    const supported = supportedLangs.map((l) => l.locale);
    const newLang =
      detectedLang && supported.includes(detectedLang) ? detectedLang : "en-US";
    await AsyncStorage.setItem("language", newLang);

    return newLang;
  }, [locales]);

  const setupLang = useCallback(async () => {
    await i18n.changeLanguage(await getSavedLang());
  }, [i18n, getSavedLang]);

  useEffect(() => {
    setupLang();
  }, [setupLang]);

  const changeLanguage = async (lang: string) => {
    await AsyncStorage.setItem("language", lang);
    await i18n.changeLanguage(lang);
    setOpen(false);
  };

  return (
    <View
      className={`h-8 overflow-hidden ${open ? "overflow-visible bg-[#eee]" : ""} ${props.className || ""}`}
    >
      {supportedLangs
        .sort((l) => (selectedLang !== l.locale ? 1 : -1))
        .map(({ locale, flag: Flag }) => (
          <TouchableOpacity
            key={locale}
            onPress={() => (open ? changeLanguage(locale) : setOpen(true))}
            className={selectedLang !== locale ? "bg-[#eee]" : ""}
          >
            <Flag />
          </TouchableOpacity>
        ))}
    </View>
  );
};
